import type { ProductionTask, TestLanguage, TestQuestion, TestSkill } from "./language-test";

/**
 * Exercise items of the Phase 10 practice cycle (docs/LEARNING-METHOD.md).
 *
 * One discriminated union for every activity kind. Every item carries the concepts it trains
 * (for the learner model), a level from 1 to 5, a Socratic ladder (hints that lead to the answer
 * without giving it) and, for choices, a reason for every option. Legacy multiple-choice
 * questions keep working through `fromLegacyQuestion`.
 */
export type HelpLocale = "es" | "en" | "ko";
/** Help text by interface language; at least one entry. Spanish is the reference language. */
export type Help = Partial<Record<HelpLocale, string>>;
export type ItemLevel = 1 | 2 | 3 | 4 | 5;

/** A ladder step. The last rung is always the explanation. */
export type Rung =
  | { kind: "question"; text: Help }
  | { kind: "contrast"; text: Help }
  | { kind: "narrow"; text: Help; /** Choice items: wrong options this step removes. */ remove?: number[] }
  | { kind: "explain"; text: Help };

export type SocraticLadder = {
  /** First question for a wrong option, aimed at that option's misconception (by option index). */
  byOption?: Partial<Record<number, Help>>;
  rungs: Rung[];
};

/** A typed answer that reveals a known misconception, matched after normalisation. */
export type Diagnosis = { when?: string[]; includes?: string; why: Help };

export type DialogueChoice = { text: string; next: string | null; good: boolean; reason: Help };
export type DialogueNode = { id: string; speaker: string; line: string; choices: DialogueChoice[] };

type ItemBase = {
  id: string;
  language: TestLanguage;
  skill: TestSkill;
  /** Concept ids such as "en:present-perfect" or "ko:particle-topic". */
  concepts: string[];
  level: ItemLevel;
  prompt: Help;
  ladder: SocraticLadder;
  /** "Why does it work?": a choice of reasons offered after some correct answers. */
  why?: { options: Help[]; answer: number };
  /** A model sentence in the target language, shown on demand after the item. */
  example?: string;
  /** "contrast": the noticing step of a cycle. */
  role?: "contrast";
};

export type ChoiceOption = { text: string; reason: Help };

export type ExerciseItem = ItemBase & (
  | { kind: "choice" | "listen-choice"; passage?: string; audio?: string; options: ChoiceOption[]; answer: number }
  | { kind: "minimal-pair"; audio: string; pair: [string, string]; answer: 0 | 1 }
  | { kind: "cloze" | "transform" | "translate" | "dictation"; source?: string; audio?: string; answers: string[]; diagnoses?: Diagnosis[] }
  | { kind: "order"; tokens: string[]; alternatives?: string[][] }
  | { kind: "match"; pairs: [string, string][] }
  | { kind: "spot-error"; tokens: string[]; errorIndex: number; correction: string }
  | { kind: "describe"; scene: string; chunks: string[]; minWords: number }
  | { kind: "dialogue"; nodes: DialogueNode[] }
  | { kind: "shadow"; model: string }
  | { kind: "produce"; task: ProductionTask; chunks?: string[] }
);

export type ExerciseKind = ExerciseItem["kind"];

/** Format tier for the in-session staircase: recognise, then arrange, then produce. */
export function kindTier(kind: ExerciseKind): 0 | 1 | 2 {
  switch (kind) {
    case "choice": case "listen-choice": case "minimal-pair": case "match": return 0;
    case "order": case "spot-error": case "dialogue": return 1;
    default: return 2;
  }
}

/** Content provenance. Korean pools are published after automatic checks (owner decision, 2026-11-24). */
export type ContentReview = { status: "automated" | "native-reviewed"; reviewer?: string; date?: string };

/** Short input of a cycle: a text or an audio script one step above the learner's level. */
export type StageInput = { text?: string; audio?: string; source?: Help };

