import { readdirSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";

// Phase 9.5: content-visibility: auto on the Home cards left them unpainted in full-page captures
// (the visual net compared empty boxes) and made the page height depend on load timing. Any new
// use needs a measured paint saving, a placeholder size close to the real one, and a visual check.
const dir = new URL("./", import.meta.url);
const sheets = readdirSync(dir, { recursive: true, encoding: "utf8" }).map((file) => file.replaceAll("\\", "/")).filter((file) => file.endsWith(".css"));

it("no stylesheet skips painting with content-visibility: auto", () => {
  const uses = sheets.filter((sheet) => /content-visibility:\s*auto/.test(readFileSync(new URL(sheet, dir), "utf8").replace(/\/\*[\s\S]*?\*\//g, "")));
  expect(uses).toEqual([]);
});
