// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { StageProgress } from "@/domain/models/language-test";
import { practiceTestTracks } from "@/infrastructure/data/practice-tests";
import { pathViewStore } from "@/infrastructure/data/path-view-store";
import { translations } from "@/infrastructure/i18n/translations";
import { LearningPathMap } from "./LearningPathMap";

vi.mock("@/application/i18n/I18nContext", () => ({ useI18n: () => ({ locale: "es", copy: translations.es }) }));

const stages = practiceTestTracks.en.stages.filter((stage) => stage.skill === "grammar");
const passed: StageProgress = { attempts: 1, bestScore: 90, lastScore: 90, passed: true, lastCompletedAt: "2026-12-01T10:00:00Z" };
const progress = Object.fromEntries(stages.slice(0, 8).map((stage) => [stage.id, passed]));
const scrollIntoView = vi.fn();

const renderMap = () => render(<MemoryRouter><LearningPathMap language="en" phase="foundation" skill="grammar" stages={stages} progress={progress} icon="test" label="Gramática" description="" /></MemoryRouter>);
const steps = () => document.querySelectorAll(".test-map > li");
const current = () => document.querySelector<HTMLElement>('[aria-current="step"]');

beforeEach(() => {
  localStorage.clear();
  pathViewStore.refresh();
  scrollIntoView.mockClear();
  Element.prototype.scrollIntoView = scrollIntoView;
});
afterEach(cleanup);

describe("learning route view (story 65)", () => {
  it("shows the whole route by default without writing a preference", () => {
    renderMap();
    expect(steps()).toHaveLength(22);
    expect(screen.getByText("Ruta completa · 22 actividades")).toBeTruthy();
    expect(localStorage.getItem("learnv-path-view-v1")).toBeNull();
  });

  it("trims to the steps around the next activity, saves the choice and moves focus there", () => {
    renderMap();
    const [top] = screen.getAllByRole("button", { name: "Recortar ruta" });
    expect(top.getAttribute("aria-expanded")).toBe("true");
    fireEvent.click(top);
    expect(steps()).toHaveLength(3);
    expect(JSON.parse(localStorage.getItem("learnv-path-view-v1")!)).toEqual({ trimmed: true });
    expect(document.activeElement).toBe(current());
    expect(scrollIntoView).toHaveBeenCalledTimes(1);
    expect(screen.getByText("Actividades 8–10 de 22")).toBeTruthy();
  });

  it("opens the full route again and keeps focus on the button", () => {
    pathViewStore.set({ trimmed: true });
    renderMap();
    const open = screen.getByRole("button", { name: "Ver ruta completa (22)" });
    open.focus();
    fireEvent.click(open);
    expect(steps()).toHaveLength(22);
    expect(document.activeElement).toBe(open);
    expect(scrollIntoView).not.toHaveBeenCalled();
  });

  it("follows a change made in another tab without moving focus", () => {
    renderMap();
    const outside = screen.getAllByRole("button", { name: "Recortar ruta" })[0];
    outside.focus();
    act(() => {
      localStorage.setItem("learnv-path-view-v1", JSON.stringify({ trimmed: true }));
      window.dispatchEvent(new StorageEvent("storage", { key: "learnv-path-view-v1" }));
    });
    expect(steps()).toHaveLength(3);
    expect(scrollIntoView).not.toHaveBeenCalled();
  });

  it("jumps to the next activity on the full route", () => {
    renderMap();
    fireEvent.click(screen.getByRole("button", { name: "Ir a la actividad 09" }));
    expect(document.activeElement).toBe(current());
    expect(current()?.getAttribute("href")).toBe(`/tests/en/${stages[8].id}`);
    expect(scrollIntoView).toHaveBeenCalledTimes(1);
  });
});
