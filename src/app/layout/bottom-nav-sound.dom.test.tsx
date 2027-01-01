// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { I18nProvider } from "@/application/i18n/I18nContext";
import { playUiSound } from "@/shared/effects/ui-sound-cue";
import { BottomNav } from "./BottomNav";

vi.mock("@/shared/effects/ui-sound-cue", () => ({ playUiSound: vi.fn(), warmUiSound: vi.fn() }));
vi.mock("@/app/routing/AppRoutes", () => ({ preloadAppRoute: vi.fn() }));

function setup(path: string) {
  render(
    <I18nProvider>
      <MemoryRouter initialEntries={[path]}>
        <Routes><Route path="*" element={<BottomNav />} /></Routes>
      </MemoryRouter>
    </I18nProvider>,
  );
  return (name: RegExp) => screen.getByRole("link", { name });
}

beforeEach(() => {
  localStorage.clear();
  localStorage.setItem("learnv-locale-v1", "es");
  document.body.innerHTML = "";
  vi.mocked(playUiSound).mockClear();
});

// Only Inicio and Estudiar: the learning QA build (VITE_APP_SCOPE=learning-qa) shows no other nav items.
describe("BottomNav page-turn cue", () => {
  it("turns the page when the nav opens another section", () => {
    const link = setup("/");
    fireEvent.pointerDown(link(/estudiar/i), { button: 0 });
    fireEvent.click(link(/estudiar/i));
    expect(playUiSound).toHaveBeenCalledTimes(1);
    expect(playUiSound).toHaveBeenCalledWith("page-turn");
    expect(link(/estudiar/i).getAttribute("aria-current")).toBe("page");
  });

  it("stays quiet on the current section, its pages and practice tests", () => {
    let link = setup("/");
    fireEvent.click(link(/inicio/i));
    expect(playUiSound).not.toHaveBeenCalled();
    document.body.innerHTML = "";

    link = setup("/study/english");
    fireEvent.click(link(/estudiar/i));
    expect(playUiSound).not.toHaveBeenCalled();
    document.body.innerHTML = "";

    link = setup("/tests/en/a1");
    fireEvent.click(link(/estudiar/i));
    expect(playUiSound).not.toHaveBeenCalled();
  });

  it("stays quiet when a modified click opens the section elsewhere", () => {
    const link = setup("/");
    // The router leaves modified clicks to the browser; jsdom cannot open a new tab, so stop it here.
    const keepDocument = (event: Event) => event.preventDefault();
    document.addEventListener("click", keepDocument);
    fireEvent.click(link(/estudiar/i), { ctrlKey: true });
    fireEvent.click(link(/estudiar/i), { button: 1 });
    document.removeEventListener("click", keepDocument);
    expect(playUiSound).not.toHaveBeenCalled();
  });
});
