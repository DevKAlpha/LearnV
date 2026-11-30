import { describe, expect, it } from "vitest";
import { bankLoaders } from "./bank-loaders";
import { exerciseBanks } from "./index";
import { loadedExerciseBanks, loadExerciseBanks } from "./load";
import { stageConcepts } from "./stage-concepts";

// Generated registries (scripts/exercise-banks.mjs): run it again after adding or changing a stage file.
const banks = { ...exerciseBanks.en, ...exerciseBanks.ko };

describe("generated bank registries", () => {
  it("list every authored stage, and only those", () => {
    const ids = Object.keys(banks).sort();
    expect(Object.keys(stageConcepts).sort()).toEqual(ids);
    expect(Object.keys(bankLoaders).sort()).toEqual(ids);
  });

  it("carry each stage's concepts in bank order, so the mastery map needs no bank", () => {
    for (const [id, bank] of Object.entries(banks)) expect(stageConcepts[id], id).toEqual(Object.keys(bank.concepts));
  });
});

describe("per-stage bank loading", () => {
  it("loads only the requested stages, skips stages without a bank, and keeps one object per set", async () => {
    expect(loadedExerciseBanks("ko", ["ko-reading-01"])).toBeNull();
    const loaded = await loadExerciseBanks("ko", ["ko-reading-01", "ko-grammar-02", "ko-grammar-02", "ko-reading-09"]);
    expect(Object.keys(loaded)).toEqual(["ko-grammar-02", "ko-reading-01"]);
    expect(loaded["ko-reading-01"]).toBe(banks["ko-reading-01"]);
    expect(loadedExerciseBanks("ko", ["ko-reading-01", "ko-grammar-02"])).toBe(loaded);
    expect(loadedExerciseBanks("ko", ["ko-writing-01"])).toBeNull();
  });

  it("loads every stage of a language when none are named (the level test)", async () => {
    const all = await loadExerciseBanks("en");
    expect(Object.keys(all).sort()).toEqual(Object.keys(exerciseBanks.en).sort());
  });
});
