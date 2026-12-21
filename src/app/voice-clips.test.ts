import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { isVoiceManifest, RECORDED_ACCENTS, STEADY_KOREAN_VOICE, syllableClipText, voiceClipKey } from "@/domain/models/voice-clip";
import { BATCHIM, LIAISON, VOWEL_PAIRS } from "@/infrastructure/data/hangul-drills";
import { reviewDeck } from "@/infrastructure/data/review-deck-cards";
import { syllableTexts, voiceTexts } from "@/infrastructure/data/voice-texts";
import { festivalLessons } from "@/infrastructure/i18n/cultural-calendar-copy";

// Story 67: the recorded neural voices. Once clips exist (tools/voices/generate.mjs), every fixed
// text of the app read aloud must have one in each accent, so new content never falls back to a
// robotic device voice unnoticed. Regenerate after changing what is read aloud.
const voices = join(process.cwd(), "public", "audio", "voices");
const manifestOf = (language: "en" | "ko") => JSON.parse(readFileSync(join(voices, language, "manifest.json"), "utf8")) as unknown;
const recorded = (["en", "ko"] as const).some((language) => {
  const manifest = manifestOf(language);
  return isVoiceManifest(manifest) && Object.values(manifest.clips).some((clips) => Object.keys(clips ?? {}).length > 0);
});
const syllableKeys = new Set(syllableTexts().map((entry) => entry.key));

describe("recorded voices (story 67)", () => {
  it("ships a well-formed manifest per language", () => {
    for (const language of ["en", "ko"] as const) expect(isVoiceManifest(manifestOf(language)), language).toBe(true);
  });

  it("never records a text with a gap left in it", () => {
    for (const language of ["en", "ko"] as const) {
      const texts = voiceTexts(language);
      expect(texts.length).toBeGreaterThan(100);
      expect(texts.filter((entry) => /_{2,}/u.test(entry.text))).toEqual([]);
    }
  });

  it("records what the review deck, the word of the day, the cultural calendar and the Hangul page read aloud", () => {
    const covered = (language: "en" | "ko", text: string) => (language === "ko" && syllableClipText(text) !== null) || voiceTexts(language).some((entry) => entry.key === voiceClipKey(text));
    for (const card of reviewDeck) expect(covered(card.language, card.audio ?? card.answer), card.id).toBe(true);
    for (const lesson of Object.values(festivalLessons)) for (const phrase of lesson.phrases) expect(covered("ko", phrase.ko), phrase.ko).toBe(true);
    const drills = [...BATCHIM.flatMap((row) => row.examples.map(([word]) => word)), ...LIAISON.map(([word]) => word), ...VOWEL_PAIRS.flat()];
    for (const word of drills) expect(covered("ko", word), word).toBe(true);
    // One voice for the minimal pairs, so the voice never gives the answer away.
    const pinned = new Map(voiceTexts("ko").map((entry) => [entry.text, entry.voice]));
    for (const word of VOWEL_PAIRS.flat()) if (!syllableClipText(word)) expect(pinned.get(word), word).toBe(STEADY_KOREAN_VOICE);
  });

  it("leaves Korean syllables on their own to the syllable set, read by one voice", () => {
    expect(voiceTexts("ko").filter((entry) => syllableClipText(entry.text))).toEqual([]);
    expect(syllableKeys.size).toBe(3192);
    expect(syllableTexts().every((entry) => entry.voice === STEADY_KOREAN_VOICE)).toBe(true);
  });

  it.skipIf(!recorded)("has a clip for every fixed text in each accent, within the size budgets", () => {
    let total = 0;
    for (const language of ["en", "ko"] as const) {
      const manifest = manifestOf(language);
      if (!isVoiceManifest(manifest)) throw new Error(language);
      const texts = voiceTexts(language);
      for (const accent of RECORDED_ACCENTS[language]) {
        const clips = manifest.clips[accent] ?? {};
        const missing = texts.filter((entry) => !clips[entry.key]).map((entry) => entry.source);
        expect(missing, `${accent}: run npm run voices in tools/voices`).toEqual([]);
        const wrongVoice = texts.filter((entry) => entry.voice && clips[entry.key]?.v !== entry.voice).map((entry) => entry.source);
        expect(wrongVoice, `${accent}: run npm run voices in tools/voices`).toEqual([]);
        // A clipped take (a click instead of a word) is too short for its text: 100 ms a Korean syllable, 250 ms at least.
        const clipped = texts.filter((entry) => (clips[entry.key]?.ms ?? Infinity) < Math.max(250, 100 * (entry.text.match(/[\uac00-\ud7a3]/gu)?.length ?? 0))).map((entry) => `${entry.source} (${entry.key})`);
        expect(clipped, `${accent}: delete these clips and run npm run voices in tools/voices`).toEqual([]);
        for (const [key, clip] of Object.entries(clips)) {
          const file = join(voices, accent, `${key}.mp3`);
          expect(existsSync(file), file).toBe(true);
          expect(manifest.voices[clip.v], clip.v).toBeTruthy();
          const size = statSync(file).size;
          // 48 kbps is about 6 KB a second; the longest listening passages run about 45 s.
          expect(size, file).toBeLessThan(320 * 1024);
          total += size;
        }
        const outside = (key: string) => accent === "ko-kr" && syllableKeys.has(key);
        const orphans = readdirSync(join(voices, accent)).filter((file) => file.endsWith(".mp3") && !clips[file.slice(0, -4)] && !outside(file.slice(0, -4)));
        expect(orphans, `${accent}: run npm run voices in tools/voices --prune`).toEqual([]);
      }
    }
    // The syllable set: a file for each, from a quarter of a second (shorter is a clipped take) to a
    // second or two, read by a voice the manifest names.
    const korean = manifestOf("ko");
    if (!isVoiceManifest(korean)) throw new Error("ko");
    expect(korean.voices[STEADY_KOREAN_VOICE], STEADY_KOREAN_VOICE).toBeTruthy();
    const listed = korean.clips["ko-kr"] ?? {};
    for (const key of syllableKeys) {
      const file = join(voices, "ko-kr", `${key}.mp3`);
      expect(existsSync(file), `${file}: run npm run voices in tools/voices`).toBe(true);
      const size = statSync(file).size;
      expect(size, file).toBeLessThan(16 * 1024);
      expect(size, `${file}: a clipped take, delete it and run npm run voices in tools/voices`).toBeGreaterThanOrEqual(1500);
      if (!listed[key]) total += size;
    }
    expect(total).toBeLessThan(40 * 1024 * 1024);
  });
});
