/**
 * Minutes a practice cycle aims for. A module of its own so that the study plan (read by Home and
 * the reminder) does not pull the whole cycle builder into their chunks.
 */
export type CycleGoal = 5 | 10 | 20;
export const CYCLE_GOALS: readonly CycleGoal[] = [5, 10, 20];
