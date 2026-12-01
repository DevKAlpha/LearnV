import fs from "node:fs";
import path from "node:path";
import { expect, test } from "@playwright/test";
import { openReady, prepare, ROUTES, routeSlug, isKnownConsoleNoise } from "./helpers";

/**
 * Device matrix (Phase 9): phones with touch (WebKit and Chromium), a folded 280 px screen,
 * landscape phones, tablets in both orientations and large desktops. It runs only in the
 * device projects of playwright.config.ts.
 *
 * Every run writes its measurements to test-results/device-findings/ (summarise them with
 * `node scripts/device-report.mjs`). The targets are assertions since Phase 9.6 (no overflow, no
 * launcher over the heading or first action, no target under 24 px, no text under 12 px);
 * DEVICES=lenient only measures, to survey a work in progress.
 */
const STRICT = process.env.DEVICES !== "lenient";
const outDir = path.join("test-results", "device-findings");

type Findings = {
  project: string;
  route: string;
  viewport: { width: number; height: number } | null;
  overflowX: number;
  errors: string[];
  h1Visible: boolean;
  /** Pixels of the first heading or first action covered by the floating tools. */
  floatingOverlap: number;
  /** Interactive elements smaller than 24 px (WCAG 2.5.8 minimum), and below 44 px on touch. */
  targetsUnder24: string[];
  targetsUnder44: number;
  /** Visible text rendered below 12 px. */
  textUnder12: string[];
};

for (const route of ROUTES) {
  test(`device check ${route}`, async ({ page }, testInfo) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (message) => { if (message.type() === "error" && !isKnownConsoleNoise(message.text())) errors.push(message.text()); });
    await prepare(page);
    await openReady(page, route);
    await page.waitForTimeout(300);

    const measured = await page.evaluate(() => {
      const visible = (element: Element) => {
        const box = element.getBoundingClientRect();
        const style = getComputedStyle(element);
        return box.width > 0 && box.height > 0 && style.visibility !== "hidden" && style.display !== "none" && Number(style.opacity) > 0;
      };
      const describe = (element: Element) => {
        const label = (element.getAttribute("aria-label") || element.textContent || "").trim().replace(/\s+/g, " ").slice(0, 32);
        return `${element.tagName.toLowerCase()}${element.className && typeof element.className === "string" ? `.${element.className.split(" ")[0]}` : ""} "${label}"`;
      };
      const overlap = (a: DOMRect, b: DOMRect) => Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));

      const h1 = document.querySelector("main h1, #main-content h1");
      const firstAction = [...document.querySelectorAll("#main-content a[href], #main-content button")].find((element) => visible(element) && element.getBoundingClientRect().top < innerHeight);
      const floating = document.querySelector(".learning-floating-tools");
      let floatingOverlap = 0;
      if (floating && visible(floating)) {
        const tools = [...floating.querySelectorAll("button, a")].filter(visible).map((element) => element.getBoundingClientRect());
        // The heading counts by its text lines (its box spans the whole width even when the words
        // stop short of a launcher); the first action counts by its whole box.
        const headingLines = h1 && visible(h1) ? (() => { const range = document.createRange(); range.selectNodeContents(h1); return [...range.getClientRects()]; })() : [];
        const actionBox = firstAction && visible(firstAction) ? [firstAction.getBoundingClientRect()] : [];
        for (const box of [...headingLines, ...actionBox]) for (const tool of tools) floatingOverlap += overlap(box, tool);
      }

      const interactive = [...document.querySelectorAll("a[href], button, input:not([type=hidden]), select, textarea, summary, [role=button], [role=tab], [role=radio], [role=checkbox]")]
        .filter((element) => visible(element) && !element.closest("[aria-hidden=true], [inert]"))
        // Links inside running text are exempt from the target-size rule (WCAG 2.5.8 "inline").
        .filter((element) => !(element.tagName === "A" && element.closest("p, li") && getComputedStyle(element).display === "inline"));
      const sizes = interactive
        // Visually hidden controls (sr-only, 1 px) are reached through their visible label.
        .filter((element) => { const box = element.getBoundingClientRect(); return box.width > 1 && box.height > 1; })
        // A checkbox or radio wrapped in its label is hit through the whole label.
        .map((element) => ({ element, box: (element.matches("input[type=checkbox], input[type=radio]") && element.closest("label")?.getBoundingClientRect()) || element.getBoundingClientRect() }));
      const targetsUnder24 = sizes.filter(({ box }) => Math.min(box.width, box.height) < 24).map(({ element }) => describe(element));
      const targetsUnder44 = sizes.filter(({ box }) => Math.min(box.width, box.height) < 44).length;

      const textUnder12: string[] = [];
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      const seen = new Set<Element>();
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const parent = node.parentElement;
        if (!parent || seen.has(parent) || !node.textContent?.trim() || !visible(parent) || parent.closest("[aria-hidden=true], svg, .sr-only")) continue;
        seen.add(parent);
        if (parseFloat(getComputedStyle(parent).fontSize) < 12) textUnder12.push(describe(parent));
      }

      return {
        overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        h1Visible: Boolean(h1 && visible(h1)),
        floatingOverlap: Math.round(floatingOverlap),
        targetsUnder24: targetsUnder24.slice(0, 20),
        targetsUnder44,
        textUnder12: textUnder12.slice(0, 20),
      };
    });

    const findings: Findings = { project: testInfo.project.name, route, viewport: page.viewportSize(), errors, ...measured };
    fs.mkdirSync(outDir, { recursive: true });
    fs.writeFileSync(path.join(outDir, `${testInfo.project.name}--${routeSlug(route)}.json`), JSON.stringify(findings, null, 2));
    await testInfo.attach("findings", { body: JSON.stringify(findings, null, 2), contentType: "application/json" });

    // Always required: the page opens, shows its heading and logs no errors.
    expect(findings.errors, "console errors").toEqual([]);
    expect(findings.h1Visible, "visible h1").toBe(true);
    if (STRICT) {
      expect(findings.overflowX, "horizontal overflow in px").toBeLessThanOrEqual(1);
      expect(findings.floatingOverlap, "floating tools covering the heading or first action").toBe(0);
      expect(findings.targetsUnder24, "targets below 24 px").toEqual([]);
      expect(findings.textUnder12, "text below 12 px").toEqual([]);
    }
  });
}

test("the journal cursor appears only with a fine, hovering pointer (story 64)", async ({ page }) => {
  await prepare(page);
  await openReady(page, "/");
  await page.waitForTimeout(1_500);
  const state = await page.evaluate(() => ({
    fine: matchMedia("(hover: hover) and (pointer: fine)").matches,
    cursor: document.documentElement.dataset.cursor ?? null,
    layer: document.querySelectorAll(".cursor-layer").length,
  }));
  if (state.fine) expect(state).toMatchObject({ cursor: "on", layer: 1 });
  else expect(state).toMatchObject({ cursor: null, layer: 0 });
});
