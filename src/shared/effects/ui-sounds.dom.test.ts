// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { UiSound } from "./ui-sounds";

type Ramp = { level: number; at: number };

class FakeParam {
  value = 0;
  ramps: Ramp[] = [];
  setValueAtTime(level: number, at: number) { this.ramps.push({ level, at }); }
  exponentialRampToValueAtTime(level: number, at: number) { this.ramps.push({ level, at }); }
}

class FakeNode {
  connect<T>(next: T) { return next; }
}

type Played = { start: number; stop: number; frequency?: FakeParam };

class FakeContext {
  static made: FakeContext[] = [];
  state: AudioContextState = "suspended";
  currentTime = 2;
  sampleRate = 8000;
  destination = new FakeNode();
  gains: FakeParam[] = [];
  sources: Played[] = [];
  resumes = 0;
  suspends = 0;
  constructor() { FakeContext.made.push(this); }
  resume() { this.resumes += 1; this.state = "running"; return Promise.resolve(); }
  suspend() { this.suspends += 1; this.state = "suspended"; return Promise.resolve(); }
  createBuffer(_channels: number, length: number) {
    const data = new Float32Array(length);
    return { getChannelData: () => data };
  }
  private source(extra: object = {}) {
    const played: Played = { start: -1, stop: -1, ...extra };
    this.sources.push(played);
    return Object.assign(new FakeNode(), extra, { start: (at: number) => { played.start = at; }, stop: (at: number) => { played.stop = at; } });
  }
  createBufferSource() { return this.source({ buffer: null }); }
  createOscillator() { return this.source({ type: "", frequency: new FakeParam() }); }
  createBiquadFilter() { return Object.assign(new FakeNode(), { type: "", Q: new FakeParam(), frequency: new FakeParam() }); }
  createGain() {
    const gain = new FakeParam();
    this.gains.push(gain);
    return Object.assign(new FakeNode(), { gain });
  }
}

const SOUNDS: UiSound[] = ["page-turn", "language-es", "language-en", "language-ko", "theme-dark", "theme-light", "help"];

async function freshModule() {
  vi.resetModules();
  return import("./ui-sounds");
}

beforeEach(() => {
  FakeContext.made = [];
  vi.useFakeTimers();
  vi.stubGlobal("AudioContext", FakeContext);
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("chrome sounds", () => {
  it.each(SOUNDS)("%s is short and quiet, and fades out before it stops", async (sound) => {
    const { playUiSound, UI_SOUND_CEILING, UI_SOUND_SECONDS } = await freshModule();
    playUiSound(sound);
    const [context] = FakeContext.made;
    const start = context.currentTime;
    expect(context.sources.length).toBeGreaterThan(0);
    for (const source of context.sources) {
      expect(source.start).toBeGreaterThanOrEqual(start);
      expect(source.stop - start).toBeLessThanOrEqual(UI_SOUND_SECONDS[sound] + 0.01);
    }
    expect(UI_SOUND_CEILING).toBeLessThanOrEqual(0.16);
    for (const gain of context.gains) {
      expect(Math.max(...gain.ramps.map((ramp) => ramp.level))).toBeLessThanOrEqual(UI_SOUND_CEILING);
      expect(gain.ramps.at(-1)?.level).toBeLessThan(0.001);
      expect(gain.ramps.at(-1)!.at - start).toBeLessThanOrEqual(UI_SOUND_SECONDS[sound] + 0.01);
    }
  });

  it("tunes the seal to the language: C, E and G, rising", async () => {
    const notes: number[] = [];
    for (const sound of ["language-es", "language-en", "language-ko"] as const) {
      const { playUiSound } = await freshModule();
      FakeContext.made = [];
      playUiSound(sound);
      notes.push(Math.min(...FakeContext.made[0].sources.flatMap((source) => source.frequency ? [source.frequency.value] : [])));
    }
    expect(notes.map(Math.round)).toEqual([523, 659, 784]);
  });

  it("falls at dusk and rises at dawn", async () => {
    const glide = async (sound: UiSound) => {
      const { playUiSound } = await freshModule();
      FakeContext.made = [];
      playUiSound(sound);
      const ramps = FakeContext.made[0].sources.find((source) => (source.frequency?.ramps.length ?? 0) > 1)!.frequency!.ramps;
      return ramps.at(-1)!.level / ramps[0].level;
    };
    expect(await glide("theme-dark")).toBeCloseTo(0.5);
    expect(await glide("theme-light")).toBeCloseTo(2);
  });

  it("asks with a rising fifth", async () => {
    const { playUiSound } = await freshModule();
    playUiSound("help");
    const bells = FakeContext.made[0].sources
      .filter((source) => source.frequency && source.frequency.value < 1500)
      .sort((a, b) => a.start - b.start)
      .map((source) => source.frequency!.value);
    expect(bells[1] / bells[0]).toBeCloseTo(1.5, 2);
  });

  it("reuses one context and lets it sleep once the sound fades", async () => {
    const { playUiSound, UI_SOUND_SLEEP_MS } = await freshModule();
    playUiSound("page-turn");
    vi.advanceTimersByTime(UI_SOUND_SLEEP_MS - 100);
    playUiSound("help");
    const [context] = FakeContext.made;
    expect(FakeContext.made).toHaveLength(1);
    expect(context.suspends).toBe(0);
    vi.advanceTimersByTime(UI_SOUND_SLEEP_MS);
    expect(context.suspends).toBe(1);
    playUiSound("theme-dark");
    expect(context.resumes).toBe(2);
  });

  it("stays silent without Web Audio or when the device refuses it", async () => {
    vi.stubGlobal("AudioContext", undefined);
    const { playUiSound } = await freshModule();
    expect(() => playUiSound("page-turn")).not.toThrow();

    vi.stubGlobal("AudioContext", class { constructor() { throw new Error("blocked"); } });
    const again = await freshModule();
    expect(() => again.playUiSound("help")).not.toThrow();
  });
});
