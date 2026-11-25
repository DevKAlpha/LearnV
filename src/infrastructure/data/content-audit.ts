import { getAttemptQuestions, type TestLanguage, type TestQuestion, type TestSkill, type TestStage, type TestTrack } from "../../domain/models/language-test";

/**
 * Content audit (Phase 10.0): measures, on the built stages, what makes practice feel repetitive.
 * Run `node scripts/content-audit.mjs` for the report; `content-audit.test.ts` keeps the totals
 * from growing while the content waves of Phase 10 rewrite the weakest stages.
 *
 * - Template prompt: the same question text (ignoring quoted or bracketed parts and numbers)
 *   appears in three or more stages of one language.
 * - Generic feedback: every wrong option gets the same explanation once its own text is removed,
 *   so the learner never learns why that particular option is wrong.
 * - All seen by attempt: the attempt in which the learner has already met every item of the stage.
 * - Feedback characters: text shown after an answer today (the option's feedback, lesson, example
 *   and transfer), averaged over the items: the "wall of text" the reform replaces.
 */
export type StageAudit = {
  id: string;
  language: TestLanguage;
  skill: TestSkill;
  order: number;
  advanced: boolean;
  items: number;
  templatePrompts: number;
  genericFeedback: number;
  /** Items that are template prompts, generic feedback or both, over all items (0–1). */
  weakness: number;
  allSeenByAttempt: number;
  feedbackCharacters: number;
  kinds: number;
  selfChecks: number;
  productionWords: number | null;
  productionCharacters: number | null;
};

export type GroupAudit = {
  language: TestLanguage;
  skill: TestSkill;
  stages: number;
  items: number;
  templatePrompts: number;
  genericFeedback: number;
  weakItems: number;
  minProduction: string;
};

export type ContentAudit = {
  stages: StageAudit[];
  groups: GroupAudit[];
  totals: { stages: number; items: number; templatePrompts: number; genericFeedback: number; weakItems: number; feedbackCharacters: number };
};

const TEMPLATE_STAGES = 3;
const MAX_SIMULATED_ATTEMPTS = 12;

/** Question text without its stage-specific parts: quotes, brackets and numbers. */
export function promptShape(prompt: string): string {
  return prompt
    .replace(/\([^)]*\)|‘[^’]*’|“[^”]*”|«[^»]*»|"[^"]*"/gu, "…")
    .replace(/\d+/gu, "#")
    .replace(/\s+/gu, " ")
    .trim()
    .toLowerCase();
}

/** True when every wrong option gets one explanation once its own text is taken out. */
export function hasGenericFeedback(question: Pick<TestQuestion, "options" | "correctIndex" | "optionFeedback">): boolean {
  const wrong = question.options
    .map((option, index) => ({ option, feedback: question.optionFeedback[index] ?? "" }))
    .filter((_, index) => index !== question.correctIndex)
    .map(({ option, feedback }) => feedback.split(option).join("§").trim());
  return wrong.length >= 2 && wrong.every((feedback) => feedback === wrong[0]);
}

function allSeenByAttempt(stage: TestStage): number {
  const pool = new Set([...stage.questions, ...stage.challengeQuestions].map((question) => question.id));
  const seen = new Set<string>();
  for (let attempt = 1; attempt <= MAX_SIMULATED_ATTEMPTS; attempt++) {
    for (const question of getAttemptQuestions(stage, attempt)) seen.add(question.id);
    if (seen.size >= pool.size) return attempt;
  }
  return MAX_SIMULATED_ATTEMPTS + 1;
}

/** Characters shown after answering: the longest option feedback plus lesson, example and transfer. */
export function feedbackCharacters(question: Pick<TestQuestion, "optionFeedback" | "lesson" | "example" | "transfer">): number {
  return Math.max(0, ...question.optionFeedback.map((feedback) => feedback.length)) + question.lesson.length + question.example.length + question.transfer.length;
}

