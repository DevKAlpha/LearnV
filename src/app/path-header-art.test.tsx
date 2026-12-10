import { readFileSync, readdirSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { PathHeaderArt } from "@/features/study/presentation/components/PathHeaderArt";

const artDirectory = new URL("../../public/illustrations/path-header/", import.meta.url);

it("draws one original header scene per language, small and safe (story 66)", () => {
  const files = readdirSync(artDirectory).filter((name) => name.endsWith(".svg")).sort();
  expect(files).toEqual(["en.svg", "ko.svg"]);
  for (const name of files) {
    const source = readFileSync(new URL(name, artDirectory), "utf8");
    expect(Buffer.byteLength(source), name).toBeLessThan(4_096);
    expect(source).toContain('viewBox="0 0 320 200"');
    // No remote dependencies, executable content, embedded bitmaps, text or costly filters.
    expect(source).not.toMatch(/<(?:script|image|foreignObject|filter|text|animate)\b|\b(?:href|onload|onclick)=|url\(/i);
  }
});

it.each(["en", "ko"] as const)("keeps the %s header scene decorative and sized before it loads", (language) => {
  const html = renderToStaticMarkup(<PathHeaderArt language={language} />);
  expect(html).toContain(`/illustrations/path-header/${language}.svg`);
  expect(html).toContain('width="320" height="200"');
  expect(html).toContain('alt="" aria-hidden="true"');
  expect(html).not.toContain("loading=");
});
