import { adjustTier, type FormatTier } from "./adaptive-selection";
import { missingChunks } from "./answer-check";
import type { ApplyStep, CyclePlan } from "./cycle";
import { kindTier, type ExerciseItem } from "./exercise";
import { SHADOW_KEYWORD_SHARE, type ItemCheck } from "./item-check";
import { meetsWritingRequirements, type TestLanguage } from "./language-test";
import { conceptRating, recordAnswer, recordCycle, reviewConcepts, type LearnerModel } from "./learner-model";
import { answerItem, itemOutcome, outcomeEvidence, outcomeScore, startItem, type ItemOutcome, type ItemProgress } from "./socratic";
import type { Rating } from "./srs";

/**
 * The state of one practice cycle on screen (Phase 10.2): plan, input, items, apply, result.
 * Pure, so the session page is a thin view over `cycleReducer` and every rule is unit tested.
 */
export type CyclePhase = "plan" | "input" | "items" | "apply" | "result";
export type ItemSection = "warm-up" | "contrast" | "guided";
export type Confidence = "sure" | "unsure";

export type ItemRecord = {
  item: ExerciseItem;
  section: ItemSection;
  progress: ItemProgress;
  /** Said before checking; feeds calibration and the "why?" prompt. */
  confidence: Confidence | null;
  /** Wrong choice options already tried: they stay visible but disabled. */
  tried: number[];
  /** The latest check, for the feedback line. */
  last: ItemCheck | null;
  /** Self-assessed items (shadowing without recognition, or with the transcript opened) are done but not graded. */
  graded: boolean;
  /** The item's audio transcript was opened: it was read, not heard. */
  transcript: boolean;
  /** The learner's wrong answers as text (first three), for the review card made from this item. */
  wrong: string[];
  /** Dialogue items: the line on screen. */
  node: string | null;
  /** "Why does it work?": asked after a correct answer, and the reason chosen. */
  why: { asked: boolean; chosen: number | null };
};

/** Evidence of the apply step. "checked": measured by the app; "self": the learner's own review. */
export type ProductionEvidence = {
  verified: boolean;
  method: "checked" | "self" | "none";
  text?: string;
  /** Listening: the transcript was opened, so listening was not verified. */
  transcriptUsed?: boolean;
};

export type CycleState = {
  phase: CyclePhase;
  plan: CyclePlan | null;
  timed: boolean;
  hasInput: boolean;
  records: ItemRecord[];
  index: number;
  tier: FormatTier;
  /** First-try results of guided items, in order, for the format staircase. */
  history: boolean[];
  production: ProductionEvidence | null;
  /** Set when time ran out in exam mode. */
  timedOut: boolean;
};

export type CycleAction =
  | { type: "start"; plan: CyclePlan; timed: boolean; hasInput: boolean }
  | { type: "input-done" }
  | { type: "confidence"; value: Confidence | null }
  /** The current item's transcript was opened before it was solved. */
  | { type: "transcript" }
  /** `response`: the answer as text (option text, typed text, blocks in order). */
  | { type: "answer"; check: ItemCheck; option?: number; response?: string }
  | { type: "ask-why" }
  | { type: "why"; choice: number }
  | { type: "next" }
  | { type: "produce"; evidence: ProductionEvidence }
  | { type: "time-up" };

export const initialCycleState: CycleState = { phase: "plan", plan: null, timed: false, hasInput: false, records: [], index: 0, tier: 0, history: [], production: null, timedOut: false };

const record = (item: ExerciseItem, section: ItemSection): ItemRecord => ({
  item, section, progress: startItem(), confidence: null, tried: [], last: null, graded: true, transcript: false, wrong: [],
  node: item.kind === "dialogue" ? item.nodes[0]?.id ?? null : null, why: { asked: false, chosen: null },
});

export function cycleRecords(plan: CyclePlan): ItemRecord[] {
  return [
    ...plan.warmUp.map((item) => record(item, "warm-up")),
    ...(plan.contrast ? [record(plan.contrast, "contrast")] : []),
    ...plan.guided.map((item) => record(item, "guided")),
  ];
}

const update = (state: CycleState, change: (current: ItemRecord) => ItemRecord): CycleState => ({
  ...state,
  records: state.records.map((current, index) => (index === state.index ? change(current) : current)),
});

/**
 * Format staircase inside the session: when the tier changes, the guided items still to come are
 * reordered so the closest format comes next (stable, so the seeded order is kept otherwise).
 */
function reorderRemaining(records: ItemRecord[], from: number, tier: FormatTier): ItemRecord[] {
  const done = records.slice(0, from);
  const rest = records.slice(from);
  const distance = (entry: ItemRecord) => (entry.section === "guided" ? Math.abs(kindTier(entry.item.kind) - tier) : -1);
  return [...done, ...rest.map((entry, order) => ({ entry, order })).sort((a, b) => distance(a.entry) - distance(b.entry) || a.order - b.order).map(({ entry }) => entry)];
}

