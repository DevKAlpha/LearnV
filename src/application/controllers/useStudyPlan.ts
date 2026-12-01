import { useCallback } from "react";
import type { CycleGoal } from "@/domain/models/cycle-goal";
import { setStudyGoal, setStudyIntention, type WhenChip, type WhereChip } from "@/domain/models/study-plan";
import { studyPlanStore } from "@/infrastructure/data/study-plan-store";
import { useLocalStore } from "./useLocalStore";

/**
 * The daily goal and the "when / where" intention (`learnv-study-plan-v1`). Its own module so that
 * Home's plan card can set the intention without loading the practice cycle.
 */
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
