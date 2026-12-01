import type { ContentReview, Diagnosis, ExerciseItem, Help, ItemLevel, Rung, StageInput } from "../../../domain/models/exercise";
import type { ProductionTask, TestLanguage, TestSkill } from "../../../domain/models/language-test";

/**
 * Authoring helpers for the Phase 10 exercise banks (docs/LEARNING-METHOD.md, "Reglas de autoría").
 *
 * Every concept of a stage has one Socratic ladder: a question aimed at the misconception (`q`), an
 * optional contrast question (`c`) and the explanation (`x`). Items of that concept share it, and a
 * choice item can add option-specific first questions (`by`). Prompts of instruction-only kinds
 * (dictation, minimal pair, order…) are shared; the content lives in the audio, source or tokens.
 */
export type Ladder = { q: Help; c?: Help; x: Help };

export type StageExercises = {
  /** Concept id → its ladder. The stage trains every concept listed here. */
  concepts: Record<string, Ladder>;
  items: ExerciseItem[];
  input?: StageInput;
  /** Changes to the stage's production task: a prompt that matches the new input, required chunks… */
  task?: Partial<Pick<ProductionTask, "prompt" | "checklist" | "chunks" | "context" | "speakingModel">>;
  review: ContentReview;
};

/** Help text: Spanish always, English for English items (the English practice runs in English). */
export const h = (es: string, en?: string): Help => (en ? { es, en } : { es });

const PROMPTS = {
  pair: { es: "Escucha: ¿qué palabra has oído?", en: "Listen: which word did you hear?", ko: "듣고 어느 단어인지 고르세요." },
  dictation: { es: "Escucha y escribe exactamente lo que oyes.", en: "Listen and type exactly what you hear.", ko: "듣고 들은 그대로 쓰세요." },
  order: { es: "Ordena los bloques para formar la frase.", en: "Put the blocks in order to make the sentence.", ko: "블록을 순서대로 놓아 문장을 만드세요." },
  shadow: { es: "Escucha el modelo y repítelo a la vez.", en: "Listen to the model and shadow it.", ko: "모델을 듣고 동시에 따라 말하세요." },
  cloze: { es: "Completa el hueco.", en: "Fill in the gap.", ko: "빈칸을 채우세요." },
  spot: { es: "Encuentra el error y corrígelo.", en: "Find the mistake and correct it.", ko: "틀린 부분을 찾아 고치세요." },
  translate: {
    en: { es: "Traduce al inglés.", en: "Translate into English." },
    ko: { es: "Traduce al coreano.", en: "Translate into Korean.", ko: "한국어로 옮기세요." },
  },
} satisfies Record<string, Help | Record<TestLanguage, Help>>;

type Option = [text: string, reason: Help];
type Common = { level?: ItemLevel; by?: Partial<Record<number, Help>>; example?: string; why?: { options: Help[]; answer: number } };

export type Maker = ReturnType<typeof maker>;

