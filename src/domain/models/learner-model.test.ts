import { describe, expect, it } from "vitest";
import {
  conceptRating, conceptRetrievability, conceptState, emptyLearnerModel, fadingConcepts, itemDifficulty, MAX_DAYS, MAX_ITEMS,
  normalizeLearnerModel, predictSuccess, recentAccuracy, recordAnswer, recordCycle, reviewConcepts, type LearnerModel,
} from "./learner-model";

const now = new Date("2026-11-25T10:00:00.000Z");
const item = { id: "en-grammar-pp-1", concepts: ["en:present-perfect"], level: 3 as const, kind: "choice" as const };
const later = (days: number) => new Date(now.getTime() + days * 86_400_000);

describe("learner model", () => {
  it("predicts an even chance for an unseen concept at level 3 recognition", () => {
    expect(predictSuccess(emptyLearnerModel, item)).toBeCloseTo(0.5);
    expect(itemDifficulty(3, "choice")).toBe(0);
    expect(itemDifficulty(3, "cloze")).toBe(0.5);
    expect(itemDifficulty(5, "produce")).toBe(3);
    expect(predictSuccess(emptyLearnerModel, { ...item, kind: "translate" })).toBeLessThan(0.5);
  });

  it("raises ability after first-try successes and lowers it after failures", () => {
    const up = recordAnswer(emptyLearnerModel, item, 1, now);
    const down = recordAnswer(emptyLearnerModel, item, 0, now);
    expect(up.concepts["en:present-perfect"]!.theta).toBeGreaterThan(0);
    expect(down.concepts["en:present-perfect"]!.theta).toBeLessThan(0);
    expect(up.items[item.id]).toEqual({ seen: 1, lastSeen: now.toISOString(), last: 2 });
    expect(recordAnswer(emptyLearnerModel, item, 0.6, now).items[item.id]!.last).toBe(1);
  });

  it("moves less as evidence grows", () => {
    let model: LearnerModel = emptyLearnerModel;
    const steps: number[] = [];
    for (let index = 0; index < 30; index++) {
      const before = model.concepts["en:present-perfect"]?.theta ?? 0;
      model = recordAnswer(model, item, index % 2, now);
      steps.push(Math.abs(model.concepts["en:present-perfect"]!.theta - before));
    }
    expect(steps.at(-1)!).toBeLessThan(steps[0]!);
    expect(model.concepts["en:present-perfect"]!.recent).toHaveLength(10);
  });

  it("remembers through FSRS and reports what is fading", () => {
    let model = recordAnswer(emptyLearnerModel, item, 1, now);
    expect(conceptRetrievability(model.concepts["en:present-perfect"]!, now)).toBeNull();
    model = reviewConcepts(model, { "en:present-perfect": conceptRating(1) }, now);
    expect(conceptRetrievability(model.concepts["en:present-perfect"]!, later(1))!).toBeGreaterThan(0.8);
    expect(fadingConcepts(model, later(1))).toEqual([]);
    expect(fadingConcepts(model, later(60))).toEqual(["en:present-perfect"]);
    expect(conceptState(model.concepts["en:present-perfect"], later(60))).toBe("fading");
    expect(conceptState(undefined, now)).toBe("new");
  });

  it("rates a concept by its worst outcome in the cycle", () => {
    expect(conceptRating(1)).toBe(3);
    expect(conceptRating(0.6)).toBe(2);
    expect(conceptRating(0)).toBe(1);
  });

  it("calls a concept mastered only with recent first-try evidence and good recall", () => {
    let model: LearnerModel = emptyLearnerModel;
    for (let index = 0; index < 5; index++) model = recordAnswer(model, item, 1, now);
    model = reviewConcepts(model, { "en:present-perfect": 3 }, now);
    // Five answers are not enough evidence yet.
    expect(conceptState(model.concepts["en:present-perfect"], now)).toBe("learning");
    model = recordAnswer(model, item, 1, now);
    expect(recentAccuracy(model.concepts["en:present-perfect"]!)).toBe(1);
    expect(conceptState(model.concepts["en:present-perfect"], now)).toBe("mastered");
    expect(conceptState(model.concepts["en:present-perfect"], later(90))).toBe("fading");
    // Three hinted answers out of the last ten keep it in "learning".
    for (let index = 0; index < 3; index++) model = recordAnswer(model, item, 0.6, now);
    expect(conceptState(model.concepts["en:present-perfect"], now)).toBe("learning");
  });

  it("adds cycles to the day's totals", () => {
    const model = recordCycle(recordCycle(emptyLearnerModel, "2026-11-25", { cycles: 1, seconds: 300, firstTry: 4, graded: 5 }), "2026-11-25", { cycles: 1, seconds: 120.4, firstTry: 2, graded: 3 });
    expect(model.days["2026-11-25"]).toEqual({ cycles: 2, seconds: 420, firstTry: 6, graded: 8 });
  });
});

describe("stored learner model", () => {
  it("round-trips through JSON", () => {
    let model = recordAnswer(emptyLearnerModel, item, 1, now);
    model = reviewConcepts(recordCycle(model, "2026-11-25", { cycles: 1 }), { "en:present-perfect": 3 }, now);
    expect(normalizeLearnerModel(JSON.parse(JSON.stringify(model)))).toEqual(model);
  });

  it("drops invalid entries and anything that is not version 1", () => {
    expect(normalizeLearnerModel({ version: 2 })).toEqual(emptyLearnerModel);
    expect(normalizeLearnerModel("nope")).toEqual(emptyLearnerModel);
    const model = recordAnswer(emptyLearnerModel, item, 1, now);
    const broken = JSON.parse(JSON.stringify(model));
    broken.concepts["bad.id"] = broken.concepts["en:present-perfect"];
    broken.concepts["en:present-perfect"].theta = 99;
    broken.concepts["en:present-perfect"].recent = "1x0";
    broken.items["x"] = { lastSeen: "yesterday" };
    broken.days["not-a-day"] = { cycles: 1 };
    const normal = normalizeLearnerModel(broken);
    expect(Object.keys(normal.concepts)).toEqual(["en:present-perfect"]);
    expect(normal.concepts["en:present-perfect"]!.theta).toBe(4);
    expect(normal.concepts["en:present-perfect"]!.recent).toBe("10");
    expect(Object.keys(normal.items)).toEqual([item.id]);
    expect(normal.days).toEqual({});
  });

  it("keeps the most recent 1,500 items and 60 days", () => {
    const items = Object.fromEntries(Array.from({ length: MAX_ITEMS + 20 }, (_, index) => [`item-${index}`, { seen: 1, lastSeen: new Date(now.getTime() + index * 1000).toISOString(), last: 2 }]));
    const days = Object.fromEntries(Array.from({ length: MAX_DAYS + 5 }, (_, index) => [later(index).toISOString().slice(0, 10), { cycles: 1, seconds: 60, firstTry: 1, graded: 1 }]));
    const normal = normalizeLearnerModel({ version: 1, concepts: {}, items, days });
    expect(Object.keys(normal.items)).toHaveLength(MAX_ITEMS);
    expect(normal.items["item-0"]).toBeUndefined();
    expect(normal.items[`item-${MAX_ITEMS + 19}`]).toBeDefined();
    expect(Object.keys(normal.days)).toHaveLength(MAX_DAYS);
    expect(normal.days[now.toISOString().slice(0, 10)]).toBeUndefined();
  });
});
