import { describe, expect, it } from "vitest";
import { cursorPlan } from "./cursor-plan";
import { DEFAULT_EFFECTS, normalizeEffects } from "./effects";

const desktop = { finePointer: true, reducedMotion: false, forcedColors: false };

describe("journal cursor plan (story 64)", () => {
  it("runs by default on a desktop pointer", () => {
    expect(DEFAULT_EFFECTS.cursor).toBe(true);
    expect(normalizeEffects({ celebrations: true }).cursor).toBe(true);
    expect(cursorPlan(DEFAULT_EFFECTS, desktop)).toEqual({ enabled: true, animated: true });
  });

  it("stays still, without the animated layer, under reduced motion or with effects off", () => {
    expect(cursorPlan(DEFAULT_EFFECTS, { ...desktop, reducedMotion: true })).toEqual({ enabled: true, animated: false, still: "reduced-motion" });
    expect(cursorPlan({ ...DEFAULT_EFFECTS, celebrations: false }, desktop)).toEqual({ enabled: true, animated: false, still: "effects" });
  });

  it("keeps the system cursor when the setting, the pointer or forced colours say so", () => {
    expect(cursorPlan({ ...DEFAULT_EFFECTS, cursor: false }, desktop)).toEqual({ enabled: false, reason: "setting" });
    expect(cursorPlan(DEFAULT_EFFECTS, { ...desktop, finePointer: false })).toEqual({ enabled: false, reason: "touch" });
    expect(cursorPlan(DEFAULT_EFFECTS, { ...desktop, forcedColors: true })).toEqual({ enabled: false, reason: "forced-colors" });
    expect(normalizeEffects({ cursor: false }).cursor).toBe(false);
  });
});
