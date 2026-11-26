import type { Diagnosis, Help } from "./exercise";
import { decompose } from "./hangul";
import type { TestLanguage } from "./language-test";
import { normalizeTyped } from "./review-deck";

/**
 * Tolerant checking of typed answers (Phase 10).
 *
 * Accepted without penalty: case, final punctuation, repeated spaces and, in Korean, word spacing
 * (띄어쓰기; noted so the learner sees it). Accepted as a typo, and noted: one slip inside an
 * English word of five or more letters, as long as it is not in the last two letters, where
 * English grammar lives (-s, -ed, -ing, -er). Everything else is wrong. A Korean answer one jamo
 * away, or an English answer one ending away, is wrong but a near miss, which the Socratic ladder
 * uses ("almost: check one letter") instead of the generic first question.
 */
export type CheckNote = "spacing" | "typo" | "punctuation";
export type CheckResult = {
  correct: boolean;
  notes: CheckNote[];
  /** Wrong, but one letter (English) or one jamo (Korean) away from an accepted answer. */
  nearMiss: boolean;
  /** The misconception a known wrong answer reveals, when the item lists it. */
  diagnosis?: Help;
};

/** Damerau–Levenshtein distance (adjacent transpositions count as one edit). */
export function editDistance(a: readonly string[], b: readonly string[]): number {
  const rows = a.length + 1;
  const cols = b.length + 1;
  const d: number[][] = Array.from({ length: rows }, (_, i) => Array.from({ length: cols }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)));
  for (let i = 1; i < rows; i++) {
    for (let j = 1; j < cols; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i]![j] = Math.min(d[i - 1]![j]! + 1, d[i]![j - 1]! + 1, d[i - 1]![j - 1]! + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i]![j] = Math.min(d[i]![j]!, d[i - 2]![j - 2]! + 1);
    }
  }
  return d[a.length]![b.length]!;
}

/** Korean text as a jamo sequence, so 갔어요 and 갔어오 are one edit apart. */
export function toJamo(text: string): string[] {
  return [...text].flatMap((char) => {
    const syllable = decompose(char);
    return syllable ? [syllable.initial, syllable.vowel, ...(syllable.final ? [syllable.final] : [])] : [char];
  });
}

/** One slip in a long English word, away from its grammatical ending. */
function isEnglishTypo(typed: string, expected: string): boolean {
  if (expected.length < 5 || typed === expected) return false;
  const chars = (word: string) => [...word];
  if (editDistance(chars(typed), chars(expected)) !== 1) return false;
  const stem = (word: string) => word.slice(0, -2);
  return stem(typed) !== stem(expected) && typed.slice(-2) === expected.slice(-2);
}

function englishMatch(typed: string, expected: string): "exact" | "typo" | "near" | null {
  if (typed === expected) return "exact";
  const a = typed.split(" ");
  const b = expected.split(" ");
  if (a.length !== b.length) return null;
  let typos = 0;
  let near = 0;
  for (let index = 0; index < a.length; index++) {
    if (a[index] === b[index]) continue;
    if (isEnglishTypo(a[index]!, b[index]!)) typos++;
    else if (editDistance([...a[index]!], [...b[index]!]) <= 2) near++;
    else return null;
  }
  if (near === 0 && typos === 1) return "typo";
  return near + typos === 1 ? "near" : null;
}

function matchesDiagnosis(typed: string, diagnosis: Diagnosis): boolean {
  if (diagnosis.when?.some((answer) => normalizeTyped(answer) === typed)) return true;
  return Boolean(diagnosis.includes && typed.includes(normalizeTyped(diagnosis.includes)));
}

export function checkTyped(input: string, item: { language: TestLanguage; answers: readonly string[]; diagnoses?: readonly Diagnosis[] }): CheckResult {
  const typed = normalizeTyped(input);
  const answers = item.answers.map(normalizeTyped).filter(Boolean);
  if (!typed || answers.length === 0) return { correct: false, notes: [], nearMiss: false };
  if (answers.includes(typed)) return { correct: true, notes: [], nearMiss: false };
  // Commas and semicolons inside the sentence are not what these items grade: accepted, and noted.
  const unpunctuated = (text: string) => text.replace(/\s*[,;:]\s*/gu, " ").replace(/\s+/gu, " ").trim();
  if (answers.some((answer) => unpunctuated(answer) === unpunctuated(typed))) return { correct: true, notes: ["punctuation"], nearMiss: false };

  if (item.language === "ko") {
    const compact = (text: string) => text.replace(/\s+/gu, "");
    if (answers.some((answer) => compact(answer) === compact(typed))) return { correct: true, notes: ["spacing"], nearMiss: false };
  } else {
    if (answers.some((answer) => englishMatch(typed, answer) === "typo")) return { correct: true, notes: ["typo"], nearMiss: false };
  }

  const diagnosis = item.diagnoses?.find((candidate) => matchesDiagnosis(typed, candidate))?.why;
  const nearMiss = item.language === "ko"
    ? answers.some((answer) => editDistance(toJamo(typed.replace(/\s+/gu, "")), toJamo(answer.replace(/\s+/gu, ""))) === 1)
    : answers.some((answer) => englishMatch(typed, answer) === "near");
  return { correct: false, notes: [], nearMiss, ...(diagnosis ? { diagnosis } : {}) };
}

/** Required chunks missing from a production, compared after normalisation (and without spaces in Korean). */
export function missingChunks(text: string, chunks: readonly string[], language: TestLanguage): string[] {
  const prepare = (value: string) => {
    const normal = normalizeTyped(value);
    return language === "ko" ? normal.replace(/\s+/gu, "") : ` ${normal.replace(/[.,;:!?]/gu, " ").replace(/\s+/gu, " ")} `;
  };
  const haystack = prepare(text);
  return chunks.filter((chunk) => {
    const needle = prepare(chunk);
    return !haystack.includes(language === "ko" ? needle : needle.trimEnd());
  });
}

/** Blocks in one accepted order; identical blocks may swap places. */
export function isOrderAccepted(blocks: readonly string[], item: { tokens: readonly string[]; alternatives?: readonly (readonly string[])[] }): boolean {
  return [item.tokens, ...(item.alternatives ?? [])].some((tokens) => tokens.length === blocks.length && tokens.every((token, index) => token === blocks[index]));
}

/** Matching: every left item paired with its own right item. */
export function isMatchCorrect(chosen: Readonly<Record<string, string>>, pairs: readonly (readonly [string, string])[]): boolean {
  return pairs.every(([left, right]) => chosen[left] === right);
}
