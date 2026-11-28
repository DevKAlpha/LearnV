import { expect, type Page } from "@playwright/test";

/** Every top-level route, opened directly (deep links must work under the deployment base). */
export const ROUTES = [
  "/",
  "/gks",
  "/study",
  "/study/english",
  "/study/korean",
  "/study/interviews",
  "/study/written-simulator",
  "/study/review",
  "/study/hangul",
  "/study/writing-lab",
  "/study/level-test",
  "/study/missions",
  "/tests/en",
  "/tests/ko",
  "/checklist",
  "/profile",
] as const;

export const TOURS = ["home", "scholarship", "study", "english-space", "korean-space", "interviews", "written", "test-path", "practice", "documents", "profile"];

/** Seeds preferences before any app script runs; marks guided tours as seen so they do not cover the page. */
export async function prepare(page: Page, { locale = "es", theme = "light" }: { locale?: string; theme?: string } = {}) {
  await page.addInitScript(({ locale, theme, tours }) => {
    localStorage.setItem("learnv-locale-v1", locale);
    localStorage.setItem("learnv-theme-v1", theme);
    localStorage.setItem("learnv-section-tours-v1", JSON.stringify(Object.fromEntries(tours.map((key) => [key, true]))));
  }, { locale, theme, tours: TOURS });
}

export async function openReady(page: Page, route: string) {
  // Relative to baseURL so the same suite checks direct opening under /LearnV/ in CI.
  await page.goto(route === "/" ? "./" : `.${route}`);
  await expect(page.locator("#main-content")).toBeVisible();
  await expect(page.locator("#learnv-bootstrap-loader")).toHaveCount(0, { timeout: 15_000 });
  await expect(page.locator("[data-visual-pending]")).toHaveCount(0, { timeout: 15_000 });
}

/** File-name slug for a route: "/" becomes "home", "/study/review" becomes "study-review". */
export const routeSlug = (route: string) => route === "/" ? "home" : route.slice(1).replace(/\//g, "-");

/**
 * Console errors that are not failures. WebKit reports the viewport key it does not implement
 * (interactive-widget, used by Chromium and Firefox for the on-screen keyboard) as an error.
 */
export const isKnownConsoleNoise = (text: string) => /Viewport argument key "interactive-widget" not recognized/.test(text);
