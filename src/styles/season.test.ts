import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { FestivalId } from "@/domain/models/cultural-calendar";
import { festivalNames } from "@/infrastructure/i18n/festival-names";

/*
 * The festival ribbon (띠, 2026-12-22): a silk banner in the chapter folio on Korean festival days.
 * It replaced a fixed striped band along the top edge that read as a broken screen.
 */
const season = readFileSync(new URL("./season.css", import.meta.url), "utf8");
const storybook = readFileSync(new URL("./storybook.css", import.meta.url), "utf8");
const app = readFileSync(new URL("./app.css", import.meta.url), "utf8");
const ids = Object.keys(festivalNames) as FestivalId[];

const luminance = (hex: string) => {
  const [r, g, b] = hex.match(/[0-9a-f]{2}/gi)!.map((part) => parseInt(part, 16) / 255).map((value) => value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: string, b: string) => {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
};
/** The rule for one festival; Seollal and Children's Day share theirs. */
const rule = (id: FestivalId) => season.match(new RegExp(`\\.season-ribbon--${id}\\b[^{]*\\{([^}]*)\\}`))?.[1] ?? "";
const silk = (id: FestivalId) => rule(id).match(/--season-silk:\s*(#[0-9a-f]{6})/i)?.[1];
/** The ribbon's text is the seal's ink: the paper by day, the light foreground by night (app.css). */
const inks = [...app.matchAll(/--paper:\s*(#[0-9a-f]{6})/gi)].slice(0, 1).map((match) => match[1])
  .concat([...app.matchAll(/--fg:\s*(#[0-9a-f]{6})/gi)].map((match) => match[1]));

describe("the festival ribbon", () => {
  it("gives every festival its own silk and edge", () => {
    for (const id of ids) {
      expect(silk(id), id).toBeDefined();
      expect(rule(id), id).toMatch(/--season-edge:\s*#[0-9a-f]{6}/i);
    }
  });

  it("keeps its light text readable on every silk in both themes", () => {
    expect(season).toMatch(/\.season-ribbon\s*\{[^}]*color:\s*var\(--book-seal-ink\)/);
    expect(inks.length).toBeGreaterThanOrEqual(2);
    for (const id of ids) for (const ink of inks) expect(contrast(silk(id)!, ink), `${id} on ${ink}`).toBeGreaterThanOrEqual(4.5);
  });

  it("sits in the folio as a still banner, not a fixed striped band", () => {
    expect(season).not.toMatch(/repeating-linear-gradient|position:\s*fixed|animation|transition/);
    expect(season).toMatch(/clip-path:\s*polygon/);
  });

  it("stays hidden until its styles load, and below 360 px where the chapter line is full", () => {
    expect(storybook).toMatch(/\.season-ribbon\s*\{\s*display:\s*none;?\s*\}/);
    expect(season).toMatch(/@media \(max-width: 359px\)\s*\{\s*\.season-ribbon\s*\{\s*display:\s*none;?\s*\}/);
    expect(season).toMatch(/@media \(max-width: 719px\)\s*\{\s*\.season-ribbon__name\s*\{\s*display:\s*none;?\s*\}/);
  });
});
