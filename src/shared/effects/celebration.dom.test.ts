// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { runCelebration } from "./celebration";

const plan = { confetti: 0, toast: true, sound: false, vibrate: null };
const region = () => document.getElementById("learnv-celebration-status");

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
  region()?.remove();
});

describe("celebration toast", () => {
  it("fills the polite status region on the next tick", () => {
    vi.useFakeTimers();
    runCelebration("cheer", plan, "es");
    expect(region()?.getAttribute("role")).toBe("status");
    expect(region()?.textContent).toBe("");
    vi.advanceTimersByTime(60);
    expect(region()?.textContent).toContain("🌷");
  });

  // Regression: the deferred fill used the global document, and a test environment torn down
  // inside those 60 ms failed the run with "document is not defined".
  it("does not reach for the global document once the toast is scheduled", () => {
    vi.useFakeTimers();
    runCelebration("cheer", plan, "es");
    const target = region();
    vi.stubGlobal("document", undefined);
    expect(() => vi.advanceTimersByTime(60)).not.toThrow();
    vi.unstubAllGlobals();
    expect(target?.textContent).toContain("🌷");
  });

  it("keeps only the latest message when two celebrations land together", () => {
    vi.useFakeTimers();
    runCelebration("cheer", plan, "es");
    runCelebration("bloom", plan, "es");
    vi.advanceTimersByTime(60);
    expect(region()?.querySelectorAll(".celebration-toast__mark")).toHaveLength(1);
  });
});
