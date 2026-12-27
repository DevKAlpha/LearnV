import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { horizontalOverflow, openReady, prepare, ROUTES, isKnownConsoleNoise } from "./helpers";

const WIDTHS = [320, 390, 1280] as const;

for (const width of WIDTHS) {
  test.describe(`${width}px`, () => {
    test.use({ viewport: { width, height: 800 } });

    for (const route of ROUTES) {
      test(`opens ${route} directly without errors or horizontal scroll`, async ({ page }) => {
        const errors: string[] = [];
        page.on("pageerror", (error) => errors.push(error.message));
        page.on("console", (message) => { if (message.type() === "error" && !isKnownConsoleNoise(message.text())) errors.push(message.text()); });
        await prepare(page);
        await openReady(page, route);
        await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible();
        const { overflow, outside } = await horizontalOverflow(page);
        expect(overflow, "horizontal overflow in px").toBeLessThanOrEqual(1);
        expect(outside, "elements past the screen edge").toEqual([]);
        expect(errors).toEqual([]);
      });
    }
  });
}

for (const theme of ["light", "dark"] as const) {
  test.describe(`axe · ${theme}`, () => {
    test.use({ viewport: { width: 390, height: 844 } });
    for (const route of ROUTES) {
      test(`has no serious accessibility violations on ${route}`, async ({ page }) => {
        await prepare(page, { theme });
        await openReady(page, route);
        const results = await new AxeBuilder({ page })
          // Contrast included since Phase 9.7: text on accent fills carries ink in both themes.
          // Where axe cannot sample (gradients, glass), the elements were measured by pixels (docs/QA-PHASE-9.md).
          .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
          .analyze();
        const serious = results.violations.filter((violation) => violation.impact === "serious" || violation.impact === "critical");
        expect(serious.map((violation) => `${violation.id}: ${violation.nodes.length} × ${violation.help}`)).toEqual([]);
      });
    }
  });
}

for (const locale of ["es", "en", "ko"] as const) {
  test(`renders home in ${locale} with a matching lang attribute`, async ({ page }) => {
    await prepare(page, { locale });
    await openReady(page, "/");
    await expect(page.locator("html")).toHaveAttribute("lang", locale);
  });
}

test("the section tour waits for an invitation instead of covering the page", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("learnv-locale-v1", "es"));
  await page.goto("./study");
  const invite = page.getByRole("complementary", { name: "¿Quieres un recorrido rápido por esta sección?" });
  await expect(invite).toBeVisible({ timeout: 10_000 });
  await expect(page.getByRole("dialog")).toHaveCount(0);
  // The page stays usable while the invitation is visible.
  await page.mouse.wheel(0, 400);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
  await invite.getByRole("button", { name: "Ver recorrido" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByRole("button", { name: "Omitir todo" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.reload();
  await page.waitForTimeout(1600);
  await expect(page.getByRole("complementary", { name: /recorrido rápido/ })).toHaveCount(0);
});

test("modal dialogs trap focus and return it on Escape", async ({ page }) => {
  await prepare(page);
  await openReady(page, "/study");
  const trigger = page.getByRole("button", { name: "Abrir biblioteca" });
  await trigger.click();
  await expect(page.getByRole("dialog")).toBeVisible();
  for (let index = 0; index < 25; index += 1) await page.keyboard.press("Tab");
  expect(await page.evaluate(() => Boolean(document.activeElement?.closest('[role="dialog"]')))).toBe(true);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(trigger).toBeFocused();
});

test("Korean practice keeps instructions in the learner's language until full immersion is chosen", async ({ page }) => {
  await prepare(page);
  await openReady(page, "/tests/ko");
  await expect(page.locator("html")).toHaveAttribute("lang", "es");
  const toggle = page.getByRole("button", { name: "Toda la interfaz en coreano" });
  await expect(toggle).toHaveAttribute("aria-pressed", "false");
  await toggle.click();
  await expect(page.locator("html")).toHaveAttribute("lang", "ko");
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("lang", "ko");
});

test("a practice session exposes progress and a safe exit dialog", async ({ page }) => {
  await prepare(page);
  await openReady(page, "/tests/en/en-reading-01");
  await expect(page.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "0");
  const exit = page.locator(".session-exit-button");
  await exit.click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("button")).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(exit).toBeFocused();
});

test("a mistake card brings back the item's guiding question and the why of the chosen option", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-11-27T10:00:00"));
  await prepare(page);
  await page.addInitScript(() => {
    const id = "mistake:en:en-writing-01-03";
    localStorage.setItem("learnv-review-v1", JSON.stringify({
      version: 1,
      // Due since yesterday, and today's new-card allowance used up: the session is this card alone.
      cards: { [id]: { id, due: "2026-11-26T09:00:00.000Z", stability: 1, difficulty: 5, reps: 1, lapses: 0, lastReview: "2026-11-25T09:00:00.000Z" } },
      mistakes: [{
        id, language: "en", group: "mistake", exercise: "choice", kind: "cloze", prompt: "I study Korean ___ I want to work in Seoul.", answer: "because",
        options: ["so", "because"], correctIndex: 1, meaning: { es: "Completa el hueco.", en: "Fill in the gap." },
        note: { es: "«Because» introduce la causa.", en: "'Because' introduces the cause." },
        reasons: [{ es: "«So» introduce el resultado, no la causa.", en: "'So' introduces the result." }, { es: "Introduce la causa.", en: "It introduces the cause." }],
        hints: [{ es: "¿La parte que falta es la causa o el resultado?", en: "Is the missing part the cause or the result?" }],
        concepts: ["en:cause-result"],
      }],
      days: {}, introduced: { "2026-11-27": 10 },
    }));
  });
  await openReady(page, "/study/review");
  await page.getByRole("button", { name: /^Empezar repaso/ }).click();
  await page.getByRole("button", { name: "Pedir una pista (1)" }).click();
  await expect(page.getByText("¿La parte que falta es la causa o el resultado?")).toBeVisible();
  await page.getByRole("radio", { name: "so" }).check({ force: true });
  await expect(page.getByText("«So» introduce el resultado, no la causa.")).toBeVisible();
  await expect(page.getByText("«Because» introduce la causa.")).toBeVisible();
});

test("an authored Korean listening cycle plays its own audio first and says it has no native review", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-11-26T10:00:00"));
  await prepare(page, { theme: "dark" });
  await openReady(page, "/tests/ko/ko-listening-01");
  await expect(page.locator(".cycle-review-notice")).toContainText("sin revisión nativa");
  await page.getByRole("radio", { name: /^5 min/ }).check({ force: true });
  await page.getByRole("button", { name: /^Empezar/ }).click();
  // Input first: the cycle's own audio; the original video stays as optional, ungraded listening.
  await expect(page.locator(".cycle-input")).toBeVisible();
  await expect(page.locator(".cycle-input .learning-audio-player")).toHaveCount(1);
  await expect(page.locator(".cycle-extensive summary")).toHaveText("Escucha extensiva opcional (sin nota)");
  const results = await new AxeBuilder({ page }).include("#main-content").withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
  expect(results.violations.filter((violation) => violation.impact === "serious" || violation.impact === "critical").map((violation) => violation.id)).toEqual([]);
  await page.getByRole("button", { name: /^Ya lo he escuchado/ }).click();
  await expect(page.locator(".cycle-item")).toBeVisible();
  await expect(page.locator(".cycle-item .learning-audio-player").first()).toContainText("Audio del ciclo");
  await expect(page.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "1");
});

