import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { BACKDROP_QUERY, RouteBackdrop } from "./RouteBackdrop";

/*
 * The page backdrop, «Correo de la ruta» (2026-12-25): stamps of the three languages, postmarks, a
 * route from Spain to Korea behind the book and a norigae, in the margins the book leaves.
 */
const css = readFileSync(new URL("../../styles/route-backdrop.css", import.meta.url), "utf8");
const idle = readFileSync(new URL("./IdleEnhancements.tsx", import.meta.url), "utf8");
const app = readFileSync(new URL("./../App.tsx", import.meta.url), "utf8");
const html = renderToStaticMarkup(<RouteBackdrop />);

describe("the route backdrop", () => {
  it("is decoration only: hidden from assistive technology and never in the way of the pointer", () => {
    expect(html.startsWith(`<div class="route-backdrop" aria-hidden="true"`)).toBe(true);
    expect(html).not.toMatch(/<(?:a|button|input|title|text)\b/);
    expect(css).toMatch(/\.route-backdrop \{[^}]*pointer-events: none;/);
  });

  it("tells the journey: three language stamps, two postmarks, departure and arrival, a norigae", () => {
    for (const piece of ["backdrop-stamp--han", "backdrop-stamp--n", "backdrop-stamp--aa", "backdrop-postmark--spain", "backdrop-postmark--korea", "backdrop-route--spain", "backdrop-route--korea", "backdrop-norigae", "backdrop-airmail--spain", "backdrop-airmail--korea"]) {
      expect(html.match(new RegExp(`class="[^"]*\\b${piece}\\b`, "g"))).toHaveLength(1);
    }
    const masks = [...html.matchAll(/<mask id="([^"]+)"/g)].map((match) => match[1]);
    expect(masks).toHaveLength(3);
    expect(new Set(masks).size).toBe(3);
    // Each perforation is one path of holes, not a circle per hole (2026-12-29).
    expect(html).not.toContain("<circle cx=");
    expect(html.match(/<mask id="[^"]+"><rect [^>]+><\/rect><path d="(?:M[^"]+a3\.6 3\.6 0 1 0 7\.2 0a3\.6 3\.6 0 1 0-7\.2 0)+" fill="#000"><\/path><\/mask>/g)).toHaveLength(3);
    expect(html.indexOf("route-backdrop__side--spain")).toBeLessThan(html.indexOf("backdrop-stamp--han"));
    expect(html.indexOf("route-backdrop__side--korea")).toBeLessThan(html.indexOf("backdrop-norigae"));
  });

  it("waits for the idle extras, out of the startup bundle, and mounts only where it has room", () => {
    expect(idle).toContain(`import { RouteBackdrop, useBackdropRoom } from "@/app/layout/RouteBackdrop";`);
    expect(idle).toContain("{backdropRoom && <RouteBackdrop />}");
    expect(css).toContain(`@media ${BACKDROP_QUERY} {`);
    expect(app).toMatch(/const IdleEnhancements = lazy\(/);
    expect(app).not.toContain("RouteBackdrop");
  });

  it("shows only where the book leaves margins, and never in print or forced colours", () => {
    expect(css).toMatch(/\.route-backdrop \{\s*display: none;/);
    expect(css).toMatch(/@media \(min-width: 900px\) \{\s*\.route-backdrop \{ display: block; \}/);
    expect(css).toMatch(/@media print, \(forced-colors: active\) \{\s*\.route-backdrop \{ display: none; \}/);
    expect(css).toContain("width: calc((100% - var(--desktop-shell-width, 86vw)) / 2);");
    expect(css).toContain("container-type: inline-size;");
  });

  it("takes every colour from the tokens and stays still", () => {
    const rules = css.replace(/\/\*[\s\S]*?\*\//g, "");
    expect(rules).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(/i);
    expect(rules).not.toMatch(/data-theme/);
    expect(rules).not.toMatch(/\b(?:animation|transition)\s*:/);
    expect(rules).toMatch(/\.route-backdrop \{[^}]*color: var\(--backdrop-ink\);/);
    for (const tint of rules.match(/\.backdrop-tint--[\w-]+ \{[^}]+\}/g) ?? []) expect(tint).toMatch(/fill: color-mix\(in srgb, var\(--[\w-]+\) (?:var\(--backdrop-tint\)|calc\(var\(--backdrop-tint\) \* var\(--backdrop-(?:lift|red-lift|purple-lift)\)\)), transparent\);/);
    // Eight tints since the N stamp turned red (2026-12-28).
    expect(rules.match(/\.backdrop-tint--[\w-]+ \{/g)).toHaveLength(8);
  });
});
