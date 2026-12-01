import { describe, expect, it } from "vitest";
import { emptyLearnerModel, recordCycle } from "./learner-model";
import { learningInsights, percent } from "./learning-insights";

describe("how you learn (Phase 10.9)", () => {
  // Saturday 28 November 2026: this week starts on Monday 23.
  const today = "2026-11-28";
  let model = emptyLearnerModel;
  model = recordCycle(model, "2026-11-24", { cycles: 2, firstTry: 8, graded: 10, hinted: 2, sure: 6, sureRight: 5, unsure: 4, unsureRight: 1, delayed: 3, delayedKept: 2 });
  model = recordCycle(model, "2026-11-17", { cycles: 1, firstTry: 3, graded: 6, hinted: 3, sure: 2, sureRight: 1 });
  // Older than six weeks: kept by the model, out of the weekly view, still in the totals.
  model = recordCycle(model, "2026-10-05", { cycles: 1, firstTry: 2, graded: 4, delayed: 1, delayedKept: 1 });
  const insights = learningInsights(model, { "2026-11-24": 900, "2026-11-25": 300, "2026-11-18": 600 }, today);

  it("lays out the last six weeks, oldest first, with first-time answers, hints and minutes", () => {
    expect(insights.weeks.map((week) => week.start)).toEqual(["2026-10-19", "2026-10-26", "2026-11-02", "2026-11-09", "2026-11-16", "2026-11-23"]);
    expect(insights.weeks.at(-1)).toEqual({ start: "2026-11-23", cycles: 2, minutes: 20, graded: 10, firstTry: 8, hinted: 2 });
    expect(insights.weeks.at(-2)).toMatchObject({ cycles: 1, minutes: 10, graded: 6, firstTry: 3, hinted: 3 });
    expect(insights.hints).toEqual({ thisWeek: { part: 2, total: 10 }, previous: { part: 3, total: 6 } });
  });

  it("adds delayed retention and calibration over everything the model keeps", () => {
    expect(insights.retention).toEqual({ part: 3, total: 4 });
    expect(insights.calibration).toEqual({ sure: { part: 6, total: 8 }, unsure: { part: 1, total: 4 } });
    expect(insights.answers).toBe(20);
    expect(insights.evidence).toBe("low");
    expect(percent(insights.calibration.sure)).toBe(75);
    expect(percent({ part: 0, total: 0 })).toBeNull();
  });

  it("is empty without practice, and older stored days without the new counts read as zero", () => {
    const empty = learningInsights(emptyLearnerModel, {}, today);
    expect(empty.weeks.every((week) => week.graded === 0 && week.minutes === 0)).toBe(true);
    expect(empty.retention).toEqual({ part: 0, total: 0 });
    const legacy = learningInsights({ days: { "2026-11-24": { cycles: 1, seconds: 60, firstTry: 2, graded: 3 } } }, {}, today);
    expect(legacy.weeks.at(-1)).toMatchObject({ graded: 3, firstTry: 2, hinted: 0 });
  });
});
