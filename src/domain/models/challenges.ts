import type { FestivalId, FestivalOccurrence } from "./cultural-calendar";
import type { DayStats } from "./learner-model";
import type { ChallengeStickerId } from "./milestones";
import { dayNumber, localDateKey } from "./learning-journey";

/**
 * Challenges (Phase 10.6). One weekly challenge, the same for everyone in a given week (chosen by
 * the week number), and a seasonal one while a Korean festival lasts. Progress comes only from
 * recorded evidence; rewards are stickers, unexpected and never taken away. No countdown pressure.
 */
export type ChallengeMetric = "practice-days" | "cycles" | "first-try" | "reviews" | "missions";
export type WeeklyChallengeDef = { id: string; metric: ChallengeMetric; target: number };

export const WEEKLY_CHALLENGES: readonly WeeklyChallengeDef[] = [
  { id: "days-4", metric: "practice-days", target: 4 },
  { id: "cycles-3", metric: "cycles", target: 3 },
  { id: "first-try-20", metric: "first-try", target: 20 },
  { id: "reviews-30", metric: "reviews", target: 30 },
  { id: "mission-1", metric: "missions", target: 1 },
  { id: "days-5", metric: "practice-days", target: 5 },
];

/** Practice in Korean during the festival: three practices (cycles, missions…), any skill. */
export const SEASONAL_TARGET = 3;

export type ChallengeEvidence = {
  /** Local days with practice (learning journey). */
  activeDates: readonly string[];
  /** Learner model daily totals. */
  days: Readonly<Record<string, DayStats>>;
  /** Spaced reviews per local day. */
  reviewDays: Readonly<Record<string, number>>;
  missionStamps: Readonly<Record<string, string>>;
  /** Practice events with their language (learning journey). */
  practices: readonly { language?: string; occurredAt?: string }[];
};

const shift = (day: string, days: number) => {
  const date = new Date(`${day}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
};

/** The Monday-to-Sunday week of a local day. Day 0 of `dayNumber` (1970-01-01) was a Thursday. */
export function weekOf(day: string): { key: string; start: string; end: string; index: number } {
  const number = dayNumber(day);
  const weekday = (number + 3) % 7;
  const start = shift(day, -weekday);
  return { key: start, start, end: shift(start, 6), index: Math.floor((number + 3) / 7) };
}

export function weeklyChallenge(day: string): WeeklyChallengeDef & { week: ReturnType<typeof weekOf> } {
  const week = weekOf(day);
  return { ...WEEKLY_CHALLENGES[week.index % WEEKLY_CHALLENGES.length]!, week };
}

const within = (day: string, start: string, end: string) => day >= start && day <= end;
const sum = <T>(entries: [string, T][], start: string, end: string, value: (item: T) => number) =>
  entries.filter(([day]) => within(day, start, end)).reduce((total, [, item]) => total + value(item), 0);

export function metricValue(metric: ChallengeMetric, evidence: ChallengeEvidence, start: string, end: string): number {
  switch (metric) {
    case "practice-days": return new Set(evidence.activeDates.filter((day) => within(day, start, end))).size;
    case "cycles": return sum(Object.entries(evidence.days), start, end, (stats) => stats.cycles);
    case "first-try": return sum(Object.entries(evidence.days), start, end, (stats) => stats.firstTry);
    case "reviews": return sum(Object.entries(evidence.reviewDays), start, end, (count) => count);
    case "missions": return Object.values(evidence.missionStamps).filter((at) => within(localDateKey(at), start, end)).length;
  }
}

export type ChallengeProgress = { value: number; target: number; done: boolean };

export function weeklyProgress(day: string, evidence: ChallengeEvidence): ReturnType<typeof weeklyChallenge> & ChallengeProgress {
  const challenge = weeklyChallenge(day);
  const value = metricValue(challenge.metric, evidence, challenge.week.start, challenge.week.end);
  return { ...challenge, value, done: value >= challenge.target };
}

/** The seasonal challenge while a festival is active: Korean practice during its days. */
export function seasonalProgress(occurrence: FestivalOccurrence | null, evidence: ChallengeEvidence): (ChallengeProgress & { festival: FestivalId; key: string; end: string }) | null {
  if (!occurrence) return null;
  const value = evidence.practices.filter((event) => event.language === "ko" && event.occurredAt && within(localDateKey(event.occurredAt), occurrence.start, occurrence.end)).length;
  return { festival: occurrence.id, key: `${occurrence.id}-${occurrence.date.slice(0, 4)}`, end: occurrence.end, value, target: SEASONAL_TARGET, done: value >= SEASONAL_TARGET };
}

/** `learnv-challenges-v1`: when each weekly (by week key) and seasonal challenge was completed. Synced. */
export type ChallengeState = { version: 1; weeks: Record<string, string>; seasons: Record<string, string> };
export const EMPTY_CHALLENGES: ChallengeState = { version: 1, weeks: {}, seasons: {} };

const KEY = /^[a-z0-9-]{1,40}$/u;
const ISO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z$/u;
const record = (value: unknown): Record<string, unknown> | null => (typeof value === "object" && value !== null && !Array.isArray(value) ? value as Record<string, unknown> : null);
const dates = (raw: unknown) => Object.fromEntries(Object.entries(record(raw) ?? {}).filter(([key, at]) => KEY.test(key) && typeof at === "string" && ISO.test(at))) as Record<string, string>;

export function normalizeChallenges(raw: unknown): ChallengeState {
  const source = record(raw);
  return source ? { version: 1, weeks: dates(source.weeks), seasons: dates(source.seasons) } : EMPTY_CHALLENGES;
}

/** Records a completion once; the first date is kept. */
export function recordChallenge(state: ChallengeState, kind: "weeks" | "seasons", key: string, at: Date): ChallengeState {
  if (state[kind][key] || !KEY.test(key)) return state;
  return { ...state, [kind]: { ...state[kind], [key]: at.toISOString() } };
}

/** Stickers the completed challenges have earned. */
export function challengeStickers(state: ChallengeState): ChallengeStickerId[] {
  const weeks = Object.keys(state.weeks).length;
  return [
    ...(weeks >= 1 ? ["weekly-challenge" as const] : []),
    ...(weeks >= 4 ? ["four-weeks" as const] : []),
    ...(Object.keys(state.seasons).length >= 1 ? ["season-challenge" as const] : []),
  ];
}
