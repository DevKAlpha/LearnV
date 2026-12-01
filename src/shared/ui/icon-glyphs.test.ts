import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";
import { describe, expect, it } from "vitest";

// Interface icons are AppIcon SVGs. A typographic glyph (arrow, check, cross, ornament) may
// still appear in JSX as decoration, but only inside an element with aria-hidden="true", so
// screen readers never announce "rightwards arrow". Emoji stay allowed as content (stickers,
// cultural calendar), never as an icon inside a control.
const ICON_GLYPHS = /[←↑→↓↔↗↘↻↺✓✔✗✘×★☆✦✧◇◆○●■□▶◀▰⌁◷☺]/u;
const ICON_EMOJI = /[🔊🔒🔥👉👈]/u;

const srcDir = fileURLToPath(new URL("../../", import.meta.url));

function sourceFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    return entry.isDirectory() ? sourceFiles(path) : entry.name.endsWith(".tsx") && !entry.name.includes(".test.") ? [path] : [];
  });
}

function isHidden(node: ts.Node): boolean {
  for (let current: ts.Node | undefined = node; current; current = current.parent) {
    const attributes = ts.isJsxElement(current) ? current.openingElement.attributes : ts.isJsxSelfClosingElement(current) ? current.attributes : undefined;
    if (attributes?.properties.some((attribute) => ts.isJsxAttribute(attribute)
      && attribute.name.getText() === "aria-hidden"
      && (!attribute.initializer || attribute.initializer.getText().replace(/[{}"']/g, "") === "true"))) return true;
  }
  return false;
}

function insideJsx(node: ts.Node) {
  for (let current = node.parent; current; current = current.parent) {
    if (ts.isJsxElement(current) || ts.isJsxFragment(current)) return true;
    if (ts.isJsxAttribute(current)) return false;
  }
  return false;
}

/** Text a user meets in the DOM: JSX text and string literals written inside JSX children. */
function exposedGlyphs(file: string) {
  const source = ts.createSourceFile(file, readFileSync(file, "utf8"), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const found: string[] = [];
  const visit = (node: ts.Node) => {
    const text = ts.isJsxText(node) ? node.getText()
      : (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node) || ts.isTemplateHead(node) || ts.isTemplateMiddle(node) || ts.isTemplateTail(node)) && insideJsx(node) ? node.text
        : "";
    if ((ICON_GLYPHS.test(text) || ICON_EMOJI.test(text)) && !isHidden(node)) {
      const { line } = source.getLineAndCharacterOfPosition(node.getStart());
      found.push(`${file.slice(srcDir.length)}:${line + 1} ${text.trim().slice(0, 40)}`);
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return found;
}

describe("icon glyphs", () => {
  it("shows interface glyphs only inside aria-hidden elements", () => {
    const files = sourceFiles(srcDir);
    expect(files.length).toBeGreaterThan(100);
    expect(files.flatMap(exposedGlyphs)).toEqual([]);
  });

  it("keeps emoji out of accessible names", () => {
    const labelled = sourceFiles(srcDir)
      .flatMap((file) => [...readFileSync(file, "utf8").matchAll(/aria-label="([^"]*)"/g)].map((match) => [file, match[1]!] as const))
      .filter(([, label]) => /\p{Extended_Pictographic}/u.test(label));
    expect(labelled).toEqual([]);
  });
});
