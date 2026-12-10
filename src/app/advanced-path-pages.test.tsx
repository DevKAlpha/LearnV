import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { translations } from "@/infrastructure/i18n/translations";
import { advancedPathCopy } from "@/infrastructure/i18n/advanced-path-copy";
import { practiceTestTracks } from "@/infrastructure/data/practice-tests";
import { advancedPracticeTracks } from "@/infrastructure/data/advanced-practice-tests";
import { TestPathPage } from "@/features/study/presentation/pages/TestPathPage";
import { CycleSessionPage } from "@/features/study/presentation/pages/CycleSessionPage";
import { LanguageStudyPage } from "@/features/study/presentation/pages/LanguageStudyPage";
import { TestTrackCards } from "@/features/study/presentation/components/TestTrackCards";
import type { TestProgressState } from "@/domain/models/language-test";
import { loadExerciseBanks } from "@/infrastructure/data/exercises/load";
import { pathViewStore } from "@/infrastructure/data/path-view-store";

// The practice screen renders once the authored banks of its language are loaded (Phase 10.5).
beforeAll(async () => { await Promise.all([loadExerciseBanks("en"), loadExerciseBanks("ko")]); });

const scenario = vi.hoisted(() => ({ locale: "es" as "es" | "en" | "ko", progress: { en: {}, ko: {} } as TestProgressState }));
vi.mock("@/application/i18n/I18nContext", () => ({ useI18n: () => ({ locale: scenario.locale, copy: translations[scenario.locale], setLocale: vi.fn() }) }));
vi.mock("@/application/controllers/useLanguageTestProgress", () => ({ useLanguageTestProgress: () => ({ progress: scenario.progress, totals: { en: 132, ko: 132 }, recordAttempt: vi.fn() }) }));
vi.mock("@/infrastructure/data/learning-error-log", () => ({ recordLearningError: vi.fn() }));

const complete = (language: "en" | "ko", advanced = false) => Object.fromEntries([...practiceTestTracks[language].stages, ...(advanced ? advancedPracticeTracks[language].stages : [])].map((stage) => [stage.id, { attempts: 1, bestScore: 100, lastScore: 100, passed: true, lastCompletedAt: "2026-10-12T12:00:00.000Z" }]));
const pathHtml = (route: string) => renderToStaticMarkup(<MemoryRouter initialEntries={[route]}><Routes><Route path="/tests/:language" element={<TestPathPage />} /></Routes></MemoryRouter>);
const sessionHtml = (route: string) => renderToStaticMarkup(<MemoryRouter initialEntries={[route]}><Routes><Route path="/tests/:language/:stageId" element={<CycleSessionPage />} /></Routes></MemoryRouter>);

beforeEach(() => {
  scenario.progress = { en: {}, ko: {} };
  pathViewStore.set({ trimmed: false });
});
describe.each(["es", "en", "ko"] as const)("advanced navigation in %s", (locale) => {
  it.each(["en", "ko"] as const)("automatically shows new content and retains an archive for %s", (language) => {
    scenario.locale = locale;
    scenario.progress[language] = complete(language);
    const html = pathHtml(`/tests/${language}`);
    expect(html).toContain("0/18");
    expect(html).not.toContain("<main"); // The route already lives inside the app's main landmark.
    expect(html).toContain('class="test-skill-sections"');
    expect(html).toContain(`test-path-page--advanced`);
    expect(html).toContain('class="test-map"');
    expect(html).toContain('class="test-path-connector test-path-connector--open"');
    expect(html.match(/class="test-path-c1-label">C1<\/span>/g)).toHaveLength(3);
    expect(html).toContain('aria-current="step"');
    expect(html).toContain('class="test-map-node test-map-node--locked" aria-disabled="true"');
    expect(html).toContain("0/3");
    expect(html).toContain(advancedPathCopy[locale].notice);
    expect(html).toContain(`href="/tests/${language}/${language}-c1-reading-01"`);
    expect(html).not.toContain(`href="/tests/${language}/${language}-c1-reading-02"`);
    expect(html).toContain(`href="/tests/${language}?phase=foundation"`);
    expect(html).not.toContain("test-path-expand"); // Only a few steps, no lengthy advanced wall.
    const archive = pathHtml(`/tests/${language}?phase=foundation`);
    expect(archive).toContain("132/132");
    expect(archive).toContain("test-path-page--foundation");
    expect(archive).not.toContain('class="test-path-c1-label"');
    expect(archive).toContain(advancedPathCopy[locale].archive);
    expect(archive).toContain(`href="/tests/${language}/${language}-reading-22"`);
    expect(archive).not.toContain(`href="/tests/${language}/${language}-c1-reading-01"`);
    expect(pathHtml(`/tests/${language === "en" ? "ko" : "en"}`)).toContain("0/132");
  });
  it.each(["en", "ko"] as const)("updates the hub and entry card for %s", (language) => {
    scenario.locale = locale;
    scenario.progress[language] = complete(language);
    const title = language === "en" ? advancedPathCopy[locale].title : advancedPathCopy[locale].koreanTitle;
    const hub = renderToStaticMarkup(<MemoryRouter><LanguageStudyPage language={language} /></MemoryRouter>);
    expect(hub).toContain(title);
    expect(hub).toContain("0/18");
    expect(hub).not.toContain("132/132");
    const card = renderToStaticMarkup(<MemoryRouter><TestTrackCards languages={[language]} /></MemoryRouter>);
    expect(card).toContain(title);
    expect(card).toContain(advancedPathCopy[locale].baseDone);
    expect(card).toContain(advancedPathCopy[locale].notice);
  });
  it.each(["en", "ko"] as const)("renders advanced written tasks and a disabled continue button before evidence for %s", (language) => {
    scenario.locale = locale;
    scenario.progress[language] = complete(language);
    const html = sessionHtml(`/tests/${language}/${language}-c1-writing-01`);
    expect(html).not.toContain("<main");
    expect(html).toContain(advancedPathCopy[locale].criteria);
    expect(html).toContain(advancedPathCopy[locale].notice);
    // The plan names the full task's length before the cycle starts; the draft comes at the end.
    expect(html).toContain(language === "en" ? "220–260" : "500–700");
    expect(html).toContain('class="cycle-goals"');
    expect(html).not.toContain("<textarea");
    expect(html).toContain("language-culture--badge"); // Keep the existing badge; no extra hero animation in exercises.
  });
});

