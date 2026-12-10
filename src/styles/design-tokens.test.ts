import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

/*
 * Ratchets for the design tokens (Phase 9). New styles use the tokens in tokens.css; these
 * checks stop the old drift from growing back. Ceilings may only go down.
 */
const dir = new URL("./", import.meta.url);
// Recursive: route sheets (styles/routes, Phase 9.5) count too.
const sheets = readdirSync(dir, { recursive: true, encoding: "utf8" }).map((file) => file.replaceAll("\\", "/")).filter((file) => file.endsWith(".css")).map((file) => [file, readFileSync(new URL(file, dir), "utf8")] as const);

/** Media-query widths in use (px). Only these may appear; remove entries as layouts converge. */
// 1600 (Phase 9.6, large-screens.css) is the min-width side of the existing 1599 boundary.
const ALLOWED_WIDTHS = [330, 345, 359, 380, 430, 479, 559, 560, 599, 600, 640, 641, 650, 700, 719, 720, 850, 899, 900, 960, 1000, 1100, 1120, 1599, 1600];
/** Colour literals (hex, rgb/rgba/hsl) outside custom-property definitions, all sheets together. */
const MAX_COLOUR_LITERALS = 1392;

describe("design tokens", () => {
  it("stacks every layer above 3 through a --z-* token", () => {
    const raw = sheets.flatMap(([file, css]) => [...css.matchAll(/z-index:\s*(-?\d+)/g)].filter((match) => Number(match[1]) > 3).map((match) => `${file}: ${match[0]}`));
    expect(raw).toEqual([]);
  });

  it("only uses the allowed media-query widths", () => {
    const used = new Set(sheets.flatMap(([, css]) => [...css.matchAll(/\((?:min|max)-width:\s*(\d+)px\)/g)].map((match) => Number(match[1]))));
    expect([...used].filter((width) => !ALLOWED_WIDTHS.includes(width)).sort((a, b) => a - b)).toEqual([]);
  });

  it("does not add colour literals", () => {
    const count = sheets.reduce((total, [, css]) => total + css.split("\n")
      .filter((line) => !/^\s*--[\w-]+\s*:/.test(line))
      .reduce((sum, line) => sum + (line.match(/#[0-9a-fA-F]{3,8}\b|\b(?:rgba?|hsla?)\(/g)?.length ?? 0), 0), 0);
    expect(count).toBeLessThanOrEqual(MAX_COLOUR_LITERALS);
  });
});
