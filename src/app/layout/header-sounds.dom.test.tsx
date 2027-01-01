// @vitest-environment jsdom
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { I18nProvider } from "@/application/i18n/I18nContext";
import { ThemeProvider } from "@/application/theme/ThemeContext";
import { playUiSound } from "@/shared/effects/ui-sound-cue";
import { LanguageSwitcher } from "./LanguageSwitcher";

vi.mock("@/shared/effects/ui-sound-cue", () => ({ playUiSound: vi.fn(), warmUiSound: vi.fn() }));
// The guide window itself is not under test: only the press that opens it.
vi.mock("./AppGuideDialog", () => ({ AppGuideDialog: () => <div role="dialog" aria-label="guide" /> }));

function setup() {
  render(
    <ThemeProvider>
      <I18nProvider>
        <MemoryRouter><LanguageSwitcher /></MemoryRouter>
      </I18nProvider>
    </ThemeProvider>,
  );
}

const button = (name: RegExp) => screen.getByRole("button", { name });

beforeEach(() => {
  localStorage.clear();
  localStorage.setItem("learnv-locale-v1", "es");
  document.documentElement.removeAttribute("data-theme");
  document.body.innerHTML = "";
  vi.mocked(playUiSound).mockClear();
});

describe("header control sounds", () => {
  it("stamps each new language with its own note, and stays quiet on the current one", async () => {
    setup();
    fireEvent.click(button(/^ES /));
    expect(playUiSound).not.toHaveBeenCalled();
    fireEvent.click(button(/^EN /));
    expect(playUiSound).toHaveBeenLastCalledWith("language-en");
    fireEvent.click(button(/^한 /));
    expect(playUiSound).toHaveBeenLastCalledWith("language-ko");
    // The Korean catalog loads on demand; once it is the current language, a press stays quiet.
    await waitFor(() => expect(button(/^한 /).getAttribute("aria-pressed")).toBe("true"));
    fireEvent.click(button(/^한 /));
    expect(playUiSound).toHaveBeenCalledTimes(2);
  });

  it("falls to night and rises to day with the theme toggle", () => {
    setup();
    const toggle = () => screen.getAllByRole("button").find((element) => element.classList.contains("theme-toggle"))!;
    const before = toggle().getAttribute("aria-pressed") === "true";
    fireEvent.click(toggle());
    expect(playUiSound).toHaveBeenLastCalledWith(before ? "theme-light" : "theme-dark");
    fireEvent.click(toggle());
    expect(playUiSound).toHaveBeenLastCalledWith(before ? "theme-dark" : "theme-light");
  });

  it("rings the question bells when the guide opens", () => {
    setup();
    const guide = document.querySelector<HTMLButtonElement>(".app-guide-trigger")!;
    fireEvent.click(guide);
    expect(playUiSound).toHaveBeenCalledWith("help");
    expect(playUiSound).toHaveBeenCalledTimes(1);
  });
});
