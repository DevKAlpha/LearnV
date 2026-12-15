import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

// The pill button, chip, panel, tile and field recipes live once, in styles/tailwind-primitives.css
// (Phase 9.5). A class string that spells a whole recipe out again should use the primitive.
// Panels and tiles are cut out like the journal cursor (--cutout tokens), so a hand-written
// `grid rounded-3xl border-2 bg-paper` box is the old flat panel and must use ui-panel.
const RECIPES = {
  "ui-btn": ["min-h-11", "cursor-pointer", "rounded-full", "border-2", "font-extrabold", "focus-visible:outline-3", "focus-visible:outline-current"],
  "ui-chip": ["min-h-11", "cursor-pointer", "rounded-full", "border-2", "has-focus-visible:outline-3"],
  "ui-panel": ["grid", "rounded-3xl", "border-2", "bg-paper", "text-fg"],
  "ui-field": ["min-h-11", "rounded-xl", "border-2", "border-edge", "bg-paper", "px-3", "text-fg"],
} as const;

const src = fileURLToPath(new URL("../../", import.meta.url));
const files = readdirSync(src, { recursive: true, encoding: "utf8" }).filter((file) => file.endsWith(".tsx") && !file.includes(".test."));
const strings = files.flatMap((file) => {
  const code = readFileSync(join(src, file), "utf8");
  return [...code.matchAll(/["`]([^"`\n]*)["`]/g)].map((m) => ({ file, tokens: new Set(m[1]!.split(/\s+/)) }));
});
const css = readFileSync(join(src, "styles/tailwind-primitives.css"), "utf8");

describe("UI primitives", () => {
  it.each([...Object.keys(RECIPES), "ui-tile"])("%s is defined once as a Tailwind utility", (name) => {
    expect(css.match(new RegExp(`@utility ${name} \\{`, "g"))).toHaveLength(1);
  });

  it.each(Object.entries(RECIPES))("no class string spells out the %s recipe again", (_name, recipe) => {
    const spelled = strings.filter(({ tokens }) => recipe.every((token) => tokens.has(token))).map(({ file }) => file);
    expect(spelled).toEqual([]);
  });

  it("is used by the utility-based screens", () => {
    const uses = strings.filter(({ tokens }) => [...tokens].some((token) => token in RECIPES || token === "ui-tile")).length;
    expect(uses).toBeGreaterThanOrEqual(40);
  });
});