for (const theme of ["light", "dark"] as const) {
  test(`a practice cycle climbs the Socratic ladder, applies and saves the result · ${theme}`, async ({ page }) => {
    // A fixed day gives a fixed session seed, so the same options come first on every run.
    await page.clock.setFixedTime(new Date("2026-11-26T10:00:00"));
    await prepare(page, { theme });
    // Stages 1–6 have authored banks with written items; stage 7 still runs on the adapter
    // (choice items only), so a placement that unlocks it keeps this walk-through deterministic.
    await page.addInitScript(() => localStorage.setItem("learnv-placement-v1", JSON.stringify({ en: { reading: 10 }, ko: {} })));
    await openReady(page, "/tests/en/en-reading-07");
    const serious = async (phase: string) => {
      // The page only: the desktop brand link of the app chrome is a separate, older finding (QA-PHASE-10).
      const results = await new AxeBuilder({ page }).include("#main-content").withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
      expect(results.violations.filter((violation) => violation.impact === "serious" || violation.impact === "critical").map((violation) => `${phase} · ${violation.id}: ${violation.nodes.map((node) => node.target.join(" ")).join(", ")}`)).toEqual([]);
    };
    await expect(page.locator(".cycle-goals")).toBeVisible();
    await serious("plan");
    await page.getByRole("radio", { name: /^5 min/ }).check({ force: true });
    await page.getByRole("button", { name: /^Start/ }).click();

    const action = page.locator(".session-action-bar button");
    let rungs = 0;
    for (let item = 1; item <= 3; item += 1) {
      await expect(page.getByRole("progressbar")).toHaveAttribute("aria-valuenow", String(item));
      await expect(action).toBeDisabled();
      // Always try the first option still open: a miss opens the next rung, never the answer.
      while (!(await action.textContent())?.match(/Continue|Go to apply/)) {
        // Click the visible option, not the hidden input with force: the click then waits until the
        // item has stopped moving (a forced click could land beside it while the page still animates).
        const option = page.locator(".answer-option:not(.answer-option--locked)").first();
        await option.click();
        await expect(option.locator("input")).toBeChecked();
        await action.click();
        if (await page.locator(".cycle-rung").isVisible()) {
          rungs += 1;
          await expect(page.locator(".cycle-rung")).toContainText(/Guiding question|Hint|Explanation/);
          if (rungs === 1) await serious("rung");
        }
      }
      await expect(page.locator(".question-feedback--correct")).toBeVisible();
      await expect(action).toBeFocused();
      await action.click();
    }
    expect(rungs, "at least one miss in this seeded session").toBeGreaterThan(0);

    await expect(page.locator(".cycle-apply")).toBeVisible();
    await expect(action).toBeDisabled();
    await serious("apply");
    await page.locator(".cycle-apply textarea").fill("The library closes early on Friday, so students must return the reserved books before six.");
    await action.click();

    await expect(page.locator(".result-hero")).toBeVisible();
    await expect(page.locator(".result-correct-count")).toContainText("first time");
    await serious("result");
    const stored = await page.evaluate(() => ({
      tests: JSON.parse(localStorage.getItem("learnv-language-tests-v1") ?? "{}"),
      model: JSON.parse(localStorage.getItem("learnv-learner-model-v1") ?? "{}"),
    }));
    expect(stored.tests.en["en-reading-07"].attempts).toBe(1);
    expect(stored.model.concepts["en:reading"].n).toBeGreaterThanOrEqual(3);
    expect(Object.values(stored.model.days)[0]).toMatchObject({ cycles: 1 });
  });
}

test("a mission is stamped only when its checks pass (10.6)", async ({ page }) => {
  await prepare(page);
  await openReady(page, "/study/missions/en-describe-desk");
  const text = page.getByRole("textbox", { name: "Tu texto" });
  await text.fill("A desk with a notebook.");
  await page.getByRole("button", { name: "Comprobar" }).click();
  // A failed check gets a guiding question, never the fix; the model is offered after the attempt.
  await expect(page.locator("[data-check=\"chunks\"][data-passed=\"false\"]")).toContainText("¿Qué expresión de la lista");
  await expect(page.getByText("Ver un modelo")).toBeVisible();
  await text.fill("In the middle of the picture there is an open notebook with a purple bookmark. On the left there is a long pencil, and next to it there is a small ink pot. On the right there is a purple passport with a globe on the cover, and a pen is lying on top of it. In the background there is an ID card. The scene suggests that someone is preparing documents for a trip.");
  await page.getByRole("button", { name: "Comprobar" }).click();
  await expect(page.getByText("Misión cumplida: sellada con la fecha de hoy.")).toBeVisible();
  const results = await new AxeBuilder({ page }).include("#main-content").withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
  expect(results.violations.filter((violation) => violation.impact === "serious" || violation.impact === "critical").map((violation) => violation.id)).toEqual([]);
  const stamps = await page.evaluate(() => JSON.parse(localStorage.getItem("learnv-missions-v1") ?? "{}").stamps);
  expect(Object.keys(stamps)).toEqual(["en-describe-desk"]);
});

test("a review session schedules a card and updates today's count", async ({ page }) => {
  await prepare(page);
  await openReady(page, "/study/review");
  await page.getByRole("radio", { name: "Coreano" }).check({ force: true });
  await page.getByRole("button", { name: /^Empezar repaso/ }).click();
  // Recall cards show the answer on request; typed cards are checked against the answer.
  const show = page.getByRole("button", { name: "Mostrar respuesta" });
  if (await show.isVisible()) await show.click();
  else {
    await page.getByLabel("Tu respuesta").fill("x");
    await page.getByRole("button", { name: "Comprobar" }).click();
  }
  const good = page.getByRole("button", { name: /^Bien/ });
  if (await good.isVisible()) await good.click();
  else await page.getByRole("button", { name: "Continuar" }).click();
  await expect(page.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "2");
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem("learnv-review-v1") ?? "{}"));
  expect(Object.keys(stored.cards ?? {})).toHaveLength(1);
});

test("the Hangul builder composes syllables from letters", async ({ page }) => {
  await prepare(page);
  await openReady(page, "/study/hangul");
  await page.getByRole("combobox", { name: /^Inicial/ }).selectOption("ㄱ");
  await page.getByRole("combobox", { name: /^Vocal/ }).selectOption("ㅡ");
  await page.getByRole("combobox", { name: /^Final/ }).selectOption("ㄹ");
  await expect(page.getByRole("button", { name: /^글\s*geul/ })).toBeVisible();
});

test.describe("printing", () => {
  for (const route of ["/study/writing-lab", "/checklist"]) {
    test(`prints ${route} as ink on white without the app chrome`, async ({ page }) => {
      await prepare(page, { theme: "dark" });
      await openReady(page, route);
      await expect(page.locator("link[data-learnv-print]")).toHaveCount(1);
      await page.emulateMedia({ media: "print" });
      const printed = await page.evaluate(() => ({
        hidden: [".bottom-nav", ".learning-floating-tools", ".app-chrome"].map((selector) => document.querySelector(selector)).filter(Boolean).every((element) => getComputedStyle(element!).display === "none"),
        background: getComputedStyle(document.body).backgroundColor,
        heading: getComputedStyle(document.querySelector("main h1")!).color,
      }));
      expect(printed).toEqual({ hidden: true, background: "rgb(255, 255, 255)", heading: "rgb(0, 0, 0)" });
      const pdf = await page.pdf({ format: "A4" });
      expect(pdf.byteLength).toBeGreaterThan(10_000);
    });
  }
});

