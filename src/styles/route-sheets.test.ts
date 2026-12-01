import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

// Phase 9.5 moved rules that only match one lazy screen out of app.css into styles/routes/*.css.
// They keep their place in the cascade only if each sheet is the first import of its screen
// module: right after app.css (startup) and before the screen's own sheets, as they were.
const src = fileURLToPath(new URL("../", import.meta.url));
const sheets = readdirSync(join(src, "styles/routes")).filter((file) => file.endsWith(".css"));

function modules(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    return entry.isDirectory() ? modules(path) : /\.tsx?$/.test(entry.name) && !entry.name.includes(".test.") ? [path] : [];
  });
}
const sources = modules(src).map((path) => [path, readFileSync(path, "utf8")] as const);

describe("route sheets", () => {
  it.each(sheets)("%s is imported once, as the first import of its screen", (sheet) => {
    const specifier = `"@/styles/routes/${sheet}"`;
    const importers = sources.filter(([, code]) => code.includes(`import ${specifier};`));
    expect(importers).toHaveLength(1);
    const firstImport = importers[0]![1].split(/\r?\n/).find((line) => line.startsWith("import "));
    expect(firstImport).toBe(`import ${specifier};`);
  });

  it("keeps a header saying where the rules came from", () => {
    for (const sheet of sheets) expect(readFileSync(join(src, "styles/routes", sheet), "utf8")).toMatch(/^\/\* \S+\.tsx only\. Phase 9\.\d moved these rules out of app\.css/);
  });
});
