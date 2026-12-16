import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { stickerIds } from "@/domain/models/milestones";

// Ratchet: the illustrations keep a small hand-picked palette. A new scene or an edit may reuse
// colours freely but must not push a set past its current maximum (measured 2026-11-21, 9.4;
// the companion, 2026-11-28, 10.6; the path motifs and header scenes, 2026-12-09, stories 65 and 66;
// the culture stickers, 2026-12-10).
const LIMITS = { storybook: 42, "learning-path": 18, companion: 8, "path-motifs": 11, "path-header": 15, stickers: 8 } as const;

const lightness = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((index) => parseInt(hex.slice(index, index + 2), 16) / 255);
  return (Math.max(r!, g!, b!) + Math.min(r!, g!, b!)) / 2;
};
const palette = (svg: string) => new Set((svg.match(/#(?:[0-9a-f]{6}|[0-9a-f]{3})\b/gi) ?? []).map((hex) => hex.toLowerCase()));

describe.each(Object.entries(LIMITS))("illustrations/%s palette", (folder, limit) => {
  const dir = new URL(`../../public/illustrations/${folder}/`, import.meta.url);
  const files = readdirSync(dir).filter((name) => name.endsWith(".svg"));

  it("keeps every file within the set's colour count and on dark ink outlines", () => {
    expect(files.length).toBeGreaterThan(0);
    for (const name of files) {
      const svg = readFileSync(new URL(name, dir), "utf8");
      expect.soft(palette(svg).size, name).toBeLessThanOrEqual(limit);
      // Outlines are drawn in a dark ink: at least one stroke colour under 35 % lightness.
      const strokes = [...svg.matchAll(/stroke="(#[0-9a-f]{6})"/gi)].map((match) => lightness(match[1]!));
      expect.soft(Math.min(...strokes), name).toBeLessThan(0.35);
    }
  });
});

describe("culture stickers", () => {
  it("draws every sticker, small and without text or external resources", () => {
    const dir = new URL("../../public/illustrations/stickers/", import.meta.url);
    const files = new Set(readdirSync(dir));
    for (const id of stickerIds) {
      expect(files.has(`${id}.svg`), id).toBe(true);
      const svg = readFileSync(new URL(`${id}.svg`, dir), "utf8");
      expect(svg.length, id).toBeLessThan(2_500);
      expect(svg, id).not.toMatch(/<text|<image|<script|href=|@import/u);
      // Only the round artwork, edge to edge: the page cuts it out like a card (ink edge, halo, rim
      // and drop from the cut-out tokens), so the file carries no medal ring or glossy highlight.
      expect(svg, id).toMatch(/viewBox="11 11 74 74"/u);
      expect(svg, id).not.toMatch(/r="44"|opacity="\.7"/u);
    }
    expect(files.size).toBe(stickerIds.length);
  });
});
