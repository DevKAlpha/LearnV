import { describe, expect, it } from "vitest";
import { checkTyped, editDistance, isMatchCorrect, isOrderAccepted, missingChunks, toJamo } from "./answer-check";

describe("typed answers", () => {
  it("ignores case, final punctuation and extra spaces", () => {
    expect(checkTyped("  I Have  lived here.", { language: "en", answers: ["I have lived here"] })).toEqual({ correct: true, notes: [], nearMiss: false });
  });

  it("accepts missing or extra commas inside the sentence, and notes them", () => {
    expect(checkTyped("Moreover the programme is free", { language: "en", answers: ["Moreover, the programme is free"] })).toMatchObject({ correct: true, notes: ["punctuation"] });
    expect(checkTyped("The fee is low; however, it is busy", { language: "en", answers: ["The fee is low. However, it is busy"] }).correct).toBe(false);
  });

  it("accepts one slip inside a long English word, and notes it", () => {
    const result = checkTyped("I stayed becuase it was late", { language: "en", answers: ["I stayed because it was late"] });
    expect(result).toMatchObject({ correct: true, notes: ["typo"] });
  });

  it("never accepts a different ending: that is grammar, not a typo", () => {
    const result = checkTyped("She studies yesterday", { language: "en", answers: ["She studied yesterday"] });
    expect(result.correct).toBe(false);
    expect(result.nearMiss).toBe(true);
  });

  it("does not forgive slips in short words", () => {
    expect(checkTyped("it is late", { language: "en", answers: ["is it late"] }).correct).toBe(false);
    expect(checkTyped("I has", { language: "en", answers: ["I had"] }).correct).toBe(false);
  });

  it("accepts Korean word spacing differences and notes them", () => {
    expect(checkTyped("학교에갔어요", { language: "ko", answers: ["학교에 갔어요"] })).toMatchObject({ correct: true, notes: ["spacing"] });
  });

  it("marks a Korean answer one jamo away as a near miss, not correct", () => {
    // 를 for 을 after a final consonant: one jamo (ㄹ) apart.
    const result = checkTyped("책를 읽어요", { language: "ko", answers: ["책을 읽어요"] });
    expect(result).toMatchObject({ correct: false, nearMiss: true });
  });

  it("returns the misconception a known wrong answer reveals", () => {
    const why = { es: "Con «since» el inglés usa el present perfect." };
    const result = checkTyped("I live here since 2020", { language: "en", answers: ["I have lived here since 2020"], diagnoses: [{ when: ["I live here since 2020"], why }] });
    expect(result.correct).toBe(false);
    expect(result.diagnosis).toEqual(why);
    expect(checkTyped("I am living here since 2020", { language: "en", answers: ["I have lived here since 2020"], diagnoses: [{ includes: "am living", why }] }).diagnosis).toEqual(why);
  });

  it("rejects an empty answer", () => {
    expect(checkTyped("   ", { language: "en", answers: ["yes"] }).correct).toBe(false);
  });
});

describe("helpers", () => {
  it("counts an adjacent transposition as one edit", () => {
    expect(editDistance([..."because"], [..."becuase"])).toBe(1);
    expect(editDistance([..."abc"], [..."abc"])).toBe(0);
  });

  it("splits Hangul into jamo", () => {
    expect(toJamo("갔어")).toEqual(["ㄱ", "ㅏ", "ㅆ", "ㅇ", "ㅓ"]);
  });

  it("lists the required chunks a production misses", () => {
    expect(missingChunks("I have been studying Korean for two years.", ["have been studying", "for", "since"], "en")).toEqual(["since"]);
    expect(missingChunks("저는 한국어를 2년 동안 공부했어요.", ["동안", "공부하고 있어요"], "ko")).toEqual(["공부하고 있어요"]);
  });

  it("accepts alternative block orders", () => {
    const item = { tokens: ["어제", "친구를", "만났어요"], alternatives: [["친구를", "어제", "만났어요"]] };
    expect(isOrderAccepted(["친구를", "어제", "만났어요"], item)).toBe(true);
    expect(isOrderAccepted(["만났어요", "어제", "친구를"], item)).toBe(false);
  });

  it("checks every pair of a matching item", () => {
    const pairs: [string, string][] = [["actually", "en realidad"], ["currently", "actualmente"]];
    expect(isMatchCorrect({ actually: "en realidad", currently: "actualmente" }, pairs)).toBe(true);
    expect(isMatchCorrect({ actually: "actualmente", currently: "en realidad" }, pairs)).toBe(false);
  });
});
