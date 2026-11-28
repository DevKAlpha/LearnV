import { describe, expect, it } from "vitest";
import { withBanks } from "./exercises";
import { practiceTestTracks as rawTracks } from "./practice-tests";

// Stages as the practice cycle sees them: with their authored banks.
const practiceTestTracks = { en: withBanks(rawTracks.en), ko: withBanks(rawTracks.ko) };
import { advancedPracticeTracks } from "./advanced-practice-tests";
import { applyStep, buildCycle, stageInputKind, stageLevel, stagePool } from "../../domain/models/cycle";
import { emptyLearnerModel, recordAnswer, reviewConcepts, type LearnerModel } from "../../domain/models/learner-model";

const now = new Date("2026-11-25T10:00:00.000Z");
const en = practiceTestTracks.en.stages;
const grammar = en.find((stage) => stage.skill === "grammar" && stage.order === 3)!;
const writing = en.find((stage) => stage.skill === "writing" && stage.order === 3)!;
const warmUpPool = en.filter((stage) => stage.id !== grammar.id).flatMap((stage) => stagePool(stage, "en"));

describe("practice cycle", () => {
  it("adapts every existing stage of both languages into exercise items", () => {
    for (const track of [practiceTestTracks.en, practiceTestTracks.ko, advancedPracticeTracks.en, advancedPracticeTracks.ko]) {
      for (const stage of track.stages) {
        const pool = stagePool(stage, track.language);
        expect(pool.length).toBeGreaterThanOrEqual(5);
        expect(new Set(pool.map((item) => item.id)).size).toBe(pool.length);
        expect(pool.every((item) => item.ladder.rungs.at(-1)!.kind === "explain")).toBe(true);
      }
    }
  });

  it("levels items by their place in the path", () => {
    expect(stageLevel({ order: 1, id: "en-grammar-01" })).toBe(1);
    expect(stageLevel({ order: 12, id: "en-grammar-12" })).toBe(3);
    expect(stageLevel({ order: 22, id: "en-grammar-22" })).toBe(5);
    expect(stageLevel({ order: 1, id: "en-c1-grammar-01" })).toBe(5);
  });

  it("sizes the cycle by the learner's goal", () => {
    const build = (goal: 5 | 10 | 20, model: LearnerModel = emptyLearnerModel) => buildCycle({ stage: grammar, language: "en", warmUpPool, model, goal, attempt: 1, day: "2026-11-25", now });
    expect(build(5).guided).toHaveLength(3);
    expect(build(10).guided).toHaveLength(5);
    expect(build(20).guided).toHaveLength(6);
    expect(build(5).estimatedSeconds).toBeLessThan(build(20).estimatedSeconds);
  });

  it("has no warm-up for a new learner and warms up on fading concepts later", () => {
    const fresh = buildCycle({ stage: grammar, language: "en", warmUpPool, model: emptyLearnerModel, goal: 10, attempt: 1, day: "2026-11-25", now });
    expect(fresh.warmUp).toEqual([]);
    let model: LearnerModel = emptyLearnerModel;
    const reading = warmUpPool.filter((item) => item.concepts.includes("en:reading")).slice(0, 3);
    for (const item of reading) model = recordAnswer(model, item, 1, new Date("2026-08-01T10:00:00.000Z"));
    model = reviewConcepts(model, { "en:reading": 3 }, new Date("2026-08-01T10:00:00.000Z"));
    const later = buildCycle({ stage: grammar, language: "en", warmUpPool, model, goal: 10, attempt: 1, day: "2026-11-25", now });
    expect(later.warmUp).toHaveLength(3);
    expect(later.warmUp.every((item) => item.concepts.includes("en:reading"))).toBe(true);
    expect(later.warmUp.every((item) => !stagePool(grammar, "en").some((own) => own.id === item.id))).toBe(true);
  });

  it("practises the focus concepts first in a review of what is fading (10.6)", () => {
    // en-grammar-03 is authored: three concepts. Focus on one; the cycle keeps its length.
    const focus = ["en:zero-article"];
    const plan = buildCycle({ stage: grammar, language: "en", warmUpPool, model: emptyLearnerModel, goal: 10, attempt: 1, day: "2026-11-25", now, focus });
    const focusItems = stagePool(grammar, "en").filter((item) => item.concepts.includes("en:zero-article") && item.role !== "contrast");
    expect(plan.guided).toHaveLength(5);
    expect(plan.guided.slice(0, Math.min(5, focusItems.length)).every((item) => item.concepts.includes("en:zero-article"))).toBe(true);
    // A focus the stage does not train changes nothing.
    const plain = buildCycle({ stage: grammar, language: "en", warmUpPool, model: emptyLearnerModel, goal: 10, attempt: 1, day: "2026-11-25", now });
    expect(buildCycle({ stage: grammar, language: "en", warmUpPool, model: emptyLearnerModel, goal: 10, attempt: 1, day: "2026-11-25", now, focus: ["ko:hada"] }).guided).toEqual(plain.guided);
  });

  it("is the same session on reload and a different one on the next attempt", () => {
    const ids = (attempt: number) => buildCycle({ stage: grammar, language: "en", warmUpPool, model: emptyLearnerModel, goal: 5, attempt, day: "2026-11-25", now }).guided.map((item) => item.id).join();
    expect(ids(1)).toBe(ids(1));
    expect(new Set([1, 2, 3, 4].map(ids)).size).toBeGreaterThan(1);
  });

  it("asks for one to three sentences in short grammar cycles and the full task otherwise", () => {
    const short = applyStep(grammar, "en", 5);
    expect(short.scope).toBe("short");
    expect(short.task.minimumWords).toBeLessThanOrEqual(12);
    expect(short.task.maximumWords).toBeUndefined();
    expect(applyStep(grammar, "en", 20).scope).toBe("full");
    expect(applyStep(writing, "en", 5)).toEqual({ scope: "full", task: writing.productionTask });
    const korean = practiceTestTracks.ko.stages.find((stage) => stage.skill === "vocabulary")!;
    expect(applyStep(korean, "ko", 10).task.minimumCharacters).toBeLessThanOrEqual(30);
  });

  it("plays listening input before the items and applies it in a short summary", () => {
    const media = en.find((stage) => stage.skill === "listening" && stage.media && !stage.input)!;
    expect(stageInputKind(media)).toBe("media");
    // Wave A stages play their own audio script first; the video stays as optional listening.
    const authored = en.find((stage) => stage.id === "en-listening-01")!;
    expect(stageInputKind(authored)).toBe("authored");
    expect(authored.media).toBeDefined();
    expect(stageInputKind(grammar)).toBeNull();
    const summary = applyStep(media, "en", 10);
    expect(summary.scope).toBe("summary");
    expect(summary.task.mode).toBe("writing");
    expect(summary.task.minimumWords).toBe(8);
    const scripted = [...en, ...practiceTestTracks.ko.stages].find((stage) => stage.productionTask.listeningScript && !stage.media);
    if (scripted) expect(stageInputKind(scripted)).toBe("script");
  });
});
