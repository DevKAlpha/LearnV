import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const css = readFileSync(new URL("./header-mail.css", import.meta.url), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
const app = readFileSync(new URL("../app/App.tsx", import.meta.url), "utf8");

describe("header containers in the backdrop's mail", () => {
  it("is loaded with the app shell", () => {
    expect(app).toContain('import "@/styles/header-mail.css";');
  });

  it("decorates the menu, the language group and the theme and help buttons", () => {
    for (const box of [".bottom-nav", ".language-switcher", ".theme-toggle", ".app-guide-trigger"]) expect(css).toContain(box);
    expect(css).toContain("border: 1.5px dotted var(--backdrop-ink)");
    expect(css).toContain("repeating-linear-gradient(");
  });

  it("stays behind the content, takes no pointer and leaves forced colours alone", () => {
    expect(css).toMatch(/z-index: -1;/);
    expect(css).toMatch(/pointer-events: none;/);
    expect(css).toMatch(/isolation: isolate;/);
    expect(css).toMatch(/@media \(forced-colors: active\) \{[^@]*display: none;/);
  });

  it("takes every colour from the backdrop's tokens, with no theme rule and no motion", () => {
    expect(css).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(/i);
    expect(css).not.toMatch(/data-theme/);
    expect(css).not.toMatch(/\b(?:animation|transition)\s*:/);
    for (const token of ["--backdrop-ink", "--backdrop-spain", "--backdrop-english"]) expect(css).toContain(`var(${token})`);
  });
});
