import { describe, expect, it } from "vitest";
import type { ExerciseItem } from "./exercise";
import { answerDiff, closestAnswer, matchReview, responseText, solutionOf, whyOf } from "./exercise-solution";

const base = { language: "en" as const, skill: "grammar" as const, concepts: ["en:obligation"], level: 1 as const, prompt: { es: "x" } };
const ladder = { rungs: [{ kind: "question", text: { es: "¿Obliga?" } }, { kind: "explain", text: { es: "Un modal nunca lleva -s." } }] } as ExerciseItem["ladder"];
const spot: ExerciseItem = { ...base, id: "s", ladder, kind: "spot-error", tokens: ["Students", "musts", "show", "their", "card."], errorIndex: 1, correction: "must" };
const cloze: ExerciseItem = { ...base, id: "c", ladder, kind: "cloze", source: "Return the books ___ 17:30.", answers: ["before", "by"] };
const koCloze: ExerciseItem = { ...base, language: "ko", id: "k", ladder, kind: "cloze", source: "저는 대학생___.", answers: ["이에요"] };

describe("solutionOf (story 67)", () => {
  it("fills the cloze gap and marks the answer", () => {
    expect(solutionOf(cloze)).toEqual({ text: "Return the books before 17:30.", parts: [{ text: "Return the books " }, { text: "before", mark: "fix" }, { text: " 17:30." }], speakable: true });
    expect(solutionOf(koCloze)?.text).toBe("저는 대학생이에요.");
  });

  it("uses the accepted answer closest to what the learner wrote", () => {
    expect(solutionOf(cloze, { response: "bye" })?.parts[1]).toEqual({ text: "by", mark: "fix" });
    expect(closestAnswer("You must return the keys before leave", ["You must return the keys before you leave", "You must return the keys before leaving"], "en")).toBe("You must return the keys before leaving");
    expect(closestAnswer("", ["a", "b"], "en")).toBe("a");
  });

  it("replaces the wrong word of a spot-the-error item and remembers it", () => {
    const solution = solutionOf(spot)!;
    expect(solution.text).toBe("Students must show their card.");
    expect(solution.replaced).toBe("musts");
    expect(solution.parts.filter((part) => part.mark === "fix")).toEqual([{ text: "must", mark: "fix" }]);
  });

  it("gives every kind with one correct form a solution, and none to open production", () => {
    const choice: ExerciseItem = { ...base, id: "ch", ladder, kind: "choice", options: [{ text: "must", reason: { es: "Obliga." } }, { text: "may", reason: { es: "Permite." } }], answer: 0 };
    expect(solutionOf(choice)).toMatchObject({ text: "must", speakable: false });
    expect(solutionOf({ ...base, id: "o", ladder, kind: "order", tokens: ["Return", "the", "books"] })?.text).toBe("Return the books");
    expect(solutionOf({ ...base, id: "m", ladder, kind: "match", pairs: [["closes", "cierra"], ["entrance", "entrada"]] })).toMatchObject({ pairs: [["closes", "cierra"], ["entrance", "entrada"]], speakable: false });
    expect(solutionOf({ ...base, id: "p", ladder, kind: "minimal-pair", audio: "ship", pair: ["ship", "sheep"], answer: 0 })?.text).toBe("ship");
    expect(solutionOf({ ...base, id: "d", ladder, kind: "describe", scene: "x", chunks: [], minWords: 5 })).toBeNull();
  });

});

describe("responseText and answerDiff (story 67)", () => {
  it("turns a spot-the-error draft into the sentence the learner made", () => {
    expect(responseText(spot, { kind: "spot", index: 4, text: "cards." })).toBe("Students musts show their cards.");
    expect(responseText(spot, { kind: "spot", index: null, text: "" })).toBeNull();
    expect(responseText(cloze, { kind: "text", text: "  until " })).toBe("until");
  });

  it("marks only the words to change, ignoring case and final punctuation", () => {
    const diff = answerDiff("Students musts show their cards.", "Students must show their card.");
    expect(diff.response.filter((token) => token.state === "changed").map((token) => token.text)).toEqual(["musts", "cards."]);
    expect(diff.expected.filter((token) => token.state === "changed").map((token) => token.text)).toEqual(["must", "card."]);
    expect(answerDiff("you must SHOW it", "You must show it.").response.every((token) => token.state === "same")).toBe(true);
  });

  it("finds missing and extra words, and compares Korean by eojeol", () => {
    const diff = answerDiff("I have live here", "I have lived here since 2020");
    expect(diff.expected.filter((token) => token.state === "changed").map((token) => token.text)).toEqual(["lived", "since", "2020"]);
    const ko = answerDiff("저는 학생예요", "저는 학생이에요");
    expect(ko.response.map((token) => token.state)).toEqual(["same", "changed"]);
  });

  it("reviews matching pairs one by one", () => {
    const match: ExerciseItem = { ...base, id: "m", ladder, kind: "match", pairs: [["closes", "cierra"], ["entrance", "entrada"]] };
    expect(matchReview(match, { closes: "entrada", entrance: "entrada" })).toEqual([
      { left: "closes", chosen: "entrada", right: "cierra", ok: false },
      { left: "entrance", chosen: "entrada", right: "entrada", ok: true },
    ]);
  });
});

describe("whyOf (story 67)", () => {
  it("keeps the item's own reason and the concept rule", () => {
    expect(whyOf(spot, null)).toEqual({ reason: null, rule: { es: "Un modal nunca lleva -s." } });
    expect(whyOf(spot, { reason: { es: "Obliga." } })).toEqual({ reason: { es: "Obliga." }, rule: { es: "Un modal nunca lleva -s." } });
  });
});
