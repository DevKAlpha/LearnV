import { applyCycleToModel, recordsToReview, type ItemRecord } from "@/domain/models/cycle-session";
import type { ExerciseItem } from "@/domain/models/exercise";
import { localDateKey } from "@/domain/models/learning-journey";
import { seedFromPlacement } from "@/domain/models/placement-items";
import { learnerModelStore } from "@/infrastructure/data/learner-model-store";
import { recordCycleMistakes } from "./useReviewDeck";
import { useLocalStore } from "./useLocalStore";

export { useStudyPlan } from "./useStudyPlan";

/** The learner model (ability and memory per concept), shared by every screen that reads it. */
export function useLearnerModel() {
  return useLocalStore(learnerModelStore);
}

/**
 * Saves a finished practice cycle: evidence per item and one review per concept in the learner
 * model, today's totals, and the items that needed help as review cards. The stage result itself
 * goes through `useLanguageTestProgress().recordAttempt`, as before.
 */
export function saveCycle(records: readonly ItemRecord[], seconds: number, now = new Date()) {
  // Re-read first so a cycle saved in another tab is kept.
  learnerModelStore.refresh();
  learnerModelStore.set((model) => applyCycleToModel(model, records, { now, day: localDateKey(now), seconds }));
  recordCycleMistakes(recordsToReview(records));
}

/** Level-test answers as priors of the learner model (see `seedFromPlacement`). */
export function savePlacementPriors(answers: readonly { item: ExerciseItem; correct: boolean }[], now = new Date()) {
  if (!answers.length) return;
  learnerModelStore.refresh();
  learnerModelStore.set((model) => seedFromPlacement(model, answers, now));
}
