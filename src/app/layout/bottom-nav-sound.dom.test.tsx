// @vitest-environment jsdom
import { act, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { I18nProvider } from "@/application/i18n/I18nContext";
import { playPageTurn } from "@/shared/effects/page-turn";
import { BottomNav } from "./BottomNav";

vi.mock("@/shared/effects/page-turn", () => ({ playPageTurn: vi.fn() }));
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

/** The cue loads lazily: let the import settle before counting. */
const settle = () => act(() => new Promise((resolve) => setTimeout(resolve, 0)));

beforeEach(() => {
  localStorage.clear();
  localStorage.setItem("learnv-locale-v1", "es");
  document.body.innerHTML = "";
  vi.mocked(playPageTurn).mockClear();
});

describe("BottomNav page-turn cue", () => {
  it("turns the page when the nav opens another section", async () => {
    const link = setup("/gks");
    fireEvent.pointerDown(link(/estudiar/i), { button: 0 });
    fireEvent.click(link(/estudiar/i));
    await settle();
    expect(playPageTurn).toHaveBeenCalledTimes(1);
    expect(link(/estudiar/i).getAttribute("aria-current")).toBe("page");
  });

  it("stays quiet on the current section, its pages and practice tests", async () => {
    let link = setup("/gks");
    fireEvent.click(link(/beca/i));
    await settle();
    expect(playPageTurn).not.toHaveBeenCalled();
    document.body.innerHTML = "";

    link = setup("/tests/en-a1");
    fireEvent.click(link(/estudiar/i));
    await settle();
    expect(playPageTurn).not.toHaveBeenCalled();
  });

  it("stays quiet when a modified click opens the section elsewhere", async () => {
    const link = setup("/");
    // The router leaves modified clicks to the browser; jsdom cannot open a new tab, so stop it here.
    const keepDocument = (event: Event) => event.preventDefault();
    document.addEventListener("click", keepDocument);
    fireEvent.click(link(/perfil/i), { ctrlKey: true });
    fireEvent.click(link(/perfil/i), { button: 1 });
    document.removeEventListener("click", keepDocument);
    await settle();
    expect(playPageTurn).not.toHaveBeenCalled();
  });
});