const kindOf = (question: TestQuestion) => (question as TestQuestion & { kind?: string }).kind ?? "choice";

export function auditTracks(tracks: readonly { track: TestTrack; advanced: boolean }[]): ContentAudit {
  // Prompt shapes per language: in how many stages does each appear?
  const shapeStages = new Map<string, Set<string>>();
  for (const { track } of tracks) {
    for (const stage of track.stages) {
      for (const question of [...stage.questions, ...stage.challengeQuestions]) {
        const key = `${track.language}:${promptShape(question.prompt)}`;
        if (!shapeStages.has(key)) shapeStages.set(key, new Set());
        shapeStages.get(key)!.add(stage.id);
      }
    }
  }

  const stages: StageAudit[] = tracks.flatMap(({ track, advanced }) => track.stages.map((stage) => {
    const pool = [...new Map([...stage.questions, ...stage.challengeQuestions].map((question) => [question.id, question])).values()];
    const template = (question: TestQuestion) => (shapeStages.get(`${track.language}:${promptShape(question.prompt)}`)?.size ?? 0) >= TEMPLATE_STAGES;
    const weak = pool.filter((question) => template(question) || hasGenericFeedback(question)).length;
    const task = stage.productionTask;
    return {
      id: stage.id,
      language: track.language,
      skill: stage.skill,
      order: stage.order,
      advanced,
      items: pool.length,
      templatePrompts: pool.filter(template).length,
      genericFeedback: pool.filter(hasGenericFeedback).length,
      weakness: pool.length ? weak / pool.length : 0,
      allSeenByAttempt: allSeenByAttempt(stage),
      feedbackCharacters: pool.length ? Math.round(pool.reduce((total, question) => total + feedbackCharacters(question), 0) / pool.length) : 0,
      kinds: new Set(pool.map(kindOf)).size,
      selfChecks: task.checklist.length,
      productionWords: task.minimumWords ?? null,
      productionCharacters: task.minimumCharacters ?? null,
    };
  }));

  const groups = new Map<string, GroupAudit>();
  for (const stage of stages) {
    const key = `${stage.language}:${stage.skill}`;
    const group = groups.get(key) ?? { language: stage.language, skill: stage.skill, stages: 0, items: 0, templatePrompts: 0, genericFeedback: 0, weakItems: 0, minProduction: "" };
    group.stages += 1;
    group.items += stage.items;
    group.templatePrompts += stage.templatePrompts;
    group.genericFeedback += stage.genericFeedback;
    group.weakItems += Math.round(stage.weakness * stage.items);
    groups.set(key, group);
  }
  for (const group of groups.values()) {
    const own = stages.filter((stage) => stage.language === group.language && stage.skill === group.skill && !stage.advanced);
    const words = own.map((stage) => stage.productionWords).filter((value): value is number => value !== null);
    const characters = own.map((stage) => stage.productionCharacters).filter((value): value is number => value !== null);
    const range = (values: number[], unit: string) => values.length ? `${Math.min(...values) === Math.max(...values) ? Math.min(...values) : `${Math.min(...values)}–${Math.max(...values)}`} ${unit}` : "";
    group.minProduction = [range(words, "palabras"), range(characters, "caracteres")].filter(Boolean).join(", ") || "—";
  }

  const sum = (pick: (stage: StageAudit) => number) => stages.reduce((total, stage) => total + pick(stage), 0);
  return {
    stages,
    groups: [...groups.values()],
    totals: {
      stages: stages.length,
      items: sum((stage) => stage.items),
      templatePrompts: sum((stage) => stage.templatePrompts),
      genericFeedback: sum((stage) => stage.genericFeedback),
      weakItems: sum((stage) => Math.round(stage.weakness * stage.items)),
      feedbackCharacters: Math.round(sum((stage) => stage.feedbackCharacters * stage.items) / Math.max(1, sum((stage) => stage.items))),
    },
  };
}
