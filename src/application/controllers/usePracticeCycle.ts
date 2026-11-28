import { useCallback } from "react";
import type { CycleGoal } from "@/domain/models/cycle";
import { applyCycleToModel, recordsToReview, type ItemRecord } from "@/domain/models/cycle-session";
import type { ExerciseItem } from "@/domain/models/exercise";
import { localDateKey } from "@/domain/models/learning-journey";
import { seedFromPlacement } from "@/domain/models/placement-items";
import { setStudyGoal, setStudyIntention, type WhenChip, type WhereChip } from "@/domain/models/study-plan";
import { learnerModelStore } from "@/infrastructure/data/learner-model-store";
import { studyPlanStore } from "@/infrastructure/data/study-plan-store";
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

/** The daily goal and the "when / where" intention (`learnv-study-plan-v1`). */
export function useStudyPlan() {
  const plan = useLocalStore(studyPlanStore);
  const setGoal = useCallback((goal: CycleGoal) => {
    studyPlanStore.refresh();
    studyPlanStore.set((current) => setStudyGoal(current, goal, new Date()));
  }, []);
  const setIntention = useCallback((intention: { when: WhenChip | null; where: WhereChip | null }) => {
    studyPlanStore.refresh();
    studyPlanStore.set((current) => setStudyIntention(current, intention, new Date()));
  }, []);
  return { plan, setGoal, setIntention };
}
