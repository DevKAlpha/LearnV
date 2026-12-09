/**
 * The learning route (Story 65). Pure: how the route is shown, kept apart from `language-path.ts`
 * because that module is part of the startup chunk and this one only serves the lazy route page.
 */

import type { EffectsPreferences } from "./effects";

/** Full shows every activity of the skill; trimmed shows the steps around the next activity. */
export type PathView = "full" | "trimmed";

/** Device preference, one for every route: the learner trims or opens the route themselves. */
export type PathViewPreference = { trimmed: boolean };

export const DEFAULT_PATH_VIEW: PathViewPreference = { trimmed: false };

export function normalizePathView(raw: unknown): PathViewPreference {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return DEFAULT_PATH_VIEW;
  return (raw as { trimmed?: unknown }).trimmed === true ? { trimmed: true } : DEFAULT_PATH_VIEW;
}

/** One letter per step of a skill's route: passed, open or locked. */
export type PathStepState = "passed" | "open" | "locked";
const LETTER: Record<PathStepState, string> = { passed: "p", open: "o", locked: "l" };

/** A compact snapshot of a route, e.g. "pppol…", compared between two visits. */
export function encodePathSteps(states: readonly PathStepState[]): string {
  return states.map((state) => LETTER[state]).join("");
}

/** What changed since the learner last saw the route, as the companion's journey. */
export type PathArrival = {
  /** Step the companion leaves from (its old place, at most `maxTravel` steps back). */
  from: number;
  /** Step it lands on: the new next activity, or the last step once the route is complete. */
  to: number;
  /** Steps hopped, 0 when it stays in place. */
  travel: number;
  /** Roads walked, by the index of the step they leave from. */
  walked: number[];
  /** Steps that opened since the last visit. */
  unlocked: number[];
  /** Step to bring into view. */
  focus: number;
};

/** The companion's place: the first step not passed, or the last step of a complete route. */
const placeOf = (steps: string) => {
  const next = [...steps].findIndex((letter) => letter !== "p");
  return next < 0 ? steps.length - 1 : next;
};

/**
 * Compares two snapshots of the same route. No journey without an earlier snapshot, when nothing
 * changed, when the route changed shape, or when steps only opened without a new pass (the
 * level test opens steps; that is not an arrival). Long journeys are shortened to `maxTravel` hops.
 */
export function planPathArrival(previous: string | null, next: string, maxTravel = 3): PathArrival | null {
  if (!previous || previous === next || previous.length !== next.length || next.length === 0) return null;
  const passedNow = [...next].some((letter, index) => letter === "p" && previous[index] !== "p");
  if (!passedNow) return null;
  const to = placeOf(next);
  const from = Math.max(Math.min(placeOf(previous), to), to - maxTravel);
  const walked = Array.from({ length: to - from }, (_, offset) => from + offset);
  const unlocked = [...next].flatMap((letter, index) => letter !== "l" && previous[index] === "l" ? [index] : []);
  return { from, to, travel: to - from, walked, unlocked, focus: to };
}

/**
 * The arrival (the companion's hop, sparks, the walked road) is a visual celebration: it needs
 * celebrations on and rich motion allowed on this screen. Kept here, not in `effects.ts`, which is
 * part of the startup chunk.
 */
export function pathCelebrationsAllowed(preferences: EffectsPreferences, richMotion: boolean): boolean {
  return preferences.celebrations && richMotion;
}