test.describe("on a phone with a notch and a home indicator", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("full-screen dialogs stay inside the safe area", async ({ page }) => {
    const cdp = await page.context().newCDPSession(page);
    await cdp.send("Emulation.setSafeAreaInsetsOverride", { insets: { top: 47, bottom: 34, left: 0, right: 0 } });
    await prepare(page);
    await openReady(page, "/");
    for (const [trigger, dialog] of [[".library-quick-trigger", ".library-dialog"], [".task-board-trigger", ".task-board-dialog"]] as const) {
      await page.locator(trigger).first().click();
      const box = (await page.locator(dialog).first().boundingBox())!;
      expect(box.y, `${dialog} top`).toBeGreaterThanOrEqual(47);
      expect(box.y + box.height, `${dialog} bottom`).toBeLessThanOrEqual(844 - 34);
      await page.keyboard.press("Escape");
      await expect(page.locator(dialog)).toBeHidden();
    }
  });
});

test("the library stamp keeps each line on one line and inside its circle", async ({ page }) => {
  await prepare(page);
  await openReady(page, "/");
  await page.locator(".library-quick-trigger").click();
  await expect(page.locator(".library-stamp")).toBeVisible();
  const lines = await page.locator(".library-stamp").evaluate((stamp: HTMLElement) => {
    stamp.style.transform = "none";
    const box = stamp.getBoundingClientRect();
    const [cx, cy] = [box.x + box.width / 2, box.y + box.height / 2];
    const radius = stamp.offsetWidth / 2 - parseFloat(getComputedStyle(stamp).borderTopWidth);
    return [...stamp.children].map((child) => {
      const range = document.createRange();
      range.selectNodeContents(child);
      const rects = [...range.getClientRects()].filter((rect) => rect.width > 0);
      const rows = new Set(rects.map((rect) => Math.round(rect.top))).size;
      const corner = Math.max(...rects.flatMap((rect) => [[rect.left, rect.top], [rect.right, rect.top], [rect.left, rect.bottom], [rect.right, rect.bottom]]).map(([x, y]) => Math.hypot(x - cx, y - cy)));
      return { text: child.textContent, rows, inside: corner <= radius };
    });
  });
  expect(lines.filter((line) => !line.inside)).toEqual([]);
  // "READ & GROW" has its own line break; the small lines never wrap.
  expect(lines.map((line) => line.rows)).toEqual([1, 2, 1]);
});

test.describe("on a touch phone", () => {
  test.use({ viewport: { width: 412, height: 839 }, hasTouch: true, isMobile: true });

  test("a board task moves with the touch controls (drag and drop is a mouse extra)", async ({ page }) => {
    await page.clock.setFixedTime(new Date("2026-11-13T10:00:00"));
    await prepare(page);
    await openReady(page, "/checklist");
    const row = page.getByRole("listitem").filter({ hasText: "Pasaporte vigente" });
    await row.getByRole("button", { name: "Añadir al tablero" }).tap();
    await page.locator(".task-board-trigger").tap();
    const move = page.getByRole("combobox", { name: /Pasaporte vigente/ });
    await move.selectOption("doing");
    await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem("learnv-task-board-v1") ?? "{}").tasks?.[0]?.status)).toBe("doing");
  });

  test("typing hides the bottom navigation and the launchers until the field loses focus", async ({ page }) => {
    await prepare(page);
    await openReady(page, "/study/writing-lab");
    const hidden = () => page.evaluate(() => [".bottom-nav", ".learning-floating-tools"].map((selector) => getComputedStyle(document.querySelector(selector)!).visibility));
    expect(await hidden()).toEqual(["visible", "visible"]);
    await page.locator("textarea").first().focus();
    expect(await hidden()).toEqual(["hidden", "hidden"]);
    await page.locator("textarea").first().blur();
    expect(await hidden()).toEqual(["visible", "visible"]);
  });
});

test("the writing lab reviews a draft and keeps saved versions", async ({ page }) => {
  await prepare(page);
  await openReady(page, "/study/writing-lab?task=ielts-task2-abroad");
  const draft = "Some people think studying abroad is essential. However, online courses are cheaper. For example, my cousin learned English at home. Therefore, both views have merit.";
  await page.getByLabel("Tu respuesta").fill(draft);
  const review = page.getByRole("region", { name: "Revisión de tu borrador" });
  await expect(review).toBeVisible();
  await expect(review).toContainText("however");
  await page.getByRole("button", { name: "Guardar versión" }).click();
  await expect(page.getByText("1 versión guardada")).toBeVisible();
  await page.reload();
  await expect(page.getByLabel("Tu respuesta")).toHaveValue(draft);
});

test("the level test unlocks stages without marking them as passed", async ({ page }) => {
  await prepare(page);
  await openReady(page, "/study/level-test?lang=en");
  await page.getByRole("button", { name: "Empezar test" }).click();
  // Answer every question with the first option until the result appears.
  for (let index = 0; index < 40; index += 1) {
    if (await page.getByRole("heading", { name: "Resultado" }).isVisible()) break;
    await page.getByRole("radio").first().check();
    await page.getByRole("button", { name: /^Siguiente/ }).click();
  }
  await expect(page.getByRole("heading", { name: "Resultado" })).toBeVisible();
  const progress = await page.evaluate(() => localStorage.getItem("learnv-language-tests-v1"));
  expect(progress).toBeNull();
});

test.describe("GKS cycle and applicant profile", () => {
  test.beforeEach(async ({ page }) => {
    // A fixed day keeps the cycle phase stable: 13 Nov 2026 is after the 2027 applications closed.
    await page.clock.setFixedTime(new Date("2026-11-13T10:00:00"));
    await prepare(page);
  });

  test("the scholarship page places the applicant in the right cycle and phase", async ({ page }) => {
    await openReady(page, "/gks");
    const timeline = page.getByRole("heading", { name: /Línea temporal del ciclo · GKS-U 2028/ });
    await expect(timeline).toBeVisible();
    await expect(page.locator('[aria-current="step"]')).toContainText("Preparación");
    await page.getByText("Ya presenté la solicitud").click();
    await expect(page.getByRole("heading", { name: /GKS-U 2027/ }).first()).toBeVisible();
    await expect(page.locator('[aria-current="step"]')).toContainText("Primera ronda");
    await expect(page.getByRole("heading", { name: "Prepara la entrevista" })).toBeVisible();
  });

  test("the profile shows the fixed target careers and no settings panels", async ({ page }) => {
    await openReady(page, "/profile");
    await expect(page.locator(".profile-fields")).toContainText("Negocios Internacionales / Medicina");
    // Removed from this web app for now (2026-12-04): applicant editor, reminders, effects, device backup.
    for (const name of ["Recordatorios y calendario", "Copia de seguridad del dispositivo", "Efectos"]) {
      await expect(page.getByRole("heading", { name, exact: true })).toHaveCount(0);
    }
    await expect(page.getByLabel("Carrera que quieres estudiar")).toHaveCount(0);
    await expect(page.getByLabel("Fecha de nacimiento")).toHaveCount(0);
    // The weekly summary left the profile too (2026-12-05).
    await expect(page.getByRole("region", { name: "Tu semana" })).toHaveCount(0);
  });

  test("a pending document becomes a dated task on the board", async ({ page }) => {
    await openReady(page, "/checklist");
    await expect(page.getByRole("heading", { name: "Calendario para GKS-U 2028" })).toBeVisible();
    const row = page.getByRole("listitem").filter({ hasText: "Pasaporte vigente" });
    await row.getByRole("button", { name: "Añadir al tablero" }).click();
    await expect(row.getByRole("button", { name: /En el tablero/ })).toBeDisabled();
    const board = await page.evaluate(() => JSON.parse(localStorage.getItem("learnv-task-board-v1") ?? "{}"));
    expect(board.tasks[0]).toMatchObject({ id: "gks-doc-passport-2028", area: "gks", status: "todo" });
    expect(board.tasks[0].dueDate).toMatch(/^2027-0[67]-\d{2}$/);
  });
});

