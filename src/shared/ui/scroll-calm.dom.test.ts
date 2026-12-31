// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { SCROLL_SETTLE_MS, watchScrolling } from "./scroll-calm";

const pointer = (matches: boolean) => {
  window.matchMedia = vi.fn().mockReturnValue({ matches, addEventListener: () => {}, removeEventListener: () => {} }) as unknown as typeof window.matchMedia;
};

afterEach(() => { vi.useRealTimers(); delete document.documentElement.dataset.scrolling; });

describe("calm hover while the page scrolls", () => {
  it("marks the root while scrolling and clears it once the scroll settles", () => {
    vi.useFakeTimers();
    pointer(true);
    const stop = watchScrolling();
    window.dispatchEvent(new Event("scroll"));
    expect(document.documentElement.dataset.scrolling).toBe("");
    vi.advanceTimersByTime(SCROLL_SETTLE_MS - 20);
    window.dispatchEvent(new Event("scroll"));
    vi.advanceTimersByTime(SCROLL_SETTLE_MS - 20);
    expect(document.documentElement.dataset.scrolling).toBe("");
    vi.advanceTimersByTime(40);
    expect(document.documentElement.dataset.scrolling).toBeUndefined();
    stop();
  });

  it("catches scrolling panels too, and stops cleanly", () => {
    vi.useFakeTimers();
    pointer(true);
    const stop = watchScrolling();
    const panel = document.createElement("div");
    document.body.append(panel);
    panel.dispatchEvent(new Event("scroll"));
    expect(document.documentElement.dataset.scrolling).toBe("");
    stop();
    expect(document.documentElement.dataset.scrolling).toBeUndefined();
    window.dispatchEvent(new Event("scroll"));
    expect(document.documentElement.dataset.scrolling).toBeUndefined();
    panel.remove();
  });

  it("does nothing on touch screens, where there is no resting pointer", () => {
    pointer(false);
    const stop = watchScrolling();
    window.dispatchEvent(new Event("scroll"));
    expect(document.documentElement.dataset.scrolling).toBeUndefined();
    stop();
  });
});
