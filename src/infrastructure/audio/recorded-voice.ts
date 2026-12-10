import type { TestLanguage } from "@/domain/models/language-test";
import { isVoiceManifest, type VoiceManifest } from "@/domain/models/voice-clip";

/**
 * Recorded neural voices (story 67): the manifest of a language, clips prepared as whole files and
 * a small player.
 *
 * Clips are fetched whole and played from an object URL: no range requests, so the service
 * worker keeps them after a first listen, and play() runs inside the tap that asked for it (iOS
 * needs that), because the file is ready before the tap. A missing manifest or clip is not an
 * error: the browser voice reads the text instead.
 */
type Fetch = (input: string) => Promise<Pick<Response, "ok" | "json" | "blob">>;
const root = () => import.meta.env.BASE_URL ?? "/";

const manifests = new Map<TestLanguage, VoiceManifest | null>();
const pendingManifests = new Map<TestLanguage, Promise<VoiceManifest | null>>();

/** The manifest already loaded for a language, if any. */
export function loadedVoiceManifest(language: TestLanguage): VoiceManifest | null {
  return manifests.get(language) ?? null;
}

/** Loads a language's manifest once per page; anything unexpected counts as no recorded voices. */
export function loadVoiceManifest(language: TestLanguage, fetcher: Fetch = (url) => fetch(url)): Promise<VoiceManifest | null> {
  if (manifests.has(language)) return Promise.resolve(manifests.get(language) ?? null);
  let pending = pendingManifests.get(language);
  if (!pending) {
    pending = fetcher(`${root()}audio/voices/${language}/manifest.json`)
      .then((response) => (response.ok ? response.json() : null))
      .then((value: unknown) => (isVoiceManifest(value) ? value : null))
      .catch(() => null)
      .then((manifest) => { manifests.set(language, manifest); pendingManifests.delete(language); return manifest; });
    pendingManifests.set(language, pending);
  }
  return pending;
}

const PREPARED_LIMIT = 24;
const prepared = new Map<string, string>();
const preparing = new Map<string, Promise<void>>();

/** Fetches a clip whole, ahead of the tap. The oldest prepared clips are released past a small limit. */
export function prepareVoiceClip(path: string, fetcher: Fetch = (url) => fetch(url)): Promise<void> {
  if (prepared.has(path)) return Promise.resolve();
  let pending = preparing.get(path);
  if (!pending) {
    pending = fetcher(`${root()}${path}`)
      .then((response) => (response.ok ? response.blob() : null))
      .then((blob) => {
        if (!blob || typeof URL.createObjectURL !== "function") return;
        prepared.set(path, URL.createObjectURL(blob));
        while (prepared.size > PREPARED_LIMIT) {
          const [oldest, url] = prepared.entries().next().value as [string, string];
          prepared.delete(oldest);
          URL.revokeObjectURL(url);
        }
      })
      .catch(() => undefined)
      .finally(() => { preparing.delete(path); });
    preparing.set(path, pending);
  }
  return pending;
}

/** What the player loads for a clip: the prepared file, or its address when it is not ready yet. */
export function voiceClipSource(path: string): string {
  return prepared.get(path) ?? `${root()}${path}`;
}

type AudioLike = Pick<HTMLAudioElement, "src" | "playbackRate" | "defaultPlaybackRate" | "preservesPitch" | "play" | "pause" | "onended" | "onerror" | "onplaying">;
type PlayOptions = { src: string; rate: number; onComplete: () => void; onFailure: (code: string) => void };

/** One recorded clip at a time, with a bounded start and no stale callbacks after stop. */
export function createRecordedVoice(makeAudio: () => AudioLike = () => new Audio()) {
  let audio: AudioLike | null = null;
  let generation = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const stop = () => {
    generation++;
    clearTimeout(timer);
    if (!audio) return;
    audio.onended = null; audio.onerror = null; audio.onplaying = null;
    try { audio.pause(); } catch { /* A broken element must not block navigation. */ }
  };
  const play = (options: PlayOptions) => {
    stop();
    const run = generation;
    const element = audio ?? (audio = makeAudio());
    const fail = (code: string) => { if (generation !== run) return; stop(); options.onFailure(code); };
    element.onended = () => { if (generation !== run) return; clearTimeout(timer); options.onComplete(); };
    element.onerror = () => fail("study-audio-recorded-error");
    element.onplaying = () => { if (generation === run) clearTimeout(timer); };
    try {
      element.src = options.src;
      element.preservesPitch = true;
      // A new source resets the rate to the default one: set both.
      element.defaultPlaybackRate = options.rate;
      element.playbackRate = options.rate;
      timer = setTimeout(() => fail("study-audio-recorded-timeout"), 8000);
      void element.play()?.catch?.((error: unknown) => fail(error instanceof DOMException && error.name === "NotAllowedError" ? "study-audio-recorded-blocked" : "study-audio-recorded-error"));
    } catch { fail("study-audio-recorded-error"); }
  };
  return { play, stop };
}

export type RecordedVoice = ReturnType<typeof createRecordedVoice>;
