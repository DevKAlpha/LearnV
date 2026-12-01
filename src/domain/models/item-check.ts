import { checkTyped, isMatchCorrect, isOrderAccepted, missingChunks, type CheckNote } from "./answer-check";
import type { ExerciseItem, Help } from "./exercise";
import { meetsWritingRequirements } from "./language-test";

/**
 * What the learner has entered for one item, before pressing "Check" (Phase 10.2).
 * Every exercise component edits one of these; `checkAnswer` grades it.
 */
export type Draft =
  | { kind: "option"; index: number }
  | { kind: "text"; text: string }
  | { kind: "order"; blocks: string[] }
  | { kind: "match"; chosen: Record<string, string> }
  | { kind: "spot"; index: number | null; text: string }
  | { kind: "reply"; node: string; choice: number }
  /** Shadowing: the share of model key words recognised, or null without speech recognition. */
  | { kind: "speech"; keywordShare: number | null };

export type ItemCheck = {
  correct: boolean;
  notes: CheckNote[];
  /** Choice items: the wrong option chosen, so the ladder can aim at its misconception. */
  wrongOption?: number;
  diagnosis?: Help;
  nearMiss?: boolean;
  /** Dialogue: a good reply that leads to another line, so the item goes on. */
  next?: string;
  /** Describe and produce: required chunks still missing. */
  missing?: string[];
  /** Shadowing without speech recognition: done, but self-assessed and not graded. */
  selfAssessed?: boolean;
  /** Reason of the chosen option or reply, shown once the item is solved. */
  reason?: Help;
};

/** Share of recognised model key words that counts as a shadowing success. */
export const SHADOW_KEYWORD_SHARE = 0.5;

const words = (text: string) => text.trim().split(/\s+/u).filter(Boolean).length;

/**
 * The learner's answer as text: what a review card shows as the wrong option (Phase 10.4).
 * Undefined for answers that are not a sentence or a word (matching, speech).
 */
export function draftText(item: ExerciseItem, draft: Draft): string | undefined {
  switch (draft.kind) {
    case "option":
      if (item.kind === "choice" || item.kind === "listen-choice") return item.options[draft.index]?.text;
      return item.kind === "minimal-pair" ? item.pair[draft.index as 0 | 1] : undefined;
    case "text": return draft.text;
    case "order": return draft.blocks.join(" ");
    // The card made from a spot-the-error item asks for the corrected word: keep the learner's
    // correction when they found the word, the original mistake otherwise.
    case "spot": return item.kind === "spot-error" ? (draft.index === item.errorIndex ? draft.text : item.tokens[item.errorIndex]) : undefined;
    case "reply": return item.kind === "dialogue" ? item.nodes.find((node) => node.id === draft.node)?.choices[draft.choice]?.text : undefined;
    default: return undefined;
  }
}

/** Whether the draft can be checked: something chosen, typed or arranged. */
export function isDraftReady(item: ExerciseItem, draft: Draft | null): boolean {
  if (!draft) return false;
  switch (draft.kind) {
    case "option": return draft.index >= 0;
    case "text": return draft.text.trim().length > 0;
    case "order": return item.kind === "order" && draft.blocks.length === item.tokens.length;
    case "match": return item.kind === "match" && item.pairs.every(([left]) => Boolean(draft.chosen[left]));
    case "spot": return draft.index !== null && (item.kind !== "spot-error" || draft.text.trim().length > 0);
    case "reply": return draft.choice >= 0;
    case "speech": return true;
  }
}

export function checkAnswer(item: ExerciseItem, draft: Draft): ItemCheck {
  const wrong: ItemCheck = { correct: false, notes: [] };
  switch (item.kind) {
    case "choice": case "listen-choice": {
      if (draft.kind !== "option") return wrong;
      const correct = draft.index === item.answer;
      const reason = item.options[draft.index]?.reason;
      return { correct, notes: [], ...(correct ? {} : { wrongOption: draft.index }), ...(reason ? { reason } : {}) };
    }
    case "minimal-pair":
      return draft.kind === "option" ? { correct: draft.index === item.answer, notes: [], ...(draft.index === item.answer ? {} : { wrongOption: draft.index }) } : wrong;
    case "cloze": case "transform": case "translate": case "dictation": {
      if (draft.kind !== "text") return wrong;
      const result = checkTyped(draft.text, { language: item.language, answers: item.answers, ...(item.diagnoses ? { diagnoses: item.diagnoses } : {}) });
      return { correct: result.correct, notes: result.notes, nearMiss: result.nearMiss, ...(result.diagnosis ? { diagnosis: result.diagnosis } : {}) };
    }
    case "order":
      return draft.kind === "order" ? { correct: isOrderAccepted(draft.blocks, item), notes: [] } : wrong;
    case "match":
      return draft.kind === "match" ? { correct: isMatchCorrect(draft.chosen, item.pairs), notes: [] } : wrong;
    case "spot-error": {
      if (draft.kind !== "spot" || draft.index === null) return wrong;
      if (draft.index !== item.errorIndex) return wrong;
      const result = checkTyped(draft.text, { language: item.language, answers: [item.correction] });
      return { correct: result.correct, notes: result.notes, nearMiss: result.nearMiss };
    }
    case "describe": {
      if (draft.kind !== "text") return wrong;
      const missing = missingChunks(draft.text, item.chunks, item.language);
      return { correct: missing.length === 0 && words(draft.text) >= item.minWords, notes: [], missing };
    }
    case "produce": {
      if (draft.kind !== "text") return wrong;
      const missing = missingChunks(draft.text, item.chunks ?? [], item.language);
      return { correct: missing.length === 0 && meetsWritingRequirements(item.language, item.task, draft.text), notes: [], missing };
    }
    case "dialogue": {
      if (draft.kind !== "reply") return wrong;
      const choice = item.nodes.find((node) => node.id === draft.node)?.choices[draft.choice];
      if (!choice) return wrong;
      if (!choice.good) return { correct: false, notes: [], reason: choice.reason };
      return choice.next ? { correct: false, notes: [], next: choice.next, reason: choice.reason } : { correct: true, notes: [], reason: choice.reason };
    }
    case "shadow": {
      if (draft.kind !== "speech") return wrong;
      if (draft.keywordShare === null) return { correct: true, notes: [], selfAssessed: true };
      return { correct: draft.keywordShare >= SHADOW_KEYWORD_SHARE, notes: [] };
    }
  }
}
