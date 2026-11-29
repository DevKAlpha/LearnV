import type { ExerciseItem, ExerciseKind, ItemLevel } from "./exercise";
import { normalizeCard, newCard, retrievability, review, type CardState, type Rating } from "./srs";

/**
 * Learner model per concept (Phase 10, docs/LEARNING-METHOD.md).
 *
 * Ability: a light Elo / one-parameter IRT. The chance of answering an item right is
 * p = σ(θ − b), where θ is the learner's ability on the item's concepts and b the item's
 * difficulty (its level, plus a step for formats that ask to produce instead of recognise).
 * Each answer moves θ by K·(evidence − p); K starts at 0.4 and settles near 0.1 as evidence grows.
 *
 * Memory: one FSRS card per concept, reviewed once per cycle with the worst outcome of that cycle.
 * Its retrievability says what is fading, so it comes back in the next warm-up.
 *
 * Stored under `learnv-learner-model-v1` and synced; `normalizeLearnerModel` validates and caps it.
 */
export type ConceptTrace = {
  theta: number;
  /** Answers recorded for this concept. */
  n: number;
  /** Last ten answers, oldest first: "1" first try, "0" anything else. */
  recent: string;
  lastSeen: string;
  memory: CardState;
};

export type ItemTrace = { seen: number; lastSeen: string; /** 2 first try · 1 assisted · 0 not solved alone */ last: 0 | 1 | 2 };
export type DayStats = {
  cycles: number;
  seconds: number;
  firstTry: number;
  graded: number;
  /**
   * Phase 10.9, for the local "how you learn" panel (absent in older data, read as 0):
   * graded items solved with a hint or the explanation; answers said "sure" and "unsure", and how
   * many of each were right first time; concept reviews six days or more after the previous one,
   * and how many of those were remembered (rated good or easy).
   */
  hinted?: number;
  sure?: number;
  sureRight?: number;
  unsure?: number;
  unsureRight?: number;
  delayed?: number;
  delayedKept?: number;
};
const DAY_FIELDS = ["cycles", "seconds", "firstTry", "graded", "hinted", "sure", "sureRight", "unsure", "unsureRight", "delayed", "delayedKept"] as const;
const DAY_LIMITS: Record<(typeof DAY_FIELDS)[number], number> = {
  cycles: 10_000, seconds: 86_400, firstTry: 100_000, graded: 100_000, hinted: 100_000,
  sure: 100_000, sureRight: 100_000, unsure: 100_000, unsureRight: 100_000, delayed: 100_000, delayedKept: 100_000,
};

export type LearnerModel = {
  version: 1;
  concepts: Record<string, ConceptTrace>;
  items: Record<string, ItemTrace>;
  days: Record<string, DayStats>;
};

export const MAX_ITEMS = 1_500;
export const MAX_DAYS = 60;
const THETA_LIMIT = 4;
const DAY_MS = 86_400_000;

export const emptyLearnerModel: LearnerModel = { version: 1, concepts: {}, items: {}, days: {} };

const KIND_STEP: Record<ExerciseKind, number> = {
  "choice": 0, "listen-choice": 0, "minimal-pair": 0, "match": 0,
  "order": 0.25, "spot-error": 0.25, "dialogue": 0.25,
  "cloze": 0.5, "dictation": 0.5, "transform": 0.5,
  "translate": 0.75,
  "describe": 1, "shadow": 1, "produce": 1,
};

const sigmoid = (value: number) => 1 / (1 + Math.exp(-value));
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/** Item difficulty on the ability scale: level 3 recognition is 0. */
export function itemDifficulty(level: ItemLevel, kind: ExerciseKind): number {
  return (level - 3) + KIND_STEP[kind];
}

/** Ability on an item: the mean θ of its concepts (an unseen concept starts at 0). */
export function abilityFor(model: LearnerModel, concepts: readonly string[]): number {
  if (concepts.length === 0) return 0;
  return concepts.reduce((total, concept) => total + (model.concepts[concept]?.theta ?? 0), 0) / concepts.length;
}

/** Predicted chance of a first-try success. */
export function predictSuccess(model: LearnerModel, item: Pick<ExerciseItem, "concepts" | "level" | "kind">): number {
  return sigmoid(abilityFor(model, item.concepts) - itemDifficulty(item.level, item.kind));
}

