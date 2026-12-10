import { readFileSync, readdirSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { PathSkillMotif } from "@/features/study/presentation/components/PathSkillMotif";
import { pathSkillOrder } from "@/features/study/presentation/components/learning-path-layout";

const artDirectory = new URL("../../public/illustrations/path-motifs/", import.meta.url);

it("draws one small skill motif per route, shared by both languages (story 65)", () => {
  const files = readdirSync(artDirectory).filter((name) => name.endsWith(".svg")).sort();
  expect(files).toEqual([...pathSkillOrder].sort().map((skill) => `${skill}.svg`));
  let totalBytes = 0;
  for (const name of files) {
    const source = readFileSync(new URL(name, artDirectory), "utf8");
    totalBytes += Buffer.byteLength(source);
    expect(Buffer.byteLength(source), name).toBeLessThan(3_072);
    expect(source).toContain('viewBox="0 0 200 160"');
    // No remote dependencies, executable content, embedded bitmaps, text or costly filters.
    expect(source).not.toMatch(/<(?:script|image|foreignObject|filter|text|animate)\b|\b(?:href|onload|onclick)=|url\(/i);
  }
  expect(totalBytes).toBeLessThan(12_000);
});

it.each(pathSkillOrder)("loads the %s motif lazily and keeps it decorative", (skill) => {
  const html = renderToStaticMarkup(<PathSkillMotif skill={skill} />);
  expect(html).toContain(`/illustrations/path-motifs/${skill}.svg`);
  expect(html).toContain('loading="lazy"');
  expect(html).toContain('decoding="async"');
  expect(html).toContain('alt="" aria-hidden="true"');
  expect(html).toContain('width="200" height="160"');
});
