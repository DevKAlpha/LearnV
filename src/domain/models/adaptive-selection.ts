import { kindTier, type ExerciseItem, type Rung } from "./exercise";
import { predictSuccess, type LearnerModel } from "./learner-model";
import { seededRandom, shuffle } from "./random";
import { interleave } from "./srs";

/**
 * Item selection for a cycle (Phase 10). Replaces `getAttemptQuestions`, which showed a learner
 * the whole stage bank by the second attempt.
 *
 * - Desirable difficulty: items whose predicted first-try success is near 0.85 come first; the
 *   0.75–0.92 window is preferred (the "85 % rule" as a guide, not a law).
 * - Variety: items seen in the latest attempts wait while others remain, and no single concept
 *   fills more than half a session.
 * - Interleaving: consecutive items rarely share a concept.
 * - Determinism: one seed per stage, attempt and day, so a reload shows the same session.
 */
export const TARGET_SUCCESS = 0.85;
export const SUCCESS_WINDOW: readonly [number, number] = [0.75, 0.92];
const DAY_MS = 86_400_000;

export type FormatTier = 0 | 1 | 2;

export type SelectOptions = {
  count: number;
  seed: number;
  now: Date;
  /** Items to keep back while enough others remain (e.g. those of the latest attempts). */
  exclude?: ReadonlySet<string>;
  /** Preferred format tier from the in-session staircase. */
  tier?: FormatTier;
};

/** 32-bit FNV-1a of the stage, attempt and day: the seed of one session. */
export function sessionSeed(stageId: string, attempt: number, day: string): number {
  let hash = 0x811c9dc5;
  for (const char of `${stageId}|${attempt}|${day}`) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619) >>> 0;
  return hash || 1;
}

/** The `limit` items of a pool the learner met most recently. */
export function recentlySeen(pool: readonly ExerciseItem[], model: LearnerModel, limit: number): Set<string> {
  return new Set(pool
    .filter((item) => model.items[item.id])
    .sort((a, b) => model.items[b.id]!.lastSeen.localeCompare(model.items[a.id]!.lastSeen))
    .slice(0, Math.max(0, limit))
    .map((item) => item.id));
}

function score(item: ExerciseItem, model: LearnerModel, options: SelectOptions, jitter: number): number {
  const p = predictSuccess(model, item);
  const [low, high] = SUCCESS_WINDOW;
  let value = Math.abs(p - TARGET_SUCCESS) + (p < low || p > high ? 0.2 : 0);
  const seen = model.items[item.id];
  if (seen && options.now.getTime() - Date.parse(seen.lastSeen) < DAY_MS) value += 0.15;
  if (options.tier !== undefined) value += 0.1 * Math.abs(kindTier(item.kind) - options.tier);
  return value + jitter * 0.05;
}

export function selectItems(pool: readonly ExerciseItem[], model: LearnerModel, options: SelectOptions): ExerciseItem[] {
  const random = seededRandom(options.seed);
  const exclude = options.exclude ?? new Set<string>();
  const fresh = pool.filter((item) => !exclude.has(item.id));
  // Kept-back items return only when the pool runs short, least recently seen first.
  const heldBack = pool.filter((item) => exclude.has(item.id))
    .sort((a, b) => (model.items[a.id]?.lastSeen ?? "").localeCompare(model.items[b.id]?.lastSeen ?? ""));
  const ranked = fresh
    .map((item) => ({ item, value: score(item, model, options, random()) }))
    .sort((a, b) => a.value - b.value)
    .map(({ item }) => item);

  // Not repeating items matters more than concept variety: fresh items within the concept cap,
  // then the remaining fresh items, and kept-back items only if the session is still short.
  const perConcept = Math.max(1, Math.ceil(options.count / 2));
  const used = new Map<string, number>();
  const picked: ExerciseItem[] = [];
  for (const item of ranked) {
    if (picked.length >= options.count) break;
    const concept = item.concepts[0] ?? item.skill;
    if ((used.get(concept) ?? 0) >= perConcept) continue;
    used.set(concept, (used.get(concept) ?? 0) + 1);
    picked.push(item);
  }
  for (const item of [...ranked, ...heldBack]) {
    if (picked.length >= options.count) break;
    if (!picked.includes(item)) picked.push(item);
  }
  return interleave(picked, (item) => item.concepts[0] ?? item.skill).map((item) => shuffleOptions(item, random));
}

/**
 * Shuffles a choice item's options, keeping its answer, option-specific questions and narrowing
 * steps pointing at the same options.
 */
export function shuffleOptions(item: ExerciseItem, random: () => number): ExerciseItem {
  if (item.kind !== "choice" && item.kind !== "listen-choice") return item;
  const order = shuffle(item.options.map((_, index) => index), random);
  const newIndex = new Map(order.map((oldIndex, index) => [oldIndex, index]));
  const remap = (index: number) => newIndex.get(index) ?? index;
  const rungs: Rung[] = item.ladder.rungs.map((rung) => (rung.kind === "narrow" && rung.remove ? { ...rung, remove: rung.remove.map(remap) } : rung));
  const byOption = item.ladder.byOption
    ? Object.fromEntries(Object.entries(item.ladder.byOption).map(([index, help]) => [remap(Number(index)), help]))
    : undefined;
  return {
    ...item,
    options: order.map((oldIndex) => item.options[oldIndex]!),
    answer: remap(item.answer),
    ladder: { ...item.ladder, rungs, ...(byOption ? { byOption } : {}) },
  };
}

/**
 * The in-session staircase: two misses in a row step the format down (produce, arrange,
 * recognise); three first-try successes in a row step it up.
 */
export function adjustTier(tier: FormatTier, recentFirstTry: readonly boolean[]): FormatTier {
  const last = (n: number) => recentFirstTry.slice(-n);
  if (recentFirstTry.length >= 2 && last(2).every((ok) => !ok)) return Math.max(0, tier - 1) as FormatTier;
  if (recentFirstTry.length >= 3 && last(3).every(Boolean)) return Math.min(2, tier + 1) as FormatTier;
  return tier;
}
