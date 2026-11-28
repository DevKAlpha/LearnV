import type { CycleGoal } from "./cycle-goal";
import { recentlySeen, selectItems, sessionSeed } from "./adaptive-selection";
import { fromLegacyQuestion, type ExerciseItem, type ExerciseKind, type ItemLevel, type StageInput } from "./exercise";
import type { ProductionTask, TestLanguage, TestStage } from "./language-test";
import { fadingConcepts, type LearnerModel } from "./learner-model";

/**
 * A practice cycle (Phase 10, docs/LEARNING-METHOD.md): warm-up retrieval, input, a noticing
 * contrast, adaptive guided items with the Socratic ladder, applying what was learned, reflection.
 * The learner picks 5, 10 or 20 minutes; only 20 asks for the stage's full production task.
 */
export { CYCLE_GOALS, type CycleGoal } from "./cycle-goal";

const SHAPE: Record<CycleGoal, { warmUp: number; guided: number }> = {
  5: { warmUp: 2, guided: 3 },
  10: { warmUp: 3, guided: 5 },
  20: { warmUp: 4, guided: 6 },
};

/** Rough seconds per item, for the time estimate shown before starting. */
const SECONDS: Record<ExerciseKind, number> = {
  "choice": 30, "listen-choice": 45, "minimal-pair": 20, "match": 45, "order": 40, "spot-error": 35, "dialogue": 60,
  "cloze": 40, "dictation": 50, "transform": 50, "translate": 60, "describe": 120, "shadow": 60, "produce": 180,
};

/** "summary": listening stages apply what was heard in one or two written sentences. */
export type ApplyStep = { task: ProductionTask; scope: "short" | "full" | "summary" };

/** What the input step shows before the items: an authored text or audio, the stage video, or its audio script. */
export type InputKind = "authored" | "media" | "script";

export function stageInputKind(stage: Pick<TestStage, "input" | "media" | "productionTask">): InputKind | null {
  if (stage.input?.text || stage.input?.audio) return "authored";
  if (stage.productionTask.mode !== "listening") return null;
  if (stage.media) return "media";
  return stage.productionTask.listeningScript ? "script" : null;
}

export type CyclePlan = {
  stageId: string;
  goal: CycleGoal;
  seed: number;
  warmUp: ExerciseItem[];
  input: StageInput | null;
  contrast: ExerciseItem | null;
  guided: ExerciseItem[];
  apply: ApplyStep;
  estimatedSeconds: number;
};

/** Level of a stage's items from its place in the 22-stage path; advanced stages are level 5. */
export function stageLevel(stage: Pick<TestStage, "order" | "id">): ItemLevel {
  if (stage.id.includes("-c1-")) return 5;
  if (stage.order <= 4) return 1;
  if (stage.order <= 9) return 2;
  if (stage.order <= 14) return 3;
  return stage.order <= 18 ? 4 : 5;
}

/** A stage's exercise items: its authored pool, or its legacy questions as choice items. */
export function stagePool(stage: TestStage, language: TestLanguage): ExerciseItem[] {
  if (stage.pool?.length) return stage.pool;
  const concepts = stage.concepts?.length ? stage.concepts : [`${language}:${stage.skill}`];
  const questions = [...new Map([...stage.questions, ...stage.challengeQuestions].map((question) => [question.id, question])).values()];
  return questions.map((question) => fromLegacyQuestion(question, { language, skill: stage.skill, concepts, level: stageLevel(stage) }));
}

/**
 * The production step. Writing and speaking stages keep their task; in reading, grammar and
 * vocabulary a 5- or 10-minute cycle asks for one to three sentences instead of a paragraph, so
 * applying the item does not cost more than practising it. Listening stages heard their input
 * before the items, so they apply it in a one- or two-sentence written summary.
 */
