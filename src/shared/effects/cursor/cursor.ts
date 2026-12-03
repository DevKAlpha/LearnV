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
 * The palette from the active theme's tokens, bright enough never to get lost while browsing: the
 * light theme fills with its honey yellow and details in the brand colour; the dark theme fills
 * with its lilac and puts the tulip in yellow. Whatever the theme, a dark ink edge and a light halo
 * outside it, so the cursor reads on light and dark surfaces alike. Seasons follow through tokens.
 */
export function themePalette(doc: Document = document): CursorPalette {
  const [paper, fg, ink] = ["--paper", "--fg", "--ink"].map((token) => readColour(doc, token)) as [string, string, string];
  const darkTheme = luminance(paper) < luminance(fg);
  const halo = darkTheme ? fg : paper;
  const edge = luminance(ink) <= luminance(fg) ? ink : fg;
  return {
    fill: readColour(doc, darkTheme ? "--pink" : "--yellow"),
    ink: edge,
    accent: readColour(doc, darkTheme ? "--yellow" : "--color-brand"),
    halo,
  };
}

/**
 * Turns the journal cursor on (story 64): the cursor variables on <html>, `data-cursor="on"` for
 * cursor.css and, when `animated`, the animated layer. The colours follow the theme and the season.
 * Returns the function that turns everything off again and leaves the system cursor as it was.
 */
export function startCursor(doc: Document = document, win: Window = window, animated = true): () => void {
  const root = doc.documentElement;
  const apply = () => {
    for (const [name, value] of Object.entries(cursorVariables(themePalette(doc)))) root.style.setProperty(name, value);
  };
  apply();
  root.dataset.cursor = "on";
  const layer = animated ? createCursorLayer(doc, win) : null;
  const observer = new MutationObserver(apply);
  observer.observe(root, { attributes: true, attributeFilter: ["data-theme", "data-season"] });
  return () => {
    observer.disconnect();
    layer?.destroy();
    delete root.dataset.cursor;
    for (const name of Object.keys(cursorVariables())) root.style.removeProperty(name);
  };
}

/**
 * Keeps the journal cursor in line with the learner's effects settings while the device facts
 * hold (journal-cursor.ts loads this module only for a fine pointer without forced colours and
 * restarts it when a media fact changes). Turning the setting off in Profile stops it at once;
 * turning effects off keeps the cursor but stops its animation. Returns the full stop.
 */
export function watchCursor(media: CursorMedia, doc: Document = document, win: Window = window): () => void {
  let stop: (() => void) | null = null;
  let mode: "off" | "still" | "animated" = "off";
  const update = () => {
    const plan = cursorPlan(effectsStore.get(), media);
    const next = !plan.enabled ? "off" : plan.animated ? "animated" : "still";
    if (next === mode) return;
    stop?.();
    stop = next === "off" ? null : startCursor(doc, win, next === "animated");
    mode = next;
  };
  update();
  const unsubscribe = effectsStore.subscribe(update);
  return () => { unsubscribe(); stop?.(); stop = null; mode = "off"; };
}