/** The help text in the wanted locale, then Spanish, English, Korean. */
export function helpText(help: Help | undefined, locale: HelpLocale): string {
  if (!help) return "";
  return help[locale] ?? help.es ?? help.en ?? help.ko ?? "";
}

/** The language `helpText` falls back to, for the `lang` attribute of the text shown. */
export function helpLocaleOf(help: Help | undefined, locale: HelpLocale): HelpLocale | null {
  if (!help) return null;
  return help[locale] !== undefined ? locale : (["es", "en", "ko"] as const).find((candidate) => help[candidate] !== undefined) ?? null;
}

/** Generic first rung for legacy items, by skill, in the help languages. */
const LEGACY_QUESTION: Record<TestSkill, Help> = {
  reading: { es: "¿Qué parte del texto responde exactamente a la pregunta?", en: "Which part of the text answers the question exactly?" },
  grammar: { es: "¿Qué pide la estructura de la frase en ese punto: tiempo, forma o conector?", en: "What does the sentence need at that point: tense, form or connector?" },
  vocabulary: { es: "¿Qué palabra encaja con el contexto y no solo con el tema?", en: "Which word fits the context, not just the topic?" },
  writing: { es: "¿Qué pide la tarea exactamente y cuál de las respuestas lo cumple con hechos concretos?", en: "What does the task ask for, and which answer meets it with concrete facts?" },
  listening: { es: "¿Qué idea se repite o se subraya en lo que escuchaste?", en: "Which idea is repeated or stressed in what you heard?" },
  pronunciation: { es: "¿Dónde cae el acento o la pausa que cambia el sentido?", en: "Where does the stress or pause that changes the meaning fall?" },
};

/**
 * A legacy multiple-choice question as a choice item, so every existing stage runs in the new
 * cycle from day one. The ladder is generic: a question for the skill, then two wrong options
 * removed, then the question's lesson. Option reasons keep the question's own feedback.
 */
export function fromLegacyQuestion(
  question: TestQuestion,
  context: { language: TestLanguage; skill: TestSkill; concepts?: string[]; level?: ItemLevel },
): ExerciseItem {
  const local = (text: string): Help => ({ [context.language]: text });
  const wrong = question.options.map((_, index) => index).filter((index) => index !== question.correctIndex);
  return {
    id: question.id,
    kind: question.audioText ? "listen-choice" : "choice",
    language: context.language,
    skill: context.skill,
    concepts: context.concepts ?? [`${context.language}:${context.skill}`],
    level: context.level ?? 3,
    prompt: local(question.prompt),
    ...(question.passage ? { passage: question.passage } : {}),
    ...(question.audioText ? { audio: question.audioText } : {}),
    ...(question.example ? { example: question.example } : {}),
    options: question.options.map((text, index) => ({ text, reason: local(question.optionFeedback[index] ?? question.explanation) })),
    answer: question.correctIndex,
    ladder: {
      rungs: [
        { kind: "question", text: LEGACY_QUESTION[context.skill] },
        { kind: "narrow", text: { es: "Quedan dos opciones: ¿cuál cumple lo que pide la pregunta?", en: "Two options are left: which one does what the question asks?" }, remove: wrong.slice(0, 2) },
        { kind: "explain", text: local(question.lesson || question.explanation) },
      ],
    },
  };
}

/** Every accepted answer of an item, normalised by the caller; empty for kinds without one. */
export function acceptedAnswers(item: ExerciseItem): string[] {
  switch (item.kind) {
    case "choice": case "listen-choice": return [item.options[item.answer]?.text ?? ""];
    case "minimal-pair": return [item.pair[item.answer]];
    case "cloze": case "transform": case "translate": case "dictation": return item.answers;
    case "order": return [item.tokens.join(" "), ...(item.alternatives ?? []).map((tokens) => tokens.join(" "))];
    case "spot-error": return [item.correction];
    default: return [];
  }
}
