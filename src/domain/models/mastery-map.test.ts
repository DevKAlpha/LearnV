import { describe, expect, it } from "vitest";
import { emptyLearnerModel, recordAnswer, reviewConcepts, type LearnerModel } from "./learner-model";
import { evidenceLevel, fadingReviewStage, masteryMap, type MasteryStage } from "./mastery-map";

const now = new Date("2026-11-28T10:00:00.000Z");
const daysAgo = (days: number) => new Date(now.getTime() - days * 86_400_000);
const item = (concept: string) => ({ id: `${concept.replace(":", "-")}-1`, concepts: [concept], level: 3 as const, kind: "cloze" as const });

/** A concept answered `answers` times at `at`, `firstTry` of them right first time, then reviewed. */
function practise(model: LearnerModel, concept: string, answers: number, firstTry: number, at: Date): LearnerModel {
  let next = model;
  for (let index = 0; index < answers; index++) next = recordAnswer(next, item(concept), index < firstTry ? 1 : 0.6, at);
  return reviewConcepts(next, { [concept]: firstTry === answers ? 3 : 2 }, at);
}

const stages: MasteryStage[] = [
  { id: "ko-grammar-02", skill: "grammar", order: 2, concepts: ["ko:topic-contrast", "ko:new-info-ga"] },
  { id: "ko-grammar-01", skill: "grammar", order: 1, concepts: ["ko:ieyo-yeyo", "ko:ani-eyo"] },
  { id: "ko-grammar-03", skill: "grammar", order: 3, concepts: ["ko:object-particle", "ko:topic-contrast"] },
  { id: "ko-reading-01", skill: "reading", order: 1, concepts: ["ko:sign-requests"] },
];

describe("mastery map", () => {
  let model: LearnerModel = emptyLearnerModel;
  model = practise(model, "ko:ieyo-yeyo", 8, 8, now);
  model = practise(model, "ko:ani-eyo", 3, 1, daysAgo(2));
  model = practise(model, "ko:topic-contrast", 4, 4, daysAgo(90));
  const progress = { "ko-grammar-01": { attempts: 2, bestScore: 90, lastScore: 90, passed: true, lastCompletedAt: now.toISOString() } };
  const unlocked = new Set(["ko-grammar-01", "ko-grammar-02", "ko-reading-01"]);
  const map = masteryMap({ stages, progress, isUnlocked: (id) => unlocked.has(id), model, now });
  const grammar = map.find((skill) => skill.skill === "grammar")!;

  it("states each met concept honestly, with its evidence, in path order", () => {
    expect(grammar.entries.map((entry) => [entry.concept, entry.state])).toEqual([
      ["ko:ieyo-yeyo", "mastered"],
      ["ko:ani-eyo", "learning"],
      ["ko:topic-contrast", "fading"],
      ["ko:new-info-ga", "next"],
    ]);
    expect(grammar.entries[0]).toMatchObject({ firstTry: 8, answers: 8, daysAgo: 0, evidence: "medium", stageId: "ko-grammar-01" });
    expect(grammar.entries[1]).toMatchObject({ firstTry: 1, answers: 3, daysAgo: 2, evidence: "low" });
    expect(grammar.entries[3]).toMatchObject({ answers: 0, daysAgo: null, recall: null });
    expect(grammar.counts).toEqual({ mastered: 1, fading: 1, learning: 1, next: 1 });
  });

  it("lists as next only what the next open stage of each skill trains", () => {
    // ko-grammar-03 is locked: its new concept is not shown yet; a concept met earlier keeps its first stage.
    expect(grammar.entries.some((entry) => entry.concept === "ko:object-particle")).toBe(false);
    expect(grammar.entries.find((entry) => entry.concept === "ko:topic-contrast")?.stageId).toBe("ko-grammar-02");
    expect(map.find((skill) => skill.skill === "reading")?.entries).toEqual([expect.objectContaining({ concept: "ko:sign-requests", state: "next" })]);
  });

  it("sends the fading review to the stage with the most fading concepts", () => {
    expect(fadingReviewStage(map)).toEqual({ stageId: "ko-grammar-02", concepts: ["ko:topic-contrast"] });
    expect(fadingReviewStage(map, (id) => id !== "ko-grammar-02")).toBeNull();
    expect(fadingReviewStage(masteryMap({ stages, progress: {}, isUnlocked: () => true, model: emptyLearnerModel, now }))).toBeNull();
  });

  it("calls evidence low below 6 answers and high from 20", () => {
    expect([evidenceLevel(0), evidenceLevel(5), evidenceLevel(6), evidenceLevel(19), evidenceLevel(20)]).toEqual(["low", "low", "medium", "medium", "high"]);
  });
});
