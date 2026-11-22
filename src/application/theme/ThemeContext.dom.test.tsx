// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { THEME_COLORS, ThemeProvider, useTheme } from "./ThemeContext";

const wrapper = ({ children }: { children: ReactNode }) => <ThemeProvider>{children}</ThemeProvider>;
const metas = () => [...document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')].map((meta) => [meta.getAttribute("media"), meta.getAttribute("content")]);

function mockSystem(dark: boolean) {
  vi.stubGlobal("matchMedia", (query: string) => ({ matches: dark && query.includes("dark"), media: query, addEventListener() {}, removeEventListener() {} }));
}

beforeEach(() => {
  localStorage.clear();
  document.head.innerHTML = `<meta name="theme-color" media="(prefers-color-scheme: light)" content="${THEME_COLORS.light}">`
    + `<meta name="theme-color" media="(prefers-color-scheme: dark)" content="${THEME_COLORS.dark}">`;
});
afterEach(() => vi.unstubAllGlobals());

describe("ThemeProvider theme-color", () => {
  it("keeps one colour per system scheme while following the system", () => {
    mockSystem(true);
    const { result } = renderHook(() => useTheme(), { wrapper });
    expect(result.current.theme).toBe("dark");
    expect(metas()).toEqual([["(prefers-color-scheme: light)", THEME_COLORS.light], ["(prefers-color-scheme: dark)", THEME_COLORS.dark]]);
  });

  it("paints both metas with an explicit choice, whatever the system says", () => {
    mockSystem(true);
    const { result } = renderHook(() => useTheme(), { wrapper });
    act(() => result.current.setTheme("light"));
    expect(metas()).toEqual([["(prefers-color-scheme: light)", THEME_COLORS.light], ["(prefers-color-scheme: dark)", THEME_COLORS.light]]);
    expect(document.documentElement.dataset.theme).toBe("light");
  });
});
