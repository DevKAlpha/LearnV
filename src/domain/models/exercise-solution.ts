import { editDistance, toJamo } from "./answer-check";
import { acceptedAnswers, type ExerciseItem, type Help } from "./exercise";
import type { Draft, ItemCheck } from "./item-check";
import type { TestLanguage } from "./language-test";
import { normalizeTyped } from "./review-deck";

/**
 * The worked solution of an item and the "why" after a correct answer (story 67).
 *
 * A solution is the correct form as text segments, the key part marked, so the screen can show
 * "Forma correcta" with the fix highlighted and play it. `answerDiff` compares the learner's last
 * wrong answer with it word by word (eojeol by eojeol in Korean), so the correction card shows
 * exactly which words to change. `whyOf` picks the short explanation shown after a correct answer:
 * the item's own reason when it has one, the concept's rule otherwise.
 */
export type SolutionPart = { text: string; mark?: "fix" };
export type Solution = {
  /** The whole correct form as plain text: what "Listen to it" plays. */
  text: string;
  /** The same text in segments; joined they give `text`. */
  parts: SolutionPart[];
  /** Spot the error: the wrong word the fix replaces. */
  replaced?: string;
  /** Matching: every pair. */
  pairs?: [string, string][];
  /** The text is a sentence or word in the target language, worth hearing. */
  speakable: boolean;
};

const whole = (text: string, speakable: boolean): Solution => ({ text, parts: [{ text, mark: "fix" }], speakable });

/** A gap in a cloze source: two or more underscores (every authored cloze has exactly one). */
const GAP = /_{2,}/u;

function comparable(text: string, language: TestLanguage): string[] {
  const normal = normalizeTyped(text);
  return language === "ko" ? toJamo(normal.replace(/\s+/gu, "")) : [...normal];
}

/** The accepted answer closest to what the learner wrote, so the correction changes as little as possible. */
export function closestAnswer(response: string, answers: readonly string[], language: TestLanguage): string {
  const first = answers[0] ?? "";
  if (!response.trim() || answers.length < 2) return first;
  const typed = comparable(response, language);
  let best = first;
  let distance = Number.POSITIVE_INFINITY;
  for (const answer of answers) {
    const next = editDistance(typed, comparable(answer, language));
    if (next < distance) { best = answer; distance = next; }
  }
  return best;
}

/**
 * The correct form of an item, or null when there is no single one (describe, produce).
 * `response` picks the accepted answer closest to the learner's; `node` is the dialogue line on screen.
 */
export function solutionOf(item: ExerciseItem, context: { response?: string; node?: string | null } = {}): Solution | null {
  switch (item.kind) {
    case "choice": case "listen-choice": {
      const text = item.options[item.answer]?.text;
      return text ? whole(text, false) : null;
    }
    case "minimal-pair": return whole(item.pair[item.answer], true);
    case "cloze": {
      const answer = closestAnswer(context.response ?? "", item.answers, item.language);
      const source = item.source ?? "";
      const gap = GAP.exec(source);
      if (!gap) return whole(answer, true);
      const before = source.slice(0, gap.index);
      const after = source.slice(gap.index + gap[0].length);
      const parts: SolutionPart[] = [...(before ? [{ text: before }] : []), { text: answer, mark: "fix" as const }, ...(after ? [{ text: after }] : [])];
      return { text: `${before}${answer}${after}`, parts, speakable: true };
    }
    case "transform": case "translate": case "dictation":
      return whole(closestAnswer(context.response ?? "", item.answers, item.language), true);
    case "order": {
      const text = closestAnswer(context.response ?? "", acceptedAnswers(item), item.language);
      return { text, parts: [{ text }], speakable: true };
    }
    case "spot-error": {
      const parts: SolutionPart[] = item.tokens.flatMap((token, index) => {
        const word: SolutionPart = index === item.errorIndex ? { text: item.correction, mark: "fix" } : { text: token };
        return index === 0 ? [word] : [{ text: " " }, word];
      });
      return { text: parts.map((part) => part.text).join(""), parts, replaced: item.tokens[item.errorIndex] ?? "", speakable: true };
    }
    case "match": {
      const text = item.pairs.map(([left, right]) => `${left} = ${right}`).join(" · ");
      return { text, parts: [{ text }], pairs: item.pairs.map(([left, right]) => [left, right]), speakable: false };
    }
    case "dialogue": {
      const node = item.nodes.find((candidate) => candidate.id === context.node) ?? item.nodes[0];
      const good = node?.choices.find((choice) => choice.good);
      return good ? whole(good.text, true) : null;
    }
    case "shadow": return { text: item.model, parts: [{ text: item.model }], speakable: true };
    default: return null;
  }
}

