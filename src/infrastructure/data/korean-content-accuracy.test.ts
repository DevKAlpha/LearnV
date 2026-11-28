import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import type { ExerciseItem } from "../../domain/models/exercise";
import { decompose, hasFinal } from "../../domain/models/hangul";
import { exerciseBanks } from "./exercises";
import { missions } from "./missions";

// Facts about Hangul that must never regress in authored content.
const files = ["learning-restart-lessons.ts", "foundation-practice-tests.ts", "extension-practice-tests.ts", "practice-tests.ts"]
  .map((name) => readFileSync(new URL(`./${name}`, import.meta.url), "utf8"));

/**
 * Korean banks are published without native review (owner decision, 2026-11-24), so the
 * allomorphs that depend on the final consonant are checked automatically.
 * `true`: the form needs a final consonant (받침) before it.
 */
const PARTICLES: Record<string, boolean> = { 은: true, 는: false, 이: true, 가: false, 을: true, 를: false, 과: true, 와: false, 아: true, 야: false, 이에요: true, 예요: false };
const korean = Object.values(exerciseBanks.ko);
const items = korean.flatMap((bank) => bank.items);

/** Every Korean string an item can show or accept. */
function texts(item: ExerciseItem): string[] {
  switch (item.kind) {
    // Wrong options may be wrong on purpose (a misspelt ending to spot): only the right one is checked.
    case "choice": case "listen-choice": return [item.passage ?? "", item.audio ?? "", item.options[item.answer]?.text ?? ""];
    case "minimal-pair": return [...item.pair];
    case "cloze": case "transform": case "translate": case "dictation": return [item.source ?? "", item.audio ?? "", ...item.answers];
    case "order": return [item.tokens.join(" "), ...(item.alternatives ?? []).map((tokens) => tokens.join(" "))];
    case "match": return item.pairs.flat();
    // The wrong word is there on purpose: check the sentence as corrected.
    case "spot-error": return [item.tokens.map((token, index) => (index === item.errorIndex ? item.correction : token)).join(" "), item.correction];
    case "describe": return [item.scene, ...item.chunks];
    case "dialogue": return item.nodes.flatMap((node) => [node.line, ...node.choices.filter((choice) => choice.good).map((choice) => choice.text)]);
    case "shadow": return [item.model];
    case "produce": return [item.task.prompt, ...(item.chunks ?? [])];
  }
}
// Phonetic transcriptions in brackets ([함니다]) show pronunciation, not spelling: left out.
// Phase 10.6: the Korean missions (model answers, notices and their options) are checked too.
const missionTexts = missions.filter((mission) => mission.language === "ko").flatMap((mission) => [mission.model, mission.notice ?? "", ...(mission.questions ?? []).flatMap((question) => question.options)]);
const allTexts = [...items.flatMap(texts), ...korean.flatMap((bank) => [bank.input?.audio ?? "", bank.input?.text ?? "", bank.task?.prompt ?? "", ...(bank.task?.chunks ?? [])]), ...missionTexts]
  .map((text) => text.replace(/\[[^\]]*\]/gu, ""))
  .filter(Boolean);

/** Lax, aspirated and tense consonants: their contrast waits for native recordings (owner decision). */
const TRIADS = [["ㄱ", "ㅋ", "ㄲ"], ["ㄷ", "ㅌ", "ㄸ"], ["ㅂ", "ㅍ", "ㅃ"], ["ㅈ", "ㅊ", "ㅉ"], ["ㅅ", "ㅆ"]];
const jamo = (word: string) => [...word].flatMap((char) => {
  const block = decompose(char);
  return block ? [block.initial, block.vowel, block.final] : [char];
});

describe("Korean content accuracy", () => {
  it("states that 학생 ends in the final consonant ㅇ, never ㄱ", () => {
    for (const source of files) {
      expect(source).not.toMatch(/학생[^.。\n]{0,40}ㄱ\s*받침/);
      expect(source).not.toMatch(/학생 (?:has|tiene)[^.\n]{0,30}ㄱ/);
    }
    expect(files[0]).toMatch(/학생은 ㅇ 받침/);
  });

  it("chooses each particle in a gap by the final consonant before it", () => {
    let checked = 0;
    for (const item of items) {
      if (item.kind !== "cloze" || !item.source) continue;
      const before = item.source.match(/([가-힣])___/u)?.[1];
      if (!before) continue;
      for (const answer of item.answers) {
        if (!(answer in PARTICLES)) continue;
        checked += 1;
        expect(hasFinal(before), `${item.id}: ${before} + ${answer}`).toBe(PARTICLES[answer]);
      }
    }
    expect(checked).toBeGreaterThanOrEqual(8);
  });

  it("uses 이에요 / 예요 by the final consonant in every authored Korean text", () => {
    for (const text of allTexts) {
      for (const [, before, ending] of text.matchAll(/([가-힣])(이에요|예요)/gu)) {
        expect(hasFinal(before!), `${text}: ${before}${ending}`).toBe(ending === "이에요");
      }
    }
  });

  it("uses 습니다 after a final consonant and ㅂ니다 after a vowel in every authored Korean text", () => {
    let checked = 0;
    for (const text of allTexts) {
      for (const [, before] of text.matchAll(/([가-힣])습니다/gu)) { checked += 1; expect(hasFinal(before!), `${text}: ${before}습니다`).toBe(true); }
      for (const [, before] of text.matchAll(/([가-힣])니다/gu)) {
        if (before === "습") continue;
        checked += 1;
        expect(decompose(before!)?.final, `${text}: ${before}니다`).toBe("ㅂ");
      }
    }
    expect(checked).toBeGreaterThanOrEqual(10);
  });

  it("does not contrast lax, aspirated and tense consonants in minimal pairs yet", () => {
    for (const item of items) {
      if (item.kind !== "minimal-pair") continue;
      const [a, b] = item.pair.map(jamo);
      const differ = a!.map((letter, index) => [letter, b![index]] as const).filter(([x, y]) => x !== y);
      const triad = a!.length === b!.length && differ.length === 1 && TRIADS.some((set) => set.includes(differ[0]![0]!) && set.includes(differ[0]![1]!));
      expect(triad, `${item.id}: ${item.pair.join(" / ")}`).toBe(false);
    }
  });
});
