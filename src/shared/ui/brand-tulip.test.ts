import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { appIconSvg, FAVICON_TULIP, faviconSvg, loaderTulipSvg, TULIP } from "./brand-tulip";

const repo = fileURLToPath(new URL("../../../", import.meta.url));
const read = (path: string) => readFileSync(join(repo, path), "utf8").replace(/\r\n/g, "\n");

/** The companion poses are generated from brand-tulip.ts, like the favicon (Phase 10.6). */
const generatedCompanion = (path: string) => path.startsWith(join("public", "illustrations", "companion"));

function files(directory: string, pattern: RegExp): string[] {
  return readdirSync(join(repo, directory), { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    return entry.isDirectory() ? files(path, pattern) : pattern.test(entry.name) ? [path] : [];
  });
}

describe("brand tulip", () => {
  it("ships public/favicon.svg exactly as the builder draws it (run scripts/brand-icons.mjs)", () => {
    expect(read("public/favicon.svg")).toBe(`${faviconSvg()}\n`);
  });

  it("generates the companion poses from the same tulip (scripts/companion-art.mjs)", () => {
    const poses = files(join("public", "illustrations", "companion"), /\.svg$/);
    expect(poses).toHaveLength(6);
    for (const path of poses) expect(read(path)).toContain(TULIP.bloom);
  });

  it("draws each tulip shape in one file only", () => {
    const sources = [...files("src", /\.(tsx?|css)$/), ...files("public", /\.svg$/), "index.html"]
      .filter((path) => !path.endsWith("brand-tulip.ts") && !path.endsWith(".test.ts") && path !== join("public", "favicon.svg") && !generatedCompanion(path));
    const copies = sources.filter((path) => {
      const text = read(path);
      return text.includes(TULIP.bloom) || text.includes(FAVICON_TULIP.bloom);
    });
    expect(copies).toEqual([]);
  });

  it("keeps the boot loader marker that vite.config.ts fills", () => {
    expect(read("index.html").match(/<!-- learnv:tulip[^>]*-->/g)).toHaveLength(1);
    expect(read("vite.config.ts")).toContain("loaderTulipSvg()");
    expect(loaderTulipSvg()).toContain(TULIP.bloom);
    expect(loaderTulipSvg()).not.toMatch(/id=|url\(/);
  });

  it("hides the progress ring at 0 and clamps it to a full circle", () => {
    expect(faviconSvg({ progress: 0 })).toContain(`stroke-dashoffset="${FAVICON_TULIP.ring}"`);
    expect(faviconSvg({ progress: 140 })).toContain('stroke-dashoffset="0"');
    expect(faviconSvg({ progress: -5 })).toContain(`stroke-dashoffset="${FAVICON_TULIP.ring}"`);
  });

  it("fills the maskable canvas edge to edge", () => {
    expect(appIconSvg("maskable")).toMatch(/^<svg[^>]*><rect width="64" height="64" fill="#fffaf6"\/>/);
    expect(appIconSvg("any")).not.toContain('width="64" height="64"');
  });
});
