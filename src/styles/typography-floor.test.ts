import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// Readability floor: no text below 12px (0.75rem) anywhere, on mobile included.
const dir = new URL("./", import.meta.url);
// Recursive: route sheets (styles/routes, Phase 9.5) count too.
const sheets = readdirSync(dir, { recursive: true, encoding: "utf8" }).map((file) => file.replaceAll("\\", "/")).filter((file) => file.endsWith(".css")).map((file) => [file, readFileSync(new URL(file, dir), "utf8")] as const);

const FLOOR_PX = 12;
const toPx = (value: string, unit: string) => parseFloat(value) * (unit === "px" ? 1 : 16);
const belowFloor = (value: string, unit: string) => toPx(value, unit) < FLOOR_PX;

/** Every literal size a declaration can resolve to at its smallest: plain, clamp() minimum or font shorthand. */
function smallSizes(file: string, css: string) {
  const found: string[] = [];
  for (const match of css.matchAll(/font-size:\s*(\d*\.?\d+)(rem|px)\b/g)) if (belowFloor(match[1]!, match[2]!)) found.push(`${file}: ${match[0]}`);
  // clamp(MIN, preferred, MAX): the minimum is what small screens get.
  for (const match of css.matchAll(/font-size:\s*clamp\(\s*(\d*\.?\d+)(rem|px)/g)) if (belowFloor(match[1]!, match[2]!)) found.push(`${file}: ${match[0]}`);
  // font: [style] [weight] SIZE[/line-height] family
  for (const match of css.matchAll(/(?:^|[;{\s])font:\s*(?:[a-z-]+\s+|\d{3}\s+)*(\d*\.?\d+)(rem|px)\s*(?:\/|\s)/g)) if (belowFloor(match[1]!, match[2]!)) found.push(`${file}: ${match[0].trim()}`);
  return found;
}

function sourceFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    return entry.isDirectory() ? sourceFiles(path) : /\.tsx$/.test(entry.name) && !entry.name.includes(".test.") ? [path] : [];
  });
}

describe("typography floor", () => {
  it("never sets a font size below 12px, including clamp() minimums and the font shorthand", () => {
    expect(sheets.flatMap(([file, css]) => smallSizes(file, css))).toEqual([]);
  });

  it("never uses an arbitrary Tailwind text size below 12px", () => {
    const root = new URL("../", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");
    const tooSmall = sourceFiles(root).flatMap((file) => [...readFileSync(file, "utf8").matchAll(/text-\[(\d*\.?\d+)(rem|px)\]/g)]
      .filter((match) => belowFloor(match[1]!, match[2]!)).map((match) => `${file}: ${match[0]}`));
    expect(tooSmall).toEqual([]);
  });
});
