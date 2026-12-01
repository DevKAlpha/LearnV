import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const dir = new URL("./", import.meta.url);
const read = (file: string) => readFileSync(new URL(file, dir), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
const sheet = read("scrollbars.css");

const hex = (value: string) => value.slice(1).match(/../g)!.map((channel) => parseInt(channel, 16));
const luminance = ([r, g, b]: number[]) => {
  const linear = [r!, g!, b!].map((value) => { const channel = value / 255; return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4; });
  return linear[0]! * 0.2126 + linear[1]! * 0.7152 + linear[2]! * 0.0722;
};
const contrast = (a: number[], b: number[]) => {
  const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (high! + 0.05) / (low! + 0.05);
};
/** A colour at `share` over a background, as color-mix(in srgb, colour share%, transparent) over it renders. */
const over = (colour: number[], share: number, background: number[]) => colour.map((channel, index) => channel * share + background[index]! * (1 - share));
const token = (css: string, name: string) => css.match(new RegExp(`${name}:\\s*(#[\\da-f]{6})`, "i"))?.[1];

describe("journal scrollbars (story 64)", () => {
  it("never hide a scrollbar anywhere in the app", () => {
    const sheets = readdirSync(dir, { recursive: true, encoding: "utf8" }).filter((file) => file.endsWith(".css"));
    for (const file of sheets) {
      const css = read(file);
      expect.soft(css, file).not.toMatch(/scrollbar-width\s*:\s*none/);
      expect.soft(css, file).not.toMatch(/::-webkit-scrollbar\s*\{[^}]*(?:display\s*:\s*none|width\s*:\s*0)/);
    }
    const components = readdirSync(new URL("../", dir), { recursive: true, encoding: "utf8" }).filter((file) => file.endsWith(".tsx"));
    for (const file of components) expect.soft(readFileSync(new URL(`../${file}`, dir), "utf8"), file).not.toMatch(/scrollbar-width:none|scrollbar-none/);
  });

  it("colours the thumb from the theme's text colour, with no literal and no theme override", () => {
    expect(sheet).toMatch(/:root\s*\{\s*scrollbar-color:\s*color-mix\(in srgb, var\(--fg\) 55%, transparent\) transparent;/);
    expect(sheet).not.toMatch(/#[\da-f]{3,8}\b|rgba?\(/i);
    expect(sheet).not.toMatch(/data-theme/);
  });

  it("keeps the thumb at 3:1 or more on the page and paper surfaces of every theme", () => {
    const app = read("app.css");
    const base = app.slice(0, app.indexOf(':root[data-theme="dark"]'));
    const dark = app.slice(app.indexOf(':root[data-theme="dark"]'));
    const light = read("light-theme.css");
    const themes = {
      base: { fg: token(base, "--ink")!, surfaces: [token(base, "--cream")!, token(base, "--paper")!] },
      light: { fg: token(light, "--ink")!, surfaces: [token(light, "--cream")!, token(light, "--paper")!] },
      dark: { fg: token(dark, "--fg")!, surfaces: [token(dark, "--cream")!, token(dark, "--paper")!] },
    };
    for (const [name, theme] of Object.entries(themes)) {
      for (const surface of theme.surfaces) {
        const thumb = over(hex(theme.fg), 0.55, hex(surface));
        expect.soft(contrast(thumb, hex(surface)), `${name} on ${surface}`).toBeGreaterThanOrEqual(3);
      }
    }
  });

  it("falls back to the old WebKit pseudo-elements only without scrollbar-color, and to system bars in high contrast", () => {
    const webkit = sheet.indexOf("::-webkit-scrollbar");
    expect(sheet.lastIndexOf("@supports not (scrollbar-color: auto)", webkit)).toBeGreaterThanOrEqual(0);
    expect(sheet).toMatch(/@media \(forced-colors: active\)\s*\{[^@]*scrollbar-color:\s*auto;[^@]*scrollbar-width:\s*auto;/);
    expect(sheet).toMatch(/@media \(hover: hover\)\s*\{\s*:where\(body\) :where\(\*\):hover/);
  });
});
