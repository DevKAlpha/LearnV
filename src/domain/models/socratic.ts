import type { ExerciseItem, Help, Rung } from "./exercise";
import { seededRandom } from "./random";

/**
 * The Socratic ladder of one item (story 63, docs/LEARNING-METHOD.md).
 *
 * A wrong answer opens the next rung: a question aimed at the misconception, a contrast, a
 * narrowing step, and only at the end the explanation. The solution is shown only after a miss
 * that comes after the explanation (story 67, owner decision 2026-12-10): the worked correction.
 * Even then the learner still produces the answer, so the item ends in retrieval.
 *
 * Scoring:  first try 1 · with hints 0.5 · after the explanation 0.
 * Evidence for the learner model:  first try 1 · one hint 0.6 · more hints 0.3 · after the explanation 0.
 */
export type ItemProgress = {
  /** Answers given so far. */
  attempts: number;
  /** Rungs shown so far (0 until the first wrong answer). */
  rungsShown: number;
  /** Index of the first wrong option chosen, for the option-specific first question. */
  firstWrongOption: number | null;
  /** A typed answer's diagnosis or near miss replaces the generic first question. */
  firstDiagnosis: Help | null;
  solved: boolean;
  /**
   * The worked solution is on screen: a miss after the explanation (story 67). Optional because
   * cycles saved before it have no such field; read it with `isRevealed`.
   */
  revealed?: boolean;
};

export type ItemOutcome = "first-try" | "assisted" | "after-explanation";

export const startItem = (): ItemProgress => ({ attempts: 0, rungsShown: 0, firstWrongOption: null, firstDiagnosis: null, solved: false, revealed: false });

const NEAR_MISS: Help = { es: "Casi: revisa una sola letra o terminación. ¿Cuál cambiarías?", en: "Almost: check one letter or ending. Which would you change?", ko: "거의 맞았어요. 글자나 어미 하나를 다시 보세요. 무엇을 바꾸겠어요?" };

/**
 * The rungs this learner will see, in order. An option-specific question (or a diagnosis of the
 * typed answer) replaces the generic first question; the explanation always comes last.
 */
export function ladderFor(item: ExerciseItem, progress: Pick<ItemProgress, "firstWrongOption" | "firstDiagnosis">): Rung[] {
  const rungs = item.ladder.rungs;
  const explain = rungs.filter((rung) => rung.kind === "explain").slice(-1);
  const middle = rungs.filter((rung) => rung.kind !== "explain");
  const specific = progress.firstDiagnosis ?? (progress.firstWrongOption !== null ? item.ladder.byOption?.[progress.firstWrongOption] : undefined);
  const head: Rung[] = specific ? [{ kind: "question", text: specific }] : [];
  const rest = specific ? middle.filter((rung) => rung.kind !== "question") : middle;
  return [...head, ...rest, ...explain];
}

/**
 * Records one answer. Wrong answers reveal the next rung (up to the explanation); a correct answer
 * solves the item. `wrongOption` and `diagnosis` only matter on the first wrong answer.
 */
export function answerItem(
  item: ExerciseItem,
  progress: ItemProgress,
  correct: boolean,
  detail: { wrongOption?: number; diagnosis?: Help; nearMiss?: boolean } = {},
): ItemProgress {
  if (progress.solved) return progress;
  const attempts = progress.attempts + 1;
  if (correct) return { ...progress, attempts, solved: true };
  const firstWrong = progress.rungsShown === 0;
  const next: ItemProgress = {
    ...progress,
    attempts,
    // Missing again with the explanation already on screen: show how it is done (story 67).
    revealed: isRevealed(progress) || isExplained(item, progress),
    firstWrongOption: firstWrong && detail.wrongOption !== undefined ? detail.wrongOption : progress.firstWrongOption,
    firstDiagnosis: firstWrong ? (detail.diagnosis ?? (detail.nearMiss ? NEAR_MISS : null)) : progress.firstDiagnosis,
  };
  return { ...next, rungsShown: Math.min(progress.rungsShown + 1, ladderFor(item, next).length) };
}

/** The rung on screen after the latest wrong answer, or null before any. */
export function currentRung(item: ExerciseItem, progress: ItemProgress): Rung | null {
  if (progress.rungsShown === 0) return null;
  return ladderFor(item, progress)[progress.rungsShown - 1] ?? null;
}

/** Choice options removed by every narrowing rung shown so far. */
export function removedOptions(item: ExerciseItem, progress: ItemProgress): number[] {
  const shown = ladderFor(item, progress).slice(0, progress.rungsShown);
  return [...new Set(shown.flatMap((rung) => (rung.kind === "narrow" ? rung.remove ?? [] : [])))];
}

/** Whether the worked solution is on screen: a miss after the explanation (story 67). */
export function isRevealed(progress: ItemProgress): boolean {
  return progress.revealed === true;
}

export function isExplained(item: ExerciseItem, progress: ItemProgress): boolean {
  const ladder = ladderFor(item, progress);
  return progress.rungsShown > 0 && ladder[progress.rungsShown - 1]?.kind === "explain";
}

export function itemOutcome(item: ExerciseItem, progress: ItemProgress): ItemOutcome | null {
  if (!progress.solved) return null;
  if (progress.rungsShown === 0) return "first-try";
  return isExplained(item, progress) ? "after-explanation" : "assisted";
}

/** Points toward the stage score. */
export function outcomeScore(outcome: ItemOutcome | null): number {
  return outcome === "first-try" ? 1 : outcome === "assisted" ? 0.5 : 0;
}

/** Evidence for the learner model (0–1): hints lower it step by step. */
export function outcomeEvidence(outcome: ItemOutcome | null, rungsShown: number): number {
  if (outcome === "first-try") return 1;
  if (outcome === "assisted") return rungsShown <= 1 ? 0.6 : 0.3;
  return 0;
}

/**
 * Whether to ask "why does it work?" after a correct answer: about one in four, more often for a
 * concept seen fewer than three times, always when the learner said they were unsure. Seeded, so a
 * replay of the same session asks the same items.
 */
export function shouldAskWhy(item: ExerciseItem, seed: number, options: { conceptSeen: number; unsure: boolean }): boolean {
  if (!item.why) return false;
  if (options.unsure) return true;
  const chance = options.conceptSeen < 3 ? 0.5 : 0.25;
  let hash = seed >>> 0;
  for (const char of item.id) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619) >>> 0;
  return seededRandom(hash || 1)() < chance;
}
