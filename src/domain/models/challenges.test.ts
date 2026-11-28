import { describe, expect, it } from "vitest";
import { challengeStickers, EMPTY_CHALLENGES, metricValue, normalizeChallenges, recordChallenge, seasonalProgress, WEEKLY_CHALLENGES, weekOf, weeklyChallenge, weeklyProgress, type ChallengeEvidence } from "./challenges";

const empty: ChallengeEvidence = { activeDates: [], days: {}, reviewDays: {}, missionStamps: {}, practices: [] };
const stats = (cycles: number, firstTry: number) => ({ cycles, seconds: 600, firstTry, graded: firstTry + 2 });

describe("challenges", () => {
  it("runs from Monday to Sunday and picks the same challenge for the whole week", () => {
    // 2026-11-28 is a Saturday.
    expect(weekOf("2026-11-28")).toMatchObject({ key: "2026-11-23", start: "2026-11-23", end: "2026-11-29" });
    expect(weekOf("2026-11-23").key).toBe("2026-11-23");
    expect(weekOf("2026-11-30").key).toBe("2026-11-30");
    expect(weeklyChallenge("2026-11-23").id).toBe(weeklyChallenge("2026-11-29").id);
    const monday = (weeks: number) => new Date(Date.UTC(2026, 10, 2 + 7 * weeks)).toISOString().slice(0, 10);
    const sixWeeks = Array.from({ length: 6 }, (_, index) => weeklyChallenge(monday(index)).id);
    expect(new Set(sixWeeks).size).toBe(WEEKLY_CHALLENGES.length);
  });

  it("counts only evidence inside the week", () => {
    const evidence: ChallengeEvidence = {
      activeDates: ["2026-11-22", "2026-11-23", "2026-11-25", "2026-11-25"],
      days: { "2026-11-22": stats(4, 9), "2026-11-24": stats(2, 6), "2026-11-28": stats(1, 5) },
      reviewDays: { "2026-11-23": 12, "2026-11-30": 40 },
      missionStamps: { "en-email-office": "2026-11-26T10:00:00.000Z", "ko-notice-dorm": "2026-11-10T10:00:00.000Z" },
      practices: [],
    };
    expect(metricValue("practice-days", evidence, "2026-11-23", "2026-11-29")).toBe(2);
    expect(metricValue("cycles", evidence, "2026-11-23", "2026-11-29")).toBe(3);
    expect(metricValue("first-try", evidence, "2026-11-23", "2026-11-29")).toBe(11);
    expect(metricValue("reviews", evidence, "2026-11-23", "2026-11-29")).toBe(12);
    expect(metricValue("missions", evidence, "2026-11-23", "2026-11-29")).toBe(1);
    expect(weeklyProgress("2026-11-28", empty)).toMatchObject({ value: 0, done: false });
  });

  it("has a seasonal challenge only while a festival lasts, from Korean practice", () => {
    const chuseok = { id: "chuseok" as const, date: "2026-09-25", start: "2026-09-23", end: "2026-09-27" };
    const practices = [
      { language: "ko", occurredAt: "2026-09-23T10:00:00.000Z" }, { language: "en", occurredAt: "2026-09-24T10:00:00.000Z" },
      { language: "ko", occurredAt: "2026-09-26T10:00:00.000Z" }, { language: "ko", occurredAt: "2026-09-30T10:00:00.000Z" },
    ];
    expect(seasonalProgress(null, empty)).toBeNull();
    expect(seasonalProgress(chuseok, { ...empty, practices })).toEqual({ festival: "chuseok", key: "chuseok-2026", end: "2026-09-27", value: 2, target: 3, done: false });
  });

  it("records each completion once and earns stickers, never takes them away", () => {
    const at = new Date("2026-11-28T10:00:00.000Z");
    let state = recordChallenge(EMPTY_CHALLENGES, "weeks", "2026-11-23", at);
    expect(recordChallenge(state, "weeks", "2026-11-23", new Date("2026-11-29T10:00:00.000Z"))).toBe(state);
    expect(challengeStickers(state)).toEqual(["weekly-challenge"]);
    for (const week of ["2026-11-02", "2026-11-09", "2026-11-16"]) state = recordChallenge(state, "weeks", week, at);
    state = recordChallenge(state, "seasons", "chuseok-2026", at);
    expect(challengeStickers(state)).toEqual(["weekly-challenge", "four-weeks", "season-challenge"]);
    expect(normalizeChallenges(JSON.parse(JSON.stringify(state)))).toEqual(state);
    expect(normalizeChallenges({ weeks: { "Bad Key": at.toISOString(), "2026-11-23": "soon" } })).toEqual(EMPTY_CHALLENGES);
  });
});