it.each(["en", "ko"] as const)("keeps the foundation route ordered and its cultural art decorative for %s", (language) => {
  scenario.locale = "es";
  const html = pathHtml(`/tests/${language}`);
  expect(html).toContain("test-path-page--foundation");
  expect(html).toContain('class="test-map"');
  expect(html).toContain('class="test-path-culture-accent"');
  expect(html).toContain('aria-hidden="true" focusable="false"');
  expect(html).not.toContain('class="test-path-c1-label"');
  expect(html).toContain('aria-current="step"');
  expect(html).toContain(`href="/tests/${language}/${language}-reading-01"`);
  expect(html).not.toContain(`href="/tests/${language}/${language}-reading-02"`);
  expect(html.indexOf(`${language}-reading-01`)).toBeLessThan(html.indexOf("test-map-node--locked"));
});

it.each(["en", "ko"] as const)("gives the route header a spaced top row, a language scene beside the title and whole title parts for %s (story 66)", (language) => {
  scenario.locale = "es";
  const html = pathHtml(`/tests/${language}`);
  const header = html.slice(html.indexOf('<header class="test-path-header"'), html.indexOf("</header>"));
  // The back link and the language badge share one row, so they can keep a gap and wrap.
  expect(header).toMatch(/<div class="test-path-topline"><a class="test-back-link"[^]*?<\/a><div class="language-culture language-culture--badge"/);
  // The scene is decorative and sits between the title block and the score, never inside the text.
  const copyEnd = header.indexOf('<img class="test-path-header-art"');
  expect(copyEnd).toBeGreaterThan(header.indexOf('class="test-path-heading__copy"'));
  expect(copyEnd).toBeLessThan(header.indexOf('class="test-path-score"'));
  expect(header).toContain(`illustrations/path-header/${language}.svg`);
  expect(header).toMatch(/class="test-path-header-art"[^>]*alt="" aria-hidden="true"/);
  if (language === "ko") {
    // Breaks only between its parts: "TOPIK I → II ·" and "한국어 역량".
    expect(header).toContain('<h1><span class="test-path-title-part">TOPIK I → II ·</span> <span class="test-path-title-part">한국어 역량</span></h1>');
  } else {
    expect(header).toContain(`<h1>${practiceTestTracks.en.label}</h1>`);
  }
});

