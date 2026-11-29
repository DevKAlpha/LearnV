import "@/styles/cursor.css";
import { cursorPlan, type CursorMedia } from "@/domain/models/cursor-plan";
import { effectsStore } from "@/shared/effects/celebrate";
import { createCursorLayer } from "./cursor-layer";
import { cursorVariables, type CursorPalette } from "./cursor-svg";

/** A token as the browser resolves it, always as rgb(): a probe element reads it through `color`. */
function readColour(doc: Document, token: string): string {
  const probe = doc.createElement("span");
  probe.style.cssText = `position:absolute;visibility:hidden;color:var(${token})`;
  doc.body.append(probe);
  const value = doc.defaultView?.getComputedStyle(probe).color ?? "";
  probe.remove();
  return value;
}

const luminance = (rgb: string) => {
  const [r = 0, g = 0, b = 0] = (rgb.match(/[\d.]+/gu) ?? []).map(Number);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

/**
 * The palette from the active theme's tokens: a light fill and a dark edge, whatever the theme (the
 * cursor must read on light and dark surfaces alike), and the brand colour as accent.
 */
export function themePalette(doc: Document = document): CursorPalette {
  const [paper, fg, ink] = ["--paper", "--fg", "--ink"].map((token) => readColour(doc, token)) as [string, string, string];
  const light = luminance(paper) >= luminance(fg) ? paper : fg;
  const dark = luminance(ink) <= luminance(fg) ? ink : fg;
  return { fill: light, ink: dark, accent: readColour(doc, "--color-brand") };
}

/**
 * Turns the journal cursor on (story 64): the cursor variables on <html>, `data-cursor="on"` for
 * cursor.css, and the animated layer. The colours follow the theme and the season. Returns the
 * function that turns everything off again and leaves the system cursor as it was.
 */
export function startCursor(doc: Document = document, win: Window = window): () => void {
  const root = doc.documentElement;
  const apply = () => {
    for (const [name, value] of Object.entries(cursorVariables(themePalette(doc)))) root.style.setProperty(name, value);
  };
  apply();
  root.dataset.cursor = "on";
  const layer = createCursorLayer(doc, win);
  const observer = new MutationObserver(apply);
  observer.observe(root, { attributes: true, attributeFilter: ["data-theme", "data-season"] });
  return () => {
    observer.disconnect();
    layer.destroy();
    delete root.dataset.cursor;
    for (const name of Object.keys(cursorVariables())) root.style.removeProperty(name);
  };
}

/**
 * Keeps the journal cursor in line with the learner's effects settings while the device facts
 * hold (IdleEnhancements loads this module only for a fine pointer without reduced motion or
 * forced colours). Turning the setting off in Profile stops it at once. Returns the full stop.
 */
export function watchCursor(media: CursorMedia, doc: Document = document, win: Window = window): () => void {
  let stop: (() => void) | null = null;
  const update = () => {
    const on = cursorPlan(effectsStore.get(), media).enabled;
    if (on && !stop) stop = startCursor(doc, win);
    else if (!on && stop) { stop(); stop = null; }
  };
  update();
  const unsubscribe = effectsStore.subscribe(update);
  return () => { unsubscribe(); stop?.(); stop = null; };
}
