// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { TULIP } from "@/shared/ui/brand-tulip";
import { createCursorLayer } from "./cursor-layer";
import { CURSOR_HOTSPOTS, CURSOR_STATES, cursorSvg, cursorValue, cursorVariables, DEFAULT_CURSOR_PALETTE, safePalette } from "./cursor-svg";
import { effectsStore } from "@/infrastructure/data/effects-store";
import { startCursor, themePalette, watchCursor } from "./cursor";

const pointer = (type: string, target: Element, pointerType = "mouse", x = 40, y = 50) => {
  const event = new MouseEvent(type, { bubbles: true, clientX: x, clientY: y });
  Object.defineProperty(event, "pointerType", { value: pointerType });
  target.dispatchEvent(event);
};

afterEach(() => { document.body.innerHTML = ""; vi.restoreAllMocks(); });

describe("journal cursor drawings (story 64)", () => {
  it("draws every state at 32 px from the brand shapes, with no text or images", () => {
    for (const state of CURSOR_STATES) {
      const svg = cursorSvg(state);
      expect(svg).toMatch(/^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" width="32" height="32" viewBox="0 0 32 32">/);
      expect(svg).not.toMatch(/<text|<image|<script|href=/);
      const [x, y] = CURSOR_HOTSPOTS[state];
      expect(x >= 0 && x < 32 && y >= 0 && y < 32).toBe(true);
    }
    expect(cursorSvg("pointer")).toContain(TULIP.bloom);
    // Over links: a pointing hand, its fingertip the hotspot, with the tulip badge at its side.
    expect(cursorSvg("pointer")).toMatch(/<path d="M7 14\.5V5a2\.5 2\.5 0 0 1 5 0/);
    expect(cursorSvg("pointer")).toContain("<circle");
    expect(CURSOR_HOTSPOTS.pointer).toEqual([9, 2]);
    expect(cursorSvg("grab")).toContain(TULIP.bloom);
  });

  it("uses the palette's colours and refuses anything that is not a plain colour", () => {
    const svg = cursorSvg("default", { fill: "rgb(255, 248, 242)", ink: "#241a24", accent: "#9c5fbd", halo: "#fffdf8" });
    expect(svg).toContain('fill="rgb(255, 248, 242)"');
    expect(svg).toContain('stroke="#9c5fbd"');
    // Every shape sits on a light halo outside its ink edge, so it reads on dark surfaces too.
    expect(svg).toMatch(/stroke="#fffdf8" stroke-width="5"[^>]*\/><path d="[^"]+" fill="rgb\(255, 248, 242\)" stroke="#241a24"/);
    expect(safePalette({ fill: '"/><script>', ink: "red;}", accent: "url(x)", halo: "expression(1)" })).toEqual(DEFAULT_CURSOR_PALETTE);
  });

  it("builds a cursor value with its hotspot and the system fallback", () => {
    expect(cursorValue("pointer")).toMatch(/^url\("data:image\/svg\+xml,%3Csvg[^"]+"\) 9 2, pointer$/);
    expect(cursorValue("not-allowed")).toMatch(/\) 16 16, not-allowed$/);
    expect(Object.keys(cursorVariables())).toEqual(CURSOR_STATES.map((state) => `--cursor-${state}`));
  });
});

describe("journal cursor layer", () => {
  it("is decorative, shows a halo over interactive elements and hides on text fields, keys and touch", () => {
    document.body.innerHTML = `<button id="go">Go</button><textarea id="text"></textarea><p id="plain">Text</p>`;
    const frame = vi.spyOn(window, "requestAnimationFrame");
    const layer = createCursorLayer();
    const element = document.querySelector(".cursor-layer") as HTMLElement;
    expect(element.getAttribute("aria-hidden")).toBe("true");
    expect(element.tabIndex).toBe(-1);
    expect(frame).not.toHaveBeenCalled();

    pointer("pointermove", document.getElementById("go")!);
    expect(element.dataset).toMatchObject({ visible: "true", halo: "true" });
    expect(frame).toHaveBeenCalledTimes(1);
    pointer("pointermove", document.getElementById("plain")!);
    expect(element.dataset).toMatchObject({ visible: "true", halo: "false" });
    pointer("pointermove", document.getElementById("text")!);
    expect(element.dataset.visible).toBe("false");
    pointer("pointermove", document.getElementById("go")!);
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Tab" }));
    expect(element.dataset.visible).toBe("false");
    pointer("pointermove", document.getElementById("go")!, "touch");
    expect(element.dataset.visible).toBe("false");

    pointer("pointermove", document.getElementById("go")!);
    pointer("pointerdown", document.getElementById("go")!);
    expect(document.querySelectorAll(".cursor-spark")).toHaveLength(1);
    layer.destroy();
    expect(document.querySelector(".cursor-layer, .cursor-spark")).toBeNull();
    pointer("pointermove", document.body);
    expect(frame).toHaveBeenCalledTimes(1);
  });
});

describe("the theme's cursor palette", () => {
  const tokens = (values: Record<string, string>) => {
    for (const [name, value] of Object.entries(values)) document.documentElement.style.setProperty(name, value);
  };
  afterEach(() => { document.documentElement.removeAttribute("style"); });

  it("fills with honey in the light theme and lilac in the dark one, always with a dark edge and a light halo", () => {
    tokens({ "--paper": "#fffdf8", "--fg": "#33241f", "--ink": "#33241f", "--yellow": "#ffd35e", "--pink": "#ffc4b0", "--color-brand": "#e98631" });
    expect(themePalette()).toEqual({ fill: "rgb(255, 211, 94)", ink: "rgb(51, 36, 31)", accent: "rgb(233, 134, 49)", halo: "rgb(255, 253, 248)" });
    tokens({ "--paper": "#27152f", "--fg": "#fff8f2", "--ink": "#241a24", "--yellow": "#f4cc62", "--pink": "#d995de", "--color-brand": "#bd75cf" });
    expect(themePalette()).toEqual({ fill: "rgb(217, 149, 222)", ink: "rgb(36, 26, 36)", accent: "rgb(244, 204, 98)", halo: "rgb(255, 248, 242)" });
  });
});

describe("starting and stopping the journal cursor", () => {
  it("marks the page, sets one variable per state, follows the theme and leaves no trace when stopped", async () => {
    const root = document.documentElement;
    const stop = startCursor();
    expect(root.dataset.cursor).toBe("on");
    for (const state of CURSOR_STATES) expect(root.style.getPropertyValue(`--cursor-${state}`)).toMatch(/^url\("data:image\/svg\+xml,/);
    const set = vi.spyOn(root.style, "setProperty");
    root.dataset.theme = "dark";
    await Promise.resolve();
    expect(set).toHaveBeenCalled();
    stop();
    expect(root.dataset.cursor).toBeUndefined();
    expect(root.style.getPropertyValue("--cursor-default")).toBe("");
    expect(document.querySelector(".cursor-layer")).toBeNull();
  });

  it("can start still: the journal cursor without its animated layer", () => {
    const stop = startCursor(document, window, false);
    expect(document.documentElement.dataset.cursor).toBe("on");
    expect(document.querySelector(".cursor-layer")).toBeNull();
    stop();
    expect(document.documentElement.dataset.cursor).toBeUndefined();
  });
});

describe("following the effects settings", () => {
  it("starts with the setting on and stops at once when it is turned off", () => {
    localStorage.clear();
    effectsStore.refresh();
    const stop = watchCursor({ finePointer: true, reducedMotion: false, forcedColors: false });
    expect(document.documentElement.dataset.cursor).toBe("on");
    effectsStore.set((current) => ({ ...current, cursor: false }));
    expect(document.documentElement.dataset.cursor).toBeUndefined();
    effectsStore.set((current) => ({ ...current, cursor: true }));
    expect(document.documentElement.dataset.cursor).toBe("on");
    stop();
    expect(document.documentElement.dataset.cursor).toBeUndefined();
    // Reduced motion keeps the cursor, still; effects off stop only the animation.
    const still = watchCursor({ finePointer: true, reducedMotion: true, forcedColors: false });
    expect(document.documentElement.dataset.cursor).toBe("on");
    expect(document.querySelector(".cursor-layer")).toBeNull();
    still();
    const animated = watchCursor({ finePointer: true, reducedMotion: false, forcedColors: false });
    expect(document.querySelector(".cursor-layer")).not.toBeNull();
    effectsStore.set((current) => ({ ...current, celebrations: false }));
    expect(document.documentElement.dataset.cursor).toBe("on");
    expect(document.querySelector(".cursor-layer")).toBeNull();
    effectsStore.set((current) => ({ ...current, celebrations: true }));
    expect(document.querySelector(".cursor-layer")).not.toBeNull();
    animated();
    // A touch device never starts it, whatever the setting says.
    const idle = watchCursor({ finePointer: false, reducedMotion: false, forcedColors: false });
    expect(document.documentElement.dataset.cursor).toBeUndefined();
    idle();
  });
});
