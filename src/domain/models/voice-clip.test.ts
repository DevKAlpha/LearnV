import { describe, expect, it } from "vitest";
import { findVoiceClip, isVoiceManifest, recordedAccentFor, STEADY_KOREAN_VOICE, syllableClipText, voiceClipKey, voiceClipText, type VoiceManifest } from "./voice-clip";

const manifest: VoiceManifest = {
  version: 1,
  voices: { "kokoro-bf_emma": { name: "Emma", accent: "en-gb", gender: "female" } },
  clips: { "en-gb": { [voiceClipKey("She has lived here since 2019.")]: { v: "kokoro-bf_emma", ms: 2100 } } },
};

describe("recorded voice clips (story 67)", () => {
  it("normalises the text a clip reads without touching case or punctuation", () => {
    expect(voiceClipText("  She   has\nlived here. ")).toBe("She has lived here.");
    expect(voiceClipText("가")).toBe("가");
    expect(voiceClipKey("She has lived here.")).toBe(voiceClipKey(" She  has lived here. "));
    expect(voiceClipKey("She has lived here.")).not.toBe(voiceClipKey("she has lived here."));
  });
  it("names clips with a stable base-36 key", () => {
    const key = voiceClipKey("저는 학생이에요.");
    expect(key).toMatch(/^[0-9a-z]{1,11}$/);
    expect(voiceClipKey("저는 학생이에요.")).toBe(key);
    const keys = new Set(Array.from({ length: 2000 }, (_, index) => voiceClipKey(`Sentence number ${index}.`)));
    expect(keys.size).toBe(2000);
  });
  it("uses British English and Seoul Korean by default, American English when chosen, and the device otherwise", () => {
    expect(recordedAccentFor("en", "auto")).toBe("en-gb");
    expect(recordedAccentFor("en", "en-GB")).toBe("en-gb");
    expect(recordedAccentFor("en", "en-US")).toBe("en-us");
    expect(recordedAccentFor("en", "en-AU")).toBeNull();
    expect(recordedAccentFor("ko", "auto")).toBe("ko-kr");
    expect(recordedAccentFor("ko", "ko-KR")).toBe("ko-kr");
  });
  it("finds a clip by its text in the chosen accent only", () => {
    expect(findVoiceClip(manifest, "en-gb", "She has  lived here since 2019.")).toEqual({ path: `audio/voices/en-gb/${voiceClipKey("She has lived here since 2019.")}.mp3`, voice: manifest.voices["kokoro-bf_emma"], key: voiceClipKey("She has lived here since 2019.") });
    expect(findVoiceClip(manifest, "en-us", "She has lived here since 2019.")).toBeNull();
    expect(findVoiceClip(manifest, "en-gb", "Another sentence.")).toBeNull();
    expect(findVoiceClip(null, "en-gb", "She has lived here since 2019.")).toBeNull();
    expect(findVoiceClip(manifest, null, "She has lived here since 2019.")).toBeNull();
  });
  it("reads a Korean syllable on its own from the syllable set, by its sound, outside the manifest", () => {
    const korean: VoiceManifest = {
      version: 1,
      voices: { [STEADY_KOREAN_VOICE]: { name: "Haeun", accent: "ko-kr", gender: "female" } },
      clips: { "ko-kr": { [voiceClipKey("고기")]: { v: STEADY_KOREAN_VOICE, ms: 700 } } },
    };
    const haeun = korean.voices[STEADY_KOREAN_VOICE];
    expect(syllableClipText("밖")).toBe("박");
    expect(syllableClipText(" 닭 ")).toBe("닥");
    expect(syllableClipText("고기")).toBeNull();
    expect(syllableClipText("네.")).toBeNull();
    expect(findVoiceClip(korean, "ko-kr", "밖")).toEqual({ path: `audio/voices/ko-kr/${voiceClipKey("박")}.mp3`, voice: haeun, key: voiceClipKey("박") });
    expect(findVoiceClip(korean, "ko-kr", "고기")?.path).toBe(`audio/voices/ko-kr/${voiceClipKey("고기")}.mp3`);
    expect(findVoiceClip(korean, "ko-kr", "거기")).toBeNull();
    expect(findVoiceClip(null, "ko-kr", "밖")).toBeNull();
    expect(findVoiceClip(korean, null, "밖")).toBeNull();
    expect(findVoiceClip(manifest, "en-gb", "I")).toBeNull();
  });
  it("accepts only a well-formed manifest", () => {
    expect(isVoiceManifest(manifest)).toBe(true);
    expect(isVoiceManifest({ version: 2, voices: {}, clips: {} })).toBe(false);
    expect(isVoiceManifest({ version: 1, voices: {}, clips: { "fr-fr": {} } })).toBe(false);
    expect(isVoiceManifest({ version: 1, voices: {}, clips: { "en-gb": { a: { v: 1 } } } })).toBe(false);
    expect(isVoiceManifest("nope")).toBe(false);
  });
});

describe("clip text", () => {
  it("drops the asides in brackets, so a hint never ends up in a recording", () => {
    expect(voiceClipText("잘 먹었습니다. (después de comer)")).toBe("잘 먹었습니다.");
    expect(voiceClipKey("잘 먹었습니다. (después de comer)")).toBe(voiceClipKey("잘 먹었습니다."));
  });
});
