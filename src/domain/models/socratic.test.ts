import { describe, expect, it } from "vitest";
import type { ExerciseItem } from "./exercise";
import { answerItem, currentRung, isExplained, isRevealed, itemOutcome, ladderFor, outcomeEvidence, outcomeScore, removedOptions, shouldAskWhy, startItem } from "./socratic";

const item: ExerciseItem = {
  id: "en-grammar-pp-1",
  kind: "choice",
  language: "en",
  skill: "grammar",
  concepts: ["en:present-perfect"],
  level: 2,
  prompt: { es: "Elige la forma." },
  options: [
    { text: "have lived", reason: { es: "Since + punto en el tiempo." } },
    { text: "live", reason: { es: "Presente: no une pasado y ahora." } },
    { text: "lived", reason: { es: "Pasado cerrado." } },
    { text: "am living", reason: { es: "Progresivo: no con since aquí." } },
  ],
  answer: 0,
  ladder: {
    byOption: { 1: { es: "¿Qué tiempo une un momento del pasado con ahora?" } },
    rungs: [
      { kind: "question", text: { es: "¿Desde cuándo vives allí, y sigues viviendo?" } },
      { kind: "contrast", text: { es: "En español dices «vivo aquí desde 2020». ¿Qué tiempo pide el inglés?" } },
      { kind: "narrow", text: { es: "Quedan dos." }, remove: [2, 3] },
      { kind: "explain", text: { es: "Since + punto en el tiempo pide present perfect." } },
    ],
  },
  why: { options: [{ es: "Une pasado y presente." }, { es: "Es más formal." }, { es: "Es futuro." }], answer: 0 },
};

describe("Socratic ladder", () => {
  it("reveals the worked solution only after a miss with the explanation on screen (story 67)", () => {
    let progress = startItem();
    for (let miss = 0; miss < 4; miss++) {
      progress = answerItem(item, progress, false, { wrongOption: 1 });
      expect(isRevealed(progress), `miss ${miss + 1}`).toBe(false);
    }
    expect(isExplained(item, progress)).toBe(true);
    progress = answerItem(item, progress, false, { wrongOption: 1 });
    expect(isRevealed(progress)).toBe(true);
    // It stays on screen, and the item still ends in the learner's own answer, scored as before.
    progress = answerItem(item, progress, false);
    expect(isRevealed(progress)).toBe(true);
    const done = answerItem(item, progress, true);
    expect(itemOutcome(item, done)).toBe("after-explanation");
    expect(outcomeScore(itemOutcome(item, done))).toBe(0);
  });

  it("treats progress saved before story 67 as not revealed", () => {
    const { revealed: _revealed, ...saved } = startItem();
    expect(isRevealed(saved)).toBe(false);
    expect(isRevealed(answerItem(item, saved, false))).toBe(false);
  });

  it("scores a first-try answer fully and shows no rung", () => {
    const done = answerItem(item, startItem(), true);
    expect(itemOutcome(item, done)).toBe("first-try");
    expect(currentRung(item, done)).toBeNull();
    expect(outcomeScore(itemOutcome(item, done))).toBe(1);
    expect(outcomeEvidence("first-try", 0)).toBe(1);
  });

  it("opens with the question for the chosen wrong option, never the answer", () => {
    const wrong = answerItem(item, startItem(), false, { wrongOption: 1 });
    expect(currentRung(item, wrong)).toEqual({ kind: "question", text: { es: "¿Qué tiempo une un momento del pasado con ahora?" } });
    // The option-specific question replaces the generic one.
    expect(ladderFor(item, wrong).map((rung) => rung.kind)).toEqual(["question", "contrast", "narrow", "explain"]);
    expect(ladderFor(item, wrong)).toHaveLength(4);
  });

  it("uses the generic question when the wrong option has none", () => {
    const wrong = answerItem(item, startItem(), false, { wrongOption: 3 });
    expect(currentRung(item, wrong)?.text).toEqual({ es: "¿Desde cuándo vives allí, y sigues viviendo?" });
  });

  it("puts a typed answer's diagnosis or near miss first", () => {
    const diagnosis = { es: "¿Qué indica «since»?" };
    expect(currentRung(item, answerItem(item, startItem(), false, { diagnosis }))?.text).toEqual(diagnosis);
    expect(currentRung(item, answerItem(item, startItem(), false, { nearMiss: true }))?.text.es).toMatch(/^Casi/u);
  });

  it("walks down one rung per miss, narrows, and stops at the explanation", () => {
    let progress = startItem();
    for (let miss = 0; miss < 6; miss++) progress = answerItem(item, progress, false, { wrongOption: 2 });
    expect(progress.rungsShown).toBe(4);
    expect(isExplained(item, progress)).toBe(true);
    expect(removedOptions(item, progress)).toEqual([2, 3]);
    // The learner still has to produce the answer after the explanation.
    expect(itemOutcome(item, progress)).toBeNull();
    const solved = answerItem(item, progress, true);
    expect(itemOutcome(item, solved)).toBe("after-explanation");
    expect(outcomeScore("after-explanation")).toBe(0);
    expect(outcomeEvidence("after-explanation", 4)).toBe(0);
  });

  it("scores a hinted success at half and lowers the evidence with more hints", () => {
    const one = answerItem(item, answerItem(item, startItem(), false, { wrongOption: 1 }), true);
    expect(itemOutcome(item, one)).toBe("assisted");
    expect(outcomeScore("assisted")).toBe(0.5);
    expect(outcomeEvidence("assisted", one.rungsShown)).toBe(0.6);
    expect(outcomeEvidence("assisted", 2)).toBe(0.3);
  });

  it("ignores answers after the item is solved", () => {
    const solved = answerItem(item, startItem(), true);
    expect(answerItem(item, solved, false)).toBe(solved);
  });

  it("asks why deterministically, always when unsure, never without a why", () => {
    expect(shouldAskWhy(item, 42, { conceptSeen: 5, unsure: false })).toBe(shouldAskWhy(item, 42, { conceptSeen: 5, unsure: false }));
    expect(shouldAskWhy(item, 1, { conceptSeen: 9, unsure: true })).toBe(true);
    const { why: _why, ...withoutWhy } = item;
    expect(shouldAskWhy(withoutWhy as ExerciseItem, 1, { conceptSeen: 0, unsure: true })).toBe(false);
    // About one in four over many seeds for a familiar concept.
    const asked = Array.from({ length: 400 }, (_, seed) => shouldAskWhy(item, seed + 1, { conceptSeen: 9, unsure: false })).filter(Boolean).length;
    expect(asked).toBeGreaterThan(60);
    expect(asked).toBeLessThan(140);
  });
});
