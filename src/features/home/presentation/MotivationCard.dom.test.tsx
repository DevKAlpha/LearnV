// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { reviewStore } from "@/application/controllers/useReviewDeck";
import { weeklyChallenge } from "@/domain/models/challenges";
import { emptyLearnerModel, recordCycle } from "@/domain/models/learner-model";
import { createLearningJourney } from "@/domain/models/learning-journey";
import { challengeStore } from "@/infrastructure/data/challenge-store";
import { learnerModelStore } from "@/infrastructure/data/learner-model-store";
import { missionStore } from "@/infrastructure/data/mission-store";
import { stickerStore } from "@/infrastructure/data/sticker-store";
import { motivationCopy } from "@/infrastructure/i18n/motivation-copy";
import { translations } from "@/infrastructure/i18n/translations";
import { MotivationCard } from "./MotivationCard";

vi.mock("@/application/i18n/I18nContext", () => ({ useI18n: () => ({ locale: "es", copy: translations.es }) }));
const earn = vi.hoisted(() => ({ spy: null as null | ReturnType<typeof vi.fn> }));
vi.mock("@/shared/effects/celebrate", async (load) => {
  const real = await load<typeof import("@/shared/effects/celebrate")>();
  earn.spy = vi.fn(real.earnStoredSticker);
  return { ...real, celebrate: vi.fn(() => Promise.resolve()), earnStoredSticker: earn.spy };
});

const copy = motivationCopy.es;
// Saturday 28 November 2026: the week runs from Monday 23 to Sunday 29; no festival is active.
const today = "2026-11-28";
const week = ["2026-11-23", "2026-11-24", "2026-11-25", "2026-11-26", "2026-11-27"];

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(`${today}T10:00:00`));
  localStorage.clear();
  // Enough evidence for any weekly challenge: five practice days, cycles, first-try answers, reviews and a mission.
  let model = emptyLearnerModel;
  for (const day of week) model = recordCycle(model, day, { cycles: 1, firstTry: 5, graded: 6, seconds: 300 });
  localStorage.setItem("learnv-learner-model-v1", JSON.stringify(model));
  localStorage.setItem("learnv-review-v1", JSON.stringify({ version: 1, cards: {}, days: Object.fromEntries(week.map((day) => [day, 8])), introduced: {} }));
  localStorage.setItem("learnv-missions-v1", JSON.stringify({ version: 1, stamps: { "en-email-office": "2026-11-25T10:00:00.000Z" } }));
  for (const store of [learnerModelStore, reviewStore, missionStore, challengeStore, stickerStore]) store.refresh();
});
afterEach(() => { cleanup(); vi.useRealTimers(); earn.spy?.mockClear(); });

describe("motivation card", () => {
  it("shows the companion and this week's challenge, records it once done and earns its sticker", () => {
    const journey = { ...createLearningJourney(new Date(`${today}T10:00:00`)), activeDates: week };
    const challenge = weeklyChallenge(today);
    const { rerender } = render(<MotivationCard journey={journey} planComplete={false} />);
    expect(screen.getByText(copy.challenges.weekly[challenge.metric](challenge.target))).toBeTruthy();
    expect(screen.getByText(copy.challenges.done)).toBeTruthy();
    expect(screen.getByText(copy.companion.messages["home-start"](0))).toBeTruthy();
    expect(Object.keys(challengeStore.refresh().weeks)).toEqual(["2026-11-23"]);
    expect(Object.keys(stickerStore.refresh().earned)).toEqual(["weekly-challenge"]);
    expect(earn.spy).toHaveBeenCalledTimes(1);

    // Rendering again records nothing new and does not celebrate twice.
    rerender(<MotivationCard journey={journey} planComplete />);
    expect(screen.getByText(copy.companion.messages["home-done"](0))).toBeTruthy();
    expect(earn.spy).toHaveBeenCalledTimes(1);
  });
});
