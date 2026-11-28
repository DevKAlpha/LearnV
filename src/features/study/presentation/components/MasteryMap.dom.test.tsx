// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { languageTestProgressStore } from "@/application/controllers/useLanguageTestProgress";
import { emptyLearnerModel, recordAnswer, reviewConcepts, type LearnerModel } from "@/domain/models/learner-model";
import { loadExerciseBanks } from "@/infrastructure/data/exercises/load";
import { learnerModelStore } from "@/infrastructure/data/learner-model-store";
import { motivationCopy } from "@/infrastructure/i18n/motivation-copy";
import { translations } from "@/infrastructure/i18n/translations";
import { MasteryMap } from "./MasteryMap";

vi.mock("@/application/i18n/I18nContext", () => ({ useI18n: () => ({ locale: "es", copy: translations.es }) }));

const copy = motivationCopy.es.mastery;
const long = new Date(Date.now() - 120 * 86_400_000);
const item = (concept: string) => ({ id: `${concept.replace(":", "-")}-1`, concepts: [concept], level: 1 as const, kind: "cloze" as const });
const passed = { attempts: 1, bestScore: 90, lastScore: 90, passed: true, lastCompletedAt: long.toISOString() };

beforeAll(async () => { await loadExerciseBanks("en"); });
beforeEach(() => {
  localStorage.clear();
  // Two grammar stages passed: en-grammar-03 is open; "a or an" was practised long ago and fades.
  localStorage.setItem("learnv-language-tests-v1", JSON.stringify({ en: { "en-grammar-01": passed, "en-grammar-02": passed }, ko: {} }));
  let model: LearnerModel = emptyLearnerModel;
  for (let index = 0; index < 4; index++) model = recordAnswer(model, item("en:a-an"), 1, long);
  model = reviewConcepts(model, { "en:a-an": 3 }, long);
  localStorage.setItem("learnv-learner-model-v1", JSON.stringify(model));
  learnerModelStore.refresh();
  languageTestProgressStore.refresh();
});
afterEach(cleanup);

describe("mastery map", () => {
  it("lists concepts by skill as text, with their evidence, and links the fading review", () => {
    render(<MemoryRouter><MasteryMap language="en" /></MemoryRouter>);
    const map = screen.getByRole("region", { name: copy.title(copy.languages.en) });
    const grammar = within(map).getByText((_, element) => element?.getAttribute("data-mastery-skill") === "grammar");
    const row = within(grammar).getByRole("row", { name: /a o an/ });
    expect(row.getAttribute("data-mastery-state")).toBe("fading");
    expect(within(row).getByText(copy.states.fading)).toBeTruthy();
    expect(within(row).getByText(new RegExp(`${copy.firstTry(4, 4)}.*${copy.evidence.low}`))).toBeTruthy();
    // Concepts of the next open stage are listed as "next", not yet practised.
    expect(within(grammar).getByRole("row", { name: /the para algo concreto/ }).getAttribute("data-mastery-state")).toBe("next");
    // Concepts of locked stages are not listed yet.
    expect(within(grammar).queryByRole("row", { name: /Nombres incontables/ })).toBeNull();
    expect(within(map).getByRole("link", { name: copy.review(1) }).getAttribute("href")).toBe("/tests/en/en-grammar-03?focus=fading");
  });
});
