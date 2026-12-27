import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { StoryFolio } from "@/shared/ui/StoryFolio";
import { storyChapter, storyNumber } from "@/shared/ui/story-chapter";
import { SceneArt, sceneNames } from "@/shared/ui/SceneArt";
import { translations } from "@/infrastructure/i18n/translations";
import { storybookCopy } from "@/infrastructure/i18n/storybook-copy";
import type { FestivalId } from "@/domain/models/cultural-calendar";

const scenario = vi.hoisted(() => ({ locale: "es" as "es" | "en" | "ko", qa: false, festival: null as FestivalId | null }));
vi.mock("@/application/i18n/I18nContext", () => ({ useI18n: () => ({ locale: scenario.locale, copy: translations[scenario.locale] }) }));
vi.mock("@/application/controllers/useActiveFestival", () => ({ useActiveFestival: () => scenario.festival }));
vi.mock("@/application/qa/qa-learning-scope", () => ({ get isLearningQa() { return scenario.qa; } }));

describe.each(["es", "en", "ko"] as const)("editorial chapters in %s", (locale) => {
  it.each([["/", "01"], ["/gks", "02"], ["/study", "03"], ["/study/english", "03"], ["/checklist", "04"], ["/profile", "05"]])("labels %s without adding links or headings", (pathname, number) => {
    scenario.locale = locale; scenario.qa = false;
    const html = renderToStaticMarkup(<StoryFolio pathname={pathname} />);
    expect(html).toContain(storybookCopy[locale].chapter);
    expect(html).toContain(`<b>${number}</b>`);
    expect(html).not.toMatch(/<a\b|<h[1-6]\b|role="navigation"/);
  });
});
it("does not add chrome to exercises or restricted QA links", () => {
  scenario.locale = "es"; scenario.qa = true;
  expect(renderToStaticMarkup(<StoryFolio pathname="/study" />)).toContain("<b>02</b>");
  for (const pathname of ["/tests/en", "/tests/ko/ko-reading-01", "/study/written-simulator"])
    expect(renderToStaticMarkup(<StoryFolio pathname={pathname} />)).toBe("");
});
it.each(sceneNames)("keeps %s a local, bounded, decorative vector loaded independently", (scene) => {
  const html = renderToStaticMarkup(<SceneArt scene={scene} />);
  expect(html).toContain('alt=""');
  expect(html).toContain('aria-hidden="true"');
  expect(html).toContain('loading="lazy"');
  expect(html).toContain('decoding="async"');
  expect(html).toContain(`illustrations/storybook/${scene}.svg`);
  const svg = readFileSync(new URL(`../../public/illustrations/storybook/${scene}.svg`, import.meta.url), "utf8");
  expect(svg.length).toBeLessThan(12_000);
  expect(svg).toMatch(/viewBox="0 0 \d+ \d+"/);
  expect(svg).not.toMatch(/<(?:image|filter|script|animate|text|foreignObject)\b|href=|data:|@import/);
  expect(svg).not.toMatch(/\bon\w+\s*=|javascript:/i);
  expect(svg).toMatch(/stroke="#[234][0-9a-f]{5}"/);
});
describe.each(["/", "/LearnV/", "/LearnV/qa/"])("illustrations deployed under %s", (base) => {
  it.each(sceneNames)("keeps %s under the deployment prefix with the SVG's actual aspect ratio", (scene) => {
    vi.stubEnv("BASE_URL", base);
    try {
      const html = renderToStaticMarkup(<SceneArt scene={scene} />);
      const svg = readFileSync(new URL(`../../public/illustrations/storybook/${scene}.svg`, import.meta.url), "utf8");
      const [, width, height] = svg.match(/viewBox="0 0 (\d+) (\d+)"/)!;
      expect(html).toContain(`src="${base}illustrations/storybook/${scene}.svg"`);
      expect(html).toContain(`width="${width}" height="${height}"`);
      expect(html).not.toMatch(/tabindex=|role=|title=/i);
    } finally { vi.unstubAllEnvs(); }
  });
});
const milestoneScenes = ["hangul-first", "topik-bridge", "c1-summit"];
const sceneBytes = (scenes: readonly string[]) => scenes.reduce((total, scene) => total + readFileSync(new URL(`../../public/illustrations/storybook/${scene}.svg`, import.meta.url)).byteLength, 0);
// Budgets raised on 2026-12-06 for the art quality pass (shading, highlights, detail): 20,000 to 36,000 B
// for the route scenes (31,081 B measured) and 8,000 to 10,500 B for the milestones (8,994 B). Lazy images.
// Raised again on 2026-12-26 for the illustration grammar pass: 36,000 to 40,000 B for the route scenes
// (35,982 B with the protagonist redrawn in journey), so seoul and the rest can be redrawn too.
// Raised a third time on 2026-12-26 for the full redraw with light, depth and setting: 40,000 to 60,000 B
// for the route scenes (55,144 B measured) and 10,500 to 16,000 B for the milestones (13,641 B).
it("keeps all six scene transfers inside their combined size budget", () => {
  const routeScenes = sceneNames.filter((scene) => !milestoneScenes.includes(scene));
  expect(routeScenes).toHaveLength(6);
  expect(sceneBytes(routeScenes)).toBeLessThan(60_000);
});
it("keeps the milestone volume scenes (loaded only once unlocked) inside their own budget", () => {
  expect(sceneBytes(milestoneScenes)).toBeLessThan(16_000);
});
it("prioritises only explicitly eager illustrations and restores the original display family", () => {
  const html = renderToStaticMarkup(<SceneArt scene="reader" eager />);
  expect(html).toContain('loading="eager"');
  expect(html).toContain('fetchPriority="high"');
  const css = readFileSync(new URL("../styles/storybook.css", import.meta.url), "utf8");
  expect(css).not.toMatch(/Georgia|Times New Roman|serif;/);
  expect(css).toContain('font-family: var(--font-display)');
  expect(css).toContain(':is(.brand-mark,.mobile-brand__mark) { display: grid; place-items: center; padding: 0; }');
});
it("uses no remote texture, persistent compositor hint or looping page animation", () => {
  const css = readFileSync(new URL("../styles/storybook.css", import.meta.url), "utf8");
  expect(css).not.toMatch(/url\(|infinite|will-change:\s*(?!auto)[\w-]+|transition:\s*all/);
  expect(css).toContain("prefers-reduced-motion: reduce");
  expect(css).toContain("forced-colors: active");
  expect(css).toContain('--story-ink: #fff8f2');
});
it("keeps the flat hero rule strong enough to override both legacy theme rules", () => {
  const css = readFileSync(new URL("../styles/storybook.css", import.meta.url), "utf8");
  const rule = css.match(/:root \.app-shell--storybook \.hero-grid\s*\{([^}]+)\}/)?.[1];
  expect(rule).toContain("backdrop-filter: none");
  expect(rule).toContain("background: var(--paper)");
  expect(css).toContain("grid-template-columns: 44px minmax(0,1fr) auto");
  expect(css).toContain(".desktop-brand > div:last-child { display: none; }");
});
it("gives cultural text the full column when its old thumbnail is hidden", () => {
  const css = readFileSync(new URL("../styles/storybook.css", import.meta.url), "utf8");
  const rule = css.match(/\.study-language-space \.language-culture\s*\{([^}]+)\}/)?.[1];
  expect(rule).toContain("grid-template-columns: minmax(0,1fr)");
});
it("keeps the starter illustration away from full-width tablet and mobile steps", () => {
  const css = readFileSync(new URL("../styles/storybook.css", import.meta.url), "utf8");
  expect(css).toMatch(/@media \(max-width: 899px\)\s*\{\s*\.study-start-illustration\s*\{\s*display: none;/);
  expect(css).toMatch(/@media \(min-width: 720px\) and \(max-width: 899px\)\s*\{\s*:root \.app-shell--storybook \.study-start-card \{ padding-inline-end: 24px;/);
});
it("gives language volumes a contrasting keyboard focus ring in either theme", () => {
  const css = readFileSync(new URL("../styles/storybook.css", import.meta.url), "utf8");
  const rule = css.match(/:root \.app-shell--storybook \.story-volume:focus-visible\s*\{([^}]+)\}/)?.[1];
  expect(rule).toContain("outline: 3px solid var(--story-ink)");
  expect(rule).toContain("outline-offset: 5px");
});
it("collapses decorative frames in forced colours without hiding progress or actions", () => {
  const css = readFileSync(new URL("../styles/storybook.css", import.meta.url), "utf8");
  const forced = css.slice(css.lastIndexOf("@media (forced-colors: active)"));
  for (const art of [".story-panels", ".story-masthead__art", ".study-volume-art", ".story-lab-art", ".story-volume__art", ".language-culture__scene"])
    expect(forced).toContain(art);
  expect(forced).toContain("display: none");
  expect(forced).toContain("grid-template-columns: minmax(0,1fr)");
  expect(forced).toContain("outline-color: Highlight");
  expect(forced).toContain(".study-start-card { padding-inline-end: 24px; }");
  expect(forced).not.toMatch(/progress-orbit|primary-button|nav-item|profile-score|__copy/);
});
describe("the storybook binding (2026-12-17)", () => {
  const css = readFileSync(new URL("../styles/storybook.css", import.meta.url), "utf8");

  it("perches the magpie on every chapter rule as quiet, low-priority decoration under the deployment prefix", () => {
    vi.stubEnv("BASE_URL", "/LearnV/");
    try {
      scenario.locale = "es"; scenario.qa = false;
      const html = renderToStaticMarkup(<StoryFolio pathname="/gks" />);
      expect(html).toContain('src="/LearnV/illustrations/storybook/magpie.svg"');
      expect(html).toMatch(/<img class="story-folio__magpie"[^>]*alt=""[^>]*aria-hidden="true"/);
      expect(html).toContain('fetchPriority="low"');
      expect(html).not.toMatch(/tabindex=|role=|title=/i);
    } finally { vi.unstubAllEnvs(); }
  });

  it("keeps the magpie a small, local, ink-outlined vector", () => {
    const svg = readFileSync(new URL("../../public/illustrations/storybook/magpie.svg", import.meta.url), "utf8");
    expect(svg.length).toBeLessThan(2_000);
    expect(svg).toMatch(/viewBox="0 0 72 42"/);
    expect(svg).not.toMatch(/<(?:image|filter|script|animate|text|foreignObject)\b|href=|data:|@import/);
    expect(svg).toMatch(/stroke="#[234][0-9a-f]{5}"/);
  });

  it("binds the shell only where it is drawn as a book, with theme tokens and no image", () => {
    const start = css.indexOf("@media (min-width: 900px) {");
    const desktop = css.slice(start, css.indexOf("@media", start + 1));
    const binding = desktop.match(/\.app-shell--storybook::before\s*\{([^}]+)\}/)?.[1];
    expect(binding).toContain("var(--book-thread)");
    expect(binding).toContain("pointer-events: none");
    expect(css.match(/\.app-shell--storybook::before\s*\{\s*content: ""/g)).toHaveLength(1);
    expect(css).toMatch(/\.story-folio__chapter b \{[^}]*background: var\(--book-seal\); color: var\(--book-seal-ink\)/);
  });

  it("drops the binding and the magpie in forced colours", () => {
    const forced = css.slice(css.lastIndexOf("@media (forced-colors: active)"));
    expect(forced).toContain(".app-shell--storybook::before { content: none; }");
    expect(forced).toContain(".story-folio__magpie,");
  });
});
describe("the page number at the foot of the page (2026-12-18)", () => {
  it("repeats the folio's chapter and steps back where the folio does", () => {
    scenario.qa = false;
    expect([["/", 1], ["/gks", 2], ["/study/english", 3], ["/checklist", 4], ["/profile", 5]].map(([path]) => storyChapter(path as string))).toEqual([1, 2, 3, 4, 5]);
    for (const pathname of ["/tests/en", "/tests/ko/ko-reading-01", "/study/written-simulator"]) expect(storyChapter(pathname)).toBeNull();
    scenario.qa = true;
    expect(storyChapter("/study")).toBe(2);
    expect(storyNumber(4)).toBe("04");
  });

  it("prints it decoratively, never in practice sessions or on paper, and under both profile columns", () => {
    const css = readFileSync(new URL("../styles/storybook.css", import.meta.url), "utf8");
    const rule = css.match(/\.page:not\(\.test-session-page\)::after\s*\{([^}]+)\}/)?.[1];
    expect(rule).toContain('content: var(--story-page) / "";');
    expect(rule).toContain("grid-column: 1 / -1");
    expect(readFileSync(new URL("../styles/print.css", import.meta.url), "utf8")).toContain(".page::after { content: none !important; }");
    expect(readFileSync(new URL("../styles/routes/profile-page.css", import.meta.url), "utf8")).toMatch(/\.profile-page:not\(\.test-session-page\)::after \{ column-span: all;/);
  });
});
describe("the festival ribbon in the folio (2026-12-22)", () => {
  it("names the festival after the chapter, in Korean and in the interface language", () => {
    scenario.qa = false; scenario.festival = "dongji";
    try {
      scenario.locale = "es";
      const html = renderToStaticMarkup(<StoryFolio pathname="/" />);
      expect(html).toMatch(/<span class="story-folio__chapter">.*<span class="season-ribbon season-ribbon--dongji" data-testid="season-ribbon"><span lang="ko">동지<\/span><span class="season-ribbon__name">· Solsticio de invierno<\/span><\/span><\/span>/);
      expect(html).not.toMatch(/season-ribbon[^>]*aria-hidden/);
      scenario.locale = "en";
      expect(renderToStaticMarkup(<StoryFolio pathname="/profile" />)).toContain("· Winter solstice");
      scenario.locale = "ko";
      const korean = renderToStaticMarkup(<StoryFolio pathname="/gks" />);
      expect(korean).toContain("<span lang=\"ko\">동지</span></span>");
      expect(korean).not.toContain("season-ribbon__name");
    } finally { scenario.festival = null; scenario.locale = "es"; }
  });

  it("adds nothing on ordinary days, with the seasonal theme off, or where there is no folio", () => {
    scenario.qa = false; scenario.festival = null;
    expect(renderToStaticMarkup(<StoryFolio pathname="/" />)).not.toContain("season-ribbon");
    scenario.festival = "suneung";
    try { expect(renderToStaticMarkup(<StoryFolio pathname="/tests/en" />)).toBe(""); } finally { scenario.festival = null; }
  });
});
