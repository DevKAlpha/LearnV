import { describe, expect, it } from "vitest";
import type { ExerciseItem } from "./exercise";
import { checkAnswer, draftText, isDraftReady } from "./item-check";

const base = { language: "en" as const, skill: "grammar" as const, concepts: ["en:x"], level: 3 as const, prompt: { es: "?" }, ladder: { rungs: [{ kind: "explain" as const, text: { es: "!" } }] } };
const ko = { ...base, language: "ko" as const };

describe("checking each exercise kind", () => {
  it("grades a choice and remembers the wrong option and its reason", () => {
    const item: ExerciseItem = { ...base, id: "c", kind: "choice", answer: 1, options: [{ text: "live", reason: { es: "presente simple" } }, { text: "have lived", reason: { es: "enlaza con ahora" } }] };
    expect(checkAnswer(item, { kind: "option", index: 0 })).toEqual({ correct: false, notes: [], wrongOption: 0, reason: { es: "presente simple" } });
    expect(checkAnswer(item, { kind: "option", index: 1 }).correct).toBe(true);
    expect(isDraftReady(item, null)).toBe(false);
  });

  it("checks typed answers tolerantly and reports near misses and diagnoses", () => {
    const cloze: ExerciseItem = { ...base, id: "t", kind: "cloze", answers: ["have lived"], diagnoses: [{ when: ["lived"], why: { es: "¿El tiempo ha terminado?" } }] };
    expect(checkAnswer(cloze, { kind: "text", text: "Have lived." }).correct).toBe(true);
    expect(checkAnswer(cloze, { kind: "text", text: "lived" }).diagnosis).toEqual({ es: "¿El tiempo ha terminado?" });
    const korean: ExerciseItem = { ...ko, id: "k", kind: "dictation", answers: ["갔어요"] };
    expect(checkAnswer(korean, { kind: "text", text: "갔어오" })).toMatchObject({ correct: false, nearMiss: true });
    expect(isDraftReady(cloze, { kind: "text", text: "  " })).toBe(false);
  });

  it("checks block order, matching and spotting the error", () => {
    const order: ExerciseItem = { ...ko, id: "o", kind: "order", tokens: ["저는", "학생", "이에요"] };
    expect(isDraftReady(order, { kind: "order", blocks: ["저는"] })).toBe(false);
    expect(checkAnswer(order, { kind: "order", blocks: ["저는", "학생", "이에요"] }).correct).toBe(true);
    expect(checkAnswer(order, { kind: "order", blocks: ["학생", "저는", "이에요"] }).correct).toBe(false);
    const match: ExerciseItem = { ...base, id: "m", kind: "match", pairs: [["library", "biblioteca"], ["bookshop", "librería"]] };
    expect(isDraftReady(match, { kind: "match", chosen: { library: "biblioteca" } })).toBe(false);
    expect(checkAnswer(match, { kind: "match", chosen: { library: "biblioteca", bookshop: "librería" } }).correct).toBe(true);
    const spot: ExerciseItem = { ...base, id: "s", kind: "spot-error", tokens: ["She", "have", "lived", "here"], errorIndex: 1, correction: "has" };
    expect(checkAnswer(spot, { kind: "spot", index: 2, text: "has" }).correct).toBe(false);
    expect(checkAnswer(spot, { kind: "spot", index: 1, text: "has" }).correct).toBe(true);
  });

  it("asks a description for its chunks and length", () => {
    const describe: ExerciseItem = { ...base, id: "d", kind: "describe", scene: "library", chunks: ["there is", "next to"], minWords: 6 };
    expect(checkAnswer(describe, { kind: "text", text: "There is a desk next to the window." })).toEqual({ correct: true, notes: [], missing: [] });
    expect(checkAnswer(describe, { kind: "text", text: "There is a desk." }).missing).toEqual(["next to"]);
  });

  it("walks a dialogue: a good reply leads on, a poor one is a miss with its reason", () => {
    const dialogue: ExerciseItem = { ...base, id: "g", kind: "dialogue", nodes: [
      { id: "a", speaker: "Clerk", line: "Can I help you?", choices: [{ text: "Give me a form.", next: null, good: false, reason: { es: "Demasiado brusco." } }, { text: "Could I have a form, please?", next: "b", good: true, reason: { es: "Cortés." } }] },
      { id: "b", speaker: "Clerk", line: "Here you are.", choices: [{ text: "Thank you!", next: null, good: true, reason: { es: "Cierra bien." } }] },
    ] };
    expect(checkAnswer(dialogue, { kind: "reply", node: "a", choice: 0 })).toEqual({ correct: false, notes: [], reason: { es: "Demasiado brusco." } });
    expect(checkAnswer(dialogue, { kind: "reply", node: "a", choice: 1 }).next).toBe("b");
    expect(checkAnswer(dialogue, { kind: "reply", node: "b", choice: 0 }).correct).toBe(true);
  });

  it("counts shadowing by recognised key words, or as self-assessed without recognition", () => {
    const shadow: ExerciseItem = { ...base, id: "h", kind: "shadow", model: "I would like to study engineering." };
    expect(checkAnswer(shadow, { kind: "speech", keywordShare: 0.5 }).correct).toBe(true);
    expect(checkAnswer(shadow, { kind: "speech", keywordShare: 0.2 }).correct).toBe(false);
    expect(checkAnswer(shadow, { kind: "speech", keywordShare: null })).toEqual({ correct: true, notes: [], selfAssessed: true });
  });

  it("turns the learner's answer into text for the review card", () => {
    const choice: ExerciseItem = { ...base, id: "c", kind: "choice", answer: 0, options: [{ text: "have lived", reason: { es: "" } }, { text: "lived", reason: { es: "" } }] };
    expect(draftText(choice, { kind: "option", index: 1 })).toBe("lived");
    const order: ExerciseItem = { ...base, id: "o", kind: "order", tokens: ["a", "b"] };
    expect(draftText(order, { kind: "order", blocks: ["b", "a"] })).toBe("b a");
    const spot: ExerciseItem = { ...base, id: "s", kind: "spot-error", tokens: ["She", "have", "lived"], errorIndex: 1, correction: "has" };
    expect(draftText(spot, { kind: "spot", index: 1, text: "haz" })).toBe("haz");
    expect(draftText(spot, { kind: "spot", index: 0, text: "x" })).toBe("have");
    expect(draftText(choice, { kind: "speech", keywordShare: 1 })).toBeUndefined();
  });

  it("rejects a draft of the wrong shape", () => {
    const item: ExerciseItem = { ...base, id: "c", kind: "cloze", answers: ["x"] };
    expect(checkAnswer(item, { kind: "option", index: 0 }).correct).toBe(false);
  });
});
