import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { RICH_MOTION_QUERY } from "@/shared/ui/motion-preferences";

const css = readFileSync(new URL("./tool-open.css", import.meta.url), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");

describe("floating tools opening", () => {
  it("lives entirely inside the rich motion query", () => {
    const body = css.trim();
    expect(body.startsWith(`@media ${RICH_MOTION_QUERY} {`)).toBe(true);
    expect(body.endsWith("}")).toBe(true);
    expect(body.match(/@media/g)).toHaveLength(1);
  });

  it("opens the three tools out of their launcher", () => {
    for (const dialog of [".task-board-dialog", ".library-dialog", ".interview-chat"]) expect(css).toContain(dialog);
    expect(css).toContain("transform-origin: var(--launch-origin, 100% 100%)");
  });

  it("animates only transform and opacity, finitely, and never holds the last frame", () => {
    const keyframes = [...css.matchAll(/@keyframes [\w-]+ \{([\s\S]*?)\}\s*(?=@keyframes|\}\s*$)/g)].map((match) => match[1]!);
    expect(keyframes).toHaveLength(2);
    for (const frames of keyframes) {
      const properties = new Set([...frames.matchAll(/([\w-]+)\s*:/g)].map((match) => match[1]));
      expect([...properties].every((name) => name === "opacity" || name === "transform")).toBe(true);
    }
    const animations = [...css.matchAll(/animation:\s*([^;]+);/g)].map((match) => match[1]!);
    expect(animations.length).toBeGreaterThan(0);
    for (const animation of animations) {
      expect(animation).toMatch(/\bbackwards$/);
      expect(animation).not.toMatch(/infinite|\bboth\b|\bforwards\b/);
      const durations = [...animation.matchAll(/(\d+)ms/g)].map((match) => Number(match[1]));
      expect(durations.reduce((sum, ms) => sum + ms, 0)).toBeLessThanOrEqual(600);
    }
  });
});
