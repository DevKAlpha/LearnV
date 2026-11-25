import { describe, expect, it } from "vitest";
import { adjustTier, recentlySeen, selectItems, sessionSeed, shuffleOptions, SUCCESS_WINDOW } from "./adaptive-selection";
import type { ExerciseItem, ExerciseKind, ItemLevel } from "./exercise";
import { emptyLearnerModel, predictSuccess, recordAnswer, type LearnerModel } from "./learner-model";
import { seededRandom } from "./random";

const now = new Date("2026-11-25T10:00:00.000Z");
const ladder = { rungs: [{ kind: "explain" as const, text: { es: "Explicación." } }] };

function choice(id: string, concept: string, level: ItemLevel, kind: ExerciseKind = "choice"): ExerciseItem {
  if (kind === "cloze") return { id, kind, language: "en", skill: "grammar", concepts: [concept], level, prompt: { es: "?" }, ladder, answers: ["x"] };
  return {
    id, kind: "choice", language: "en", skill: "grammar", concepts: [concept], level, prompt: { es: "?" }, answer: 0,
    options: [0, 1, 2, 3].map((index) => ({ text: `${id}-${index}`, reason: { es: `r${index}` } })),
    ladder: { byOption: { 1: { es: "¿Por qué no 1?" } }, rungs: [{ kind: "narrow", text: { es: "Quedan dos." }, remove: [2, 3] }, { kind: "explain", text: { es: "Explicación." } }] },
  };
}

/** A learner who is strong on "a", average on "b" and weak on "c". */
function learner(): LearnerModel {
  let model: LearnerModel = emptyLearnerModel;
  for (let index = 0; index < 12; index++) {
    model = recordAnswer(model, { id: `warm-a-${index}`, concepts: ["a"], level: 3, kind: "choice" }, 1, now);
    model = recordAnswer(model, { id: `warm-c-${index}`, concepts: ["c"], level: 3, kind: "choice" }, 0, now);
  }
  return model;
}

const pool = ["a", "b", "c"].flatMap((concept) => ([1, 2, 3, 4, 5] as ItemLevel[]).flatMap((level) => [choice(`${concept}-${level}`, concept, level), choice(`${concept}-${level}-typed`, concept, level, "cloze")]));

describe("adaptive selection", () => {
  it("prefers items in the 0.75–0.92 success window when the pool has them", () => {
    const model = learner();
    const inWindow = pool.filter((item) => { const p = predictSuccess(model, item); return p >= SUCCESS_WINDOW[0] && p <= SUCCESS_WINDOW[1]; });
    const picked = selectItems(pool, model, { count: 4, seed: 7, now });
    expect(inWindow.length).toBeGreaterThanOrEqual(4);
    const share = picked.filter((item) => { const p = predictSuccess(model, item); return p >= SUCCESS_WINDOW[0] && p <= SUCCESS_WINDOW[1]; }).length / picked.length;
    expect(share).toBeGreaterThanOrEqual(0.75);
  });

  it("is deterministic for one seed and varies across seeds", () => {
    const model = learner();
    const ids = (seed: number) => selectItems(pool, model, { count: 5, seed, now }).map((item) => item.id).join();
    expect(ids(11)).toBe(ids(11));
    const distinct = new Set(Array.from({ length: 12 }, (_, seed) => ids(seed + 1)));
    expect(distinct.size).toBeGreaterThan(1);
  });

  it("keeps back recently seen items while enough others remain", () => {
    const exclude = new Set(pool.slice(0, 20).map((item) => item.id));
    const picked = selectItems(pool, emptyLearnerModel, { count: 6, seed: 3, now, exclude });
    expect(picked.every((item) => !exclude.has(item.id))).toBe(true);
    // A small pool still fills the session, with kept-back items last resort.
    const small = pool.slice(0, 4);
    expect(selectItems(small, emptyLearnerModel, { count: 4, seed: 3, now, exclude: new Set([small[0]!.id]) })).toHaveLength(4);
  });

  it("never lets one concept fill more than half the session when others exist", () => {
    const picked = selectItems(pool, emptyLearnerModel, { count: 6, seed: 5, now });
    const perConcept = new Map<string, number>();
    for (const item of picked) perConcept.set(item.concepts[0]!, (perConcept.get(item.concepts[0]!) ?? 0) + 1);
    expect(Math.max(...perConcept.values())).toBeLessThanOrEqual(3);
    // Interleaved: no two neighbours share a concept when it can be avoided.
    expect(picked.some((item, index) => index > 0 && item.concepts[0] === picked[index - 1]!.concepts[0])).toBe(false);
  });

  it("shuffles options and keeps the answer, option questions and narrowing aligned", () => {
    const original = choice("s-1", "a", 3);
    const shuffled = shuffleOptions(original, seededRandom(99));
    if (shuffled.kind !== "choice" || original.kind !== "choice") throw new Error("kind");
    expect(shuffled.options[shuffled.answer]!.text).toBe(original.options[original.answer]!.text);
    const byOption = Object.entries(shuffled.ladder.byOption ?? {});
    expect(byOption).toHaveLength(1);
    expect(shuffled.options[Number(byOption[0]![0])]!.text).toBe("s-1-1");
    const narrow = shuffled.ladder.rungs[0]!;
    expect(narrow.kind === "narrow" && narrow.remove!.map((index) => shuffled.options[index]!.text).sort()).toEqual(["s-1-2", "s-1-3"]);
  });

  it("lists the items of a pool met most recently", () => {
    let model: LearnerModel = emptyLearnerModel;
    model = recordAnswer(model, pool[0]!, 1, now);
    model = recordAnswer(model, pool[1]!, 1, new Date(now.getTime() + 1000));
    expect([...recentlySeen(pool, model, 1)]).toEqual([pool[1]!.id]);
  });

  it("steps the format down after two misses and up after three first-try successes", () => {
    expect(adjustTier(2, [true, false, false])).toBe(1);
    expect(adjustTier(0, [false, false])).toBe(0);
    expect(adjustTier(1, [true, true, true])).toBe(2);
    expect(adjustTier(2, [true, true, true])).toBe(2);
    expect(adjustTier(1, [true, false, true])).toBe(1);
  });

  it("derives one seed per stage, attempt and day", () => {
    expect(sessionSeed("en-grammar-01", 1, "2026-11-25")).toBe(sessionSeed("en-grammar-01", 1, "2026-11-25"));
    expect(sessionSeed("en-grammar-01", 2, "2026-11-25")).not.toBe(sessionSeed("en-grammar-01", 1, "2026-11-25"));
  });
});