test.describe("certification notices (story 80)", () => {
  test.beforeEach(async ({ page }) => {
    // 13 Dec 2026, preparing GKS-U 2028: IELTS and TOEFL can still arrive in time; TOPIK has no
    // published sitting for Spain yet.
    await page.clock.setFixedTime(new Date("2026-12-13T10:00:00"));
    await prepare(page);
  });

  test("home and scholarship announce what adds points, and a dismissal survives a reload", async ({ page }) => {
    await openReady(page, "/");
    const card = page.locator("[data-certification-notice-card]");
    await expect(card.getByRole("heading", { level: 2 })).toHaveText("2 certificaciones suman puntos ahora");
    await card.getByRole("link", { name: "Ver avisos en Beca" }).click();
    await expect(page).toHaveURL(/\/gks#certification-notices$/);
    const notices = page.locator("[data-certification-notices]");
    await expect(notices.locator("[data-certification-notice]")).toHaveCount(2);
    await expect(notices.locator("[data-certification-notice='ielts-academic:2028']")).toContainText("25 de septiembre de 2027");
    await expect(notices.locator("[data-certification-pending='topik-official']")).toBeVisible();
    await expect(notices).toBeInViewport();

    await notices.getByRole("button", { name: "Descartar el aviso de IELTS Academic" }).click();
    await expect(notices.locator("[data-certification-notice]")).toHaveCount(1);
    await page.reload();
    await expect(page.locator("[data-visual-pending]")).toHaveCount(0, { timeout: 15_000 });
    await expect(notices.locator("[data-certification-notice]")).toHaveCount(1);
    await openReady(page, "/");
    await expect(card.getByRole("heading", { level: 2 })).toHaveText("Una certificación suma puntos ahora");
  });

  test("after the opt-in, a new notice arrives once as a system notification", async ({ page }) => {
    await page.addInitScript(() => {
      // Headless Chromium reports notifications as denied even when granted, so the page gets a
      // stand-in that grants them and records what LearnV shows (the worker is blocked here, so
      // LearnV uses the Notification constructor).
      const shown: string[] = [];
      (window as unknown as { __notices: string[] }).__notices = shown;
      class StandIn {
        static permission: NotificationPermission = "granted";
        static requestPermission = async () => "granted" as NotificationPermission;
        onclick: (() => void) | null = null;
        constructor(title: string, options?: NotificationOptions) { shown.push(`${title}|${options?.tag}`); }
        close() {}
      }
      window.Notification = StandIn as unknown as typeof Notification;
    });
    await openReady(page, "/gks");
    const notices = page.locator("[data-certification-notices]");
    await notices.getByRole("button", { name: "Avisarme con notificaciones" }).click();
    await expect(notices.getByRole("status")).toHaveText(/Te avisaremos también/);
    // What was already on screen is not sent again.
    await page.reload();
    await expect(page.locator("[data-visual-pending]")).toHaveCount(0, { timeout: 15_000 });
    await page.waitForTimeout(1_500);
    expect(await page.evaluate(() => (window as unknown as { __notices: string[] }).__notices)).toEqual([]);

    // A notice that has not been sent yet (here: forget the IELTS one) goes out once.
    await page.evaluate(() => {
      const key = "learnv-certification-notices-v1";
      const state = JSON.parse(localStorage.getItem(key)!);
      localStorage.setItem(key, JSON.stringify({ ...state, notified: state.notified.filter((id: string) => !id.startsWith("ielts")) }));
    });
    await page.reload();
    await expect.poll(() => page.evaluate(() => (window as unknown as { __notices: string[] }).__notices))
      .toEqual(["IELTS Academic suma puntos en tu GKS|learnv-certification-ielts-academic:2028"]);
    await page.reload();
    await page.waitForTimeout(1_500);
    expect(await page.evaluate(() => (window as unknown as { __notices: string[] }).__notices)).toEqual([]);
  });

  for (const theme of ["light", "dark"] as const) {
    test(`the notices pass axe · ${theme}`, async ({ page }) => {
      await prepare(page, { theme });
      for (const [route, selector] of [["/", "[data-certification-notice-card]"], ["/gks", "[data-certification-notices]"]] as const) {
        await openReady(page, route);
        await expect(page.locator(selector)).toBeVisible();
        const results = await new AxeBuilder({ page }).include(selector).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
        expect(results.violations, `${route} ${theme}`).toEqual([]);
      }
    });
  }
});

test.describe("Daily plan and board Today view", () => {
  test.beforeEach(async ({ page }) => {
    await page.clock.setFixedTime(new Date("2026-11-14T10:00:00"));
    await prepare(page);
  });

  test("home builds today's plan and only the GKS step is ticked by hand", async ({ page }) => {
    await openReady(page, "/");
    const section = page.locator(".home-today");
    await expect(section.locator("[data-plan-item]")).toHaveCount(3);
    await expect(section.locator(".count-pill")).toHaveText("0/3");
    // The count pill keeps clear of the first task card, and the plan has no "when and where" box.
    const gap = await section.evaluate((root) => root.querySelector(".task-list > *")!.getBoundingClientRect().top - root.querySelector(".count-pill")!.getBoundingClientRect().bottom);
    expect(gap).toBeGreaterThanOrEqual(8);
    await expect(section.getByText("Tu intención")).toHaveCount(0);
    await expect(section.locator('[data-plan-item="review"] .task-card__body')).toHaveAttribute("href", /\/study\/review$/);
    await expect(section.locator('[data-plan-item="review"] button')).toHaveCount(0);
    // Phase 10.4: the practice item is a cycle of the learner's goal (10 minutes by default).
    await expect(section.locator('[data-plan-item="cycle"]')).toContainText("Ciclo de 10 min");
    // The minimum-day line and the streak note left the plan (2026-12-06).
    await expect(section.getByText("Día mínimo:")).toHaveCount(0);
    await expect(section.getByText("Racha actual:")).toHaveCount(0);
    const tick = section.getByRole("button", { name: /Marcar como hecho: Prioridad: tu certificado de idioma/ });
    await tick.click();
    await expect(section.getByRole("button", { name: /Desmarcar: / })).toHaveAttribute("aria-pressed", "true");
    await expect(section.locator(".count-pill")).toHaveText("1/3");
    await page.reload();
    await expect(page.locator(".home-today .count-pill")).toHaveText("1/3");
    const journey = await page.evaluate(() => JSON.parse(localStorage.getItem("learnv-learning-journey-v1") ?? "{}"));
    expect(journey.activeDates ?? []).toEqual([]);
  });

  test("the board's Today view accepts and sets aside suggestions", async ({ page }) => {
    await openReady(page, "/");
    await page.getByRole("button", { name: "Abrir mi tablero" }).click();
    const dialog = page.getByRole("dialog", { name: "Mi tablero" });
    await dialog.getByRole("button", { name: /^Hoy/ }).click();
    await expect(dialog.getByText("Nada vence hoy.", { exact: false })).toBeVisible();
    const suggestions = dialog.getByRole("region", { name: "Sugerencias para tu tablero" });
    await suggestions.getByRole("button", { name: /^Añadir: Repasar \d+ tarjetas de hoy/ }).click();
    await expect(dialog.getByRole("heading", { level: 3, name: /^Repasar \d+ tarjetas de hoy/ })).toBeVisible();
    await suggestions.getByRole("button", { name: /^Ahora no: GKS · / }).click();
    await expect(suggestions.getByRole("button", { name: /^Ahora no: GKS · / })).toHaveCount(0);
    const stored = await page.evaluate(() => ({
      board: JSON.parse(localStorage.getItem("learnv-task-board-v1") ?? "{}"),
      dismissed: JSON.parse(localStorage.getItem("learnv-board-suggestions-v1") ?? "[]"),
    }));
    expect(stored.board.tasks[0]).toMatchObject({ id: "srs-review-2026-11-14", dueDate: "2026-11-14", status: "todo" });
    expect(stored.dismissed).toEqual(["gks-step-language-exam-2028"]);
  });
});

test.describe("Installable app", () => {
  test.use({ serviceWorkers: "allow" });

  test("ships a manifest and opens offline once the worker is installed", async ({ page, context }) => {
    await prepare(page);
    await openReady(page, "/");
    const href = await page.locator('link[rel="manifest"]').getAttribute("href");
    const manifest = await (await page.request.get(new URL(href!, page.url()).href)).json();
    expect(manifest).toMatchObject({ short_name: "LearnV", display: "standalone", start_url: "./" });
    expect(manifest.icons.map((icon: { sizes: string }) => icon.sizes)).toEqual(expect.arrayContaining(["192x192", "512x512"]));
    await page.evaluate(async () => { await navigator.serviceWorker.ready; });
    await page.reload();
    await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true);
    await context.setOffline(true);
    await openReady(page, "/study/review");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    // Lazy islands of precached screens work offline too (10.8: they were missing from the precache).
    await openReady(page, "/");
    await expect(page.locator("[data-motivation-card]")).toBeVisible();
    await openReady(page, "/study/english");
    await expect(page.locator("[data-mastery-map]")).toBeVisible();
    await context.setOffline(false);
  });
});

