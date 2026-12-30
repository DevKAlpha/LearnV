import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

/*
 * Hover lifts wait while the page scrolls (scroll-calm.ts, 2026-12-29): a card sliding under a
 * resting mouse no longer lifts to its own layer and drops back, repainting the page each time.
 */
/** Split a selector list on its top-level commas (not those inside :is(), :not() and the like). */
function splitSelectors(list: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let current = "";
  for (const character of list) {
    if (character === "(") depth++;
    if (character === ")") depth--;
    if (character === "," && depth === 0) { parts.push(current); current = ""; } else current += character;
  }
  return [...parts, current];
}

describe("hover lifts in the stylesheets", () => {
  const root = fileURLToPath(new URL("../", import.meta.url));
  const sheets: string[] = [];
  (function walk(dir: string) {
    for (const name of readdirSync(dir)) {
      const path = join(dir, name);
      if (statSync(path).isDirectory()) walk(path);
      else if (name.endsWith(".css")) sheets.push(path);
    }
  })(root);

  it("wait for the scroll to settle: every hover that moves, filters or re-shadows is gated", () => {
    const loose: string[] = [];
    for (const sheet of sheets) {
      const css = readFileSync(sheet, "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
      // Reduced-motion blocks only reset movement; they stay as they are.
      const moving = css.replace(/@media[^{]*prefers-reduced-motion:\s*reduce[^{]*\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g, "");
      for (const [, selectors, body] of moving.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
        const moves = [...body.matchAll(/(?:^|;)\s*(?:transform|filter|rotate|scale|translate|box-shadow)\s*:\s*([^;]+)/g)].some(([, value]) => !/^\s*none\b/.test(value));
        if (!moves) continue;
        for (const selector of splitSelectors(selectors)) {
          if (selector.includes(":hover") && !selector.includes("data-scrolling")) loose.push(`${sheet.slice(root.length)}: ${selector.trim().replace(/\s+/g, " ")}`);
        }
      }
    }
    expect(loose).toEqual([]);
  });

  it("never end in a universal subject, which would restyle the whole page each time the gate flips", () => {
    for (const sheet of sheets) {
      const css = readFileSync(sheet, "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
      for (const [, selectors] of css.matchAll(/([^{}]+)\{[^{}]*\}/g)) {
        for (const selector of splitSelectors(selectors)) if (selector.includes("data-scrolling")) expect(selector.trim(), sheet).not.toMatch(/(?:^|[\s>+~])\*$/);
      }
    }
  });

  it("are gated without changing their weight, so overrides and reduced-motion resets still win", () => {
    for (const sheet of sheets) {
      const css = readFileSync(sheet, "utf8");
      for (const [gate] of css.matchAll(/[^\s,{}]*data-scrolling[^\s,{}]*/g)) expect([":where(:root:not([data-scrolling]))", ':root[data-theme="dark"]:where(:not([data-scrolling]))']).toContain(gate);
    }
  });
});
