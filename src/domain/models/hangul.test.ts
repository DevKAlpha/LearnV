import { describe, expect, it } from "vitest";
import { compose, decompose, eraseJamo, finalSound, hasFinal, readingQuiz, romanize, soundingSyllable, soundingSyllables, typeJamo } from "./hangul";
import { seededRandom } from "./random";

describe("Hangul blocks", () => {
  it("composes and decomposes syllables", () => {
    expect(compose("ㅎ", "ㅏ", "ㄴ")).toBe("한");
    expect(compose("ㄱ", "ㅡ", "ㄹ")).toBe("글");
    expect(compose("ㅇ", "ㅏ")).toBe("아");
    expect(compose("x", "ㅏ")).toBeNull();
    expect(decompose("닭")).toEqual({ initial: "ㄷ", vowel: "ㅏ", final: "ㄺ" });
    expect(decompose("a")).toBeNull();
  });

  it("romanizes letter by letter", () => {
    expect(romanize("한국어")).toBe("hangukeo");
    expect(romanize("서울")).toBe("seoul");
    expect(romanize("학생 OK")).toBe("haksaeng OK");
  });

  it("names the seven final sounds", () => {
    expect(finalSound("학")).toBe("ㄱ");
    expect(finalSound("생")).toBe("ㅇ");
    expect(finalSound("옷")).toBe("ㄷ");
    expect(finalSound("꽃")).toBe("ㄷ");
    expect(finalSound("앞")).toBe("ㅂ");
    expect(finalSound("닭")).toBe("ㄱ");
    expect(hasFinal("가")).toBe(false);
  });

  it("says a syllable on its own by the sound of its final", () => {
    expect(soundingSyllable("밖")).toBe("박");
    expect(soundingSyllable("닭")).toBe("닥");
    expect(soundingSyllable("옷")).toBe("옫");
    expect(soundingSyllable("좋")).toBe("졷");
    expect(soundingSyllable("여")).toBe("여");
    expect(soundingSyllable("한")).toBe("한");
    expect(soundingSyllable("한국")).toBeNull();
    expect(soundingSyllable("a")).toBeNull();
    const all = soundingSyllables();
    expect(all).toHaveLength(19 * 21 * 8);
    expect(new Set(all).size).toBe(all.length);
    expect(all.every((syllable) => soundingSyllable(syllable) === syllable)).toBe(true);
    expect(all).toEqual(expect.arrayContaining(["가", "박", "닥", "옫", "방"]));
  });

  it("builds reproducible quizzes with one correct reading", () => {
    const pool = ["가", "나", "한", "글", "학", "생", "밥", "물"];
    const first = readingQuiz(pool, 5, seededRandom(7));
    expect(readingQuiz(pool, 5, seededRandom(7))).toEqual(first);
    for (const question of first) {
      expect(question.options[question.correctIndex]).toBe(romanize(question.syllable));
      expect(new Set(question.options).size).toBe(question.options.length);
      expect(question.options.length).toBeGreaterThanOrEqual(3);
    }
  });
});

describe("on-screen typing", () => {
  const type = (keys: string, from = "") => [...keys].reduce(typeJamo, from);

  it("builds blocks key by key like a 2-set IME", () => {
    expect(type("ㅎㅏㄴㄱㅜㄱㅇㅓ")).toBe("한국어");
    expect(type("ㄱㅏㅆㅇㅓㅇㅛ")).toBe("갔어요");
    expect(type("ㅇㅗㅏ")).toBe("와");
    expect(type("ㄷㅏㄹㄱ")).toBe("닭");
    expect(type("ㄷㅏㄹㄱㅇㅣ")).toBe("닭이");
    expect(type("ㄷㅏㄹㄱㅏ")).toBe("달가");
    expect(type("ㄱㅏ ㄴㅏ")).toBe("가 나");
  });

  it("keeps letters that cannot join as separate jamo", () => {
    expect(type("ㅏ")).toBe("ㅏ");
    expect(type("ㄱㄴ")).toBe("ㄱㄴ");
    expect(type("ㄱㅏㄸ")).toBe("가ㄸ");
  });

  it("erases one jamo at a time", () => {
    expect(eraseJamo("닭")).toBe("달");
    expect(eraseJamo("달")).toBe("다");
    expect(eraseJamo("다")).toBe("ㄷ");
    expect(eraseJamo("와")).toBe("오");
    expect(eraseJamo("ㄷ")).toBe("");
    expect(eraseJamo("")).toBe("");
    expect(eraseJamo("hi")).toBe("h");
  });
});