export function cycleReducer(state: CycleState, action: CycleAction): CycleState {
  switch (action.type) {
    case "start":
      return { ...initialCycleState, plan: action.plan, timed: action.timed, hasInput: action.hasInput, records: cycleRecords(action.plan), phase: action.hasInput ? "input" : "items" };
    case "input-done":
      return state.phase === "input" ? { ...state, phase: state.records.length ? "items" : "apply" } : state;
    case "confidence":
      return state.phase === "items" ? update(state, (current) => (current.progress.attempts ? current : { ...current, confidence: action.value })) : state;
    case "transcript":
      return state.phase === "items" ? update(state, (current) => (current.progress.solved ? current : { ...current, transcript: true, graded: false })) : state;
    case "answer": {
      if (state.phase !== "items") return state;
      return update(state, (current) => {
        if (current.progress.solved) return current;
        const { check } = action;
        // A good dialogue reply that leads on is not an attempt: the conversation continues.
        if (check.next) return { ...current, node: check.next, last: check };
        const progress = answerItem(current.item, current.progress, check.correct, {
          ...(action.option !== undefined && !check.correct ? { wrongOption: action.option } : {}),
          ...(check.diagnosis ? { diagnosis: check.diagnosis } : {}),
          ...(check.nearMiss ? { nearMiss: true } : {}),
        });
        const tried = !check.correct && action.option !== undefined && !current.tried.includes(action.option) ? [...current.tried, action.option] : current.tried;
        const response = action.response?.trim().slice(0, 300);
        const wrong = !check.correct && response && !current.wrong.includes(response) && current.wrong.length < 3 ? [...current.wrong, response] : current.wrong;
        return { ...current, progress, tried, wrong, last: check, graded: current.graded && !check.selfAssessed };
      });
    }
    case "ask-why":
      return update(state, (current) => (current.progress.solved && current.item.why ? { ...current, why: { ...current.why, asked: true } } : current));
    case "why":
      return update(state, (current) => (current.why.asked && current.why.chosen === null ? { ...current, why: { ...current.why, chosen: action.choice } } : current));
    case "next": {
      if (state.phase !== "items") return state;
      const current = state.records[state.index];
      if (!current?.progress.solved) return state;
      let { records, tier, history } = state;
      if (current.section === "guided" && current.graded) {
        history = [...history, current.progress.rungsShown === 0];
        const next = adjustTier(tier, history);
        if (next !== tier) records = reorderRemaining(records, state.index + 1, next);
        tier = next;
      }
      const index = state.index + 1;
      return index < records.length ? { ...state, records, tier, history, index } : { ...state, records, tier, history, index: records.length - 1, phase: "apply" };
    }
    case "produce":
      return state.phase === "apply" ? { ...state, production: action.evidence, phase: "result" } : state;
    case "time-up":
      return state.phase === "items" || state.phase === "apply" || state.phase === "input"
        ? { ...state, phase: "result", timedOut: true, production: state.production ?? { verified: false, method: "none" } }
        : state;
  }
}

export type CycleSummary = {
  /** 0–100 over the stage's own items (warm-up review does not count toward the stage). */
  score: number;
  firstTry: number;
  assisted: number;
  explained: number;
  unsolved: number;
  /** Stage items graded. */
  total: number;
  passed: boolean;
  productionVerified: boolean;
  /** Confidence calibration: "sure" answers right first time, out of all "sure" answers. */
  sure: { right: number; total: number };
};

export function summarizeCycle(state: Pick<CycleState, "records" | "production">, passScore: number): CycleSummary {
  const stageItems = state.records.filter((entry) => entry.section !== "warm-up" && entry.graded);
  const outcomes = stageItems.map((entry) => itemOutcome(entry.item, entry.progress));
  const count = (outcome: ItemOutcome | null) => outcomes.filter((value) => value === outcome).length;
  const points = outcomes.reduce((total, outcome) => total + outcomeScore(outcome), 0);
  const score = stageItems.length ? Math.round((points / stageItems.length) * 100) : 0;
  const productionVerified = Boolean(state.production?.verified);
  const sure = state.records.filter((entry) => entry.graded && entry.confidence === "sure" && entry.progress.solved);
  return {
    score,
    firstTry: count("first-try"),
    assisted: count("assisted"),
    explained: count("after-explanation"),
    unsolved: count(null),
    total: stageItems.length,
    passed: score >= passScore && productionVerified,
    productionVerified,
    sure: { right: sure.filter((entry) => entry.progress.rungsShown === 0).length, total: sure.length },
  };
}

/** Items the learner needed help with, with their wrong answers: they become review cards. */
export function recordsToReview(records: readonly ItemRecord[]): ItemRecord[] {
  return records.filter((entry) => entry.graded && entry.progress.attempts > 0 && itemOutcome(entry.item, entry.progress) !== "first-try");
}

export function itemsToReview(records: readonly ItemRecord[]): ExerciseItem[] {
  return recordsToReview(records).map((entry) => entry.item);
}

/**
 * The reflection at the end of a cycle (Phase 10.6): the concept that needed the most help, to
 * start with tomorrow. Explanations weigh more than hints; ties go to the first one met. Null when
 * every graded item was solved first time.
 */
