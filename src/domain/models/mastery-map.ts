import type { StageProgress, TestSkill } from "./language-test";
import { conceptRetrievability, conceptState, type LearnerModel } from "./learner-model";

/**
 * The mastery map (Phase 10.6, docs/LEARNING-METHOD.md): every concept the learner has met, by
 * skill, with an honest state and the evidence behind it.
 *
 * - mastered: 8 of the last 10 answers right first time (6 answers or more) and R ≥ 0.9;
 * - fading: recall below 0.8;
 * - learning: the rest of what has been practised;
 * - next: concepts of the next open stage of each skill, not met yet.
 *
 * Concepts of stages further ahead are not listed: they are not reachable yet.
 */
export type MasteryState = "mastered" | "fading" | "learning" | "next";
export type MasteryEvidence = "low" | "medium" | "high";

export type MasteryEntry = {
  concept: string;
  /** The first stage, in path order, that trains this concept. */
  stageId: string;
  state: MasteryState;
  /** First-try answers among the last (up to ten) answers. */
  firstTry: number;
  answers: number;
  /** Whole days since the concept was last practised; null when never. */
  daysAgo: number | null;
  /** Current recall (0–1) when the concept has been reviewed; null otherwise. */
  recall: number | null;
  evidence: MasteryEvidence;
};

export type SkillMastery = {
  skill: TestSkill;
  entries: MasteryEntry[];
  counts: Record<MasteryState, number>;
};

export type MasteryStage = { id: string; skill: TestSkill; order: number; concepts: readonly string[] };

const DAY_MS = 86_400_000;
const STATES: readonly MasteryState[] = ["mastered", "fading", "learning", "next"];

/** Little evidence below 6 answers, solid from 20: the map says so instead of guessing. */
export function evidenceLevel(answers: number): MasteryEvidence {
  return answers < 6 ? "low" : answers < 20 ? "medium" : "high";
}

export function masteryMap(input: {
  /** Stages of one language, any order; `order` sorts them within each skill. */
  stages: readonly MasteryStage[];
  progress: Readonly<Record<string, StageProgress>>;
  isUnlocked: (stageId: string) => boolean;
  model: LearnerModel;
  now: Date;
}): SkillMastery[] {
  const { model, now } = input;
  const skills = [...new Set(input.stages.map((stage) => stage.skill))];
  return skills.map((skill) => {
    const stages = input.stages.filter((stage) => stage.skill === skill).sort((a, b) => a.order - b.order);
    const next = stages.find((stage) => input.progress[stage.id]?.passed !== true && input.isUnlocked(stage.id));
    const entries: MasteryEntry[] = [];
    const seen = new Set<string>();
    for (const stage of stages) {
      for (const concept of stage.concepts) {
        if (seen.has(concept)) continue;
        seen.add(concept);
        const trace = model.concepts[concept];
        const state = conceptState(trace, now);
        if (state === "new" && stage !== next) continue;
        const recent = trace?.recent ?? "";
        entries.push({
          concept,
          stageId: stage.id,
          state: state === "new" ? "next" : state,
          firstTry: [...recent].filter((answer) => answer === "1").length,
          answers: recent.length,
          daysAgo: trace ? Math.max(0, Math.floor((now.getTime() - Date.parse(trace.lastSeen)) / DAY_MS)) : null,
          recall: trace ? conceptRetrievability(trace, now) : null,
          evidence: evidenceLevel(trace?.n ?? 0),
        });
      }
    }
    const counts = Object.fromEntries(STATES.map((state) => [state, entries.filter((entry) => entry.state === state).length])) as Record<MasteryState, number>;
    return { skill, entries, counts };
  });
}

/**
 * Where "review what is fading" goes: the stage holding the most fading concepts (the most faded
 * one breaks ties), so its focused cycle can practise several of them. Only open stages count (a
 * cycle of a locked stage would not start). Null when nothing fades there.
 */
export function fadingReviewStage(map: readonly SkillMastery[], isUnlocked: (stageId: string) => boolean = () => true): { stageId: string; concepts: string[] } | null {
  const fading = map.flatMap((skill) => skill.entries).filter((entry) => entry.state === "fading" && isUnlocked(entry.stageId));
  if (!fading.length) return null;
  const byStage = new Map<string, MasteryEntry[]>();
  for (const entry of fading) byStage.set(entry.stageId, [...(byStage.get(entry.stageId) ?? []), entry]);
  const weakest = (entries: MasteryEntry[]) => Math.min(...entries.map((entry) => entry.recall ?? 1));
  const [stageId, entries] = [...byStage.entries()].sort((a, b) => b[1].length - a[1].length || weakest(a[1]) - weakest(b[1]))[0]!;
  return { stageId, concepts: entries.map((entry) => entry.concept) };
}