test.describe("Account sync is opt-in per build", () => {
  test("a build without an account API shows no account features and makes no API calls", async ({ page }) => {
    const apiCalls: string[] = [];
    page.on("request", (request) => { if (request.url().includes("/api/")) apiCalls.push(request.url()); });
    await prepare(page);
    await openReady(page, "/profile");
    await expect(page.locator(".profile-fields")).toBeVisible();
    await expect(page.getByRole("region", { name: "Cuenta y sincronización" })).toHaveCount(0);
    await openReady(page, "/account/verify");
    await expect(page).toHaveURL(/\/$/);
    expect(apiCalls).toEqual([]);
  });
});

test.describe("Immersion, celebrations and easter eggs", () => {
  test.beforeEach(async ({ page }) => {
    // Suneung day 2026: an active festival, so the calendar, ribbon and sticker are all in play.
    await page.clock.setFixedTime(new Date("2026-11-19T10:00:00"));
    await prepare(page);
  });

  test("home shows the word of the day, today's festival and locked milestone volumes", async ({ page }) => {
    await openReady(page, "/");
    const words = page.locator("[data-word-of-day]");
    await expect(words.locator('strong[lang="ko"]')).toHaveCount(1);
    await expect(words.locator('strong[lang="en"]')).toHaveCount(1);
    await expect(page.getByTestId("season-ribbon")).toHaveClass(/season-ribbon--suneung/);
    const calendar = page.locator('[data-culture-calendar="suneung"]');
    await expect(calendar.getByRole("heading", { name: /수능/ })).toBeVisible();
    await expect(page.locator('[data-milestone-volumes] [data-locked="true"]')).toHaveCount(3);
    await calendar.getByText("Mini-lección: tres expresiones").click();
    await expect(calendar.getByText("수능 대박 나세요")).toBeVisible();
    await expect(page.locator("#learnv-celebration-status")).toContainText("Pegatina nueva: 수능");
    const stickers = await page.evaluate(() => JSON.parse(localStorage.getItem("learnv-stickers-v1") ?? "{}"));
    expect(Object.keys(stickers.earned)).toEqual(["suneung"]);
  });

  test("on wide screens the home cards side by side start and end at the same height", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await openReady(page, "/");
    await expect(page.locator("[data-motivation-card]")).toBeVisible();
    await expect(page.locator("[data-word-of-day]")).toBeVisible();
    const box = async (selector: string) => (await page.locator(selector).boundingBox())!;
    const pairs = [[".home-today", "[data-motivation-card]"], ["[data-word-of-day]", "[data-culture-calendar]"]];
    for (const [left, right] of pairs) {
      const [a, b] = [await box(left), await box(right)];
      expect(b.x).toBeGreaterThan(a.x + a.width);
      expect(Math.abs(a.y - b.y)).toBeLessThanOrEqual(1);
      expect(Math.abs(a.y + a.height - (b.y + b.height))).toBeLessThanOrEqual(1);
    }
  });

  test("typing the secret word blooms the logo and the profile shows the sticker", async ({ page }) => {
    await openReady(page, "/profile");
    // The secret word listens from the idle island, which loads once the first screen has painted.
    await expect(page.locator("html[data-idle-ready]")).toHaveCount(1);
    await page.locator("body").click({ position: { x: 5, y: 300 } });
    await page.keyboard.type("tulip");
    await expect(page.locator("#learnv-celebration-status")).toContainText("Pegatina nueva: Tulipán");
    await expect(page.locator('[data-sticker="tulip"]')).toHaveAttribute("data-held", "true");
    await expect(page.locator('[data-sticker="credit"]')).toHaveAttribute("data-held", "false");
  });

  test("a 화이팅 task cheers the learner on, without confetti under reduced motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await openReady(page, "/");
    await page.getByRole("button", { name: "Abrir mi tablero" }).click();
    const dialog = page.getByRole("dialog", { name: "Mi tablero" });
    await dialog.getByRole("button", { name: "Nueva nota" }).first().click();
    await dialog.getByLabel("¿Qué quieres hacer?").fill("TOPIK 화이팅");
    await dialog.getByRole("button", { name: "Crear nota" }).click();
    await expect(page.locator("#learnv-celebration-status")).toContainText("화이팅! Tú puedes.");
    await expect(page.locator(".celebration-confetti")).toHaveCount(0);
  });
});

test("the language space marks the materials tab once the library reaches the top", async ({ page }) => {
  // The English space switches the interface to English (full immersion by default).
  await prepare(page);
  await openReady(page, "/study/english");
  const tests = page.getByRole("button", { name: "Go to tests" });
  const materials = page.getByRole("button", { name: "View materials" });
  await expect(tests).toHaveAttribute("aria-pressed", "true");
  await page.locator("#language-materials").evaluate((element) => window.scrollTo(0, window.scrollY + element.getBoundingClientRect().top - 120));
  await expect(materials).toHaveAttribute("aria-pressed", "true");
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(tests).toHaveAttribute("aria-pressed", "true");
});

