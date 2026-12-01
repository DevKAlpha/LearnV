import { describe, expect, it } from "vitest";
import { createLearningJourney, recordLearningEvent } from "./learning-journey";
import { emptyLearnerModel, recordAnswer, recordCycle, reviewConcepts, type LearnerModel } from "./learner-model";
import { weeklyReview, weeklySummary } from "./weekly-summary";

describe("weekly summary", () => {
  it("compares the last seven days with the seven before, from evidence only", () => {
    let journey = createLearningJourney(new Date("2026-11-01T08:00:00"));
    const events = [
      { kind: "practice" as const, skill: "listening" as const, language: "ko" as const, score: 40, occurredAt: "2026-11-14T09:00:00" },
      { kind: "practice" as const, skill: "listening" as const, language: "ko" as const, score: 60, occurredAt: "2026-11-12T09:00:00" },
      { kind: "practice" as const, skill: "reading" as const, language: "en" as const, score: 90, occurredAt: "2026-11-10T09:00:00" },
      { kind: "practice" as const, skill: "reading" as const, language: "en" as const, score: 20, occurredAt: "2026-11-05T09:00:00" },
      { kind: "task" as const, itemId: "gks-documents", passed: true, occurredAt: "2026-11-13T09:00:00" },
      { kind: "session" as const, activeSeconds: 600, occurredAt: "2026-11-14T10:00:00" },
      { kind: "session" as const, activeSeconds: 300, occurredAt: "2026-11-06T10:00:00" },
    ];
    for (const event of events) journey = recordLearningEvent(journey, event);
    const summary = weeklySummary(journey, { "2026-11-14": 12, "2026-11-09": 3, "2026-11-07": 8 }, "2026-11-14");
    expect(summary).toMatchObject({ from: "2026-11-08", to: "2026-11-14", minutes: 10, practiceDays: 3, practices: 3, reviewed: 15 });
    expect(summary.previous).toEqual({ minutes: 5, practiceDays: 1, practices: 1, reviewed: 8 });
    expect(summary.weakest).toEqual({ skill: "listening", score: 50 });
  });

  it("has no weakest skill without scored practice", () => {
    expect(weeklySummary(createLearningJourney(), {}, "2026-11-14").weakest).toBeNull();
  });
});

describe("weekly review", () => {
  const now = new Date("2026-11-14T10:00:00.000Z");
  const old = new Date("2026-09-01T10:00:00.000Z");
  const item = (concept: string) => ({ id: concept.replace(":", "-"), concepts: [concept], level: 3 as const, kind: "choice" as const });

  it("adds the cycles and first-try answers of each week and counts concepts by state", () => {
    let model: LearnerModel = emptyLearnerModel;
    model = recordCycle(model, "2026-11-14", { cycles: 1, firstTry: 5, graded: 6 });
    model = recordCycle(model, "2026-11-08", { cycles: 2, firstTry: 7, graded: 12 });
    model = recordCycle(model, "2026-11-07", { cycles: 1, firstTry: 2, graded: 6 });
    for (let index = 0; index < 6; index++) model = recordAnswer(model, item("en:articles"), 1, now);
    model = reviewConcepts(model, { "en:articles": 3 }, now);
    model = reviewConcepts(recordAnswer(model, item("ko:particles"), 1, old), { "ko:particles": 3 }, old);
    model = recordAnswer(model, item("en:since-for"), 0, now);

    const review = weeklyReview(model, "2026-11-14", now);
    expect(review).toMatchObject({ cycles: 3, firstTry: 12, graded: 18, mastered: 1, fading: 1 });
    expect(review.previous).toEqual({ cycles: 1, firstTry: 2, graded: 6 });
  });

  it("is empty without practice", () => {
    expect(weeklyReview(emptyLearnerModel, "2026-11-14", now)).toEqual({ cycles: 0, firstTry: 0, graded: 0, previous: { cycles: 0, firstTry: 0, graded: 0 }, mastered: 0, fading: 0 });
  });
});
