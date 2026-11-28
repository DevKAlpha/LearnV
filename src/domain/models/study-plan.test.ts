import { describe, expect, it } from "vitest";
import { defaultStudyPlan, normalizeStudyPlan, setStudyGoal, setStudyIntention } from "./study-plan";

const now = new Date("2026-11-27T09:00:00.000Z");

describe("study plan", () => {
  it("keeps only the fixed chips and goals; anything else falls back", () => {
    expect(normalizeStudyPlan({ version: 1, goal: 20, when: "commute", where: "library", updatedAt: "2026-11-27T09:00:00.000Z" }))
      .toEqual({ version: 1, goal: 20, when: "commute", where: "library", updatedAt: "2026-11-27T09:00:00.000Z" });
    expect(normalizeStudyPlan({ goal: 15, when: "on the bus with Ana", where: "<script>", updatedAt: "yesterday" })).toEqual(defaultStudyPlan);
    expect(normalizeStudyPlan(null)).toEqual(defaultStudyPlan);
    expect(normalizeStudyPlan([])).toEqual(defaultStudyPlan);
  });

  it("changes only when the learner changes something", () => {
    expect(setStudyGoal(defaultStudyPlan, 10, now)).toBe(defaultStudyPlan);
    expect(setStudyGoal(defaultStudyPlan, 5, now)).toMatchObject({ goal: 5, updatedAt: now.toISOString() });
    const planned = setStudyIntention(defaultStudyPlan, { when: "evening", where: "home" }, now);
    expect(planned).toMatchObject({ when: "evening", where: "home" });
    expect(setStudyIntention(planned, { when: "evening", where: "home" }, now)).toBe(planned);
  });
});
