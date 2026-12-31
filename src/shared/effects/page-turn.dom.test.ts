// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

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

class FakeContext {
  static made: FakeContext[] = [];
  state: AudioContextState = "suspended";
  currentTime = 2;
  sampleRate = 8000;
  destination = new FakeNode();
  gains: FakeParam[] = [];
  sources: Array<{ start: number; stop: number }> = [];
  resumes = 0;
  suspends = 0;
  constructor() { FakeContext.made.push(this); }
  resume() { this.resumes += 1; this.state = "running"; return Promise.resolve(); }
  suspend() { this.suspends += 1; this.state = "suspended"; return Promise.resolve(); }
  createBuffer(_channels: number, length: number) {
    const data = new Float32Array(length);
    return { getChannelData: () => data };
  }
  createBufferSource() {
    const played = { start: -1, stop: -1 };
    this.sources.push(played);
    return Object.assign(new FakeNode(), { buffer: null, start: (at: number) => { played.start = at; }, stop: (at: number) => { played.stop = at; } });
  }
  createBiquadFilter() { return Object.assign(new FakeNode(), { type: "", Q: new FakeParam(), frequency: new FakeParam() }); }
  createGain() {
    const gain = new FakeParam();
    this.gains.push(gain);
    return Object.assign(new FakeNode(), { gain });
  }
}

async function freshModule() {
  vi.resetModules();
  return import("./page-turn");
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

describe("page-turn cue", () => {
  it("plays a short, quiet swish that never outlasts a third of a second", async () => {
    const { playPageTurn, PAGE_TURN_GAIN, PAGE_TURN_SECONDS } = await freshModule();
    playPageTurn();
    const [context] = FakeContext.made;
    expect(context.resumes).toBe(1);
    expect(context.sources).toHaveLength(2);
    for (const source of context.sources) {
      expect(source.start).toBeGreaterThanOrEqual(context.currentTime);
      expect(source.stop - source.start).toBeCloseTo(PAGE_TURN_SECONDS);
    }
    const ceiling = Math.max(PAGE_TURN_GAIN.rustle, PAGE_TURN_GAIN.air);
    expect(ceiling).toBeLessThanOrEqual(0.2);
    for (const gain of context.gains) {
      expect(Math.max(...gain.ramps.map((ramp) => ramp.level))).toBeLessThanOrEqual(ceiling);
      expect(gain.ramps.at(-1)?.level).toBeLessThan(0.001);
      expect(gain.ramps.at(-1)!.at - gain.ramps[0].at).toBeLessThanOrEqual(PAGE_TURN_SECONDS);
    }
  });

  it("reuses one context and lets it sleep once the swish fades", async () => {
    const { playPageTurn, PAGE_TURN_SLEEP_MS } = await freshModule();
    playPageTurn();
    vi.advanceTimersByTime(PAGE_TURN_SLEEP_MS - 100);
    playPageTurn();
    const [context] = FakeContext.made;
    expect(FakeContext.made).toHaveLength(1);
    expect(context.suspends).toBe(0);
    vi.advanceTimersByTime(PAGE_TURN_SLEEP_MS);
    expect(context.suspends).toBe(1);
    playPageTurn();
    expect(context.resumes).toBe(2);
  });

  it("stays silent without Web Audio or when the device refuses it", async () => {
    vi.stubGlobal("AudioContext", undefined);
    const { playPageTurn } = await freshModule();
    expect(() => playPageTurn()).not.toThrow();

    vi.stubGlobal("AudioContext", class { constructor() { throw new Error("blocked"); } });
    const again = await freshModule();
    expect(() => again.playPageTurn()).not.toThrow();
  });
});
