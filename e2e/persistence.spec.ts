import { expect, test, type Browser, type BrowserContext, type Page } from "@playwright/test";
import { TOURS, openReady } from "./helpers";

/**
 * There is no account yet: the device is where progress lives. These checks do real work through the
 * interface, then open the app again twice, after a reload and in a new browser session that only
 * keeps what the browser stores on disk (localStorage; no sessionStorage, no memory), and expect
 * every piece of progress back. They also check that nothing is sent to a server.
 */

const DAY = new Date("2026-11-26T10:00:00");

/** Seeds the interface language and marks the tours as seen, once: later loads keep what the learner changed. */
async function seedOnce(context: BrowserContext) {
  await context.addInitScript((tours) => {
    if (localStorage.getItem("learnv-section-tours-v1")) return;
    localStorage.setItem("learnv-locale-v1", "es");
    localStorage.setItem("learnv-section-tours-v1", JSON.stringify(Object.fromEntries(tours.map((key) => [key, true]))));
  }, TOURS);
}

const stored = (page: Page) => page.evaluate(() => Object.fromEntries(Object.keys(localStorage)
  .filter((key) => key.startsWith("learnv-"))
  .map((key) => [key, localStorage.getItem(key)])));

/** A new browser session: only what the browser persisted on disk carries over. */
async function reopen(browser: Browser, context: BrowserContext, baseURL: string | undefined) {
  const next = await browser.newContext({ baseURL, storageState: await context.storageState() });
  const page = await next.newPage();
  await page.clock.setFixedTime(DAY);
  return { context: next, page };
}

function watchApi(page: Page) {
  const calls: string[] = [];
  page.on("request", (request) => { if (new URL(request.url()).pathname.includes("/api/")) calls.push(request.url()); });
  return calls;
}

