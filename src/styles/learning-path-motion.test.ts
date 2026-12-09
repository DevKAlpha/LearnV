import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { RICH_MOTION_QUERY } from "@/shared/ui/motion-preferences";

// Story 65: the learning route's ambient motion lives in its own sheet with tight rules, so the
// route stays readable, cheap to animate and still for anyone who asks for less motion.
const css = readFileSync(new URL("./learning-path-motion.css", import.meta.url), "utf8");
const code = css.replace(/\/\*[\s\S]*?\*\//g, "");
const src = fileURLToPath(new URL("../", import.meta.url));

function modules(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    return entry.isDirectory() ? modules(path) : /\.tsx?$/.test(entry.name) && !entry.name.includes(".test.") ? [path] : [];
  });
}

/** Top-level blocks with their bodies, and every rule with the at-rules around it. */
function blocks(text: string) {
  const out: { head: string; body: string; context: string[] }[] = [];
  const stack: { head: string; start: number }[] = [];
  let head = "";
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === "{") { stack.push({ head: head.trim(), start: i + 1 }); head = ""; }
    else if (ch === "}") {
      const open = stack.pop()!;
      out.push({ head: open.head, body: text.slice(open.start, i), context: stack.map((item) => item.head) });
      head = "";
    } else if (ch === ";") head = "";
    else head += ch;
  }
  return out;
}
const all = blocks(code);
const rules = all.filter((block) => !block.head.startsWith("@") && !block.context.some((head) => head.startsWith("@keyframes")));
const declarations = (body: string) => body.replace(/\{[\s\S]*\}/g, "").split(";").map((part) => part.trim()).filter(Boolean);

describe("learning route motion (story 65)", () => {
  it("is loaded only by the route page, right after the route's own sheet", () => {
    const importers = modules(src).filter((path) => readFileSync(path, "utf8").includes('import "@/styles/learning-path-motion.css";'));
    expect(importers.map((path) => path.replaceAll("\\", "/").split("/src/")[1])).toEqual(["features/study/presentation/pages/TestPathPage.tsx"]);
    const lines = readFileSync(importers[0]!, "utf8").split(/\r?\n/);
    expect(lines.indexOf('import "@/styles/learning-path-motion.css";')).toBe(lines.indexOf('import "@/styles/learning-path.css";') + 1);
  });

  it("sits entirely inside the rich-motion query the scripts use", () => {
    const top = all.filter((block) => block.context.length === 0);
    expect(top.map((block) => block.head)).toEqual([`@media ${RICH_MOTION_QUERY}`]);
    expect(code.trim().startsWith(`@media ${RICH_MOTION_QUERY} {`)).toBe(true);
  });

  it("uses short, finite animations that fill backwards only", () => {
    const animations = rules.flatMap((rule) => declarations(rule.body).filter((line) => /^animation\s*:/.test(line)).map((line) => line.replace(/^animation\s*:\s*/, "")));
    expect(animations.length).toBeGreaterThanOrEqual(6);
    expect(code).not.toMatch(/\binfinite\b|\bforwards\b|\bboth\b|alternate/);
    for (const value of animations) {
      const duration = Number(value.match(/(\d+)ms/)?.[1] ?? 0);
      expect(duration, value).toBeLessThanOrEqual(1600);
      const iterations = value.replace(/\([^)]*\)/g, "").split(/\s+/).filter((part) => /^\d+(?:\.\d+)?$/.test(part)).map(Number);
      for (const count of iterations) expect(count, value).toBeLessThanOrEqual(3);
    }
  });

  it("animates only transform, opacity and clip-path", () => {
    const keyframes = all.filter((block) => block.context.some((head) => head.startsWith("@keyframes")));
    expect(keyframes.length).toBeGreaterThan(0);
    const properties = new Set(keyframes.flatMap((frame) => declarations(frame.body).map((line) => line.split(":")[0]!.trim())));
    expect([...properties].every((name) => ["transform", "opacity", "clip-path"].includes(name))).toBe(true);
    expect(code).not.toMatch(/will-change|transition\s*:|url\(|data-theme|:hover|backdrop-filter|filter\s*:/);
  });

  it("never hides text: opacity, visibility and display stay on decorative layers", () => {
    for (const rule of rules) {
      for (const line of declarations(rule.body)) {
        if (/^(?:visibility|display)\s*:/.test(line)) throw new Error(`${rule.head} sets ${line}`);
        if (/^opacity\s*:/.test(line)) expect(rule.head, line).toMatch(/\.test-path-decoration$|::before$|::after$/);
      }
    }
  });

  it("keeps the pre-reveal state behind data-motion and scroll-driven motion behind @supports", () => {
    for (const rule of rules.filter((item) => item.head.includes(":not([data-seen])"))) expect(rule.head).toMatch(/^\.test-path-page \.test-map\[data-motion\] \.test-path-step:not\(\[data-seen\]\) /);
    for (const rule of rules.filter((item) => item.head.includes("[data-seen]") && !item.head.includes(":not("))) expect(rule.head).toContain(".test-map[data-motion]");
    for (const rule of rules.filter((item) => /animation-timeline/.test(item.body))) expect(rule.context).toContain("@supports (animation-timeline: view())");
  });
});