/**
 * What the learner answered, as a sentence comparable with the solution, or null when it is not
 * one (matching, speech). Spot the error: the sentence with the word they picked replaced by
 * their correction, so the comparison shows both the word they changed and the one they missed.
 */
export function responseText(item: ExerciseItem, draft: Draft | null): string | null {
  if (!draft) return null;
  switch (draft.kind) {
    case "option":
      if (item.kind === "choice" || item.kind === "listen-choice") return item.options[draft.index]?.text ?? null;
      return item.kind === "minimal-pair" ? item.pair[draft.index as 0 | 1] ?? null : null;
    case "text": return draft.text.trim() || null;
    case "order": return draft.blocks.join(" ") || null;
    case "spot":
      if (item.kind !== "spot-error" || draft.index === null) return null;
      return item.tokens.map((token, index) => (index === draft.index ? draft.text.trim() || token : token)).join(" ");
    case "reply": return item.kind === "dialogue" ? item.nodes.find((node) => node.id === draft.node)?.choices[draft.choice]?.text ?? null : null;
    default: return null;
  }
}

export type DiffToken = { text: string; state: "same" | "changed" };
export type AnswerDiff = {
  /** The learner's words: "changed" ones are wrong or extra. */
  response: DiffToken[];
  /** The correct words: "changed" ones are what to write instead. */
  expected: DiffToken[];
};

/** Words as written, and their comparable form (case, apostrophes and final punctuation ignored). */
const wordsOf = (text: string) => text.trim().split(/\s+/u).filter(Boolean);
const wordKey = (word: string) => normalizeTyped(word).replace(/^[“"'(¿¡]+|[”"')]+$/gu, "");

/** A word-by-word comparison (longest common subsequence). Korean compares eojeol, as typed. */
export function answerDiff(response: string, expected: string): AnswerDiff {
  const a = wordsOf(response);
  const b = wordsOf(expected);
  const ka = a.map(wordKey);
  const kb = b.map(wordKey);
  const table = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) {
      table[i]![j] = ka[i] === kb[j] ? table[i + 1]![j + 1]! + 1 : Math.max(table[i + 1]![j]!, table[i]![j + 1]!);
    }
  }
  const sameA = new Set<number>();
  const sameB = new Set<number>();
  for (let i = 0, j = 0; i < a.length && j < b.length;) {
    if (ka[i] === kb[j]) { sameA.add(i); sameB.add(j); i++; j++; }
    else if (table[i + 1]![j]! >= table[i]![j + 1]!) i++;
    else j++;
  }
  return {
    response: a.map((text, index) => ({ text, state: sameA.has(index) ? "same" : "changed" })),
    expected: b.map((text, index) => ({ text, state: sameB.has(index) ? "same" : "changed" })),
  };
}

/** Matching: each left item with the learner's choice and the right one. */
export function matchReview(item: ExerciseItem, chosen: Readonly<Record<string, string>>): { left: string; chosen: string; right: string; ok: boolean }[] {
  if (item.kind !== "match") return [];
  return item.pairs.map(([left, right]) => ({ left, chosen: chosen[left] ?? "", right, ok: chosen[left] === right }));
}

/**
 * The short "why" after a correct answer: the reason of the option or reply chosen when the item
 * has one (it speaks about this very sentence), and the concept's rule (the explanation rung).
 */
export function whyOf(item: ExerciseItem, check: Pick<ItemCheck, "reason"> | null): { reason: Help | null; rule: Help | null } {
  const rule = item.ladder.rungs.filter((rung) => rung.kind === "explain").at(-1)?.text ?? null;
  return { reason: check?.reason ?? null, rule };
}

/**
 * The rules of the concepts some items train, in order and without repeats: "why it sounds like
 * this" after a good spoken production (story 67).
 */
export function conceptRules(items: readonly ExerciseItem[], limit = 2): Help[] {
  const seen = new Set<string>();
  const rules: Help[] = [];
  for (const item of items) {
    const rule = whyOf(item, null).rule;
    const key = rule ? JSON.stringify(rule) : "";
    if (!rule || seen.has(key)) continue;
    seen.add(key);
    rules.push(rule);
    if (rules.length === limit) break;
  }
  return rules;
}
