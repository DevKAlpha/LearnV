import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// Reduced motion (Phase 9.5): instead of a global 0.01ms on every transition, each rule whose
// transition moves something has a twin inside @media (prefers-reduced-motion: reduce) with the
// same selector and only non-motion transitions (colour, opacity, shadow) or none.
const dir = new URL("./", import.meta.url);
const sheets = readdirSync(dir, { recursive: true, encoding: "utf8" }).map((file) => file.replaceAll("\\", "/")).filter((file) => file.endsWith(".css"));
const MOTION = /^(?:all|transform|translate|scale|rotate|top|left|right|bottom|inset(?:-[\w-]+)?|width|height|min-width|min-height|max-width|max-height|margin(?:-[\w-]+)?|padding(?:-[\w-]+)?|grid-template(?:-[\w-]+)?|gap|row-gap|column-gap|flex(?:-[\w-]+)?|offset(?:-[\w-]+)?|background-position|object-position|stroke-dash(?:offset|array))$/;

type Rule = { selector: string; context: string[]; transitions: string[] };

function rules(css: string): Rule[] {
  const out: Rule[] = [];
  const stack: string[] = [];
  let buffer = "";
  for (const ch of css.replace(/\/\*[\s\S]*?\*\//g, "")) {
    if (ch === "{") { stack.push(buffer.trim()); buffer = ""; }
    else if (ch === "}") {
      const head = stack.pop() ?? "";
      if (!head.startsWith("@")) {
        const transitions = [...buffer.matchAll(/(?:^|;)\s*transition(?:-property)?\s*:\s*([^;]+)/g)].map((m) => m[1]!.trim());
        out.push({ selector: head.replace(/\s+/g, " "), context: [...stack], transitions });
      }
      buffer = "";
    } else buffer += ch;
  }
  return out;
}

const items = (value: string) => value.replace(/\([^)]*\)/g, "").split(",").map((part) => part.trim().split(/\s+/)[0]!).filter(Boolean);
const moves = (value: string) => value !== "none" && items(value).some((name) => MOTION.test(name));
const reduced = (rule: Rule) => rule.context.some((head) => /prefers-reduced-motion:\s*reduce/.test(head));
const exempt = (rule: Rule) => rule.context.some((head) => /keyframes|prefers-reduced-motion/.test(head));

describe("reduced motion", () => {
  it("app.css no longer zeroes every transition", () => {
    const css = readFileSync(new URL("app.css", dir), "utf8");
    expect(css).not.toMatch(/transition-duration:\s*0\.01ms/);
    expect(css).toMatch(/animation-duration:\s*0\.01ms !important/);
  });

  it.each(sheets)("%s gives every moving transition a reduced-motion twin", (sheet) => {
    const all = rules(readFileSync(new URL(sheet, dir), "utf8"));
    const missing = all
      .filter((rule) => !exempt(rule) && rule.transitions.some(moves))
      .filter((rule) => !all.some((twin) => reduced(twin) && twin.selector === rule.selector && twin.transitions.length > 0 && !twin.transitions.some(moves)))
      .map((rule) => rule.selector);
    expect(missing).toEqual([]);
  });
});