it.each(["en", "ko"] as const)("shows the whole requested skill route by default, with trim and jump controls, for %s", (language) => {
  scenario.locale = "es";
  const stages = practiceTestTracks[language].stages.filter((stage) => stage.skill === "grammar");
  scenario.progress[language] = Object.fromEntries(stages.slice(0, 8).map((stage) => [stage.id, { attempts: 1, bestScore: 90, lastScore: 90, passed: true, lastCompletedAt: "2026-10-15T12:00:00Z" }]));
  const html = pathHtml(`/tests/${language}?skill=grammar`);
  expect(html).toContain(`id="learning-path-${language}-foundation-grammar-heading"`);
  expect(html).toContain('start="1" role="list"');
  expect(html).toContain('value="1"');
  expect(html).toContain('value="22"');
  expect(html).toContain("Ruta completa · 22 actividades");
  expect(html).toContain('aria-expanded="true"');
  expect(html).toContain(`aria-controls="learning-path-${language}-foundation-grammar"`);
  expect(html.match(/>Recortar ruta</g)).toHaveLength(2);
  expect(html).toContain("Ir a la actividad 09");
  expect(html).not.toContain(`href="/tests/${language}/${language}-grammar-10"`);
  expect(html).toContain(`href="/tests/${language}/${language}-grammar-09"`);
  // Story 65: six parts with a landmark and signpost, five skill motifs, a 22-step ribbon and one companion.
  expect(html.match(/class="test-path-signpost"/g)).toHaveLength(6);
  expect(html).toContain("Tramo 6");
  expect(html.match(/illustrations\/path-motifs\/grammar\.svg/g)).toHaveLength(5);
  expect(html.match(/<span data-state="/g)).toHaveLength(22);
  expect(html.match(/class="test-path-companion"/g)).toHaveLength(1);
  const companionStep = html.slice(html.lastIndexOf("<li", html.indexOf("test-path-companion")), html.indexOf("test-path-companion"));
  expect(companionStep).toContain(`id="path-${language}-grammar-09"`);
  expect(html.match(/class="test-path-road__line"/g)).toHaveLength(42);
});

it.each(["en", "ko"] as const)("restores the trimmed route the learner chose, with correct list numbers, for %s", (language) => {
  scenario.locale = "es";
  const stages = practiceTestTracks[language].stages.filter((stage) => stage.skill === "grammar");
  scenario.progress[language] = Object.fromEntries(stages.slice(0, 8).map((stage) => [stage.id, { attempts: 1, bestScore: 90, lastScore: 90, passed: true, lastCompletedAt: "2026-10-15T12:00:00Z" }]));
  pathViewStore.set({ trimmed: true });
  const html = pathHtml(`/tests/${language}?skill=grammar`);
  expect(html).toContain('start="8" role="list"');
  expect(html).toContain('value="8"');
  expect(html).toContain('value="9"');
  expect(html).toContain('value="10"');
  expect(html).not.toContain('value="11"');
  expect(html).toContain("Actividades 8–10 de 22");
  expect(html).toContain('aria-expanded="false"');
  expect(html).toContain(`aria-controls="learning-path-${language}-foundation-grammar"`);
  expect(html).toContain("Ver ruta completa (22)");
  expect(html).not.toContain("Recortar ruta");
  expect(html).not.toContain("Ir a la actividad");
  expect(html).not.toContain(`href="/tests/${language}/${language}-grammar-10"`);
  expect(html).toContain(`href="/tests/${language}/${language}-grammar-09"`);
});

it("retains advanced completion and replay links rather than resetting to the initial chain", () => {
  scenario.locale = "es";
  scenario.progress.en = complete("en", true);
  const html = pathHtml("/tests/en");
  expect(html).toContain("18/18");
  expect(html).toContain(advancedPathCopy.es.finished);
  expect(html).toContain("href=\"/tests/en/en-c1-reading-03\"");
});

it.each(["en", "ko"] as const)("keeps compact labels and preparation separate from exercise links for %s", (language) => {
  scenario.locale = "es";
  const stages = practiceTestTracks[language].stages.filter((stage) => stage.skill === "reading");
  scenario.progress[language][stages[0].id] = { attempts: 1, bestScore: 90, lastScore: 90, passed: true, lastCompletedAt: "2026-10-16T12:00:00Z" };
  scenario.progress[language][stages[1].id] = { attempts: 1, bestScore: 40, lastScore: 40, passed: false, lastCompletedAt: "2026-10-16T12:00:00Z" };
  const html = pathHtml(`/tests/${language}`);
  expect(html.match(/<details class="test-path-preparation">/g)).toHaveLength(1);
  expect(html).toContain('</a><details class="test-path-preparation"><summary>Antes de empezar</summary>');
  expect(html).toContain(stages[1].focus);
  expect(html).toContain(translations.es.tests.retakeAttempt);
  expect(html).toContain(stages[1].learningBridge!.recall);
  expect(html).toContain(`${translations.es.tests.best} · 40%`);
  expect(html).not.toContain('class="test-mode-pill"');
  expect(html).not.toMatch(/<a\b[^>]*>(?:(?!<\/a>)[\s\S])*<details/);
});
