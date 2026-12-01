import { expect, test } from "@playwright/test";
import { ROUTES, routeSlug, TOURS } from "./helpers";

/**
 * Local visual-regression net for CSS refactors (opt-in: VISUAL=1).
 * 1. Before the change:  VISUAL=1 pnpm e2e visual --update-snapshots
 * 2. After the change:   VISUAL=1 pnpm e2e visual
 * Baselines depend on the OS fonts, so they are not committed (see .gitignore).
 *
 * Phase 9 matrix: every route, both themes, from a 280 px folded phone to a 2560 px desktop,
 * plus a landscape phone. Narrow it while iterating:
 *   VISUAL_SIZES=fold,phone VISUAL_ROUTES=/,/profile VISUAL=1 pnpm e2e visual
 */
test.skip(process.env.VISUAL !== "1", "Visual comparison runs only with VISUAL=1.");

const SIZES = [
  { label: "fold", width: 280, height: 653 },
  { label: "se", width: 320, height: 568 },
  { label: "phone", width: 390, height: 844 },
  { label: "phone-max", width: 430, height: 932 },
  { label: "landscape", width: 844, height: 390 },
  { label: "tablet", width: 768, height: 1024 },
  { label: "tablet-landscape", width: 1024, height: 768 },
  { label: "laptop", width: 1280, height: 900 },
  { label: "desktop", width: 1920, height: 1080 },
  { label: "wide", width: 2560, height: 1440 },
] as const;

const pick = <T,>(items: readonly T[], filter: string | undefined, key: (item: T) => string) => {
  const wanted = filter?.split(",").map((value) => value.trim()).filter(Boolean);
  return wanted?.length ? items.filter((item) => wanted.includes(key(item))) : items;
};
const sizes = pick(SIZES, process.env.VISUAL_SIZES, (size) => size.label);
const routes = pick(ROUTES, process.env.VISUAL_ROUTES, (route) => route);

for (const theme of ["light", "dark"] as const) {
  for (const size of sizes) {
    for (const route of routes) {
      test(`${theme} ${size.label} ${route}`, async ({ page }) => {
        await page.setViewportSize({ width: size.width, height: size.height });
        // Remote content (YouTube thumbnails) loads at its own pace: captures use only local assets.
        await page.route(/^https?:\/\/(?!localhost[:/]|127\.0\.0\.1[:/])/, (route) => route.abort());
        await page.addInitScript(([tours, chosenTheme]) => {
          // A fixed Math.random: quizzes and shuffles render the same on every capture, however
          // many calls happen before them. No app code loops on Math.random, so this cannot hang.
          Math.random = () => 0.42;
          localStorage.setItem("learnv-locale-v1", "es");
          localStorage.setItem("learnv-theme-v1", chosenTheme as string);
          localStorage.setItem("learnv-section-tours-v1", JSON.stringify(Object.fromEntries((tours as string[]).map((key) => [key, true]))));
        }, [TOURS, theme]);
        // A fixed date keeps the daily plan, word of the day and cultural calendar stable.
        await page.clock.setFixedTime(new Date("2026-11-13T10:00:00"));
        await page.emulateMedia({ reducedMotion: "reduce" });
        await page.goto(route === "/" ? "./" : `.${route}`);
        await expect(page.locator("#learnv-bootstrap-loader")).toHaveCount(0, { timeout: 15_000 });
        await expect(page.locator("[data-visual-pending]")).toHaveCount(0, { timeout: 15_000 });
        // Noto Sans KR loads after the first render: wait until Korean text uses it.
        await page.waitForFunction(() => !/[가-힣]/.test(document.body.innerText)
          || [...document.fonts].some((face) => face.family.includes("Noto Sans KR") && face.status === "loaded"), null, { timeout: 15_000 });
        await page.evaluate(() => document.fonts.ready);
        await page.waitForTimeout(600);
        await expect(page).toHaveScreenshot(`${theme}-${size.label}-${routeSlug(route)}.png`, {
          fullPage: true,
          animations: "disabled",
          maxDiffPixelRatio: 0.001,
          // Full-page captures of long routes at 2560 px need more than the 5 s default to settle.
          timeout: 20_000,
        });
      });
    }
  }
}
