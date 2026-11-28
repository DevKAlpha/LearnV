import type { Help } from "./exercise";
import type { TestLanguage } from "./language-test";

/**
 * Real-use missions (Phase 10.6, docs/LEARNING-METHOD.md: task-based learning). The learner writes
 * a real text — a message to a university, a self-introduction, the description of an
 * illustration, a reply to a notice — and the mission is complete only when deterministic checks
 * pass. A failed check gets a guiding question, never the fix. The model answer is shown after the
 * first attempt. The reward is a dated stamp.
 */
export type MissionKind = "message" | "introduce" | "describe" | "notice";
export type MissionCheckId = "comprehension" | "length" | "greeting" | "closing" | "question" | "chunks" | "register";

export type MissionCheck =
  | { id: "length"; min: number; max: number; unit: "words" | "characters" }
  /** One of the phrases near the start of the text. */
  | { id: "greeting"; any: string[] }
  /** One of the phrases near the end of the text. */
  | { id: "closing"; any: string[] }
  | { id: "question" }
  /** At least `min` of the chunks. The list is part of the brief: it is not an answer. */
  | { id: "chunks"; chunks: string[]; min: number }
  /** None of `avoid` (informal words); with `require`, at least one of them (a polite ending). */
  | { id: "register"; avoid?: string[]; require?: string[] };

export type MissionQuestion = { prompt: Help; options: string[]; answer: number; hint: Help };

export type Mission = {
  id: string;
  language: TestLanguage;
  kind: MissionKind;
  title: Help;
  brief: Help;
  /** An illustration to describe (storybook scene name). */
  scene?: string;
  /** What the illustration shows, in the help language: its text alternative. */
  sceneAlt?: Help;
  /** A notice to read first, in the target language. */
  notice?: string;
  /** Comprehension questions about the notice; all must be right. */
  questions?: MissionQuestion[];
  checks: MissionCheck[];
  /** Guiding questions for this mission's failed checks; the generic ones cover the rest. */
  hints?: Partial<Record<MissionCheckId, Help>>;
  /** A model answer, shown after the first attempt. */
  model: string;
};

export type CheckResult = {
  id: MissionCheckId;
  passed: boolean;
  /** Length checks: the measured length and whether it fell short or ran over. */
  length?: { value: number; unit: "words" | "characters"; short: boolean };
  /** Chunk checks: how many were used and how many are needed. */
  chunks?: { used: number; needed: number };
};

const lower = (text: string) => text.toLocaleLowerCase("en").replace(/[’‘]/gu, "'");
const words = (text: string) => text.trim().split(/\s+/u).filter(Boolean).length;
const characters = (text: string) => text.replace(/\s+/gu, "").length;
/** English matches whole words; Korean matches inside words (particles and endings attach). */
function includes(text: string, phrase: string, language: TestLanguage): boolean {
  const haystack = lower(text);
  const needle = lower(phrase.trim());
  if (!needle) return false;
  if (language === "ko") return haystack.includes(needle);
  const escaped = needle.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&");
  return new RegExp(`(?:^|[^\\p{L}\\p{N}'])${escaped}(?=$|[^\\p{L}\\p{N}'])`, "u").test(haystack);
}

/** Opening and closing zones: the first and last fifth of the text, at least 60 characters. */
const zone = (text: string, where: "start" | "end") => {
  const size = Math.max(60, Math.ceil(text.length / 5));
  return where === "start" ? text.slice(0, size) : text.slice(-size);
};

