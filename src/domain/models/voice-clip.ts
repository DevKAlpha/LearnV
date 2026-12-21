import { soundingSyllable } from "./hangul";
import type { TestLanguage } from "./language-test";
import { spokenText } from "./learning-voice";

/**
 * Recorded neural voices (story 67).
 *
 * The fixed audio of the practice (item audio, models, solutions) is generated once with neural
 * voices and served as static files; the browser voice stays as the fallback. A clip is found by
 * a hash of its text, the same here and in tools/voices/generate.mjs, under the folder of its
 * accent. The manifest lists, per accent, the clips that exist and the voice that reads each one.
 */
export type VoiceAccent = "en-gb" | "en-us" | "ko-kr";
export type RecordedVoiceInfo = { name: string; accent: VoiceAccent; gender: "female" | "male" };
export type VoiceClip = { v: string; ms: number };
export type VoiceManifest = {
  version: 1;
  voices: Record<string, RecordedVoiceInfo>;
  clips: Partial<Record<VoiceAccent, Record<string, VoiceClip>>>;
};

export const RECORDED_ACCENTS: Record<TestLanguage, readonly VoiceAccent[]> = { en: ["en-gb", "en-us"], ko: ["ko-kr"] };

/** The text a clip reads: what is spoken of it (no asides in brackets), Unicode NFC, inner whitespace collapsed. Case and punctuation stay. */
export function voiceClipText(text: string): string {
  return spokenText(text.normalize("NFC"));
}

/** A 53-bit hash (cyrb53) of the clip's text in base 36: its file name. */
export function voiceClipKey(text: string): string {
  const value = voiceClipText(text);
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let index = 0; index < value.length; index++) {
    const code = value.charCodeAt(index);
    h1 = Math.imul(h1 ^ code, 2654435761);
    h2 = Math.imul(h2 ^ code, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
}

/**
 * The recorded accent for a language and the learner's accent preference: British English by
 * default, American English when chosen, Seoul Korean. Other accents use device voices.
 */
export function recordedAccentFor(language: TestLanguage, accent: string): VoiceAccent | null {
  const wanted = accent.toLowerCase();
  if (language === "ko") return wanted === "auto" || wanted === "ko-kr" ? "ko-kr" : null;
  if (wanted === "auto" || wanted === "en-gb") return "en-gb";
  return wanted === "en-us" ? "en-us" : null;
}

/**
 * The one voice that reads Korean syllables on their own and the Hangul drills
 * (tools/voices/generate.mjs). A single voice, so it never hints which of two answers is playing.
 */
export const STEADY_KOREAN_VOICE = "supertonic-F2";

/**
 * A Korean text that is a single syllable: the syllable whose clip reads it. Every way a syllable
 * can sound on its own is recorded (soundingSyllables), outside the manifest so it stays small.
 */
export function syllableClipText(text: string): string | null {
  const value = voiceClipText(text);
  return [...value].length === 1 ? soundingSyllable(value) : null;
}

/** The recorded clip of a text in an accent, with its path under the site root and its voice. */
export function findVoiceClip(manifest: VoiceManifest | null, accent: VoiceAccent | null, text: string): { path: string; voice: RecordedVoiceInfo | null; key: string } | null {
  if (!manifest || !accent || !text.trim()) return null;
  const syllable = accent === "ko-kr" ? syllableClipText(text) : null;
  const key = voiceClipKey(syllable ?? text);
  const clip = manifest.clips[accent]?.[key];
  if (!clip && !syllable) return null;
  return { path: `audio/voices/${accent}/${key}.mp3`, voice: manifest.voices[clip?.v ?? STEADY_KOREAN_VOICE] ?? null, key };
}

const ACCENTS = new Set<string>(["en-gb", "en-us", "ko-kr"]);

/** A manifest as served, checked before use; anything else counts as no recorded voices. */
export function isVoiceManifest(value: unknown): value is VoiceManifest {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<VoiceManifest>;
  if (candidate.version !== 1 || !candidate.voices || typeof candidate.voices !== "object" || !candidate.clips || typeof candidate.clips !== "object") return false;
  return Object.entries(candidate.clips).every(([accent, clips]) => ACCENTS.has(accent) && Boolean(clips) && typeof clips === "object"
    && Object.values(clips as Record<string, unknown>).every((clip) => Boolean(clip) && typeof (clip as VoiceClip).v === "string" && typeof (clip as VoiceClip).ms === "number"));
}
