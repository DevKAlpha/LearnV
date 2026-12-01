import type { ItemRecord } from "./cycle-session";
import { helpText, type Help } from "./exercise";
import { normalizeTyped, type Localized, type MistakeSource } from "./review-deck";

/**
 * A practice item the learner needed help with, as a review card (Phase 10.4). The card keeps the
 * item's review mode, its Socratic questions as hints, the why of every option and its concepts.
 * It always carries two options, the right answer and the learner's own wrong one, so clients
 * older than 10.4 can still read it as a choice card.
 */
const localized = (help: Help | undefined): Localized => ({ es: help?.es ?? help?.en ?? "", en: help?.en ?? help?.es ?? "" });

/** The right answer and a wrong one in a stable order, so the right one is not always first. */
function twoOptions(id: string, right: string, wrong: string): { options: string[]; correctIndex: number } {
  let hash = 0;
  for (const char of id) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return hash % 2 ? { options: [wrong, right], correctIndex: 1 } : { options: [right, wrong], correctIndex: 0 };
}

export function mistakeSource(record: ItemRecord): MistakeSource | null {
  const { item } = record;
  const explain = item.ladder.rungs.filter((rung) => rung.kind === "explain").at(-1);
  const note = explain ? localized(explain.text) : undefined;
  const hints = item.ladder.rungs.filter((rung) => rung.kind === "question" || rung.kind === "contrast").slice(0, 3).map((rung) => localized(rung.text));
  const prompt = helpText(item.prompt, item.language);
  const base = {
    questionId: item.id,
    language: item.language,
    explanation: note?.es ?? "",
    ...(note ? { note } : {}),
    ...(hints.length ? { hints } : {}),
    concepts: item.concepts,
    kind: item.kind,
  };
  /** The learner's own wrong answer, or a known one, as the second option. */
  const wrongFor = (answer: string, known: readonly string[] = []) =>
    [...record.wrong, ...known].find((candidate) => candidate.trim() && normalizeTyped(candidate) !== normalizeTyped(answer));
  const typed = (exercise: "cloze" | "dictation" | "order", answer: string, accept: string[], extra: Partial<MistakeSource>, known: readonly string[] = []): MistakeSource | null => {
    const wrong = wrongFor(answer, known);
    if (!wrong) return null;
    return { ...base, exercise, prompt, answer, ...(accept.length ? { accept } : {}), meaning: localized(item.prompt), ...twoOptions(item.id, answer, wrong), ...extra };
  };

  switch (item.kind) {
    case "choice": case "listen-choice":
      return {
        ...base, prompt,
        ...(item.passage ? { passage: item.passage } : {}),
        ...(item.audio ? { audio: item.audio } : {}),
        options: item.options.map((option) => option.text),
        correctIndex: item.answer,
        reasons: item.options.map((option) => localized(option.reason)),
      };
    case "minimal-pair":
      return { ...base, prompt, audio: item.pair[item.answer], options: [...item.pair], correctIndex: item.answer };
    case "cloze": case "transform": case "translate": {
      const [answer, ...accept] = item.answers;
      if (!answer) return null;
      const known = item.diagnoses?.flatMap((diagnosis) => diagnosis.when ?? []) ?? [];
      return typed("cloze", answer, accept, { prompt: item.source ?? prompt, ...(item.audio ? { audio: item.audio } : {}) }, known);
    }
    case "dictation": {
      const [answer, ...accept] = item.answers;
      if (!answer || !item.audio) return null;
      return typed("dictation", answer, accept, { audio: item.audio });
    }
    case "order": {
      const answer = item.tokens.join(" ");
      return typed("order", answer, (item.alternatives ?? []).map((tokens) => tokens.join(" ")), { tokens: item.tokens }, [[...item.tokens].reverse().join(" ")]);
    }
    case "spot-error": {
      const gap = item.tokens.map((token, index) => (index === item.errorIndex ? "___" : token)).join(" ");
      return typed("cloze", item.correction, [], { prompt: gap }, [item.tokens[item.errorIndex] ?? ""]);
    }
    default:
      return null;
  }
}