test.describe("Progress without an account", () => {
  test("documents, the board, the theme and the daily goal survive a reload and a closed browser", async ({ page, context, browser, baseURL }) => {
    await page.clock.setFixedTime(DAY);
    await seedOnce(context);
    const api = watchApi(page);

    // A document goes to the board.
    await openReady(page, "/checklist");
    const row = page.getByRole("listitem").filter({ hasText: "Pasaporte vigente" });
    await row.getByRole("button", { name: "Añadir al tablero" }).click();
    await expect(row.getByRole("button", { name: /En el tablero/ })).toBeDisabled();
    // The dark theme is chosen.
    await page.getByRole("button", { name: "Cambiar al tema oscuro" }).first().click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    // A 20-minute cycle becomes the daily goal.
    await openReady(page, "/tests/ko/ko-reading-01");
    await page.getByRole("radio", { name: /^20 min/ }).check({ force: true });
    await page.getByRole("button", { name: /^Empezar/ }).click();
    await expect(page.locator(".session-topbar")).toBeVisible();

    const before = await stored(page);
    expect(JSON.parse(before["learnv-study-plan-v1"] ?? "{}").goal).toBe(20);

    const check = async (target: Page) => {
      await openReady(target, "/checklist");
      const after = await stored(target);
      // Nothing stored before has gone, and the work is still there.
      expect(Object.keys(before).filter((key) => !(key in after))).toEqual([]);
      expect(JSON.parse(after["learnv-task-board-v1"] ?? "{}").tasks?.[0]).toMatchObject({ id: "gks-doc-passport-2028", status: "todo" });
      expect(after["learnv-theme-v1"]).toBe("dark");
      expect(JSON.parse(after["learnv-study-plan-v1"] ?? "{}").goal).toBe(20);
      await expect(target.locator("html")).toHaveAttribute("data-theme", "dark");
      await expect(target.getByRole("listitem").filter({ hasText: "Pasaporte vigente" }).getByRole("button", { name: /En el tablero/ })).toBeDisabled();
    };

    await page.reload();
    await check(page);
    const restarted = await reopen(browser, context, baseURL);
    const restartedApi = watchApi(restarted.page);
    await check(restarted.page);
    await restarted.context.close();

    expect([...api, ...restartedApi]).toEqual([]);
  });

  test("a practice cycle left half-way resumes where it stopped, after a reload and a closed browser", async ({ page, context, browser, baseURL }) => {
    await page.clock.setFixedTime(DAY);
    await seedOnce(context);
    await openReady(page, "/tests/ko/ko-reading-01");
    await page.getByRole("radio", { name: /^5 min/ }).check({ force: true });
    await page.getByRole("button", { name: /^Empezar/ }).click();
    const action = page.locator(".session-action-bar button");
    if (await page.locator(".cycle-input").isVisible()) await action.click();
    await expect(page.locator(".cycle-item")).toBeVisible();
    const title = await page.locator("#cycle-item-title").textContent();
    const progress = await page.getByRole("progressbar").getAttribute("aria-valuenow");
    // A choice made before checking: part of the cycle's state, so it must come back.
    await page.getByRole("group", { name: /¿cómo lo llevas\?/ }).getByRole("button", { name: "Seguro" }).click();
    // The exit dialog says the answers stay on the device.
    await page.locator(".session-exit-button").click();
    await expect(page.getByRole("dialog")).toContainText("quedan guardadas en este dispositivo");
    await page.getByRole("button", { name: "Seguir practicando" }).click();

    const resumedHere = async (target: Page) => {
      await openReady(target, "/tests/ko/ko-reading-01");
      await expect(target.locator("[data-cycle-resumed]")).toContainText("Sigues donde lo dejaste");
      await expect(target.locator("#cycle-item-title")).toHaveText(title ?? "");
      await expect(target.getByRole("progressbar")).toHaveAttribute("aria-valuenow", progress ?? "");
      await expect(target.getByRole("group", { name: /¿cómo lo llevas\?/ }).getByRole("button", { name: "Seguro" })).toHaveAttribute("aria-pressed", "true");
    };

    await page.reload();
    await resumedHere(page);
    const restarted = await reopen(browser, context, baseURL);
    await resumedHere(restarted.page);

    // Starting again is the learner's choice: the plan comes back and the saved cycle is gone.
    await restarted.page.getByRole("button", { name: "Empezar de nuevo" }).click();
    await expect(restarted.page.getByRole("radio", { name: /^5 min/ })).toBeVisible();
    await expect(restarted.page.locator("[data-cycle-resumed]")).toHaveCount(0);
    expect(await restarted.page.evaluate(() => localStorage.getItem("learnv-cycle-session-v1"))).toBeNull();
    await restarted.context.close();
  });

  test("the level test keeps each finished skill even when it is left half-way", async ({ page, context }) => {
    await page.clock.setFixedTime(DAY);
    await seedOnce(context);
    await openReady(page, "/study/level-test?lang=en");
    await page.getByRole("button", { name: "Empezar test" }).click();
    const label = page.locator("section[aria-labelledby='placement-question'] > p").first();
    await expect(label).toBeVisible();
    const firstSkill = (await label.textContent())?.split(" · ")[0];
    // Answer until the first skill ends (a miss or its last checkpoint ends it).
    for (let turn = 0; turn < 20; turn += 1) {
      if ((await label.textContent())?.split(" · ")[0] !== firstSkill) break;
      await page.getByRole("radio").first().check();
      await page.getByRole("button", { name: /^Siguiente/ }).click();
    }
    await expect(label).not.toContainText(firstSkill ?? "");
    // The finished skill already seeded the learner model, before the test ends.
    const model = await page.evaluate(() => JSON.parse(localStorage.getItem("learnv-learner-model-v1") ?? "{}"));
    expect(Object.keys(model.items ?? {}).length).toBeGreaterThan(0);
    await page.reload();
    const again = await page.evaluate(() => JSON.parse(localStorage.getItem("learnv-learner-model-v1") ?? "{}"));
    expect(Object.keys(again.items ?? {}).length).toBe(Object.keys(model.items ?? {}).length);
  });
});
