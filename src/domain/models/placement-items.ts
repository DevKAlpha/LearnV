import { sessionSeed, shuffleOptions } from "./adaptive-selection";
import { stagePool } from "./cycle";
import type { ExerciseItem } from "./exercise";
import type { TestLanguage, TestStage } from "./language-test";
import { recordAnswer, type LearnerModel } from "./learner-model";
import { PLACEMENT_CHECKPOINTS, type PlacementSkill } from "./placement";
import { seededRandom } from "./random";

/*
 * Level-test questions and priors (Phase 10.4). Kept apart from placement.ts, which the startup
 * bundle loads for the unlock check: this module pulls in the cycle and the learner model.
 */
/** A checkpoint item: a choice the learner can answer alone (with its own audio for listening). */
function checkable(item: ExerciseItem, skill: PlacementSkill): boolean {
  if (item.kind !== "choice" && item.kind !== "listen-choice") return false;
  return skill !== "listening" || Boolean(item.audio);
}

/**
 * The items of each checkpoint, easiest first: one from the checkpoint stage and one from the
 * stage after it (or a second one from the checkpoint stage when the next has none that fits).
 * Legacy stages prefer their core "-context" item. Options are shuffled with a fixed seed, so
 * the right answer is not always in the same place. The list stops at the first checkpoint
 * without a checkable item: listening stages after wave A still ask about a video.
 */
export function placementItems(stages: readonly TestStage[], language: TestLanguage, skill: PlacementSkill): ExerciseItem[][] {
  const path = stages.filter((stage) => stage.skill === skill);
  const options = (stage: TestStage | undefined) => stage
    ? stagePool(stage, language).filter((item) => checkable(item, skill)).sort((a, b) => Number(b.id.endsWith("-context")) - Number(a.id.endsWith("-context")))
    : [];
  const checkpoints: ExerciseItem[][] = [];
  for (const index of PLACEMENT_CHECKPOINTS) {
    const own = options(path[index]);
    if (!own[0]) break;
    const next = options(path[index + 1])[0] ?? own[1];
    checkpoints.push([own[0], ...(next ? [next] : [])].map((item) => shuffleOptions(item, seededRandom(sessionSeed(item.id, 0, "placement")))));
  }
  return checkpoints;
}

/**
 * Priors for the learner model: every placement answer is evidence (1 right, 0 wrong) for the
 * item's concepts, so the first cycles start near the learner's level. No memory review is
 * recorded: nothing was practised yet, so nothing can be fading.
 */
export function seedFromPlacement(model: LearnerModel, answers: readonly { item: ExerciseItem; correct: boolean }[], now: Date): LearnerModel {
  return answers.reduce((current, { item, correct }) => recordAnswer(current, item, correct ? 1 : 0, now), model);
}

