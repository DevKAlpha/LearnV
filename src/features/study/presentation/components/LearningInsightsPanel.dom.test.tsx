// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { emptyLearnerModel, recordCycle } from "@/domain/models/learner-model";
import { learnerModelStore } from "@/infrastructure/data/learner-model-store";
import { learningInsightsCopy } from "@/infrastructure/i18n/learning-insights-copy";
import { translations } from "@/infrastructure/i18n/translations";
import { LearningInsightsPanel } from "./LearningInsightsPanel";
import { scopedStorageKey } from "@/infrastructure/config/app-scope";

vi.mock("@/application/i18n/I18nContext", () => ({ useI18n: () => ({ locale: "es", copy: translations.es }) }));
const copy = learningInsightsCopy.es;

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-11-28T10:00:00"));
  localStorage.clear();
  let model = emptyLearnerModel;
  model = recordCycle(model, "2026-11-24", { cycles: 2, firstTry: 8, graded: 10, hinted: 2, sure: 6, sureRight: 3, unsure: 2, unsureRight: 1, delayed: 4, delayedKept: 3 });
  model = recordCycle(model, "2026-11-17", { cycles: 1, firstTry: 3, graded: 6, hinted: 3 });
  localStorage.setItem(scopedStorageKey("learnv-learner-model-v1"), JSON.stringify(model));
  learnerModelStore.refresh();
});
afterEach(() => { cleanup(); vi.useRealTimers(); });

describe("how you learn panel (Phase 10.9)", () => {
  it("shows six weeks as a table and reads hints, retention and calibration as text", () => {
    render(<LearningInsightsPanel dailySeconds={{ "2026-11-24": 1_200 }} />);
    const panel = screen.getByRole("region", { name: copy.title });
    const rows = within(panel).getAllByRole("row").slice(1);
    expect(rows).toHaveLength(6);
    expect(within(rows.at(-1)!).getAllByRole("cell").map((cell) => cell.textContent)).toEqual(["2", "20", "80 %", "20 %"]);
    expect(within(panel).getByText(copy.hints(20, 50))).toBeTruthy();
    expect(within(panel).getByText(copy.retention(3, 4, 75))).toBeTruthy();
    expect(within(panel).getByText(copy.calibration(50, 50))).toBeTruthy();
    // Sure only half the time right: the panel says so, without blame.
    expect(within(panel).getByText(copy.overconfident)).toBeTruthy();
    expect(within(panel).getByText(copy.lowEvidence)).toBeTruthy();
  });

  it("says what is missing instead of showing empty numbers", () => {
    localStorage.clear();
    learnerModelStore.refresh();
    render(<LearningInsightsPanel dailySeconds={{}} />);
    expect(screen.getByText(copy.noRetention)).toBeTruthy();
    expect(screen.getByText(copy.noCalibration)).toBeTruthy();
    expect(screen.getByText(copy.hints(null, null))).toBeTruthy();
  });
});
