import { CYCLE_GOALS, type CycleGoal } from "./cycle-goal";

/**
 * The learner's study plan (Phase 10.4, `learnv-study-plan-v1`): the daily goal in minutes and an
 * implementation intention, "when ___, at ___" (Gollwitzer). Both are chosen from fixed chips:
 * no free text, so nothing personal is stored or synced.
 */
export const WHEN_CHIPS = ["morning", "commute", "lunch", "after-class", "evening", "before-bed"] as const;
export const WHERE_CHIPS = ["home", "library", "transport", "campus", "cafe", "work"] as const;
export type WhenChip = typeof WHEN_CHIPS[number];
export type WhereChip = typeof WHERE_CHIPS[number];

export type StudyPlan = {
  version: 1;
  goal: CycleGoal;
  when: WhenChip | null;
  where: WhereChip | null;
  updatedAt: string | null;
};

export const defaultStudyPlan: StudyPlan = { version: 1, goal: 10, when: null, where: null, updatedAt: null };

const ISO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z$/u;
const pick = <T extends string>(list: readonly T[], value: unknown): T | null => (list as readonly unknown[]).includes(value) ? value as T : null;

export function normalizeStudyPlan(raw: unknown): StudyPlan {
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) return defaultStudyPlan;
  const source = raw as Record<string, unknown>;
  return {
    version: 1,
    goal: (CYCLE_GOALS as readonly unknown[]).includes(source.goal) ? source.goal as CycleGoal : defaultStudyPlan.goal,
    when: pick(WHEN_CHIPS, source.when),
    where: pick(WHERE_CHIPS, source.where),
    updatedAt: typeof source.updatedAt === "string" && ISO.test(source.updatedAt) ? source.updatedAt : null,
  };
}

/** Same plan when nothing changes, so saving it does not wake every synced device. */
export function setStudyGoal(plan: StudyPlan, goal: CycleGoal, now: Date): StudyPlan {
  return plan.goal === goal ? plan : { ...plan, goal, updatedAt: now.toISOString() };
}

export function setStudyIntention(plan: StudyPlan, intention: { when: WhenChip | null; where: WhereChip | null }, now: Date): StudyPlan {
  if (plan.when === intention.when && plan.where === intention.where) return plan;
  return { ...plan, when: intention.when, where: intention.where, updatedAt: now.toISOString() };
}
