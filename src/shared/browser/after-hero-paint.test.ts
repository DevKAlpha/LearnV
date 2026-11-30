// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { afterHeroPaint } from "./after-hero-paint";

afterEach(() => { document.body.innerHTML = ""; vi.useRealTimers(); });

const hero = () => {
  const image = document.createElement("img");
  image.setAttribute("fetchpriority", "high");
  Object.defineProperty(image, "complete", { value: false });
  document.body.append(image);
  return image;
};

describe("afterHeroPaint (Phase 10.9)", () => {
  it("waits for the high-priority images, then for an idle moment", async () => {
    vi.useFakeTimers();
    const image = hero();
    const run = vi.fn();
    afterHeroPaint(run);
    await vi.advanceTimersByTimeAsync(1_000);
    expect(run).not.toHaveBeenCalled();
    image.dispatchEvent(new Event("load"));
    await vi.advanceTimersByTimeAsync(1_100);
    expect(run).toHaveBeenCalledTimes(1);
  });

  it("also waits for the first largest-contentful-paint entry where the browser reports it", async () => {
    vi.useFakeTimers();
    let report: (() => void) | null = null;
    class FakeObserver {
      static supportedEntryTypes = ["largest-contentful-paint", "paint"];
      constructor(callback: () => void) { report = callback; }
      observe() { /* entries arrive through `report` */ }
      disconnect() { report = null; }
    }
    vi.stubGlobal("PerformanceObserver", FakeObserver);
    const run = vi.fn();
    afterHeroPaint(run);
    await vi.advanceTimersByTimeAsync(1_500);
    expect(run).not.toHaveBeenCalled();
    report!();
    await vi.advanceTimersByTimeAsync(1_100);
    expect(run).toHaveBeenCalledTimes(1);
    vi.unstubAllGlobals();
  });

  it("never waits on a stalled image for long, and a cancelled call never runs", async () => {
    vi.useFakeTimers();
    hero();
    const run = vi.fn();
    const cancelled = vi.fn();
    afterHeroPaint(run);
    afterHeroPaint(cancelled)();
    await vi.advanceTimersByTimeAsync(4_000);
    expect(run).toHaveBeenCalledTimes(1);
    expect(cancelled).not.toHaveBeenCalled();
  });
});
