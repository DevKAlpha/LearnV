import { describe, expect, it } from "vitest";
import type { CyclePlan } from "./cycle";
import { applyCycleToModel, applyEvidence, conceptToRevisit, cycleProgress, cycleReducer, initialCycleState, itemsToReview, summarizeCycle, type CycleState } from "./cycle-session";
import type { ExerciseItem } from "./exercise";
import { checkAnswer } from "./item-check";
import { emptyLearnerModel } from "./learner-model";

const base = { language: "en" as const, skill: "grammar" as const, level: 3 as const, prompt: { es: "?" } };
const ladder = { rungs: [{ kind: "question" as const, text: { es: "¿Qué pide la frase?" } }, { kind: "narrow" as const, text: { es: "Quedan dos." }, remove: [2, 3] }, { kind: "explain" as const, text: { es: "Since + presente perfecto." } }] };
const choice = (id: string, concept = "en:a"): ExerciseItem => ({
  ...base, id, concepts: [concept], kind: "choice", answer: 0, ladder,
  options: ["have lived", "live", "lived", "am living"].map((text) => ({ text, reason: { es: text } })),
  why: { options: [{ es: "enlaza con ahora" }, { es: "pasado cerrado" }, { es: "hábito" }], answer: 0 },
});
const cloze = (id: string): ExerciseItem => ({ ...base, id, concepts: ["en:b"], kind: "cloze", answers: ["has"], ladder });
const task = { mode: "writing" as const, prompt: "Write.", instructions: "", checklist: [] };
const plan = (guided: ExerciseItem[], warmUp: ExerciseItem[] = []): CyclePlan => ({ stageId: "en-grammar-03", goal: 10, seed: 7, warmUp, input: null, contrast: null, guided, apply: { task, scope: "short" }, estimatedSeconds: 300 });

const pick = (state: CycleState, index: number) => cycleReducer(state, { type: "answer", check: checkAnswer(state.records[state.index]!.item, { kind: "option", index }), option: index });
const start = (cyclePlan: CyclePlan, hasInput = false) => cycleReducer(initialCycleState, { type: "start", plan: cyclePlan, timed: false, hasInput });

