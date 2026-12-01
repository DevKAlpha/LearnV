import { describe, expect, it } from "vitest";
import type { CyclePlan } from "./cycle";
import { cycleRecords, cycleReducer, initialCycleState, recordsToReview } from "./cycle-session";
import type { ExerciseItem } from "./exercise";
import { checkAnswer, type Draft } from "./item-check";
import { mistakeSource } from "./mistake-cards";
import { addMistakes, emptyReviewState, normalizeReviewState } from "./review-deck";

const ladder = { rungs: [{ kind: "question" as const, text: { es: "¿Causa o resultado?", en: "Cause or result?" } }, { kind: "explain" as const, text: { es: "Because = causa.", en: "Because = cause." } }] };
const base = { language: "en" as const, skill: "writing" as const, concepts: ["en:cause-result"], level: 1 as const, prompt: { es: "Completa el hueco.", en: "Fill in the gap." }, ladder };
const plan = (guided: ExerciseItem[]): CyclePlan => ({ stageId: "en-writing-01", goal: 10, seed: 1, warmUp: [], input: null, contrast: null, guided, apply: { task: { mode: "writing", prompt: "", instructions: "", checklist: [] }, scope: "full" }, estimatedSeconds: 60 });

/** Answers one item wrong once with `wrong`, then right with `right`. */
function missedOnce(item: ExerciseItem, wrong: Draft, right: Draft, response: string) {
  let state = cycleReducer(initialCycleState, { type: "start", plan: plan([item]), timed: false, hasInput: false });
  state = cycleReducer(state, { type: "answer", check: checkAnswer(item, wrong), response, ...(wrong.kind === "option" ? { option: wrong.index } : {}) });
  state = cycleReducer(state, { type: "answer", check: checkAnswer(item, right) });
  return recordsToReview(state.records)[0]!;
}

describe("mistake cards from practice items", () => {
  it("keeps the learner's wrong answer and turns a gap item into a typed card", () => {
    const item: ExerciseItem = { ...base, id: "en-writing-01-03", kind: "cloze", source: "I study ___ I like it.", answers: ["because", "as"] };
    const record = missedOnce(item, { kind: "text", text: "so" }, { kind: "text", text: "because" }, "so");
    expect(record.wrong).toEqual(["so"]);
    const source = mistakeSource(record)!;
    expect(source).toMatchObject({ exercise: "cloze", prompt: "I study ___ I like it.", answer: "because", accept: ["as"], kind: "cloze", concepts: ["en:cause-result"] });
    expect([...source.options].sort()).toEqual(["because", "so"]);
    expect(source.options[source.correctIndex]).toBe("because");
    expect(source.hints).toEqual([{ es: "¿Causa o resultado?", en: "Cause or result?" }]);
    expect(source.note).toEqual({ es: "Because = causa.", en: "Because = cause." });
    const card = addMistakes(emptyReviewState, [source]).mistakes[0]!;
    expect(normalizeReviewState({ ...emptyReviewState, mistakes: [card] }).mistakes[0]).toEqual(card);
  });

  it("keeps every option's reason on a choice card", () => {
    const item: ExerciseItem = { ...base, id: "c", kind: "choice", answer: 0, options: [{ text: "because", reason: { es: "Causa." } }, { text: "so", reason: { es: "Resultado." } }, { text: "but", reason: { es: "Contraste." } }] };
    const source = mistakeSource(missedOnce(item, { kind: "option", index: 2 }, { kind: "option", index: 0 }, "but"))!;
    expect(source).toMatchObject({ options: ["because", "so", "but"], correctIndex: 0 });
    expect(source.exercise).toBeUndefined();
    expect(source.reasons?.map((reason) => reason.es)).toEqual(["Causa.", "Resultado.", "Contraste."]);
  });

  it("turns order, spot-the-error and minimal pairs into cards it can review", () => {
    const order: ExerciseItem = { ...base, id: "o", kind: "order", tokens: ["She", "has", "lived", "here"] };
    expect(mistakeSource(missedOnce(order, { kind: "order", blocks: ["She", "lived", "has", "here"] }, { kind: "order", blocks: order.tokens }, "She lived has here"))).toMatchObject({ exercise: "order", tokens: order.tokens, answer: "She has lived here" });
    const spot: ExerciseItem = { ...base, id: "s", kind: "spot-error", tokens: ["She", "have", "lived"], errorIndex: 1, correction: "has" };
    expect(mistakeSource(missedOnce(spot, { kind: "spot", index: 0, text: "x" }, { kind: "spot", index: 1, text: "has" }, "x"))).toMatchObject({ exercise: "cloze", prompt: "She ___ lived", answer: "has" });
    const pair: ExerciseItem = { ...base, id: "p", kind: "minimal-pair", audio: "sheep", pair: ["ship", "sheep"], answer: 1 };
    expect(mistakeSource(missedOnce(pair, { kind: "option", index: 0 }, { kind: "option", index: 1 }, "ship"))).toMatchObject({ options: ["ship", "sheep"], correctIndex: 1, audio: "sheep" });
  });

  it("skips kinds a card cannot review", () => {
    const shadow: ExerciseItem = { ...base, id: "h", kind: "shadow", model: "Hello." };
    expect(mistakeSource({ ...cycleRecords(plan([shadow]))[0]!, wrong: ["x"] })).toBeNull();
  });
});
