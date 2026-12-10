// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { StageProgress } from "@/domain/models/language-test";
import { practiceTestTracks } from "@/infrastructure/data/practice-tests";
import { scopedStorageKey } from "@/infrastructure/config/app-scope";
import { effectsStore } from "@/infrastructure/data/effects-store";
import { readPathSnapshot, writePathSnapshot } from "@/infrastructure/data/path-journey-session";
import { pathViewStore } from "@/infrastructure/data/path-view-store";
import { translations } from "@/infrastructure/i18n/translations";
import { RICH_MOTION_QUERY } from "@/shared/ui/motion-preferences";
import { encodeSkillPath } from "./learning-path-journey";

// The qa branch builds with the learning-qa scope, where every key carries the "qa:" prefix.
const VIEW_KEY = scopedStorageKey("learnv-path-view-v1");
import { LearningPathMap } from "./LearningPathMap";
import { PATH_ARRIVAL_MS } from "./usePathArrival";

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
  sessionStorage.clear();
  pathViewStore.refresh();
  effectsStore.refresh();
  scrollIntoView.mockClear();
  Element.prototype.scrollIntoView = scrollIntoView;
});
afterEach(cleanup);

describe("learning route view (story 65)", () => {
  it("shows the whole route by default without writing a preference", () => {
    renderMap();
    expect(steps()).toHaveLength(22);
    expect(screen.getByText("Ruta completa · 22 actividades")).toBeTruthy();
    expect(localStorage.getItem(VIEW_KEY)).toBeNull();
  });

  it("trims to the steps around the next activity, saves the choice and moves focus there", () => {
    renderMap();
    const [top] = screen.getAllByRole("button", { name: "Recortar ruta" });
    expect(top.getAttribute("aria-expanded")).toBe("true");
    fireEvent.click(top);
    expect(steps()).toHaveLength(3);
    expect(JSON.parse(localStorage.getItem(VIEW_KEY)!)).toEqual({ trimmed: true });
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
      localStorage.setItem(VIEW_KEY, JSON.stringify({ trimmed: true }));
      window.dispatchEvent(new StorageEvent("storage", { key: VIEW_KEY }));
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

describe("arrival after a pass (story 65)", () => {
  const before = Object.fromEntries(stages.slice(0, 7).map((stage) => [stage.id, passed]));
  const journey = "en:foundation:grammar";
  const animate = vi.fn(() => ({ cancel: vi.fn() }));
  const companion = () => document.querySelector<HTMLElement>(".test-path-companion");
  const step = (index: number) => document.getElementById(`path-${stages[index].id}`)!;

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    animate.mockClear();
    Element.prototype.animate = animate as unknown as Element["animate"];
    vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => { callback(0); return 1; });
    vi.stubGlobal("cancelAnimationFrame", () => undefined);
    vi.stubGlobal("IntersectionObserver", class { observe() {} unobserve() {} disconnect() {} });
    window.matchMedia = ((query: string) => ({ matches: query === RICH_MOTION_QUERY, addEventListener() {}, removeEventListener() {} })) as unknown as typeof window.matchMedia;
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    delete (window as { matchMedia?: unknown }).matchMedia;
  });

  it("walks the companion from the passed step to the new activity, then lets it rest", () => {
    writePathSnapshot(journey, encodeSkillPath("en", stages, before));
    renderMap();
    expect(step(7).dataset.arrival).toBe("walked");
    expect(step(8).dataset.arrival).toBe("unlocked");
    expect(document.querySelectorAll("[data-arrival]")).toHaveLength(2);
    expect(step(8).contains(companion())).toBe(true);
    expect(companion()?.dataset.pose).toBe("proud");
    expect(scrollIntoView).toHaveBeenCalledWith({ block: "center", behavior: "auto" });
    expect(animate).toHaveBeenCalledTimes(1);
    expect(animate.mock.calls[0]).toContainEqual(expect.objectContaining({ fill: "backwards", delay: 250, duration: 950 }));
    expect(readPathSnapshot(journey)).toBe(encodeSkillPath("en", stages, progress));
    act(() => { vi.advanceTimersByTime(PATH_ARRIVAL_MS); });
    expect(companion()?.dataset.pose).toBe("curious");
  });

  it("walks at most three roads and sparks only the activity that opened", () => {
    writePathSnapshot(journey, encodeSkillPath("en", stages, Object.fromEntries(stages.slice(0, 3).map((stage) => [stage.id, passed]))));
    renderMap();
    expect([...document.querySelectorAll<HTMLElement>("[data-arrival]")].map((item) => [item.id.slice(-2), item.dataset.arrival])).toEqual([["06", "walked"], ["07", "walked"], ["08", "walked"], ["09", "unlocked"]]);
    expect(animate.mock.calls[0]).toContainEqual(expect.objectContaining({ duration: 1450 }));
  });

  it("still brings the new activity into view, without the hop, when celebrations are off", () => {
    effectsStore.set({ ...effectsStore.get(), celebrations: false });
    writePathSnapshot(journey, encodeSkillPath("en", stages, before));
    renderMap();
    expect(document.querySelectorAll("[data-arrival]")).toHaveLength(0);
    expect(animate).not.toHaveBeenCalled();
    expect(scrollIntoView).toHaveBeenCalledWith({ block: "center", behavior: "auto" });
    expect(companion()?.dataset.pose).toBe("proud");
  });

  it("does nothing on a first visit or a repeat visit, and only remembers the route", () => {
    renderMap();
    expect(readPathSnapshot(journey)).toBe(encodeSkillPath("en", stages, progress));
    cleanup();
    renderMap();
    expect(document.querySelectorAll("[data-arrival]")).toHaveLength(0);
    expect(scrollIntoView).not.toHaveBeenCalled();
    expect(animate).not.toHaveBeenCalled();
    expect(companion()?.dataset.pose).toBe("curious");
  });
});
