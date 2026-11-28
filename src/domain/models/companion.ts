/**
 * The companion (Phase 10.6): a tulip bookmark that reacts to what the learner did, never to what
 * they did not. It praises process and strategy, is concrete, and never blames. Pure: the screen
 * passes the evidence, this returns a pose and a message key.
 */
export const COMPANION_POSES = ["idle", "focused", "encouraging", "proud", "resting", "curious"] as const;
export type CompanionPose = typeof COMPANION_POSES[number];

export type CompanionMessage =
  | "home-start" | "home-fading" | "home-done" | "home-practised"
  | "cycle-focus" | "cycle-ladder"
  | "result-first-try" | "result-hints" | "result-steady"
  | "mastery-fading" | "mastery-growing" | "mastery-new";

export type CompanionContext =
  | { place: "home"; practisedToday: boolean; planComplete: boolean; fading: number }
  | { place: "cycle"; rungShown: boolean }
  | { place: "result"; firstTry: number; total: number }
  | { place: "mastery"; mastered: number; fading: number };

export type CompanionState = { pose: CompanionPose; message: CompanionMessage };

export function companionState(context: CompanionContext): CompanionState {
  switch (context.place) {
    case "home":
      if (context.planComplete) return { pose: "resting", message: "home-done" };
      if (context.fading > 0) return { pose: "encouraging", message: "home-fading" };
      return context.practisedToday ? { pose: "proud", message: "home-practised" } : { pose: "idle", message: "home-start" };
    case "cycle":
      return context.rungShown ? { pose: "curious", message: "cycle-ladder" } : { pose: "focused", message: "cycle-focus" };
    case "result": {
      if (context.total === 0) return { pose: "idle", message: "result-steady" };
      return context.firstTry / context.total >= 0.8 ? { pose: "proud", message: "result-first-try" } : { pose: "encouraging", message: "result-hints" };
    }
    case "mastery":
      if (context.fading > 0) return { pose: "encouraging", message: "mastery-fading" };
      return context.mastered > 0 ? { pose: "proud", message: "mastery-growing" } : { pose: "curious", message: "mastery-new" };
  }
}
