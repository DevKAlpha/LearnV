import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { isVoiceManifest, RECORDED_ACCENTS } from "@/domain/models/voice-clip";
import { voiceTexts } from "@/infrastructure/data/voice-texts";

// Story 67: the recorded neural voices. Once clips exist (tools/voices/generate.mjs), every fixed
// text of the practice must have one in each accent, so new content never falls back to a robotic
// device voice unnoticed. Regenerate after changing what is read aloud.
const voices = join(process.cwd(), "public", "audio", "voices");
const manifestOf = (language: "en" | "ko") => JSON.parse(readFileSync(join(voices, language, "manifest.json"), "utf8")) as unknown;
const recorded = (["en", "ko"] as const).some((language) => {
  const manifest = manifestOf(language);
  return isVoiceManifest(manifest) && Object.values(manifest.clips).some((clips) => Object.keys(clips ?? {}).length > 0);
});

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
        for (const [key, clip] of Object.entries(clips)) {
          const file = join(voices, accent, `${key}.mp3`);
          expect(existsSync(file), file).toBe(true);
          expect(manifest.voices[clip.v], clip.v).toBeTruthy();
          const size = statSync(file).size;
          // 48 kbps is about 6 KB a second; the longest listening passages run about 45 s.
          expect(size, file).toBeLessThan(320 * 1024);
          total += size;
        }
        const orphans = readdirSync(join(voices, accent)).filter((file) => file.endsWith(".mp3") && !clips[file.slice(0, -4)]);
        expect(orphans, `${accent}: run npm run voices in tools/voices --prune`).toEqual([]);
      }
    }
    expect(total).toBeLessThan(35 * 1024 * 1024);
  });
});
