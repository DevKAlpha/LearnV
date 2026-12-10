import { describe, expect, it } from "vitest";
import { DEFAULT_PATH_VIEW, encodePathSteps, normalizePathView, planPathArrival } from "./path-journey";

describe("learning route view preference (story 65)", () => {
  it("defaults to the full route", () => {
    expect(DEFAULT_PATH_VIEW).toEqual({ trimmed: false });
  });
  it("keeps only an explicit trimmed choice", () => {
    expect(normalizePathView({ trimmed: true })).toEqual({ trimmed: true });
    expect(normalizePathView({ trimmed: false })).toEqual({ trimmed: false });
  });
  it.each([null, undefined, "trimmed", 1, [], [true], { trimmed: "yes" }, { trimmed: 1 }, { other: true }])("falls back to the full route for %j", (raw) => {
    expect(normalizePathView(raw)).toEqual(DEFAULT_PATH_VIEW);
  });
});

describe("companion journey on the learning route (story 65)", () => {
  it("encodes each step as one letter", () => {
    expect(encodePathSteps(["passed", "passed", "open", "locked"])).toBe("ppol");
    expect(encodePathSteps([])).toBe("");
  });

  it.each([
    ["no earlier snapshot", null, "ppol"],
    ["nothing changed", "ppol", "ppol"],
    ["the route changed shape", "pol", "ppol"],
    ["an empty route", "", ""],
    ["only the level test opened steps", "olll", "oooo"],
    ["a step was lost, not passed", "ppol", "pool"],
  ])("plans no journey when %s", (_, previous, next) => {
    expect(planPathArrival(previous, next)).toBeNull();
  });

  it("hops one step after a pass and opens the next activity", () => {
    expect(planPathArrival("ppolll", "pppoll")).toEqual({ from: 2, to: 3, travel: 1, walked: [2], unlocked: [3], focus: 3 });
  });

  it("shortens long journeys to the last three hops", () => {
    const plan = planPathArrival("olllllll", "pppppppo");
    expect(plan).toMatchObject({ from: 4, to: 7, travel: 3, walked: [4, 5, 6], focus: 7 });
    expect(plan?.unlocked).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(planPathArrival("olllllll", "pppppppo", 1)).toMatchObject({ from: 6, travel: 1, walked: [6] });
  });

  it("rests on the last step when the route is complete", () => {
    expect(planPathArrival("pppo", "pppp")).toEqual({ from: 3, to: 3, travel: 0, walked: [], unlocked: [], focus: 3 });
    expect(planPathArrival("ppol", "pppp")).toEqual({ from: 2, to: 3, travel: 1, walked: [2], unlocked: [3], focus: 3 });
  });

  it("stays in place when a later step is passed and the next activity is unchanged", () => {
    expect(planPathArrival("pooo", "popo")).toEqual({ from: 1, to: 1, travel: 0, walked: [], unlocked: [], focus: 1 });
  });
});