const learningRate = (n: number) => 0.1 + 0.3 * Math.exp(-n / 8);

/**
 * Records one answered item. `evidence` comes from the Socratic outcome (1, 0.6, 0.3 or 0).
 * Every concept of the item moves against the item's difficulty.
 */
export function recordAnswer(model: LearnerModel, item: Pick<ExerciseItem, "id" | "concepts" | "level" | "kind">, evidence: number, now: Date): LearnerModel {
  const at = now.toISOString();
  const b = itemDifficulty(item.level, item.kind);
  const concepts = { ...model.concepts };
  for (const id of item.concepts) {
    const trace = concepts[id] ?? { theta: 0, n: 0, recent: "", lastSeen: at, memory: newCard(id, now) };
    const p = sigmoid(trace.theta - b);
    concepts[id] = {
      ...trace,
      theta: clamp(trace.theta + learningRate(trace.n) * (clamp(evidence, 0, 1) - p), -THETA_LIMIT, THETA_LIMIT),
      n: trace.n + 1,
      recent: `${trace.recent}${evidence >= 1 ? "1" : "0"}`.slice(-10),
      lastSeen: at,
    };
  }
  const previous = model.items[item.id];
  const last: ItemTrace["last"] = evidence >= 1 ? 2 : evidence > 0 ? 1 : 0;
  return { ...model, concepts, items: { ...model.items, [item.id]: { seen: (previous?.seen ?? 0) + 1, lastSeen: at, last } } };
}

/** FSRS rating of a concept from its worst outcome in a cycle. */
export function conceptRating(worstEvidence: number): Rating {
  return worstEvidence >= 1 ? 3 : worstEvidence > 0 ? 2 : 1;
}

/** Closes a cycle: one FSRS review per concept trained in it. */
export function reviewConcepts(model: LearnerModel, ratings: Readonly<Record<string, Rating>>, now: Date): LearnerModel {
  const concepts = { ...model.concepts };
  for (const [id, rating] of Object.entries(ratings)) {
    const trace = concepts[id];
    if (trace) concepts[id] = { ...trace, memory: review(trace.memory, rating, now) };
  }
  return { ...model, concepts };
}

/** Recall probability of a concept today, or null while it has never been reviewed. */
export function conceptRetrievability(trace: ConceptTrace, now: Date): number | null {
  if (trace.memory.reps === 0 || !trace.memory.lastReview) return null;
  return retrievability((now.getTime() - Date.parse(trace.memory.lastReview)) / DAY_MS, trace.memory.stability);
}

/** Concepts whose recall has dropped below `threshold`, most faded first. */
export function fadingConcepts(model: LearnerModel, now: Date, threshold = 0.8): string[] {
  return Object.entries(model.concepts)
    .map(([id, trace]) => [id, conceptRetrievability(trace, now)] as const)
    .filter((entry): entry is readonly [string, number] => entry[1] !== null && entry[1] < threshold)
    .sort((a, b) => a[1] - b[1])
    .map(([id]) => id);
}

export type ConceptState = "mastered" | "fading" | "learning" | "new";

/** Share of first-try successes among the last (up to ten) answers. */
export function recentAccuracy(trace: Pick<ConceptTrace, "recent">): number {
  return trace.recent.length ? [...trace.recent].filter((answer) => answer === "1").length / trace.recent.length : 0;
}

/**
 * Mastered: at least 8 of the last 10 answers right first time (with 6 answers or more) and well
 * remembered (R ≥ 0.9). This is the evidence the mastery map shows. θ only ranks items: after a
 * long run of successes the Elo estimate approaches its bound slowly, so it would call mastery late.
 */
export function conceptState(trace: ConceptTrace | undefined, now: Date): ConceptState {
  if (!trace || trace.n === 0) return "new";
  const recall = conceptRetrievability(trace, now);
  if (recall !== null && recall < 0.8) return "fading";
  return trace.recent.length >= 6 && recentAccuracy(trace) >= 0.8 && (recall ?? 0) >= 0.9 ? "mastered" : "learning";
}

