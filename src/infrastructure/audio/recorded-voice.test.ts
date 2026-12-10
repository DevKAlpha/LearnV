import { afterEach, describe, expect, it, vi } from "vitest";
import { createRecordedVoice, loadVoiceManifest, prepareVoiceClip, voiceClipSource } from "./recorded-voice";
import { createLessonVoice } from "./lesson-voice";
import { claimVoice } from "./voice-channel";

const manifest = { version: 1, voices: { s: { name: "Sonia", accent: "en-gb", gender: "female" } }, clips: { "en-gb": { abc: { v: "s", ms: 900 } } } };

/** A fake audio element: play() resolves or rejects; the test fires the events. */
function fakeAudio(play: () => Promise<void> = () => Promise.resolve()) {
  const audio = { src: "", playbackRate: 1, defaultPlaybackRate: 1, preservesPitch: false, paused: true,
    onended: null as null | (() => void), onerror: null as null | (() => void), onplaying: null as null | (() => void),
    play: vi.fn(play), pause: vi.fn() };
  return audio;
}

afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); });

describe("recorded neural voices (story 67)", () => {
  it("loads a language's manifest once and treats a missing or malformed one as no recorded voices", async () => {
    const fetcher = vi.fn(async (_url: string) => ({ ok: true, json: async () => manifest, blob: async () => new Blob() }));
    const [first, second] = await Promise.all([loadVoiceManifest("en", fetcher), loadVoiceManifest("en", fetcher)]);
    expect(first).toEqual(manifest); expect(second).toBe(first); expect(fetcher).toHaveBeenCalledTimes(1);
    expect(fetcher.mock.calls[0]?.[0]).toMatch(/audio\/voices\/en\/manifest\.json$/);
    expect(await loadVoiceManifest("ko", async () => ({ ok: false, json: async () => null, blob: async () => new Blob() }))).toBeNull();
  });
  it("prepares a clip whole and plays it from memory", async () => {
    const created = vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:clip");
    vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => undefined);
    expect(voiceClipSource("audio/voices/en-gb/zz1.mp3")).toMatch(/audio\/voices\/en-gb\/zz1\.mp3$/);
    await prepareVoiceClip("audio/voices/en-gb/zz1.mp3", async () => ({ ok: true, json: async () => null, blob: async () => new Blob(["x"]) }));
    expect(created).toHaveBeenCalledTimes(1);
    expect(voiceClipSource("audio/voices/en-gb/zz1.mp3")).toBe("blob:clip");
    await prepareVoiceClip("audio/voices/en-gb/zz1.mp3", async () => { throw new Error("must not fetch twice"); });
  });
  it("keeps the pitch while applying the learner's pace, and reports the end once", () => {
    const audio = fakeAudio();
    const voice = createRecordedVoice(() => audio as unknown as HTMLAudioElement);
    const onComplete = vi.fn();
    voice.play({ src: "blob:a", rate: 0.85, onComplete, onFailure: vi.fn() });
    expect(audio.src).toBe("blob:a"); expect(audio.playbackRate).toBe(0.85); expect(audio.defaultPlaybackRate).toBe(0.85); expect(audio.preservesPitch).toBe(true);
    audio.onended?.();
    expect(onComplete).toHaveBeenCalledTimes(1);
  });
  it("falls back to the device voice when the clip fails or never starts", async () => {
    vi.useFakeTimers();
    const audio = fakeAudio();
    const speech = { play: vi.fn(), stop: vi.fn() };
    const lesson = createLessonVoice(speech, createRecordedVoice(() => audio as unknown as HTMLAudioElement));
    const sources: string[] = [];
    const device = { name: "Device" } as SpeechSynthesisVoice;
    lesson.play({ text: "Hello.", clipPath: "audio/voices/en-gb/abc.mp3", voice: device, rate: 1, onComplete: vi.fn(), onFailure: vi.fn(), onSource: (source) => sources.push(source) });
    audio.onerror?.();
    expect(speech.play).toHaveBeenCalledTimes(1);
    expect(speech.play.mock.calls[0]?.[0]).toMatchObject({ text: "Hello.", voice: device });
    expect(sources).toEqual(["recorded", "device"]);
    lesson.play({ text: "Again.", clipPath: "audio/voices/en-gb/abc.mp3", voice: device, rate: 1, onComplete: vi.fn(), onFailure: vi.fn() });
    vi.advanceTimersByTime(8001);
    expect(speech.play).toHaveBeenCalledTimes(2);
  });
  it("uses the device voice for a text without a clip, and fails plainly when there is none", () => {
    const speech = { play: vi.fn(), stop: vi.fn() };
    const audio = fakeAudio();
    const lesson = createLessonVoice(speech, createRecordedVoice(() => audio as unknown as HTMLAudioElement));
    lesson.play({ text: "No clip.", clipPath: null, voice: { name: "D" } as SpeechSynthesisVoice, rate: 1, onComplete: vi.fn(), onFailure: vi.fn() });
    expect(speech.play).toHaveBeenCalledTimes(1); expect(audio.play).not.toHaveBeenCalled();
    const onFailure = vi.fn();
    createLessonVoice(null).play({ text: "No clip.", clipPath: null, voice: null, rate: 1, onComplete: vi.fn(), onFailure });
    expect(onFailure).toHaveBeenCalledWith("study-audio-unavailable");
  });
  it("never plays two voices at once across players", () => {
    const first = fakeAudio(); const second = fakeAudio();
    const a = createLessonVoice(null, createRecordedVoice(() => first as unknown as HTMLAudioElement));
    const b = createLessonVoice(null, createRecordedVoice(() => second as unknown as HTMLAudioElement));
    const interrupted = vi.fn();
    a.play({ text: "One.", clipPath: "audio/voices/en-gb/one.mp3", voice: null, rate: 1, onComplete: vi.fn(), onFailure: vi.fn(), onInterrupted: interrupted });
    b.play({ text: "Two.", clipPath: "audio/voices/en-gb/two.mp3", voice: null, rate: 1, onComplete: vi.fn(), onFailure: vi.fn() });
    expect(first.pause).toHaveBeenCalled(); expect(interrupted).toHaveBeenCalledTimes(1);
    const onComplete = vi.fn();
    first.onended?.();
    expect(onComplete).not.toHaveBeenCalled();
  });
  it("releases only its own claim on the channel", () => {
    const stopA = vi.fn(); const stopB = vi.fn();
    const releaseA = claimVoice(stopA);
    const releaseB = claimVoice(stopB);
    expect(stopA).toHaveBeenCalledTimes(1);
    releaseA();
    claimVoice(vi.fn());
    expect(stopB).toHaveBeenCalledTimes(1);
    releaseB();
  });
});
