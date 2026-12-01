// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { intentionReminder } from "@/application/controllers/reminder-intention";
import { studyPlanStore } from "@/infrastructure/data/study-plan-store";
import { intentionCopy } from "@/infrastructure/i18n/intention-copy";
import { translations } from "@/infrastructure/i18n/translations";
import { StudyIntention } from "./StudyIntention";
import { scopedStorageKey } from "@/infrastructure/config/app-scope";

vi.mock("@/application/i18n/I18nContext", () => ({ useI18n: () => ({ locale: "es", copy: translations.es }) }));

const copy = intentionCopy.es;
const stored = () => JSON.parse(localStorage.getItem(scopedStorageKey("learnv-study-plan-v1")) ?? "{}") as Record<string, unknown>;
beforeEach(() => { localStorage.clear(); studyPlanStore.refresh(); });
afterEach(cleanup);

describe("study intention", () => {
  it("is chosen with chips, saved without free text and repeated by the reminder", () => {
    render(<StudyIntention />);
    expect(screen.getByText(copy.prompt)).toBeTruthy();
    expect(intentionReminder("es")).toBeNull();
    // Folded until asked for, so the plan stays short.
    expect(screen.queryByRole("radio", { name: copy.whenChips.morning })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: copy.choose }));

    fireEvent.click(screen.getByRole("radio", { name: copy.whenChips["after-class"] }));
    fireEvent.click(screen.getByRole("radio", { name: copy.whereChips.library }));
    expect(stored()).toMatchObject({ when: "after-class", where: "library", goal: 10 });
    const sentence = copy.sentence(copy.whenChips["after-class"], copy.whereChips.library, 10);
    expect(screen.getByText(sentence)).toBeTruthy();
    expect(screen.getByRole("button", { name: copy.edit }).getAttribute("aria-expanded")).toBe("true");
    expect(intentionReminder("es")).toBe(copy.reminder(copy.whenChips["after-class"], copy.whereChips.library, 10));

    fireEvent.click(screen.getByRole("button", { name: copy.clear }));
    expect(stored()).toMatchObject({ when: null, where: null });
    expect(screen.getByText(copy.prompt)).toBeTruthy();
  });
});