function maker(language: TestLanguage, skill: TestSkill, stageId: string, level: ItemLevel, ladders: Record<string, Ladder>) {
  let count = 0;
  const base = (concept: string, prompt: Help, common: Common = {}) => {
    const ladder = ladders[concept];
    if (!ladder) throw new Error(`${stageId}: unknown concept ${concept}`);
    const rungs: Rung[] = [{ kind: "question", text: ladder.q }, ...(ladder.c ? [{ kind: "contrast" as const, text: ladder.c }] : []), { kind: "explain", text: ladder.x }];
    count += 1;
    return {
      id: `${stageId}-${String(count).padStart(2, "0")}`,
      language, skill, concepts: [concept], level: common.level ?? level, prompt,
      ladder: { rungs, ...(common.by ? { byOption: common.by } : {}) },
      ...(common.example ? { example: common.example } : {}),
      ...(common.why ? { why: common.why } : {}),
    };
  };
  const options = (list: Option[]) => list.map(([text, reason]) => ({ text, reason }));
  return {
    pair: (concept: string, pair: [string, string], answer: 0 | 1, common?: Common): ExerciseItem =>
      ({ ...base(concept, PROMPTS.pair, common), kind: "minimal-pair", audio: pair[answer], pair, answer }),
    listen: (concept: string, audio: string | undefined, prompt: Help, list: Option[], answer: number, common?: Common): ExerciseItem =>
      ({ ...base(concept, prompt, common), kind: "listen-choice", ...(audio ? { audio } : {}), options: options(list), answer }),
    choice: (concept: string, prompt: Help, list: Option[], answer: number, common?: Common & { passage?: string }): ExerciseItem =>
      ({ ...base(concept, prompt, common), kind: "choice", ...(common?.passage ? { passage: common.passage } : {}), options: options(list), answer }),
    dictation: (concept: string, audio: string, answers: string | string[], common?: Common & { diagnoses?: Diagnosis[] }): ExerciseItem =>
      ({ ...base(concept, PROMPTS.dictation, common), kind: "dictation", audio, answers: [answers].flat(), ...(common?.diagnoses ? { diagnoses: common.diagnoses } : {}) }),
    cloze: (concept: string, source: string, answers: string | string[], common?: Common & { audio?: string; prompt?: Help; diagnoses?: Diagnosis[] }): ExerciseItem =>
      ({ ...base(concept, common?.prompt ?? PROMPTS.cloze, common), kind: "cloze", source, answers: [answers].flat(), ...(common?.audio ? { audio: common.audio } : {}), ...(common?.diagnoses ? { diagnoses: common.diagnoses } : {}) }),
    transform: (concept: string, prompt: Help, source: string, answers: string | string[], common?: Common & { diagnoses?: Diagnosis[] }): ExerciseItem =>
      ({ ...base(concept, prompt, common), kind: "transform", source, answers: [answers].flat(), ...(common?.diagnoses ? { diagnoses: common.diagnoses } : {}) }),
    translate: (concept: string, source: string, answers: string | string[], common?: Common & { diagnoses?: Diagnosis[] }): ExerciseItem =>
      ({ ...base(concept, PROMPTS.translate[language], common), kind: "translate", source, answers: [answers].flat(), ...(common?.diagnoses ? { diagnoses: common.diagnoses } : {}) }),
    order: (concept: string, tokens: string[], common?: Common & { alternatives?: string[][]; prompt?: Help }): ExerciseItem =>
      ({ ...base(concept, common?.prompt ?? PROMPTS.order, common), kind: "order", tokens, ...(common?.alternatives ? { alternatives: common.alternatives } : {}) }),
    spot: (concept: string, tokens: string[], errorIndex: number, correction: string, common?: Common & { prompt?: Help }): ExerciseItem =>
      ({ ...base(concept, common?.prompt ?? PROMPTS.spot, common), kind: "spot-error", tokens, errorIndex, correction }),
    shadow: (concept: string, model: string, common?: Common): ExerciseItem =>
      ({ ...base(concept, PROMPTS.shadow, common), kind: "shadow", model }),
    match: (concept: string, prompt: Help, pairs: [string, string][], common?: Common): ExerciseItem =>
      ({ ...base(concept, prompt, common), kind: "match", pairs }),
  };
}

/** One stage's bank. Items are numbered in order: `<stage id>-01`, `-02`… */
export function stageExercises(
  spec: { language: TestLanguage; skill: TestSkill; stageId: string; level: ItemLevel; concepts: Record<string, Ladder>; input?: StageInput; task?: StageExercises["task"] },
  build: (make: Maker) => ExerciseItem[],
): StageExercises {
  return {
    concepts: spec.concepts,
    items: build(maker(spec.language, spec.skill, spec.stageId, spec.level, spec.concepts)),
    ...(spec.input ? { input: spec.input } : {}),
    ...(spec.task ? { task: spec.task } : {}),
    // Owner decision (2026-11-24): published after automatic checks, without native review.
    review: { status: "automated" },
  };
}
