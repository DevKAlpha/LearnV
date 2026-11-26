import { applyCycleToModel, itemsToReview, type ItemRecord } from "@/domain/models/cycle-session";
import type { TestLanguage } from "@/domain/models/language-test";
import { localDateKey } from "@/domain/models/learning-journey";
import { learnerModelStore } from "@/infrastructure/data/learner-model-store";
import { recordCycleMistakes } from "./useReviewDeck";
import { useLocalStore } from "./useLocalStore";

/** The learner model (ability and memory per concept), shared by every screen that reads it. */
export function useLearnerModel() {
  return useLocalStore(learnerModelStore);
}

/**
 * Saves a finished practice cycle: evidence per item and one review per concept in the learner
 * model, today's totals, and the items that needed help as review cards. The stage result itself
 * goes through `useLanguageTestProgress().recordAttempt`, as before.
 */
export function saveCycle(language: TestLanguage, records: readonly ItemRecord[], seconds: number, now = new Date()) {
  // Re-read first so a cycle saved in another tab is kept.
  learnerModelStore.refresh();
  learnerModelStore.set((model) => applyCycleToModel(model, records, { now, day: localDateKey(now), seconds }));
  recordCycleMistakes(language, itemsToReview(records));
}