export function conceptToRevisit(records: readonly ItemRecord[]): string | null {
  const weight = new Map<string, number>();
  for (const entry of records) {
    if (!entry.graded) continue;
    const outcome = itemOutcome(entry.item, entry.progress);
    const cost = outcome === "first-try" ? 0 : outcome === "assisted" ? 1 : 2;
    if (cost === 0) continue;
    for (const concept of entry.item.concepts) weight.set(concept, (weight.get(concept) ?? 0) + cost);
  }
  let best: string | null = null;
  for (const [concept, value] of weight) if (best === null || value > weight.get(best)!) best = concept;
  return best;
}

/**
 * Closes a cycle in the learner model: one answer per graded item (Socratic evidence), one FSRS
 * review per concept with the worst outcome of the cycle, and today's totals.
 * Items never answered (time ran out first) are left out.
 */
/** Reviews this long after the previous one count as delayed retention (docs/QA-PHASE-10.md, 10.0). */
export const DELAYED_DAYS = 6;

export function applyCycleToModel(model: LearnerModel, records: readonly ItemRecord[], context: { now: Date; day: string; seconds: number }): LearnerModel {
  let next = model;
  const worst: Record<string, number> = {};
  const totals = { firstTry: 0, graded: 0, hinted: 0, sure: 0, sureRight: 0, unsure: 0, unsureRight: 0, delayed: 0, delayedKept: 0 };
  for (const entry of records) {
    if (!entry.graded || entry.progress.attempts === 0) continue;
    const outcome = itemOutcome(entry.item, entry.progress);
    const evidence = outcomeEvidence(outcome, entry.progress.rungsShown);
    next = recordAnswer(next, entry.item, evidence, context.now);
    for (const concept of entry.item.concepts) worst[concept] = Math.min(worst[concept] ?? 1, evidence);
    totals.graded += 1;
    if (outcome === "first-try") totals.firstTry += 1;
    // Phase 10.9 ("how you learn"): hints used, and confidence against the first-try result.
    if (entry.progress.solved && entry.progress.rungsShown > 0) totals.hinted += 1;
    if (entry.confidence) {
      totals[entry.confidence] += 1;
      if (outcome === "first-try") totals[entry.confidence === "sure" ? "sureRight" : "unsureRight"] += 1;
    }
  }
  const ratings: Record<string, Rating> = Object.fromEntries(Object.entries(worst).map(([concept, evidence]) => [concept, conceptRating(evidence)]));
  // Delayed retention: a concept reviewed six days or more after its previous review, and whether it held.
  for (const [concept, rating] of Object.entries(ratings)) {
    const last = next.concepts[concept]?.memory.lastReview;
    if (!last || context.now.getTime() - Date.parse(last) < DELAYED_DAYS * 86_400_000) continue;
    totals.delayed += 1;
    if (rating >= 3) totals.delayedKept += 1;
  }
  next = reviewConcepts(next, ratings, context.now);
  return recordCycle(next, context.day, { cycles: 1, seconds: context.seconds, ...totals });
}

/**
 * Evidence of the apply step, instead of self-ticked checkboxes.
 * - Writing (and the listening summary): the length the task asks for and its chunks, checked by
 *   the app. A scripted listening counts only if the audio was played without the transcript.
 * - Speaking: half the model's key words recognised ("checked"), or a recording the learner
 *   listened back to ("self": honest, but marked as self-assessed).
 * `canFinish` lets the learner close the cycle without verified evidence; it then cannot pass.
 */
export function applyEvidence(input: {
  language: TestLanguage;
  apply: ApplyStep;
  text: string;
  speech?: { share: number | null; recorded: boolean; listenedBack: boolean };
  /** `audio`: the input was an audio (script or authored), so it must be played without its transcript. */
  listening?: { audio: boolean; played: boolean; transcriptUsed: boolean };
}): { evidence: ProductionEvidence; canFinish: boolean } {
  const { task, scope } = input.apply;
  if (task.mode === "speaking") {
    const checked = (input.speech?.share ?? 0) >= SHADOW_KEYWORD_SHARE;
    const self = Boolean(input.speech?.recorded && input.speech.listenedBack);
    return { evidence: { verified: checked || self, method: checked ? "checked" : self ? "self" : "none" }, canFinish: checked || self };
  }
  const meets = meetsWritingRequirements(input.language, task, input.text);
  const missing = missingChunks(input.text, task.chunks ?? [], input.language);
  const transcriptUsed = scope === "summary" && Boolean(input.listening?.audio) && (input.listening!.transcriptUsed || !input.listening!.played);
  const verified = meets && missing.length === 0 && !transcriptUsed;
  return {
    evidence: { verified, method: verified ? "checked" : "none", text: input.text.trim(), ...(transcriptUsed ? { transcriptUsed: true } : {}) },
    canFinish: meets,
  };
}

/** Position for the progress bar: items done plus the apply step. */
export function cycleProgress(state: CycleState): { step: number; total: number } {
  const total = state.records.length + 1;
  if (state.phase === "plan" || state.phase === "input") return { step: 0, total };
  if (state.phase === "items") return { step: state.index + 1, total };
  return { step: total, total };
}
