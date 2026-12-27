import { readdirSync, readFileSync, statSync } from "node:fs";
import { describe, expect, it } from "vitest";

// Illustration Grammar (DESIGN.md, 2026-12-26): one drawing language for every SVG in
// public/illustrations, whatever its folder. The per-folder tests keep their own sizes and
// viewBoxes; this one keeps what all of them share.
const root = new URL("../../public/illustrations/", import.meta.url);
const folders = readdirSync(root, { withFileTypes: true }).filter((entry) => entry.isDirectory()).map((entry) => entry.name).sort();
const files = folders.flatMap((folder) => readdirSync(new URL(`${folder}/`, root)).filter((name) => name.endsWith(".svg")).map((name) => `${folder}/${name}`));
const source = (file: string) => readFileSync(new URL(file, root), "utf8");

// Ratchet: bytes per folder after `pnpm art:optimize` (2026-12-26; the companion comes from
// scripts/companion-art.mjs as it is). A redraw may raise a folder only
// when the drawing earns it, and the commit says why. Storybook: 48,747 to 50,462 B on 2026-12-26
// for the protagonist of journey, drawn from reader's character sheet (+1,715 B); then to 52,964 B
// for seoul redrawn as a hanok alley, 토픽 and C1 traced on their signs, london's pillar box and the
// hanok roof of cultural-bridge (+2,502 B); then to 76,616 B for the full redraw of every scene with light,
// depth and setting: journey in a departure hall with the protagonist re-drawn, desk on a lit wooden desk,
// garden at golden hour, london at dusk, seoul and topik-bridge lit for the evening, reader's shelves and
// string lights, hangul-first at a night desk, c1-summit above a sea of clouds, both 320 scenes as books
// with depth, and reader's hair as one mass (+23,652 B).
const FOLDER_BYTES = { companion: 11_701, "learning-path": 20_252, "path-header": 4_431, "path-motifs": 6_772, stickers: 11_616, storybook: 76_616 } as const;

// Silhouette contour at native size, in px: 2,5 is the standard, 3 the large 640 scenes, 2 the
// small 320 scenes. Only the magpie, an ornament of 72 × 42, goes finer.
const CONTOUR = [2, 3] as const;
const ORNAMENT_CONTOUR: Record<string, readonly [number, number]> = { "storybook/magpie.svg": [1.5, 2] };

const lightness = (hex: string) => {
  const full = hex.length === 4 ? `#${[...hex.slice(1)].map((char) => char + char).join("")}` : hex;
  const [r, g, b] = [1, 3, 5].map((index) => parseInt(full.slice(index, index + 2), 16) / 255);
  return (Math.max(r!, g!, b!) + Math.min(r!, g!, b!)) / 2;
};
const attribute = (attributes: string, name: string) => attributes.match(new RegExp(`(?:^|\\s)${name}="([^"]*)"`, "u"))?.[1];
const scaleOf = (transform: string | undefined) => {
  const matrix = transform?.match(/matrix\(([^)]+)\)/u)?.[1]?.split(/[\s,]+/u).map(Number);
  if (matrix) return Math.sqrt(Math.abs(matrix[0]! * matrix[3]! - matrix[1]! * matrix[2]!));
  const scale = transform?.match(/scale\(([^)]+)\)/u)?.[1]?.split(/[\s,]+/u).map(Number);
  if (scale) return Math.sqrt(Math.abs(scale[0]! * (scale[1] ?? scale[0]!)));
  return 1;
};

// Widths of the dark ink strokes around filled shapes (the silhouettes), with the stroke, width,
// fill and scale each shape inherits from its groups. Lines, glyph strokes and defs do not count.
const SHAPES = /^(?:path|circle|ellipse|rect|polygon)$/u;
const LEAVES = /^(?:path|circle|ellipse|rect|polygon|polyline|line|stop|use)$/u;
const DEFS = /^(?:defs|clipPath|mask|linearGradient|radialGradient|pattern|symbol)$/u;
function contours(svg: string) {
  type Paint = { stroke?: string; width: number; fill: string; scale: number; defs: boolean };
  const stack: Paint[] = [{ width: 1, fill: "#000", scale: 1, defs: false }];
  const widths: number[] = [];
  for (const [, close, tag, attributes, selfClosing] of svg.matchAll(/<(\/?)([a-zA-Z]+)\b([^>]*?)(\/?)>/gu)) {
    if (close) { if (!LEAVES.test(tag!)) stack.pop(); continue; }
    const parent = stack.at(-1)!;
    const scale = parent.scale * scaleOf(attribute(attributes!, "transform"));
    const width = attribute(attributes!, "stroke-width");
    const paint: Paint = {
      stroke: attribute(attributes!, "stroke") ?? parent.stroke,
      width: width === undefined ? parent.width : Number(width),
      fill: attribute(attributes!, "fill") ?? parent.fill,
      scale,
      defs: parent.defs || DEFS.test(tag!),
    };
    if (SHAPES.test(tag!) && !paint.defs && paint.fill !== "none" && paint.stroke?.startsWith("#") && lightness(paint.stroke) < 0.35) widths.push(Math.round(paint.width * scale * 100) / 100);
    if (!selfClosing && !LEAVES.test(tag!)) stack.push(paint);
  }
  return widths;
}

describe("illustration grammar", () => {
  it("finds every illustration folder", () => {
    expect(folders).toEqual(Object.keys(FOLDER_BYTES).sort());
    expect(files.length).toBeGreaterThan(50);
  });

  it.each(files)("%s is a flat vector drawing with nothing remote or executable", (file) => {
    const svg = source(file);
    expect(svg).toMatch(/viewBox="[-\d.]+ [-\d.]+ \d+ \d+"/u);
    expect(svg).not.toMatch(/<(?:text|image|filter|script|foreignObject|animate\w*|style|use)\b|\bhref=|\bon[a-z]+=|url\((?!#)|data:|@import/iu);
  });

  it.each(files)("%s draws with rounded ink joins and at most two decimals", (file) => {
    const svg = source(file);
    expect(svg).toContain('stroke-linejoin="round"');
    expect(svg.match(/\d\.\d{3,}/gu) ?? []).toEqual([]);
  });

  it.each(files)("%s outlines its silhouettes at the grammar's contour weight", (file) => {
    const widths = contours(source(file));
    // A sticker drawn only with glyph strokes (the first hangul) has no filled silhouette to outline.
    if (widths.length === 0) return;
    const [min, max] = ORNAMENT_CONTOUR[file] ?? CONTOUR;
    expect(Math.max(...widths)).toBeGreaterThanOrEqual(min);
    expect(Math.max(...widths)).toBeLessThanOrEqual(max);
  });

  it.each(Object.entries(FOLDER_BYTES))("%s stays within its byte ratchet", (folder, limit) => {
    const bytes = files.filter((file) => file.startsWith(`${folder}/`)).reduce((sum, file) => sum + statSync(new URL(file, root)).size, 0);
    expect(bytes).toBeLessThanOrEqual(limit);
  });
});
