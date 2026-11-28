import type { SpeechAnalysis } from "./speech-feedback";
import type { WritingAnalysis, WritingCheckId } from "./writing-feedback";

/**
 * The offline Socratic ladder for productions (story 63, docs/LEARNING-METHOD.md): each writing
 * check and each speech signal maps to guiding questions on three levels, as in the item ladders:
 * an open question, then help to locate the problem, then a hint about the rule, still a question.
 * It works without an account or a connection, and is what the learner keeps when the AI tutor is
 * unavailable. Like `createAdaptiveInterviewFollowUp`, it can quote the learner's own words, never
 * a corrected version.
 */
export type LadderFocus = WritingCheckId | "keywords" | "fillers" | "pace" | "chunks" | "reflection";
export const LADDER_LEVELS = ["open", "locate", "rule"] as const;
export type LadderLevel = (typeof LADDER_LEVELS)[number];
export type LadderStep = {
  focus: LadderFocus;
  level: LadderLevel;
  /** The learner's own words the question can quote (repeated words, informal forms, fillers). */
  items?: string[];
};

/**
 * Which weak point comes first: the task itself (length, register, required grammar and format
 * parts), then organisation, then style. A missing check comes before one that only warns.
 */
const WRITING_PRIORITY: readonly WritingCheckId[] = [
  "length", "register", "grammar", "position", "overview", "data", "conclusion",
  "paragraphs", "connectors", "sentences", "repetition", "variety",
];

const ladder = (focus: LadderFocus, items?: string[]): LadderStep[] =>
  LADDER_LEVELS.map((level) => ({ focus, level, ...(items?.length ? { items: items.slice(0, 3) } : {}) }));

/** Steps for the weakest writing point, or a single reflective question when every check passes. */
export function writingLadder(analysis: WritingAnalysis, missingChunks: readonly string[] = []): LadderStep[] {
  const rank = (id: WritingCheckId) => WRITING_PRIORITY.indexOf(id);
  const weak = analysis.checks
    .filter((check) => check.status !== "ok")
    .sort((a, b) => (a.status === b.status ? 0 : a.status === "missing" ? -1 : 1) || rank(a.id) - rank(b.id))[0];
  if (weak) return ladder(weak.id, weak.id === "repetition" || weak.id === "register" ? weak.items : undefined);
  if (missingChunks.length) return ladder("chunks");
  return [{ focus: "reflection", level: "open" }];
}

/**
 * Steps for a spoken answer: missing key ideas first (content), then fillers, then pace. A share
 * of key words under half is what the practice cycle also treats as not enough evidence.
 */
export function speechLadder(analysis: SpeechAnalysis): LadderStep[] {
  if (analysis.keywords.length && analysis.saidKeywords.length / analysis.keywords.length < 0.5) return ladder("keywords");
  if (analysis.fillerCount >= 3) return ladder("fillers", analysis.fillers);
  if (analysis.pace !== "ok") return ladder("pace");
  return [{ focus: "reflection", level: "open" }];
}