export function applyStep(stage: TestStage, language: TestLanguage, goal: CycleGoal): ApplyStep {
  const task = stage.productionTask;
  if (task.mode === "listening") {
    return {
      scope: "summary",
      // Without the stage's chunks: a summary uses what was heard, not set phrases.
      task: { mode: "writing", prompt: task.prompt, instructions: task.instructions, checklist: task.checklist, ...(language === "en" ? { minimumWords: 8 } : { minimumCharacters: 20 }) },
    };
  }
  const short = goal < 20 && task.mode === "writing" && (stage.skill === "reading" || stage.skill === "grammar" || stage.skill === "vocabulary");
  if (!short) return { task, scope: "full" };
  const { maximumWords: _maximumWords, maximumCharacters: _maximumCharacters, ...rest } = task;
  return {
    scope: "short",
    task: language === "en"
      ? { ...rest, minimumWords: Math.min(task.minimumWords ?? 12, 12) }
      : { ...rest, minimumCharacters: Math.min(task.minimumCharacters ?? 30, 30) },
  };
}

function applySeconds(step: ApplyStep): number {
  if (step.scope !== "full") return 90;
  if (step.task.mode === "speaking") return (step.task.targetSeconds ?? 60) + 60;
  return 600;
}

function inputSeconds(stage: TestStage): number {
  const kind = stageInputKind(stage);
  if (kind === "media") return (stage.media?.excerptMinutes ?? 3) * 60;
  return kind ? 90 : 0;
}

export function buildCycle(input: {
  stage: TestStage;
  language: TestLanguage;
  /** Items of other stages of the same language, for the warm-up. */
  warmUpPool: readonly ExerciseItem[];
  model: LearnerModel;
  goal: CycleGoal;
  attempt: number;
  day: string;
  now: Date;
  /**
   * Phase 10.6, "review what is fading": concepts to practise first. Guided items that train them
   * are chosen before the rest; the cycle keeps its usual length.
   */
  focus?: readonly string[];
}): CyclePlan {
  const { stage, language, model, goal, now } = input;
  const shape = SHAPE[goal];
  const seed = sessionSeed(stage.id, input.attempt, input.day);
  const pool = stagePool(stage, language);
  const contrast = pool.find((item) => item.role === "contrast") ?? null;
  const practice = pool.filter((item) => item !== contrast);

  // Warm-up: what is fading first; otherwise concepts already met, recalled in writing when possible.
  const fading = new Set(fadingConcepts(model, now));
  const met = (item: ExerciseItem) => item.concepts.some((concept) => model.concepts[concept]);
  const ownIds = new Set(pool.map((item) => item.id));
  const candidates = input.warmUpPool.filter((item) => !ownIds.has(item.id) && met(item));
  const fadingFirst = candidates.filter((item) => item.concepts.some((concept) => fading.has(concept)));
  const warmUp = selectItems(fadingFirst.length >= shape.warmUp ? fadingFirst : candidates, model, { count: shape.warmUp, seed: seed ^ 0x5bd1e995, now, tier: 2 });

  const focus = new Set(input.focus ?? []);
  const focused = practice.filter((item) => item.concepts.some((concept) => focus.has(concept)));
  const first = focused.length ? selectItems(focused, model, { count: Math.min(shape.guided, focused.length), seed, now }) : [];
  const rest = practice.filter((item) => !first.includes(item));
  const guided = [...first, ...selectItems(rest, model, { count: shape.guided - first.length, seed, now, exclude: recentlySeen(rest, model, 2 * shape.guided) })];
  const apply = applyStep(stage, language, goal);
  const items = [...warmUp, ...(contrast ? [contrast] : []), ...guided];
  return {
    stageId: stage.id,
    goal,
    seed,
    warmUp,
    input: stage.input ?? null,
    contrast,
    guided,
    apply,
    estimatedSeconds: items.reduce((total, item) => total + SECONDS[item.kind], 0) + inputSeconds(stage) + applySeconds(apply) + 30,
  };
}
