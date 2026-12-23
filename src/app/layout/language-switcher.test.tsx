import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { translations } from "@/infrastructure/i18n/translations";
import { LanguageSwitcher } from "./LanguageSwitcher";

/*
 * The language switcher (2026-12-23): one sticker for the group in the journal cursor's style,
 * sliding to the chosen language, which hops on arrival with an accent star on its corner.
 */
const scenario = vi.hoisted(() => ({ locale: "es" as "es" | "en" | "ko" }));
vi.mock("@/application/i18n/I18nContext", () => ({ useI18n: () => ({ locale: scenario.locale, setLocale: () => undefined, copy: translations[scenario.locale] }) }));
vi.mock("@/shared/ui/ThemeToggle", () => ({ ThemeToggle: () => null }));
vi.mock("@/app/layout/AppGuide", () => ({ AppGuide: () => null }));
vi.mock("@/shared/ui/BrandMark", () => ({ BrandMark: () => null }));

const app = readFileSync(new URL("../../styles/app.css", import.meta.url), "utf8");
const light = readFileSync(new URL("../../styles/light-theme.css", import.meta.url), "utf8");
const render = () => renderToStaticMarkup(<MemoryRouter><LanguageSwitcher /></MemoryRouter>);

describe("the language switcher", () => {
  it.each([["es", 0], ["en", 1], ["ko", 2]] as const)("slides one decorative sticker to %s", (locale, index) => {
    scenario.locale = locale;
    const html = render();
    expect(html).toContain(`role="group"`);
    expect(html).toContain(`style="--lang-index:${index}"`);
    expect(html.match(/language-switcher__seal/g)).toHaveLength(1);
    expect(html).toMatch(/style="--lang-index:\d"><span class="language-switcher__seal" aria-hidden="true"><\/span><button/);
    expect(html.match(/aria-pressed="true"/g)).toHaveLength(1);
    expect(html).not.toContain("language-option__active");
  });

  it("draws the sticker from the cursor's tokens and moves it one column and one gap per step", () => {
    const seal = app.match(/\.language-switcher__seal \{([^}]+)\}/)?.[1] ?? "";
    for (const token of ["var(--icon-fill)", "var(--ink)", "var(--icon-halo)"]) expect(seal).toContain(token);
    expect(seal).toContain("transform: translateX(calc(var(--lang-index, 0) * (100% + var(--lang-gap))))");
    expect(seal).toMatch(/transition: transform \d+ms/);
    expect(seal).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(/i);
    expect(app).toMatch(/@media \(prefers-reduced-motion: reduce\) \{\s*\.language-switcher__seal \{ transition: none; \}/);
  });

  it("hops and stars only under rich motion, and the light theme no longer paints the option itself", () => {
    expect(app).toMatch(/@media \(prefers-reduced-motion: no-preference\) and \(update: fast\) and \(forced-colors: none\) \{\s*\.language-option--active > span \{ animation: language-hop[^}]*\}\s*\.language-option--active::after \{ animation: language-star/);
    expect(app.match(/animation: language-(?:hop|star)\b/g)).toHaveLength(2);
    expect(light).not.toMatch(/\.language-option--active\s*\{/);
  });
});
