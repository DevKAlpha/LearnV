import { weekOf } from "./challenges";
import type { DayStats, LearnerModel } from "./learner-model";

/**
 * "How you learn" (Phase 10.9): a local view of how the learner is learning, from the learner
 * model's daily totals and the journey's active time. Nothing leaves the device: it is computed
 * where it is shown. Definitions (docs/QA-PHASE-10.md, 10.0):
 * - first time: items right with no hint, out of the items answered, per week;
 * - hints: items solved with a rung of the ladder (a hint or the explanation);
 * - delayed retention: concept reviews six days or more after the previous one that held;
 * - calibration: how often a "sure" (and an "unsure") answer was right first time;
 * - practice time: the journey's active seconds.
 */
export type InsightWeek = { start: string; cycles: number; minutes: number; graded: number; firstTry: number; hinted: number };
export type Ratio = { part: number; total: number };
export type LearningInsights = {
  /** The last six weeks, oldest first; the last one is this week. */
  weeks: InsightWeek[];
  hints: { thisWeek: Ratio; previous: Ratio };
  retention: Ratio;
  calibration: { sure: Ratio; unsure: Ratio };
  answers: number;
  evidence: "low" | "medium" | "high";
};

export const INSIGHT_WEEKS = 6;

const shift = (day: string, days: number) => {
  const date = new Date(`${day}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
};
const field = (stats: DayStats, key: keyof DayStats) => stats[key] ?? 0;

export function learningInsights(model: Pick<LearnerModel, "days">, dailySeconds: Readonly<Record<string, number>>, today: string): LearningInsights {
  const days = Object.entries(model.days);
  const thisWeek = weekOf(today).start;
  const weeks = Array.from({ length: INSIGHT_WEEKS }, (_, index) => {
    const start = shift(thisWeek, -7 * (INSIGHT_WEEKS - 1 - index));
    const end = shift(start, 6);
    const inside = days.filter(([day]) => day >= start && day <= end).map(([, stats]) => stats);
    const sum = (key: keyof DayStats) => inside.reduce((total, stats) => total + field(stats, key), 0);
    const seconds = Object.entries(dailySeconds).filter(([day]) => day >= start && day <= end).reduce((total, [, value]) => total + value, 0);
    return { start, cycles: sum("cycles"), minutes: Math.round(seconds / 60), graded: sum("graded"), firstTry: sum("firstTry"), hinted: sum("hinted") };
  });
  const all = (key: keyof DayStats) => days.reduce((total, [, stats]) => total + field(stats, key), 0);
  const [previous, current] = weeks.slice(-2) as [InsightWeek, InsightWeek];
  const answers = all("graded");
  return {
    weeks,
    hints: { thisWeek: { part: current.hinted, total: current.graded }, previous: { part: previous.hinted, total: previous.graded } },
    retention: { part: all("delayedKept"), total: all("delayed") },
    calibration: { sure: { part: all("sureRight"), total: all("sure") }, unsure: { part: all("unsureRight"), total: all("unsure") } },
    answers,
    evidence: answers < 30 ? "low" : answers < 150 ? "medium" : "high",
  };
}

/** A ratio as a whole percentage, or null when there is nothing to divide. */
export const percent = (ratio: Ratio): number | null => ratio.total > 0 ? Math.round((ratio.part / ratio.total) * 100) : null;
