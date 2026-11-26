import type { ContentReview, ExerciseItem, StageInput } from "./exercise";

export type TestLanguage = "en" | "ko";
export type TestSkill = "reading" | "grammar" | "vocabulary" | "writing" | "listening" | "pronunciation";
export type ProductionMode = "speaking" | "writing" | "listening";

export type ProductionTask = {
  mode: ProductionMode;
  prompt: string;
  instructions: string;
  checklist: string[];
  minimumCharacters?: number;
  maximumCharacters?: number;
  minimumWords?: number;
  maximumWords?: number;
  targetSeconds?: number;
  retakeInstruction?: string;
  listeningScript?: string;
  context?: string;
  /** What the learner shadows and SpeechCheck compares with, when it is not the first question's passage. */
  speakingModel?: string;
  /** Chunks the production must use (Phase 10.3), checked by the practice cycle. */
  chunks?: string[];
};

export type LearningBridge = {
  previousStageId: string;
  previousTitle: string;
  recall: string;
  application: string;
  example: string;
};

export type ListeningMedia = {
  provider: "youtube";
  videoId: string;
  title: string;
  creator: string;
  kind: "story" | "song";
  variety: string;
  sourceUrl: string;
  startSeconds?: number;
  endSeconds?: number;
  excerptMinutes?: number;
};

export type TestQuestion = {
  id: string;
  skill: string;
  prompt: string;
  passage?: string;
  audioText?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  improvement: string;
  optionFeedback: string[];
  lesson: string;
  example: string;
  transfer: string;
};

export type TestStage = {
  id: string;
  order: number;
  skill: TestSkill;
  icon: string;
  title: string;
  description: string;
  focus: string;
  estimatedMinutes: number;
  passScore: number;
  media?: ListeningMedia;
  learningBridge?: LearningBridge;
  productionTask: ProductionTask;
  questions: TestQuestion[];
  challengeQuestions: TestQuestion[];
  /** Phase 10: authored exercise items. Without them the cycle adapts `questions` (see cycle.ts). */
  pool?: ExerciseItem[];
  /** Concepts the stage trains, e.g. "en:present-perfect". */
  concepts?: string[];
  /** Short input of the cycle: a text or audio script. */
  input?: StageInput;
  /** Content provenance of an authored pool. */
  review?: ContentReview;
};

export type TestTrack = {
  language: TestLanguage;
  label: string;
  shortLabel: string;
  target: string;
  sourceLabel: string;
  sourceUrl: string;
  stages: TestStage[];
};

export type StageProgress = {
  attempts: number;
  bestScore: number;
  lastScore: number;
  passed: boolean;
  lastCompletedAt: string;
};

export type TestProgressState = Record<TestLanguage, Record<string, StageProgress>>;

export type QuestionResult = {
  question: TestQuestion;
  selectedIndex: number | null;
  correct: boolean;
};

export type TestResult = {
  score: number;
  correctCount: number;
  passed: boolean;
  productionVerified: boolean;
  questions: QuestionResult[];
};

export const emptyTestProgress: TestProgressState = { en: {}, ko: {} };

export function writingLengthFromPrompt(prompt: string): { minimum: number; maximum: number } | undefined {
  const match = prompt.match(/(\d+)(?:[–~-](\d+))?\s*(?:-?words?\b|자)/u);
  if (!match) return undefined;
  const target = Number(match[1]);
  return match[2]
    ? { minimum: target, maximum: Number(match[2]) }
    : { minimum: target, maximum: target + Math.max(10, Math.ceil(target * 0.1)) };
}

export function meetsWritingRequirements(language: TestLanguage, task: ProductionTask, response: string): boolean {
  const draft = response.trim();
  if (language === "en" && task.minimumWords) {
    const words = draft ? draft.split(/\s+/u).length : 0;
    return words >= task.minimumWords && words <= (task.maximumWords ?? Number.POSITIVE_INFINITY);
  }
  return draft.length >= (task.minimumCharacters ?? 0) && draft.length <= (task.maximumCharacters ?? Number.POSITIVE_INFINITY);
}

export function listeningReadiness(
  task: ProductionTask,
  reviewed: boolean,
  checklistComplete: boolean,
  scriptPlayed: boolean,
  transcriptUsed: boolean,
): { canContinue: boolean; verified: boolean } {
  const verified = reviewed && checklistComplete && (!task.listeningScript || scriptPlayed);
  return { verified, canContinue: verified || Boolean(task.listeningScript && reviewed && checklistComplete && transcriptUsed) };
}

export function getAttemptQuestions(stage: TestStage, attemptNumber: number): TestQuestion[] {
  if (attemptNumber <= 1) return stage.questions;

  const offset = (attemptNumber - 2) % stage.questions.length;
  const rotated = [...stage.questions.slice(offset), ...stage.questions.slice(0, offset)];
  return [...rotated.slice(0, 3), ...stage.challengeQuestions];
}

/** `placed`: stages per skill unlocked by the level test (see placement.ts). */
export function isStageUnlocked(
  stages: readonly Pick<TestStage, "id" | "skill">[],
  stageIndex: number,
  progress: Record<string, StageProgress>,
  placed: Partial<Record<TestSkill, number>> = {},
): boolean {
  const stage = stages[stageIndex];
  if (!stage) return false;
  const skillStages = stages.filter((candidate) => candidate.skill === stage.skill);
  const skillIndex = skillStages.findIndex((candidate) => candidate.id === stage.id);
  if (skillIndex <= 0 || skillIndex < (placed[stage.skill] ?? 0)) return true;
  return progress[skillStages[skillIndex - 1].id]?.passed === true;
}

export function gradeAttempt(
  _language: TestLanguage,
  stage: TestStage,
  questions: TestQuestion[],
  answers: Record<string, number>,
  productionVerified = false,
): TestResult {
  const results = questions.map((question) => {
    const selectedIndex = answers[question.id] ?? null;
    return { question, selectedIndex, correct: selectedIndex === question.correctIndex };
  });
  const correctCount = results.filter((result) => result.correct).length;
  const score = Math.round((correctCount / questions.length) * 100);

  return {
    score,
    correctCount,
    passed: score >= stage.passScore && productionVerified,
    productionVerified,
    questions: results,
  };
}
