import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { AppIcon, type AppIconName } from "./AppIcon";

/*
 * Two-tone header icons (2026-12-22): the menu, the theme button and the help button in the
 * journal cursor's style. Plain ink at rest; filled in with moving parts on hover, keyboard focus
 * and in the active section (duo-icons.css).
 */
const DUO_NAMES = ["home", "scholarship", "study", "checklist", "profile", "moon", "sun", "help"] as const satisfies readonly AppIconName[];
const css = readFileSync(new URL("../../styles/duo-icons.css", import.meta.url), "utf8");
const source = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");
const parts = (html: string) => [...html.matchAll(/<g class="i-([\w-]+)"/g)].map((match) => match[1]!);
const RICH = "@media (prefers-reduced-motion: no-preference) and (update: fast) and (forced-colors: none)";

/** Top-level blocks of the sheet with their at-rule head ("" outside one). */
function blocks(sheet: string) {
  const out: { head: string; body: string }[] = [];
  const text = sheet.replace(/\/\*[\s\S]*?\*\//g, "");
  let depth = 0, start = 0, head = "";
  for (let index = 0; index < text.length; index += 1) {
    if (text[index] === "{") { if (depth === 0) { head = text.slice(start, index).trim(); start = index + 1; } depth += 1; }
    else if (text[index] === "}") { depth -= 1; if (depth === 0) { out.push({ head, body: text.slice(start, index) }); start = index + 1; } }
  }
  return out;
}

describe("two-tone header icons", () => {
  it.each(DUO_NAMES)("draws %s on the icon grid with round ends, halos under the ink and named parts", (name) => {
    const html = renderToStaticMarkup(<AppIcon name={name} duo />);
    expect(html).toContain(`class="app-icon app-icon--duo app-icon--${name}"`);
    expect(html).toContain('viewBox="0 0 24 24"');
    expect(html).toContain('stroke-width="1.9"');
    expect(html).toMatch(/stroke-linecap="round"[^>]*stroke-linejoin="round"/);
    expect(html).toContain('aria-hidden="true"');
    expect(html).not.toMatch(/stroke-width="(?!1\.9")|<(?:image|filter|text|animate)\b/);
    // Each ink line sits on its halo, painted before anything else in its part.
    for (const group of html.split(/<g class="i-[\w-]+">/).slice(1)) {
      const firstInk = group.indexOf('class="i-k"');
      if (firstInk >= 0) expect(group.lastIndexOf('class="i-h"', firstInk)).toBeGreaterThanOrEqual(0);
    }
    expect(parts(html).length).toBeGreaterThan(0);
  });

  it("keeps the line icons everywhere else, and falls back to them where there is no two-tone drawing", () => {
    expect(renderToStaticMarkup(<AppIcon name="home" />)).toMatch(/^<svg class="app-icon"[^>]*stroke-linecap="square"/);
    expect(renderToStaticMarkup(<AppIcon name="arrow-right" duo />)).toMatch(/^<svg class="app-icon"[^>]*stroke-linecap="square"/);
  });

  it("is used by the menu, the theme button and the help button", () => {
    expect(source("../../app/layout/BottomNav.tsx")).toContain("<AppIcon name={item.icon} duo />");
    expect(source("./ThemeToggle.tsx")).toContain('<AppIcon name={isDark ? "sun" : "moon"} duo />');
    expect(source("../../app/layout/AppGuide.tsx")).toContain('<AppIcon name="help" duo />');
  });

  it("gives every moving part a finite run of its own, of transform, opacity and clip-path only", () => {
    const keyframes = Object.fromEntries([...css.matchAll(/@keyframes ([\w-]+) \{([\s\S]*?)\}\s*(?=@keyframes|$)/g)].map((match) => [match[1]!, match[2]!]));
    for (const name of DUO_NAMES) for (const part of parts(renderToStaticMarkup(<AppIcon name={name} duo />))) {
      const run = css.match(new RegExp(`\\.app-icon--${name} \\.i-${part} \\{[^}]*--i-run: ([\\w-]+) (\\d+)ms[^;]*?(?: (\\d+))?(?: \\d+ms)?(?: both)?;`));
      expect(run, `${name} ${part}`).not.toBeNull();
      if (!run) continue;
      expect(keyframes[run[1]!], `${name} ${part}`).toBeDefined();
      expect(Number(run[2])).toBeLessThanOrEqual(1600);
      expect(Number(run[3] ?? 1)).toBeLessThanOrEqual(3);
    }
    for (const [name, body] of Object.entries(keyframes)) {
      const properties = [...body.matchAll(/([\w-]+)\s*:/g)].map((match) => match[1]);
      expect(properties.every((property) => ["transform", "opacity", "clip-path"].includes(property!)), name).toBe(true);
    }
    expect(css).not.toMatch(/will-change|infinite/);
  });

  it("starts motion only under rich motion, and colours in only outside forced colours, hover on hovering devices", () => {
    const all = blocks(css);
    const starters = all.filter(({ body }) => /animation:\s*var\(--i-run\)/.test(body));
    expect(starters.length).toBe(2);
    for (const { head } of starters) expect(head.startsWith(RICH)).toBe(true);
    const lit = all.filter(({ body }) => /--i-lit:\s*1/.test(body));
    expect(lit.length).toBe(2);
    for (const { head } of lit) expect(head).toContain("(forced-colors: none)");
    for (const { head, body } of all) if (body.includes(":hover")) expect(head).toContain("(hover: hover)");
  });

  it("takes its colours from the theme tokens, like the journal cursor", () => {
    expect(source("../../styles/tokens.css")).toMatch(/--icon-fill: var\(--yellow\);\s*--icon-accent: var\(--color-brand\);\s*--icon-halo: var\(--book-seal-ink\);/);
    expect(source("../../styles/app.css")).toMatch(/--icon-fill: var\(--pink\);\s*--icon-accent: var\(--yellow\);/);
    expect(css).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(/i);
  });
});
