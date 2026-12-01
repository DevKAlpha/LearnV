import { describe, expect, it } from "vitest";
import { speechLadder, writingLadder } from "./socratic-writing";
import { analyzeSpeech } from "./speech-feedback";
import { analyzeWriting, type WritingAnalysis } from "./writing-feedback";

const analysis = (checks: WritingAnalysis["checks"]): WritingAnalysis => ({ language: "en", units: 120, unit: "words", checks, passed: 0 });

describe("offline Socratic ladder for productions (story 63)", () => {
  it("climbs open, locate and rule on the weakest writing point, missing before warning", () => {
    const steps = writingLadder(analysis([
      { id: "connectors", status: "warn", value: 1, items: ["and"] },
      { id: "conclusion", status: "missing" },
      { id: "length", status: "ok", value: 120 },
    ]));
    expect(steps.map((step) => [step.focus, step.level])).toEqual([["conclusion", "open"], ["conclusion", "locate"], ["conclusion", "rule"]]);
  });

  it("quotes only the learner's own words: repeated words and informal forms", () => {
    expect(writingLadder(analysis([{ id: "repetition", status: "warn", items: ["important", "really", "very", "good"] }]))[1]).toEqual({ focus: "repetition", level: "locate", items: ["important", "really", "very"] });
    expect(writingLadder(analysis([{ id: "connectors", status: "warn", items: ["and"] }]))[0]).not.toHaveProperty("items");
  });

  it("asks about missing chunks, then closes with reflection when everything passes", () => {
    const clean = analysis([{ id: "length", status: "ok" }]);
    expect(writingLadder(clean, ["as a result"])[0]).toEqual({ focus: "chunks", level: "open" });
    expect(writingLadder(clean)).toEqual([{ focus: "reflection", level: "open" }]);
  });

  it("works on a real analysis", () => {
    const draft = "I think study abroad is good. I think it is good for me. I want to go to Korea.";
    expect(writingLadder(analyzeWriting(draft, { language: "en", format: "ielts-task2", minimum: 250 }))[0]!.focus).toBe("length");
  });

  it("puts missing key ideas before fillers and pace in spoken answers", () => {
    const keywords = ["scholarship", "engineering", "community", "research"];
    const sparse = analyzeSpeech("um I like um Korea and um the food", 20, "en", keywords);
    expect(speechLadder(sparse)[0]!.focus).toBe("keywords");
    const filled = analyzeSpeech("um I study engineering um because research um helps my community with the scholarship", 30, "en", keywords);
    expect(speechLadder(filled)[1]).toMatchObject({ focus: "fillers", level: "locate", items: ["um"] });
  });
});
