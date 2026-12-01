// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { missionDraftStore, missionStore } from "@/infrastructure/data/mission-store";
import { missions } from "@/infrastructure/data/missions";
import { motivationCopy } from "@/infrastructure/i18n/motivation-copy";
import { translations } from "@/infrastructure/i18n/translations";
import { MissionsPage } from "./MissionsPage";
import { scopedStorageKey } from "@/infrastructure/config/app-scope";

vi.mock("@/application/i18n/I18nContext", () => ({ useI18n: () => ({ locale: "es", copy: translations.es }) }));
const celebrate = vi.hoisted(() => vi.fn(() => Promise.resolve()));
vi.mock("@/shared/effects/celebrate", () => ({ celebrate }));
const track = vi.hoisted(() => vi.fn());
vi.mock("@/application/controllers/learningJourneyEvents", () => ({ trackLearning: track }));

const copy = motivationCopy.es.missions;
const notice = missions.find((mission) => mission.id === "en-notice-library")!;
const open = (path: string) => render(<MemoryRouter initialEntries={[path]}><Routes><Route path="/study/missions" element={<MissionsPage />} /><Route path="/study/missions/:missionId" element={<MissionsPage />} /></Routes></MemoryRouter>);
const stored = () => JSON.parse(localStorage.getItem(scopedStorageKey("learnv-missions-v1")) ?? "{}") as { stamps?: Record<string, string> };

beforeEach(() => { localStorage.clear(); missionStore.refresh(); missionDraftStore.refresh(); });
afterEach(() => { cleanup(); celebrate.mockClear(); track.mockClear(); });

describe("missions page", () => {
  it("lists six missions per language with their state", () => {
    open("/study/missions");
    expect(screen.getByText(copy.count(0, 12))).toBeTruthy();
    for (const language of ["en", "ko"] as const) {
      const section = screen.getByRole("region", { name: copy.languages[language] });
      expect(within(section).getAllByRole("link")).toHaveLength(6);
    }
  });

  it("guides failed checks with questions, then stamps the mission once every check passes", () => {
    open("/study/missions/en-notice-library");
    const text = screen.getByRole("textbox", { name: copy.write });
    fireEvent.change(text, { target: { value: "hey, wanna know the hours" } });
    fireEvent.click(screen.getByRole("button", { name: copy.check }));
    const results = screen.getByRole("status");
    expect(within(results).getByText(copy.hints.comprehension)).toBeTruthy();
    expect(within(results).getByText(copy.hints.greeting)).toBeTruthy();
    expect(within(results).getByText(copy.hints.lengthShort)).toBeTruthy();
    expect(stored().stamps).toBeUndefined();
    // The model is shown after the first attempt.
    expect(screen.getByText(copy.model)).toBeTruthy();

    for (const question of notice.questions!) fireEvent.click(screen.getByRole("radio", { name: question.options[question.answer] }));
    fireEvent.change(text, { target: { value: notice.model } });
    fireEvent.click(screen.getByRole("button", { name: copy.check }));
    expect(screen.getByText(copy.complete)).toBeTruthy();
    expect(Object.keys(stored().stamps ?? {})).toEqual(["en-notice-library"]);
    expect(celebrate).toHaveBeenCalledTimes(1);
    expect(track).toHaveBeenCalledWith(expect.objectContaining({ itemId: "mission-en-notice-library", skill: "writing", passed: true }));
    // Checking again keeps the first stamp and does not celebrate twice.
    fireEvent.click(screen.getByRole("button", { name: copy.check }));
    expect(celebrate).toHaveBeenCalledTimes(1);
  });

  it("says when a mission does not exist", () => {
    open("/study/missions/nope");
    expect(screen.getByRole("status").textContent).toBe(copy.notFound);
  });
});
