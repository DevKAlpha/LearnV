import { afterEach, describe, expect, it, vi } from "vitest";
import { allowsRichMotion, getMotionScrollBehavior, RICH_MOTION_QUERY, scrollToLearningTop } from "./motion-preferences";

afterEach(() => vi.unstubAllGlobals());

describe("language navigation motion preference", () => {
  it("scrolls immediately when reduced motion is requested", () => {
    vi.stubGlobal("window", { matchMedia: vi.fn(() => ({ matches: true })) });
    expect(getMotionScrollBehavior()).toBe("auto");
    expect(window.matchMedia).toHaveBeenCalledWith("(prefers-reduced-motion: reduce)");
  });
  it("keeps smooth navigation when motion is allowed", () => {
    vi.stubGlobal("window", { matchMedia: () => ({ matches: false }) });
    expect(getMotionScrollBehavior()).toBe("smooth");
  });
  it("also avoids smooth scrolling on a slow-update display", () => {
    vi.stubGlobal("window", { matchMedia: (query: string) => ({ matches: query === "(update: slow)" }) });
    expect(getMotionScrollBehavior()).toBe("auto");
  });
  it("rechecks changed preferences rather than caching them", () => {
    let reduced = false;
    vi.stubGlobal("window", { matchMedia: () => ({ matches: reduced }) });
    expect(getMotionScrollBehavior()).toBe("smooth");
    reduced = true;
    expect(getMotionScrollBehavior()).toBe("auto");
  });
  it("has a safe fallback without browser media queries", () => {
    vi.stubGlobal("window", {});
    expect(getMotionScrollBehavior()).toBe("auto");
  });
  it("does not require a browser when rendering on the server", () => {
    vi.stubGlobal("window", undefined);
    expect(getMotionScrollBehavior()).toBe("auto");
  });
  it.each([false, true])("brings the phase header back into view with reduced motion %s", (reduced) => {
    const scrollTo = vi.fn();
    vi.stubGlobal("window", { scrollTo, matchMedia: () => ({ matches: reduced }) });
    scrollToLearningTop();
    expect(scrollTo).toHaveBeenCalledWith({ top: 0, left: 0, behavior: reduced ? "auto" : "smooth" });
  });
});

describe("rich decorative motion (story 65)", () => {
  it("asks for no motion preference, a fast-updating screen and unforced colours in one query", () => {
    expect(RICH_MOTION_QUERY).toBe("(prefers-reduced-motion: no-preference) and (update: fast) and (forced-colors: none)");
    const matchMedia = vi.fn(() => ({ matches: true }));
    vi.stubGlobal("window", { matchMedia });
    expect(allowsRichMotion()).toBe(true);
    expect(matchMedia).toHaveBeenCalledWith(RICH_MOTION_QUERY);
  });
  it("stays still when the query fails or there is no browser", () => {
    vi.stubGlobal("window", { matchMedia: () => ({ matches: false }) });
    expect(allowsRichMotion()).toBe(false);
    vi.stubGlobal("window", {});
    expect(allowsRichMotion()).toBe(false);
    vi.stubGlobal("window", undefined);
    expect(allowsRichMotion()).toBe(false);
  });
});
