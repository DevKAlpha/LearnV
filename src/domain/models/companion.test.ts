import { describe, expect, it } from "vitest";
import { companionState } from "./companion";

describe("companion", () => {
  it("rests when today's plan is done and points at what fades before anything else", () => {
    expect(companionState({ place: "home", practisedToday: true, planComplete: true, fading: 3 })).toEqual({ pose: "resting", message: "home-done" });
    expect(companionState({ place: "home", practisedToday: true, planComplete: false, fading: 2 })).toEqual({ pose: "encouraging", message: "home-fading" });
    expect(companionState({ place: "home", practisedToday: true, planComplete: false, fading: 0 })).toEqual({ pose: "proud", message: "home-practised" });
    expect(companionState({ place: "home", practisedToday: false, planComplete: false, fading: 0 })).toEqual({ pose: "idle", message: "home-start" });
  });

  it("is curious while a guiding question is open and focused otherwise", () => {
    expect(companionState({ place: "cycle", rungShown: true }).pose).toBe("curious");
    expect(companionState({ place: "cycle", rungShown: false }).pose).toBe("focused");
  });

  it("praises the process after a cycle: first-try work, or the hints that will not be needed tomorrow", () => {
    expect(companionState({ place: "result", firstTry: 4, total: 5 })).toEqual({ pose: "proud", message: "result-first-try" });
    expect(companionState({ place: "result", firstTry: 2, total: 5 })).toEqual({ pose: "encouraging", message: "result-hints" });
    expect(companionState({ place: "result", firstTry: 0, total: 0 })).toEqual({ pose: "idle", message: "result-steady" });
  });

  it("reads the mastery map: fading first, then growth, then curiosity", () => {
    expect(companionState({ place: "mastery", mastered: 5, fading: 1 }).message).toBe("mastery-fading");
    expect(companionState({ place: "mastery", mastered: 5, fading: 0 }).message).toBe("mastery-growing");
    expect(companionState({ place: "mastery", mastered: 0, fading: 0 }).message).toBe("mastery-new");
  });
});
