// @vitest-environment jsdom
import { readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { revealTheme } from "./theme-reveal";

/*
 * Theme reveal (2026-12-24): the new theme grows as a circle from the toggle through a view
 * transition; without one, or without rich motion, it swaps at once. Either way no CSS transition
 * runs while the colours change.
 */
// Under jsdom import.meta.url is not a file URL, so read from the project root.
const app = readFileSync(`${process.cwd()}/src/styles/app.css`, "utf8");
const root = document.documentElement;
type Start = (update: () => void) => { finished: Promise<void> };

function toggleAt(left: number, top: number) {
  const button = document.createElement("button");
  button.getBoundingClientRect = () => ({ left, top, width: 44, height: 44, right: left + 44, bottom: top + 44, x: left, y: top, toJSON: () => ({}) });
  return button;
}

function motion(rich: boolean) {
  vi.stubGlobal("matchMedia", (query: string) => ({ matches: rich, media: query, addEventListener() {}, removeEventListener() {} }));
}

beforeEach(() => {
  vi.stubGlobal("innerWidth", 1280);
  vi.stubGlobal("innerHeight", 800);
  vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => { callback(0); return 0; });
});
afterEach(() => {
  vi.unstubAllGlobals();
  Reflect.deleteProperty(document, "startViewTransition");
  root.removeAttribute("style");
  root.className = "";
});

describe("revealTheme", () => {
  it("grows the new theme from the toggle's centre to the farthest corner", async () => {
    motion(true);
    let done!: () => void;
    const start = vi.fn<Start>((update) => { update(); return { finished: new Promise<void>((resolve) => { done = resolve; }) }; });
    Object.defineProperty(document, "startViewTransition", { configurable: true, value: start });
    const apply = vi.fn(() => expect(root.classList.contains("theme-switching")).toBe(true));

    revealTheme(toggleAt(1071, 38), apply);

    expect(start).toHaveBeenCalledOnce();
    expect(apply).toHaveBeenCalledOnce();
    expect(root.style.getPropertyValue("--theme-x")).toBe("1093px");
    expect(root.style.getPropertyValue("--theme-y")).toBe("60px");
    expect(root.style.getPropertyValue("--theme-r")).toBe(`${Math.ceil(Math.hypot(1093, 740))}px`);
    expect(root.classList.contains("theme-switching")).toBe(true);
    done();
    await vi.waitFor(() => expect(root.classList.contains("theme-switching")).toBe(false));
  });

  it.each([
    ["the browser has no view transitions", true, false],
    ["the person asked for less motion", false, true],
  ])("swaps at once when %s", (_case, rich, supported) => {
    motion(rich);
    const start = vi.fn<Start>();
    if (supported) Object.defineProperty(document, "startViewTransition", { configurable: true, value: start });
    const apply = vi.fn(() => expect(root.classList.contains("theme-switching")).toBe(true));

    revealTheme(toggleAt(300, 20), apply);

    expect(apply).toHaveBeenCalledOnce();
    expect(start).not.toHaveBeenCalled();
    expect(root.style.getPropertyValue("--theme-r")).toBe("");
    expect(root.classList.contains("theme-switching")).toBe(false);
  });
});

describe("the theme reveal styles", () => {
  it("draws a crisp circle only under rich motion, in one finite run", () => {
    expect(app).toMatch(/@media \(prefers-reduced-motion: no-preference\) and \(update: fast\) and \(forced-colors: none\) \{\s*::view-transition-old\(root\),\s*::view-transition-new\(root\) \{ animation: none; mix-blend-mode: normal; \}\s*::view-transition-new\(root\) \{ animation: theme-reveal (\d+)ms [^;]+; \}/);
    const duration = Number(app.match(/animation: theme-reveal (\d+)ms/)?.[1]);
    expect(duration).toBeGreaterThanOrEqual(300);
    expect(duration).toBeLessThanOrEqual(800);
    expect(app.match(/animation: theme-reveal\b/g)).toHaveLength(1);
    const keyframes = app.match(/@keyframes theme-reveal \{([\s\S]*?)\n\}/)?.[1] ?? "";
    expect(keyframes).toContain("clip-path: circle(0 at var(--theme-x) var(--theme-y))");
    expect(keyframes).toContain("clip-path: circle(var(--theme-r) at var(--theme-x) var(--theme-y))");
  });

  it("stops every transition while the colours change", () => {
    expect(app).toMatch(/\.theme-switching \*,\s*\.theme-switching \*::before,\s*\.theme-switching \*::after \{ transition: none !important; \}/);
  });
});