test("bottom navigation labels never shrink below 12px or get cut on narrow phones", async ({ page }) => {
  await prepare(page);
  for (const width of [280, 320, 390, 480]) {
    await page.setViewportSize({ width, height: 720 });
    for (const route of ["/", "/gks", "/study", "/checklist", "/profile"]) {
      await openReady(page, route);
      const labels = await page.locator(".bottom-nav .nav-label").evaluateAll((items) => items.map((label) => ({
        text: label.textContent,
        hidden: getComputedStyle(label).position === "absolute",
        size: parseFloat(getComputedStyle(label).fontSize),
        cut: label.scrollWidth > label.clientWidth + 1,
      })));
      const shown = labels.filter((label) => !label.hidden);
      expect(shown.length, `${width}px ${route}: the current section keeps its label`).toBeGreaterThan(0);
      for (const label of shown) {
        expect(label.size, `${width}px ${route} ${label.text}`).toBeGreaterThanOrEqual(12);
        expect(label.cut, `${width}px ${route} ${label.text} is cut`).toBe(false);
      }
      // Hidden labels still name their links for screen readers.
      await expect(page.getByRole("navigation", { name: "Navegación principal" }).getByRole("link", { name: "Documentos" })).toBeVisible();
    }
  }
});

test.describe("journal cursor and scrollbars (story 64)", () => {
  test("a desktop pointer gets the journal cursor; text fields keep theirs and clicks reach their targets", async ({ page }) => {
    await prepare(page);
    await openReady(page, "/study/writing-lab");
    await expect(page.locator("html")).toHaveAttribute("data-cursor", "on", { timeout: 10_000 });
    const cursors = await page.evaluate(() => ({
      root: getComputedStyle(document.documentElement).cursor,
      button: getComputedStyle(document.querySelector("#main-content button")!).cursor,
      field: getComputedStyle(document.querySelector("textarea")!).cursor,
      // The journal scrollbars are in the startup sheet (Chromium draws them through ::-webkit-scrollbar).
      scrollbar: [...document.styleSheets].some((sheet) => { try { return [...sheet.cssRules].some((rule) => rule.cssText.includes("::-webkit-scrollbar-thumb")); } catch { return false; } }),
    }));
    expect(cursors.root).toMatch(/^url\("data:image\/svg\+xml/);
    expect(cursors.button).toMatch(/^url\("data:image\/svg\+xml.*pointer$/);
    expect(cursors.field).toMatch(/^(auto|text)$/);
    expect(cursors.scrollbar).toBe(true);

    const button = page.locator("#main-content button").first();
    const box = (await button.boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await expect(page.locator(".cursor-layer")).toHaveAttribute("data-visible", "true");
    // The layer never takes the click: the element under the pointer is the button itself.
    const hit = await page.evaluate(([x, y]) => {
      const element = document.elementFromPoint(x!, y!);
      return Boolean(element && element.closest("#main-content button"));
    }, [box.x + box.width / 2, box.y + box.height / 2]);
    expect(hit).toBe(true);
    await expect(page.locator(".cursor-layer")).toHaveAttribute("aria-hidden", "true");
    await expect(page.locator(".cursor-layer")).toHaveCSS("pointer-events", "none");
  });

  test("reduced motion keeps the journal cursor, still: no animated layer", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await prepare(page);
    await openReady(page, "/study/writing-lab");
    await expect(page.locator("html")).toHaveAttribute("data-cursor", "on", { timeout: 10_000 });
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).cursor)).toMatch(/^url\("data:image\/svg\+xml/);
    await page.waitForTimeout(1_000);
    await expect(page.locator(".cursor-layer")).toHaveCount(0);
  });
});

test.describe("How you learn panel (Phase 10.9)", () => {
  for (const theme of ["light", "dark"] as const) {
    for (const width of [280, 1280]) {
      test(`fits the study drawer at ${width} px with no inner scroll and passes axe · ${theme}`, async ({ page }) => {
        await page.setViewportSize({ width, height: 800 });
        await prepare(page, { theme });
        await openReady(page, "/study");
        await page.locator(".study-support-drawer > summary").click();
        const panel = page.locator("[data-learning-insights]");
        await expect(panel).toBeVisible();
        // A header row and six weeks, worked out on the device.
        await expect(panel.getByRole("row")).toHaveCount(7);
        // A table that scrolled sideways would be out of keyboard reach: it must fit instead.
        expect(await panel.evaluate((node) => {
          const edge = node.getBoundingClientRect().right + 1;
          const scrolls = (child: Element) => ["auto", "scroll"].includes(getComputedStyle(child).overflowX);
          return [node, ...node.querySelectorAll("*")].every((child) => !scrolls(child) || child.scrollWidth <= child.clientWidth + 1)
            && [...node.querySelectorAll("table")].every((table) => table.getBoundingClientRect().right <= edge);
        })).toBe(true);
        const results = await new AxeBuilder({ page }).include("[data-learning-insights]").withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
        expect(results.violations.filter((violation) => violation.impact === "serious" || violation.impact === "critical").map((violation) => violation.id)).toEqual([]);
      });
    }
  }
});

test.describe("learning route (story 65)", () => {
  const passedEntry = { attempts: 1, bestScore: 90, lastScore: 90, passed: true, lastCompletedAt: "2026-12-01T10:00:00.000Z" };
  /** Progress on the reading route and, once per test, the route as it looked before the last pass. */
  async function seedRoute(page: Page, language: "en" | "ko", passed: number, before?: number) {
    const progress = { en: {}, ko: {} } as Record<"en" | "ko", Record<string, typeof passedEntry>>;
    for (let step = 1; step <= passed; step++) progress[language][`${language}-reading-${String(step).padStart(2, "0")}`] = passedEntry;
    const snapshot = before === undefined ? null : `${"p".repeat(before)}o${"l".repeat(22 - before - 1)}`;
    await page.addInitScript(({ progress, snapshot, language }) => {
      localStorage.setItem("learnv-language-tests-v1", JSON.stringify(progress));
      if (snapshot && !sessionStorage.getItem("e2e-route-seeded")) {
        sessionStorage.setItem("e2e-route-seeded", "1");
        sessionStorage.setItem("learnv-path-seen-v1", JSON.stringify({ [`${language}:foundation:reading`]: snapshot }));
      }
    }, { progress, snapshot, language });
  }
  const steps = (page: Page) => page.locator(".test-map > li");

  test("shows the whole route, trims it around the next activity, remembers it and opens it again", async ({ page }) => {
    // The English route switches the interface to English (full immersion by default).
    await prepare(page);
    await seedRoute(page, "en", 9);
    await openReady(page, "/tests/en");
    await expect(steps(page)).toHaveCount(22);
    await page.getByRole("button", { name: "Trim path" }).first().click();
    await expect(steps(page)).toHaveCount(3);
    await expect(page.locator('[aria-current="step"]')).toBeFocused();
    await expect(page.getByText("Activities 9–11 of 22")).toBeVisible();
    await page.reload();
    await openReady(page, "/tests/en");
    await expect(steps(page)).toHaveCount(3);
    const open = page.getByRole("button", { name: "Show full path (22)" });
    await expect(open).toHaveAttribute("aria-expanded", "false");
    await open.click();
    await expect(steps(page)).toHaveCount(22);
    // The same button, now offering to trim again, keeps the focus.
    await expect(page.getByRole("button", { name: "Trim path" }).first()).toBeFocused();
  });

  for (const [language, theme] of [["en", "light"], ["ko", "dark"]] as const) {
    for (const width of [280, 320, 390, 1280, 2560]) {
      test(`fits ${width} px through an arrival on /tests/${language} · ${theme}`, async ({ page }) => {
        const errors: string[] = [];
        page.on("pageerror", (error) => errors.push(error.message));
        page.on("console", (message) => { if (message.type() === "error" && !isKnownConsoleNoise(message.text())) errors.push(message.text()); });
        await page.setViewportSize({ width, height: 900 });
        await prepare(page, { theme });
        await seedRoute(page, language, 10, 9);
        await openReady(page, `/tests/${language}`);
        for (const wait of [0, 500, 2_100]) {
          await page.waitForTimeout(wait);
          const { overflow, outside } = await horizontalOverflow(page);
          expect(overflow, `horizontal overflow after ${wait} ms`).toBeLessThanOrEqual(1);
          expect(outside, `elements past the screen edge after ${wait} ms`).toEqual([]);
        }
        // The new activity was brought into view and the tulip waits beside it.
        await expect(page.locator('[aria-current="step"]')).toBeInViewport();
        await expect(page.locator('[aria-current="step"]').locator("xpath=ancestor::li[1]").locator(".test-path-companion")).toHaveCount(1);
        expect(errors).toEqual([]);
      });
    }
  }

  test("stays still with reduced motion: no reveal, no hop, everything in its final place", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await prepare(page);
    await seedRoute(page, "en", 10, 9);
    await openReady(page, "/tests/en");
    await expect(page.locator('[aria-current="step"]')).toBeInViewport();
    await page.waitForTimeout(400);
    const still = await page.evaluate(() => ({
      motion: document.querySelector(".test-map")!.hasAttribute("data-motion"),
      arrival: document.querySelectorAll("[data-arrival]").length,
      animations: document.getAnimations().filter((animation) => {
        const target = (animation.effect as KeyframeEffect | null)?.target;
        return target instanceof Element && target.closest(".test-map") && animation.playState === "running";
      }).length,
    }));
    expect(still).toEqual({ motion: false, arrival: 0, animations: 0 });
    await expect(page.locator(".test-path-companion")).toHaveCount(1);
  });

  for (const theme of ["light", "dark"] as const) {
    for (const trimmed of [false, true]) {
      test(`passes axe on the ${trimmed ? "trimmed" : "full"} route · ${theme}`, async ({ page }) => {
        await page.setViewportSize({ width: 390, height: 844 });
        await prepare(page, { theme });
        await seedRoute(page, "en", 9);
        if (trimmed) await page.addInitScript(() => localStorage.setItem("learnv-path-view-v1", JSON.stringify({ trimmed: true })));
        await openReady(page, "/tests/en");
        await expect(steps(page)).toHaveCount(trimmed ? 3 : 22);
        const results = await new AxeBuilder({ page }).include(".test-skill-section").withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
        expect(results.violations.filter((violation) => violation.impact === "serious" || violation.impact === "critical").map((violation) => `${violation.id}: ${violation.nodes.length}`)).toEqual([]);
      });
    }
  }
});

test.describe("activity feedback (story 67)", () => {
  for (const theme of ["light", "dark"] as const) {
    test(`a miss past the explanation shows how to fix it, and a correct answer shows why · ${theme}`, async ({ page }) => {
      await page.clock.setFixedTime(new Date("2026-11-26T10:00:00"));
      await prepare(page, { theme });
      await openReady(page, "/tests/en/en-reading-01");
      await page.getByRole("radio", { name: /^5 min/ }).check({ force: true });
      const action = page.locator(".session-action-bar button");
      await action.click();
      if (await page.locator(".cycle-input").isVisible()) await action.click();
      const item = page.locator(".cycle-item");
      const solution = page.locator('[data-coach="solution"]');
      let whyChecked = false;
      for (let step = 0; step < 6 && !(await solution.isVisible()); step += 1) {
        await expect(item).toBeVisible();
        if (await item.locator(".answer-option input").count()) {
          // Choices end in the answer by narrowing: walk them through, then look at "Why".
          while (!(await action.textContent())?.match(/Continue|Go to apply/)) {
            await item.locator(".answer-option:not(.answer-option--locked) input").first().check({ force: true });
            await action.click();
          }
          await expect(page.locator('[data-coach="why"] .cycle-why-line')).toContainText(/^Why:/);
          if (!whyChecked) {
            whyChecked = true;
            const why = await new AxeBuilder({ page }).include("#main-content").withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
            expect(why.violations.filter((violation) => violation.impact === "serious" || violation.impact === "critical").map((violation) => violation.id)).toEqual([]);
          }
          await action.click();
          continue;
        }
        // A written item: the same wrong answer until the worked solution appears.
        for (let miss = 0; miss < 6 && !(await solution.isVisible()); miss += 1) {
          const blocks = item.locator('[role="group"]:not(.cycle-confidence) button[aria-pressed="false"]');
          const ordering = (await item.locator('section[aria-label="Your sentence"]').count()) > 0;
          if (ordering) while (await blocks.count()) await blocks.first().click();
          else if (await blocks.count() && !(await item.locator("input[type=text]").count())) await blocks.first().click();
          const field = item.locator("input[type=text], textarea").first();
          if (await field.count()) await field.fill("zzz");
          if (await action.isDisabled()) break;
          await action.click();
        }
      }
      await expect(solution).toBeVisible();
      await expect(solution).toContainText("How to fix it");
      await expect(solution).toContainText("Correct form");
      await expect(solution.locator(".cycle-form")).not.toBeEmpty();
      await expect(solution.locator(".cycle-steps li").first()).toBeVisible();
      await expect(action).toContainText("Check");
      const results = await new AxeBuilder({ page }).include("#main-content").withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
      expect(results.violations.filter((violation) => violation.impact === "serious" || violation.impact === "critical").map((violation) => `${violation.id}: ${violation.nodes.map((node) => node.target.join(" ")).join(", ")}`)).toEqual([]);
      // The learner still produces the answer: the correct form solves it, and "Why" follows.
      const form = ((await solution.locator(".cycle-form").textContent()) ?? "").trim();
      const kind = await item.getAttribute("data-kind");
      expect(["order", "transform", "translate", "dictation"], "the fixed day starts with a written item this test can solve").toContain(kind);
      if (kind === "order") {
        let rest = form;
        for (let block = 0; block < 20 && rest; block += 1) {
          // A placed block toggles back to the bank: start from an empty sentence.
          const placed = item.locator('[role="group"]:not(.cycle-confidence) button[aria-pressed="true"]');
          if (block === 0) while (await placed.count()) await placed.first().click();
          const bank = item.locator('[role="group"]:not(.cycle-confidence) button[aria-pressed="false"]');
          const labels = await bank.allTextContents();
          const next = labels.map((label) => label.trim()).filter((label) => rest.startsWith(label)).sort((x, y) => y.length - x.length)[0];
          if (!next) break;
          await bank.filter({ hasText: next }).first().click();
          rest = rest.slice(next.length).trimStart();
        }
      } else if (kind === "transform" || kind === "translate" || kind === "dictation") {
        await item.locator("input[type=text], textarea").first().fill(form);
      }
      await action.click();
      await expect(page.locator('[data-coach="why"] .cycle-why-line')).toContainText(/^Why:/);
      await expect(page.locator(".cycle-workspace")).toHaveAttribute("data-state", "solved");
      const why = await new AxeBuilder({ page }).include("#main-content").withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
      expect(why.violations.filter((violation) => violation.impact === "serious" || violation.impact === "critical").map((violation) => violation.id)).toEqual([]);
    });
  }
});

/**
 * The clip key of a text, as src/domain/models/voice-clip.ts computes it (e2e cannot import the
 * app). If the two ever differ, the recorded voice test below fails.
 */
function voiceClipKey(text: string): string {
  const value = text.normalize("NFC").replace(/\s+/gu, " ").trim();
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let index = 0; index < value.length; index++) {
    const code = value.charCodeAt(index);
    h1 = Math.imul(h1 ^ code, 2654435761);
    h2 = Math.imul(h2 ^ code, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
}

/** A short silent WAV: what the recorded clip route serves in these tests. */
function silentWav(seconds = 0.3, rate = 8000): Buffer {
  const samples = Math.round(seconds * rate);
  const buffer = Buffer.alloc(44 + samples * 2);
  buffer.write("RIFF", 0); buffer.writeUInt32LE(36 + samples * 2, 4); buffer.write("WAVE", 8);
  buffer.write("fmt ", 12); buffer.writeUInt32LE(16, 16); buffer.writeUInt16LE(1, 20); buffer.writeUInt16LE(1, 22);
  buffer.writeUInt32LE(rate, 24); buffer.writeUInt32LE(rate * 2, 28); buffer.writeUInt16LE(2, 32); buffer.writeUInt16LE(16, 34);
  buffer.write("data", 36); buffer.writeUInt32LE(samples * 2, 40);
  return buffer;
}

test.describe("recorded neural voices (story 67)", () => {
  const countDeviceSpeech = async (page: Page) => page.addInitScript(() => {
    const engine = window.speechSynthesis;
    const counter = window as unknown as { __speaks: number };
    counter.__speaks = 0;
    if (!engine) return;
    const speak = engine.speak.bind(engine);
    engine.speak = (utterance) => { counter.__speaks += 1; speak(utterance); };
  });
  const openInput = async (page: Page) => {
    await openReady(page, "/tests/en/en-listening-01");
    await page.getByRole("radio", { name: /^5 min/ }).check({ force: true });
    await page.locator(".session-action-bar button").click();
    const player = page.locator(".cycle-input .learning-audio-player");
    await expect(player).toBeVisible();
    return player;
  };

  test("a text with a clip plays the recorded voice, not the device voice", async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (message) => { if (message.type() === "error" && !isKnownConsoleNoise(message.text())) errors.push(message.text()); });
    let release!: (body: string) => void;
    const manifest = new Promise<string>((resolve) => { release = resolve; });
    const clips: string[] = [];
    await page.route("**/audio/voices/en/manifest.json", async (route) => route.fulfill({ contentType: "application/json", body: await manifest }));
    await page.route("**/audio/voices/en-gb/*.mp3", (route) => { clips.push(route.request().url()); return route.fulfill({ contentType: "audio/wav", body: silentWav() }); });
    await countDeviceSpeech(page);
    await prepare(page);
    const player = await openInput(page);
    // The transcript gives the text; its key names the clip the manifest lists.
    await player.getByRole("button", { name: "Show transcript" }).click();
    const text = (await player.locator("blockquote").textContent()) ?? "";
    expect(text.length).toBeGreaterThan(10);
    const key = voiceClipKey(text);
    release(JSON.stringify({ version: 1, voices: { "kokoro-bf_emma": { name: "Emma", accent: "en-gb", gender: "female" } }, clips: { "en-gb": { [key]: { v: "kokoro-bf_emma", ms: 300 } } } }));
    await expect(player).toHaveAttribute("data-source", "recorded");
    await expect(player.locator(".learning-audio-player__voice")).toHaveText("Emma · United Kingdom · Recorded neural voice");
    await player.getByRole("button", { name: "Play audio" }).click();
    await expect(player.getByRole("status").last()).toHaveText("Audio finished");
    expect(clips.some((url) => url.endsWith(`/en-gb/${key}.mp3`))).toBe(true);
    expect(await page.evaluate(() => (window as unknown as { __speaks: number }).__speaks)).toBe(0);
    expect(errors).toEqual([]);
  });

  test("the word of the day, the festival phrases and the Hangul page read with the recorded voices too", async ({ page }) => {
    const clips: string[] = [];
    await page.route("**/audio/voices/*/*.mp3", (route) => { clips.push(new URL(route.request().url()).pathname); return route.fulfill({ contentType: "audio/wav", body: silentWav() }); });
    const speaks = () => page.evaluate(() => (window as unknown as { __speaks: number }).__speaks);
    // The real manifests: a button tapped before its manifest arrives would use the device voice.
    const manifests = (...languages: string[]) => Promise.all(languages.map((language) => page.waitForResponse((response) => response.url().endsWith(`/audio/voices/${language}/manifest.json`))));
    await page.clock.setFixedTime(new Date("2026-11-19T10:00:00"));
    await countDeviceSpeech(page);
    await prepare(page);
    const homeManifests = manifests("ko", "en");
    await openReady(page, "/");
    await homeManifests;
    const words = page.locator("[data-word-of-day]");
    const english = (await words.locator('strong[lang="en"]').textContent()) ?? "";
    await words.getByRole("button", { name: `Escuchar «${english}»` }).click();
    await expect.poll(() => clips.some((path) => path.endsWith(`/en-gb/${voiceClipKey(english)}.mp3`))).toBe(true);
    const korean = (await words.locator('strong[lang="ko"]').textContent()) ?? "";
    await words.getByRole("button", { name: `Escuchar «${korean}»` }).click();
    await expect.poll(() => clips.filter((path) => path.includes("/ko-kr/")).length).toBe(1);
    const calendar = page.locator('[data-culture-calendar="suneung"]');
    await calendar.getByText("Mini-lección: tres expresiones").click();
    await calendar.getByRole("button", { name: "Escuchar «수능 대박 나세요»" }).click();
    await expect.poll(() => clips.some((path) => path.endsWith(`/ko-kr/${voiceClipKey("수능 대박 나세요")}.mp3`))).toBe(true);

    const hangulManifest = manifests("ko");
    await openReady(page, "/study/hangul");
    await hangulManifest;
    // A syllable on its own plays the syllable set, by its sound: 밖 is read from the clip of 박.
    await page.getByRole("button", { name: /^ㅏ\s*아/ }).click();
    await expect.poll(() => clips.some((path) => path.endsWith(`/ko-kr/${voiceClipKey("아")}.mp3`))).toBe(true);
    await page.getByRole("button", { name: /^밖 \[박\]/ }).click();
    await expect.poll(() => clips.some((path) => path.endsWith(`/ko-kr/${voiceClipKey("박")}.mp3`))).toBe(true);
    await page.getByRole("button", { name: /^음악/ }).click();
    await expect.poll(() => clips.some((path) => path.endsWith(`/ko-kr/${voiceClipKey("음악")}.mp3`))).toBe(true);
    expect(await speaks()).toBe(0);
  });

  test("without recorded voices the device voice reads the text", async ({ page }) => {
    await page.route("**/audio/voices/en/manifest.json", (route) => route.fulfill({ status: 404, body: "" }));
    await countDeviceSpeech(page);
    await prepare(page);
    const player = await openInput(page);
    await expect(player).toHaveAttribute("data-source", "device");
    const play = player.getByRole("button", { name: "Play audio" });
    // Machines without any English voice offer the transcript instead.
    if (await play.isEnabled()) {
      await play.click();
      await expect.poll(() => page.evaluate(() => (window as unknown as { __speaks: number }).__speaks)).toBeGreaterThan(0);
    } else {
      await expect(player.locator(".learning-audio-player__voice")).not.toHaveText(/neural/i);
    }
  });
});

test("a nav click that moves a few pixels still changes page (touchpad clicks)", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await prepare(page);
  await openReady(page, "/");
  const study = page.locator('.app-chrome .nav-item[data-nav="study"]');
  await expect(study).toHaveAttribute("draggable", "false");
  const box = (await study.boundingBox())!;
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  // A press that drifts 8 px used to start a native link drag and cancel the click.
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 8, y + 3, { steps: 3 });
  await page.mouse.up();
  await expect(page).toHaveURL(/\/study$/);
  await expect(study).toHaveAttribute("aria-current", "page");
});