describe("practice cycle session", () => {
  it("opens with the input when there is one, then the items, then the apply step", () => {
    let state = start(plan([choice("a")]), true);
    expect(state.phase).toBe("input");
    expect(cycleProgress(state)).toEqual({ step: 0, total: 2 });
    state = cycleReducer(state, { type: "input-done" });
    expect(state.phase).toBe("items");
    expect(cycleProgress(state)).toEqual({ step: 1, total: 2 });
    state = cycleReducer(pick(state, 0), { type: "next" });
    expect(state.phase).toBe("apply");
    state = cycleReducer(state, { type: "produce", evidence: { verified: true, method: "checked", text: "I have lived here since May." } });
    expect(state.phase).toBe("result");
  });

  it("climbs the Socratic ladder on misses and only moves on once solved", () => {
    let state = start(plan([choice("a")]));
    state = pick(state, 2);
    expect(state.records[0]!.progress).toMatchObject({ attempts: 1, rungsShown: 1, firstWrongOption: 2, solved: false });
    expect(state.records[0]!.tried).toEqual([2]);
    expect(cycleReducer(state, { type: "next" })).toBe(state);
    state = pick(pick(state, 1), 0);
    expect(state.records[0]!.progress).toMatchObject({ attempts: 3, rungsShown: 2, solved: true });
    expect(state.records[0]!.last?.reason).toEqual({ es: "have lived" });
  });

  it("keeps confidence until the first answer and asks why after a correct one", () => {
    let state = start(plan([choice("a")]));
    state = cycleReducer(state, { type: "confidence", value: "unsure" });
    state = pick(state, 0);
    state = cycleReducer(state, { type: "confidence", value: "sure" });
    expect(state.records[0]!.confidence).toBe("unsure");
    state = cycleReducer(cycleReducer(state, { type: "ask-why" }), { type: "why", choice: 0 });
    expect(state.records[0]!.why).toEqual({ asked: true, chosen: 0 });
    expect(cycleReducer(state, { type: "why", choice: 2 }).records[0]!.why.chosen).toBe(0);
  });

  it("scores first try 1, hints 0.5 and the explanation 0, over the stage's own items", () => {
    let state = start(plan([choice("a"), choice("b"), choice("c")], [choice("w", "en:old")]));
    state = cycleReducer(pick(pick(state, 3), 0), { type: "next" }); // warm-up: not in the stage score
    state = cycleReducer(pick(state, 0), { type: "next" }); // first try
    state = cycleReducer(pick(pick(state, 1), 0), { type: "next" }); // one hint
    state = pick(pick(pick(pick(state, 1), 2), 3), 0); // after the explanation
    state = cycleReducer(cycleReducer(state, { type: "next" }), { type: "produce", evidence: { verified: true, method: "checked" } });
    const summary = summarizeCycle(state, 70);
    expect(summary).toMatchObject({ score: 50, firstTry: 1, assisted: 1, explained: 1, total: 3, passed: false, productionVerified: true });
    expect(itemsToReview(state.records).map((item) => item.id)).toEqual(["w", "b", "c"]);
  });

  it("names the concept that needed the most help, for tomorrow (10.6)", () => {
    let state = start(plan([choice("a", "en:a"), choice("b", "en:b"), choice("c", "en:a"), choice("d", "en:c")]));
    state = cycleReducer(pick(pick(state, 1), 0), { type: "next" }); // en:a, one hint
    state = cycleReducer(pick(pick(pick(pick(state, 1), 2), 3), 0), { type: "next" }); // en:b, explanation
    state = cycleReducer(pick(state, 0), { type: "next" }); // en:a, first try
    state = pick(state, 0); // en:c, first try
    expect(conceptToRevisit(state.records)).toBe("en:b");
    let clean = start(plan([choice("a"), choice("b")]));
    clean = pick(cycleReducer(pick(clean, 0), { type: "next" }), 0);
    expect(conceptToRevisit(clean.records)).toBeNull();
  });

  it("never passes without verified production", () => {
    let state = start(plan([choice("a")]));
    state = cycleReducer(cycleReducer(pick(state, 0), { type: "next" }), { type: "produce", evidence: { verified: false, method: "none" } });
    expect(summarizeCycle(state, 70)).toMatchObject({ score: 100, passed: false });
  });

  it("steps the format down after two misses: production items come later", () => {
    let state = start(plan([choice("a"), choice("b"), cloze("c"), choice("d")]));
    state = { ...state, tier: 2 };
    state = cycleReducer(pick(pick(state, 1), 0), { type: "next" });
    state = cycleReducer(pick(pick(state, 1), 0), { type: "next" });
    expect(state.tier).toBe(1);
    expect(state.records.slice(2).map((entry) => entry.item.id)).toEqual(["c", "d"]);
  });

  it("ends a timed cycle when time is up and keeps self-assessed items out of the score", () => {
    const shadow: ExerciseItem = { ...base, id: "s", concepts: ["en:c"], kind: "shadow", model: "Hello there.", ladder };
    let state = start(plan([shadow, choice("a")]));
    state = cycleReducer(cycleReducer(state, { type: "answer", check: checkAnswer(shadow, { kind: "speech", keywordShare: null }) }), { type: "next" });
    expect(state.records[0]!.graded).toBe(false);
    state = cycleReducer(state, { type: "time-up" });
    expect(state).toMatchObject({ phase: "result", timedOut: true, production: { verified: false, method: "none" } });
    expect(summarizeCycle(state, 70)).toMatchObject({ total: 1, unsolved: 1, score: 0 });
  });

  it("keeps an item whose transcript was opened out of the score", () => {
    let state = start(plan([choice("a"), choice("b")]));
    state = cycleReducer(state, { type: "transcript" });
    state = cycleReducer(pick(state, 0), { type: "next" });
    expect(state.records[0]).toMatchObject({ transcript: true, graded: false });
    state = cycleReducer(pick(state, 0), { type: "transcript" });
    expect(state.records[1]).toMatchObject({ transcript: false, graded: true });
    state = cycleReducer(cycleReducer(state, { type: "next" }), { type: "produce", evidence: { verified: true, method: "checked" } });
    expect(summarizeCycle(state, 70)).toMatchObject({ total: 1, score: 100 });
  });

  it("verifies the apply step from the production itself, not from ticked boxes", () => {
    const short = { task: { ...task, minimumWords: 6 }, scope: "short" as const };
    expect(applyEvidence({ language: "en", apply: short, text: "I study." })).toMatchObject({ canFinish: false, evidence: { verified: false } });
    expect(applyEvidence({ language: "en", apply: short, text: "I have lived here since May." })).toMatchObject({ canFinish: true, evidence: { verified: true, method: "checked" } });
    expect(applyEvidence({ language: "en", apply: { ...short, task: { ...short.task, chunks: ["since"] } }, text: "I have lived here for years." }).evidence.verified).toBe(false);

    const summary = { task: { ...task, minimumWords: 6 }, scope: "summary" as const };
    const text = "The speaker explains why rest matters.";
    expect(applyEvidence({ language: "en", apply: summary, text, listening: { audio: true, played: true, transcriptUsed: true } }).evidence).toMatchObject({ verified: false, transcriptUsed: true });
    expect(applyEvidence({ language: "en", apply: summary, text, listening: { audio: true, played: true, transcriptUsed: false } }).evidence.verified).toBe(true);
    expect(applyEvidence({ language: "en", apply: summary, text, listening: { audio: false, played: false, transcriptUsed: false } }).evidence.verified).toBe(true);

    const speaking = { task: { ...task, mode: "speaking" as const }, scope: "full" as const };
    expect(applyEvidence({ language: "ko", apply: speaking, text: "", speech: { share: 0.6, recorded: false, listenedBack: false } }).evidence.method).toBe("checked");
    expect(applyEvidence({ language: "ko", apply: speaking, text: "", speech: { share: null, recorded: true, listenedBack: true } }).evidence.method).toBe("self");
    expect(applyEvidence({ language: "ko", apply: speaking, text: "", speech: { share: 0.2, recorded: true, listenedBack: false } })).toMatchObject({ canFinish: false, evidence: { verified: false, method: "none" } });
  });

  it("writes the cycle into the learner model: evidence per item, one review per concept, today's totals", () => {
    let state = start(plan([choice("a"), choice("b")]));
    state = cycleReducer(pick(state, 0), { type: "next" });
    state = pick(pick(state, 2), 0);
    const now = new Date("2026-11-26T10:00:00.000Z");
    const model = applyCycleToModel(emptyLearnerModel, state.records, { now, day: "2026-11-26", seconds: 240 });
    expect(model.concepts["en:a"]).toMatchObject({ n: 2, recent: "10" });
    expect(model.concepts["en:a"]!.memory.reps).toBe(1);
    expect(model.items.a!.last).toBe(2);
    expect(model.items.b!.last).toBe(1);
    expect(model.days["2026-11-26"]).toEqual({ cycles: 1, seconds: 240, firstTry: 1, graded: 2, hinted: 1 });
  });

  it("records confidence against first-try results and delayed retention, for the local learning panel (10.9)", () => {
    const first = new Date("2026-11-10T10:00:00.000Z");
    const later = new Date("2026-11-20T10:00:00.000Z");
    let state = start(plan([choice("a", "en:a"), choice("b", "en:b")]));
    state = cycleReducer(state, { type: "confidence", value: "sure" });
    state = cycleReducer(pick(state, 0), { type: "next" }); // sure, right first time
    state = cycleReducer(state, { type: "confidence", value: "sure" });
    state = pick(pick(state, 2), 0); // sure, needed a hint
    let model = applyCycleToModel(emptyLearnerModel, state.records, { now: first, day: "2026-11-10", seconds: 120 });
    expect(model.days["2026-11-10"]).toMatchObject({ sure: 2, sureRight: 1, hinted: 1 });
    expect(model.days["2026-11-10"]).not.toHaveProperty("delayed");
    // Ten days later both concepts come back: en:a holds (first try), en:b does not (explanation).
    let again = start(plan([choice("c", "en:a"), choice("d", "en:b")]));
    again = cycleReducer(again, { type: "confidence", value: "unsure" });
    again = cycleReducer(pick(again, 0), { type: "next" });
    again = pick(pick(pick(pick(again, 1), 2), 3), 0);
    model = applyCycleToModel(model, again.records, { now: later, day: "2026-11-20", seconds: 120 });
    expect(model.days["2026-11-20"]).toMatchObject({ unsure: 1, unsureRight: 1, delayed: 2, delayedKept: 1 });
  });
});
