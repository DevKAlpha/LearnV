import { CYCLE_GOALS, type CycleGoal } from "./cycle-goal";
import type { CyclePhase, CycleState } from "./cycle-session";
import type { TestLanguage } from "./language-test";

/**
 * A practice cycle in progress, saved on the device after every step so a reload, a tab the phone
 * discarded or a closed browser resumes it where it stopped. There is no account yet: the device is
 * where progress lives, so nothing the learner did half-way is thrown away.
 */
export type SavedCycle = {
  version: 1;
  language: TestLanguage;
  stageId: string;
  /** The stage attempt this cycle is: a finished attempt elsewhere makes it stale. */
  attempt: number;
  savedAt: string;
  elapsedSeconds: number;
  /** Exam mode only: the time left on the clock. */
  secondsLeft: number;
  goal: CycleGoal;
  /** The production the learner was writing. */
  text: string;
  state: CycleState;
};

/** Saved cycles older than this start again. */
export const SAVED_CYCLE_MAX_AGE_MS = 3 * 86_400_000;
const RUNNING: readonly CyclePhase[] = ["input", "items", "apply"];
const MAX_TEXT = 20_000;

/** The saved cycle when it is well formed, recent and still running; null otherwise. */
export function normalizeSavedCycle(value: unknown, now: Date): SavedCycle | null {
  if (!value || typeof value !== "object") return null;
  const saved = value as Partial<SavedCycle>;
  if (saved.version !== 1 || (saved.language !== "en" && saved.language !== "ko")) return null;
  if (typeof saved.stageId !== "string" || !Number.isInteger(saved.attempt) || (saved.attempt ?? 0) < 1) return null;
  const age = now.getTime() - Date.parse(saved.savedAt ?? "");
  if (!(age >= 0 && age <= SAVED_CYCLE_MAX_AGE_MS)) return null;
  const state = saved.state as Partial<CycleState> | undefined;
  if (!state || !RUNNING.includes(state.phase as CyclePhase) || !state.plan || !Array.isArray(state.records)) return null;
  if (!Number.isInteger(state.index) || (state.index ?? -1) < 0 || (state.index ?? 0) > state.records.length) return null;
  const number = (input: unknown) => (typeof input === "number" && Number.isFinite(input) ? Math.max(0, Math.round(input)) : 0);
  return {
    version: 1,
    language: saved.language,
    stageId: saved.stageId,
    attempt: saved.attempt!,
    savedAt: saved.savedAt!,
    elapsedSeconds: number(saved.elapsedSeconds),
    secondsLeft: number(saved.secondsLeft),
    goal: CYCLE_GOALS.includes(saved.goal as CycleGoal) ? saved.goal! : 10,
    text: typeof saved.text === "string" ? saved.text.slice(0, MAX_TEXT) : "",
    state: state as CycleState,
  };
}