/** Adds a finished cycle to today's totals (local date key, e.g. "2026-11-25"). */
export function recordCycle(model: LearnerModel, day: string, delta: Partial<DayStats>): LearnerModel {
  const current: DayStats = model.days[day] ?? { cycles: 0, seconds: 0, firstTry: 0, graded: 0 };
  const add = (key: keyof DayStats) => (current[key] ?? 0) + Math.max(0, Math.round(delta[key] ?? 0));
  // The four base totals always; a Phase 10.9 count only once it is above zero.
  const stats = Object.fromEntries(DAY_FIELDS.map((key, index) => [key, add(key), index < 4] as const)
    .filter(([, value, base]) => base || value > 0).map(([key, value]) => [key, value])) as DayStats;
  return { ...model, days: { ...model.days, [day]: stats } };
}

/** Concept and item ids: no dots, because sync merges by dotted path (sync-merge.ts). */
const ID = /^[\w:-]{1,120}$/u;
const ISO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z$/u;
const DAY = /^\d{4}-\d{2}-\d{2}$/u;
const record = (value: unknown): Record<string, unknown> | null => (typeof value === "object" && value !== null && !Array.isArray(value) ? value as Record<string, unknown> : null);
const count = (value: unknown, max: number) => (typeof value === "number" && Number.isFinite(value) && value >= 0 ? Math.min(max, Math.floor(value)) : 0);

function normalizeConcept(id: string, raw: unknown): ConceptTrace | null {
  const trace = record(raw);
  if (!trace || typeof trace.theta !== "number" || !Number.isFinite(trace.theta)) return null;
  if (typeof trace.lastSeen !== "string" || !ISO.test(trace.lastSeen)) return null;
  const memory = normalizeCard(trace.memory);
  if (!memory || memory.id !== id) return null;
  return {
    theta: clamp(trace.theta, -THETA_LIMIT, THETA_LIMIT),
    n: count(trace.n, 1_000_000),
    recent: typeof trace.recent === "string" ? trace.recent.replace(/[^01]/gu, "").slice(-10) : "",
    lastSeen: trace.lastSeen,
    memory,
  };
}

function normalizeItem(raw: unknown): ItemTrace | null {
  const trace = record(raw);
  if (!trace || typeof trace.lastSeen !== "string" || !ISO.test(trace.lastSeen)) return null;
  const last = trace.last === 2 || trace.last === 1 ? trace.last : 0;
  return { seen: Math.max(1, count(trace.seen, 1_000_000)), lastSeen: trace.lastSeen, last };
}

/** Validates a stored model; keeps the 1,500 most recent items and the 60 most recent days. */
export function normalizeLearnerModel(raw: unknown): LearnerModel {
  const source = record(raw);
  if (!source || source.version !== 1) return emptyLearnerModel;
  const concepts: Record<string, ConceptTrace> = {};
  for (const [id, value] of Object.entries(record(source.concepts) ?? {})) {
    const trace = ID.test(id) ? normalizeConcept(id, value) : null;
    if (trace) concepts[id] = trace;
  }
  const items = Object.entries(record(source.items) ?? {})
    .map(([id, value]) => [id, ID.test(id) ? normalizeItem(value) : null] as const)
    .filter((entry): entry is readonly [string, ItemTrace] => entry[1] !== null)
    .sort((a, b) => b[1].lastSeen.localeCompare(a[1].lastSeen))
    .slice(0, MAX_ITEMS);
  const days = Object.entries(record(source.days) ?? {})
    .filter(([day, value]) => DAY.test(day) && record(value))
    .sort((a, b) => b[0].localeCompare(a[0]))
    .slice(0, MAX_DAYS)
    .map(([day, value]) => {
      const stats = record(value)!;
      // The four base totals always; the Phase 10.9 counts only when present, so older days stay as they were.
      const fields = DAY_FIELDS.filter((key, index) => index < 4 || stats[key] !== undefined);
      return [day, Object.fromEntries(fields.map((key) => [key, count(stats[key], DAY_LIMITS[key])])) as DayStats] as const;
    });
  return { version: 1, concepts, items: Object.fromEntries(items), days: Object.fromEntries(days) };
}