export function runCheck(check: MissionCheck, text: string, language: TestLanguage): CheckResult {
  const trimmed = text.trim();
  switch (check.id) {
    case "length": {
      const value = check.unit === "words" ? words(trimmed) : characters(trimmed);
      return { id: "length", passed: value >= check.min && value <= check.max, length: { value, unit: check.unit, short: value < check.min } };
    }
    case "greeting": return { id: "greeting", passed: check.any.some((phrase) => includes(zone(trimmed, "start"), phrase, language)) };
    case "closing": return { id: "closing", passed: check.any.some((phrase) => includes(zone(trimmed, "end"), phrase, language)) };
    case "question": return { id: "question", passed: /[?？]/u.test(trimmed) };
    case "chunks": {
      const used = check.chunks.filter((chunk) => includes(trimmed, chunk, language)).length;
      return { id: "chunks", passed: used >= check.min, chunks: { used, needed: check.min } };
    }
    case "register": {
      const informal = (check.avoid ?? []).some((phrase) => includes(trimmed, phrase, language));
      const polite = !check.require?.length || check.require.some((phrase) => includes(trimmed, phrase, language));
      return { id: "register", passed: !informal && polite };
    }
  }
}

/**
 * Every check of a mission on a draft, in order; comprehension first for notice missions.
 * Complete only when all pass.
 */
export function checkMission(mission: Mission, text: string, answers: readonly (number | null)[] = []): { results: CheckResult[]; complete: boolean } {
  const results: CheckResult[] = [];
  if (mission.questions?.length) {
    results.push({ id: "comprehension", passed: mission.questions.every((question, index) => answers[index] === question.answer) });
  }
  for (const check of mission.checks) results.push(runCheck(check, text, mission.language));
  return { results, complete: text.trim().length > 0 && results.every((result) => result.passed) };
}

/** `learnv-missions-v1`: the stamp of each completed mission (first completion date). Synced. */
export type MissionState = { version: 1; stamps: Record<string, string> };
export const EMPTY_MISSIONS: MissionState = { version: 1, stamps: {} };

/** `learnv-mission-drafts-v1`: the learner's texts. Free text: it stays on the device by default. */
export type MissionDrafts = { version: 1; drafts: Record<string, { text: string; updatedAt: string }> };
export const EMPTY_MISSION_DRAFTS: MissionDrafts = { version: 1, drafts: {} };
export const MAX_MISSION_DRAFT = 3_000;

const ID = /^[a-z0-9-]{1,60}$/u;
const ISO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z$/u;
const record = (value: unknown): Record<string, unknown> | null => (typeof value === "object" && value !== null && !Array.isArray(value) ? value as Record<string, unknown> : null);

export function normalizeMissions(raw: unknown): MissionState {
  const stamps = record(record(raw)?.stamps);
  if (!stamps) return EMPTY_MISSIONS;
  const result: Record<string, string> = {};
  for (const [id, date] of Object.entries(stamps)) if (ID.test(id) && typeof date === "string" && ISO.test(date)) result[id] = date;
  return { version: 1, stamps: result };
}

/** Stamps a mission once: the first completion date is kept. */
export function stampMission(state: MissionState, id: string, at: Date): MissionState {
  if (state.stamps[id] || !ID.test(id)) return state;
  return { version: 1, stamps: { ...state.stamps, [id]: at.toISOString() } };
}

export function normalizeMissionDrafts(raw: unknown): MissionDrafts {
  const drafts = record(record(raw)?.drafts);
  if (!drafts) return EMPTY_MISSION_DRAFTS;
  const result: MissionDrafts["drafts"] = {};
  for (const [id, value] of Object.entries(drafts)) {
    const draft = record(value);
    if (!ID.test(id) || !draft || typeof draft.text !== "string" || typeof draft.updatedAt !== "string" || !ISO.test(draft.updatedAt)) continue;
    result[id] = { text: draft.text.slice(0, MAX_MISSION_DRAFT), updatedAt: draft.updatedAt };
  }
  return { version: 1, drafts: result };
}

export function saveMissionDraft(state: MissionDrafts, id: string, text: string, at: Date): MissionDrafts {
  const value = text.slice(0, MAX_MISSION_DRAFT);
  if (state.drafts[id]?.text === value) return state;
  return { version: 1, drafts: { ...state.drafts, [id]: { text: value, updatedAt: at.toISOString() } } };
}
