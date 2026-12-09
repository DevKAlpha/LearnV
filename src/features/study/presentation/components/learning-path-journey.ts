import { encodePathSteps, type PathStepState } from "@/domain/models/path-journey";
import type { LanguagePathPhase } from "@/domain/models/language-path";
import type { StageProgress, TestLanguage, TestSkill, TestStage } from "@/domain/models/language-test";
import { advancedPracticeTracks } from "@/infrastructure/data/advanced-practice-tests";
import { isLanguageStageUnlocked } from "@/infrastructure/data/language-paths";
import { writePathSnapshot } from "@/infrastructure/data/path-journey-session";
import { practiceTestTracks } from "@/infrastructure/data/practice-tests";

/** Story 65: one journey per route the learner can see: language, phase and skill. */
export const pathJourneyId = (language: TestLanguage, phase: LanguagePathPhase, skill: TestSkill) => `${language}:${phase}:${skill}`;

export function pathStepState(language: TestLanguage, stage: TestStage, progress: Record<string, StageProgress>): PathStepState {
  if (progress[stage.id]?.passed) return "passed";
  return isLanguageStageUnlocked(language, stage.id, progress) ? "open" : "locked";
}

export function encodeSkillPath(language: TestLanguage, stages: readonly TestStage[], progress: Record<string, StageProgress>): string {
  return encodePathSteps(stages.map((stage) => pathStepState(language, stage, progress)));
}

/**
 * Called just before a passed attempt is saved: keeps the route as it was, unless the learner already
 * saw it in this tab, so returning to the route can walk the companion to the new activity.
 */
export function rememberPathBeforeAttempt(language: TestLanguage, stageId: string, progress: Record<string, StageProgress>) {
  const advanced = advancedPracticeTracks[language].stages.find((stage) => stage.id === stageId);
  const stage = advanced ?? practiceTestTracks[language].stages.find((item) => item.id === stageId);
  if (!stage) return;
  const phase: LanguagePathPhase = advanced ? "advanced" : "foundation";
  const stages = (advanced ? advancedPracticeTracks : practiceTestTracks)[language].stages.filter((item) => item.skill === stage.skill);
  writePathSnapshot(pathJourneyId(language, phase, stage.skill), encodeSkillPath(language, stages, progress), { onlyIfMissing: true });
}
