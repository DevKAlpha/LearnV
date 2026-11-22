import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// Hover styles only apply on devices that can hover (Phase 9.5): on touch screens a tapped
// element must not keep a sticky hover look. Tailwind's hover: variant already does this.
const dir = new URL("./", import.meta.url);
const sheets = readdirSync(dir, { recursive: true, encoding: "utf8" }).map((file) => file.replaceAll("\\", "/")).filter((file) => file.endsWith(".css"));

/** Selectors with :hover that are not inside an @media block mentioning (hover: hover). */
function unguardedHovers(css: string) {
  const found: string[] = [];
  const stack: string[] = [];
  let prelude = "";
  const clean = css.replace(/\/\*[\s\S]*?\*\//g, "");
  for (const ch of clean) {
    if (ch === "{") {
      const head = prelude.trim();
      if (!head.startsWith("@") && head.includes(":hover") && !stack.some((open) => /^@media[^{]*hover:\s*hover/.test(open))) found.push(head.replace(/\s+/g, " "));
      stack.push(head);
      prelude = "";
    } else if (ch === "}") { stack.pop(); prelude = ""; }
    else if (ch === ";") prelude = "";
    else prelude += ch;
  }
  return found;
}

describe("hover guard", () => {
  it("finds an unguarded hover and accepts a guarded one", () => {
    expect(unguardedHovers(".a:hover { color: red; }")).toEqual([".a:hover"]);
    expect(unguardedHovers("@media (hover: hover) { .a:hover { color: red; } }")).toEqual([]);
    expect(unguardedHovers("@media (min-width: 900px) { @media (hover: hover) { .a:hover { color: red; } } }")).toEqual([]);
  });

  it.each(sheets)("%s keeps :hover inside @media (hover: hover)", (sheet) => {
    expect(unguardedHovers(readFileSync(new URL(sheet, dir), "utf8"))).toEqual([]);
  });
});
