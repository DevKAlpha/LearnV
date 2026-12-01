import { describe, expect, it } from "vitest";
import { acceptedAnswers, fromLegacyQuestion, helpLocaleOf, helpText, kindTier, type ExerciseItem } from "./exercise";
import type { TestQuestion } from "./language-test";

const legacy: TestQuestion = {
  id: "en-grammar-03-main",
  skill: "Grammar",
  prompt: "Choose the right form.",
  passage: "I ___ in Madrid since 2020.",
  options: ["have lived", "live", "lived", "am living"],
  correctIndex: 0,
  explanation: "Present perfect links the past to now.",
  improvement: "Use since/for with the present perfect.",
  optionFeedback: ["Correct.", "Present simple: no link to the past.", "Past simple: the time is finished.", "Progressive: not with since here."],
  lesson: "Since + a point in time takes the present perfect.",
  example: "She has worked here since May.",
  transfer: "Write one sentence with since.",
};

describe("exercise items", () => {
  it("adapts a legacy question into a choice item with a generic ladder", () => {
    const item = fromLegacyQuestion(legacy, { language: "en", skill: "grammar", level: 2 });
    expect(item.kind).toBe("choice");
    if (item.kind !== "choice") return;
    expect(item.options.map((option) => option.text)).toEqual(legacy.options);
    expect(item.answer).toBe(0);
    expect(item.options[2]!.reason).toEqual({ en: "Past simple: the time is finished." });
    expect(item.concepts).toEqual(["en:grammar"]);
    expect(item.level).toBe(2);
    expect(item.ladder.rungs.map((rung) => rung.kind)).toEqual(["question", "narrow", "explain"]);
    const narrow = item.ladder.rungs[1]!;
    expect(narrow.kind === "narrow" && narrow.remove).toEqual([1, 2]);
    expect(item.ladder.rungs[2]!.text).toEqual({ en: legacy.lesson });
    expect(item.example).toBe(legacy.example);
  });

  it("keeps an audio question as listen-choice", () => {
    const item = fromLegacyQuestion({ ...legacy, audioText: "Listen." }, { language: "en", skill: "listening" });
    expect(item.kind).toBe("listen-choice");
  });

  it("falls back from the wanted help language to Spanish, English, Korean", () => {
    expect(helpText({ es: "hola", en: "hi" }, "en")).toBe("hi");
    expect(helpText({ es: "hola", en: "hi" }, "ko")).toBe("hola");
    expect(helpText({ ko: "안녕" }, "es")).toBe("안녕");
    expect(helpText(undefined, "es")).toBe("");
    expect(helpLocaleOf({ es: "hola", en: "hi" }, "ko")).toBe("es");
    expect(helpLocaleOf({ ko: "안녕" }, "en")).toBe("ko");
    expect(helpLocaleOf(undefined, "en")).toBeNull();
  });

  it("ranks formats from recognising to producing", () => {
    expect(kindTier("choice")).toBe(0);
    expect(kindTier("order")).toBe(1);
    expect(kindTier("cloze")).toBe(2);
    expect(kindTier("produce")).toBe(2);
  });

  it("lists the accepted answers of each kind", () => {
    const base: Omit<Extract<ExerciseItem, { kind: "order" }>, "kind" | "tokens" | "alternatives"> = { id: "x", language: "en", skill: "grammar", concepts: ["en:x"], level: 3, prompt: { es: "?" }, ladder: { rungs: [{ kind: "explain", text: { es: "!" } }] } };
    const order: ExerciseItem = { ...base, kind: "order", tokens: ["I", "have", "lived"], alternatives: [["have", "I", "lived"]] };
    const cloze: ExerciseItem = { ...base, kind: "cloze", answers: ["have lived", "'ve lived"] };
    expect(acceptedAnswers(order)).toEqual(["I have lived", "have I lived"]);
    expect(acceptedAnswers(cloze)).toEqual(["have lived", "'ve lived"]);
  });
});
