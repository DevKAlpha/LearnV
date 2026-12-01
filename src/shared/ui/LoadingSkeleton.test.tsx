import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { LoadingSkeleton } from "./LoadingSkeleton";

describe("LoadingSkeleton", () => {
  it("announces its label once and draws decorative lines", () => {
    const html = renderToStaticMarkup(<LoadingSkeleton label="Preparando contenido…" lines={4} />);
    expect(html).toContain('role="status"');
    expect(html.match(/Preparando contenido…/g)).toHaveLength(1);
    expect(html.match(/<i aria-hidden="true"><\/i>/g)).toHaveLength(4);
  });

  it("replaces every plain 'loading content' paragraph used as a Suspense fallback", () => {
    const src = fileURLToPath(new URL("../../", import.meta.url));
    const offenders = readdirSync(src, { recursive: true, encoding: "utf8" })
      .filter((file) => file.endsWith(".tsx") && !file.includes(".test."))
      .filter((file) => /fallback=\{<p[^>]*>\{copy\.common\.loadingContent\}<\/p>\}/.test(readFileSync(join(src, file), "utf8")));
    expect(offenders).toEqual([]);
  });
});
