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
/** color-mix(in srgb, a share%, b) between two opaque colours. */
const mix = (a: number[], share: number, b: number[]) => over(a, share, b);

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

  it("draws a brand pill with an ink outline over a paper track, from tokens only, for mouse users", () => {
    expect(sheet).toMatch(/@media \(hover: hover\) and \(pointer: fine\) and \(forced-colors: none\)/);
    expect(sheet).toMatch(/::-webkit-scrollbar-thumb\s*\{\s*border: 2px solid var\(--fg\);\s*border-radius: 999px;\s*background: var\(--color-brand\);/);
    expect(sheet).toMatch(/::-webkit-scrollbar-corner\s*\{\s*background: color-mix\(in srgb, var\(--fg\) 7%, var\(--paper\)\);/);
    expect(sheet).not.toMatch(/#[\da-f]{3,8}\b|rgba?\(/i);
    expect(sheet).not.toMatch(/data-theme/);
  });

  it("never sets scrollbar-color or scrollbar-width where Chromium would then ignore the drawn bars", () => {
    // Chromium drops ::-webkit-scrollbar styles on any element with a non-auto scrollbar-color
    // (inherited) or scrollbar-width: both may appear only inside the Firefox-only block.
    const firefox = sheet.indexOf("@supports not selector(::-webkit-scrollbar)");
    expect(firefox).toBeGreaterThan(0);
    for (const match of sheet.matchAll(/scrollbar-(?:color|width)\s*:/g)) expect(match.index).toBeGreaterThan(firefox);
    const sheets = readdirSync(dir, { recursive: true, encoding: "utf8" }).filter((file) => file.endsWith(".css") && !file.endsWith("scrollbars.css"));
    for (const file of sheets) expect.soft(read(file), file).not.toMatch(/scrollbar-(?:color|width)\s*:/);
  });

  it("keeps the thumb's edge at 3:1 or more on the track of every theme", () => {
    const app = read("app.css");
    const base = app.slice(0, app.indexOf(':root[data-theme="dark"]'));
    const dark = app.slice(app.indexOf(':root[data-theme="dark"]'));
    const light = read("light-theme.css");
    const themes = {
      base: { fg: token(base, "--ink")!, paper: token(base, "--paper")!, brand: token(base, "--purple")! },
      light: { fg: token(light, "--ink")!, paper: token(light, "--paper")!, brand: token(light, "--purple")! },
      dark: { fg: token(dark, "--fg")!, paper: token(dark, "--paper")!, brand: token(dark, "--purple")! },
    };
    for (const [name, theme] of Object.entries(themes)) {
      const track = mix(hex(theme.fg), 0.07, hex(theme.paper));
      // Chromium and WebKit: the ink outline marks the pill's edge.
      expect.soft(contrast(hex(theme.fg), track), `${name}: outline on track`).toBeGreaterThanOrEqual(3);
      // Firefox: no outline, so the darker thumb itself must stand out.
      const firefoxThumb = mix(hex(theme.brand), 0.7, hex(theme.fg));
      expect.soft(contrast(firefoxThumb, track), `${name}: Firefox thumb on track`).toBeGreaterThanOrEqual(3);
    }
  });

  it("is part of the startup sheet, not an idle load, so the browser's bars never show first", () => {
    const main = readFileSync(new URL("../main.tsx", dir), "utf8");
    expect(main).toContain('import "@/styles/scrollbars.css";');
  });
});
