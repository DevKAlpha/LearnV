import { describe, expect, it } from "vitest";
import { stagePool } from "../../domain/models/cycle";
import { acceptedAnswers, type ExerciseItem, type Help } from "../../domain/models/exercise";
import { normalizeTyped } from "../../domain/models/review-deck";
import { exerciseBanks, withExercises } from "./exercises";
import { conceptLabels } from "./exercises/concept-labels";
import { practiceTestTracks } from "./practice-tests";

/**
 * Authoring rules of the Phase 10 exercise banks (docs/LEARNING-METHOD.md):
 * minimums per stage, a Socratic ladder on every item that never gives the answer before the
 * explanation, short question rungs, and help in Spanish (plus English for English items).
 */
const banks = Object.entries(exerciseBanks).flatMap(([language, stages]) => Object.entries(stages).map(([stageId, bank]) => ({ language: language as "en" | "ko", stageId, bank })));
const ID = /^[\w:-]{1,120}$/u;

function helps(item: ExerciseItem): { where: string; help: Help }[] {
  const list = [{ where: "prompt", help: item.prompt }, ...item.ladder.rungs.map((rung, index) => ({ where: `rung ${index} (${rung.kind})`, help: rung.text }))];
  for (const [option, help] of Object.entries(item.ladder.byOption ?? {})) if (help) list.push({ where: `byOption ${option}`, help });
  if (item.kind === "choice" || item.kind === "listen-choice") item.options.forEach((option, index) => list.push({ where: `reason ${index}`, help: option.reason }));
  if (item.kind === "dialogue") for (const node of item.nodes) node.choices.forEach((choice, index) => list.push({ where: `${node.id} reply ${index}`, help: choice.reason }));
  item.why?.options.forEach((help, index) => list.push({ where: `why ${index}`, help }));
  return list;
}

/** Answers that must not appear in a hint: typed answers, the right option, the heard word. */
function answersOf(item: ExerciseItem): string[] {
  return acceptedAnswers(item).map(normalizeTyped).filter((answer) => answer.length >= 2);
}

function contains(text: string, answer: string, language: "en" | "ko"): boolean {
  const haystack = normalizeTyped(text);
  if (language === "ko") return haystack.includes(answer);
  const escaped = answer.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&");
  return new RegExp(`(?:^|[^\\p{L}\\p{N}'])${escaped}(?=$|[^\\p{L}\\p{N}'])`, "u").test(haystack);
}

describe("authored exercise banks", () => {
  it("cover waves A and B: every skill, stages 1–6, in both languages", () => {
    for (const language of ["en", "ko"] as const) {
      for (const skill of ["reading", "grammar", "vocabulary", "listening", "writing", "pronunciation"]) {
        for (let order = 1; order <= 6; order++) {
          expect(exerciseBanks[language][`${language}-${skill}-${String(order).padStart(2, "0")}`], `${language} ${skill} ${order}`).toBeDefined();
        }
      }
    }
  });

  it.each(banks)("$stageId meets the minimums: 12 items, 4 kinds, 3 concepts", ({ language, stageId, bank }) => {
    expect(bank.items.length).toBeGreaterThanOrEqual(12);
    expect(new Set(bank.items.map((item) => item.kind)).size).toBeGreaterThanOrEqual(4);
    const used = new Set(bank.items.flatMap((item) => item.concepts));
    expect(used.size).toBeGreaterThanOrEqual(3);
    expect([...used].sort()).toEqual(Object.keys(bank.concepts).sort());
    expect(new Set(bank.items.map((item) => item.id)).size).toBe(bank.items.length);
    for (const item of bank.items) {
      expect(item.id).toMatch(ID);
      expect(item.id.startsWith(`${stageId}-`)).toBe(true);
      expect(item.language).toBe(language);
      for (const concept of item.concepts) expect(concept).toMatch(new RegExp(`^${language}:[a-z0-9-]+$`, "u"));
    }
    expect(bank.review.status).toBe("automated");
  });

  it.each(banks)("$stageId has a ladder on every item that asks before it explains", ({ language, bank }) => {
    for (const item of bank.items) {
      const rungs = item.ladder.rungs;
      expect(rungs.at(-1)!.kind, item.id).toBe("explain");
      expect(rungs.filter((rung) => rung.kind === "explain"), item.id).toHaveLength(1);
      const questions = [...rungs.filter((rung) => rung.kind !== "explain").map((rung) => rung.text), ...Object.values(item.ladder.byOption ?? {}).filter((help): help is Help => Boolean(help))];
      for (const help of questions) {
        for (const text of Object.values(help)) {
          expect(text.trim().endsWith("?"), `${item.id}: "${text}" is not a question`).toBe(true);
          expect(text.length, `${item.id}: question too long`).toBeLessThanOrEqual(140);
          for (const answer of answersOf(item)) expect(contains(text, answer, language), `${item.id}: a hint gives away "${answer}"`).toBe(false);
        }
      }
      for (const text of Object.values(rungs.at(-1)!.text)) expect(text.length, `${item.id}: explanation too long`).toBeLessThanOrEqual(280);
    }
  });

  it.each(banks)("$stageId has help in Spanish, and in English for English items", ({ language, bank }) => {
    for (const item of bank.items) {
      for (const { where, help } of helps(item)) {
        expect(help.es?.trim(), `${item.id} ${where}: Spanish`).toBeTruthy();
        if (language === "en") expect(help.en?.trim(), `${item.id} ${where}: English`).toBeTruthy();
      }
    }
  });

  it.each(banks)("$stageId has well-formed items", ({ bank }) => {
    for (const item of bank.items) {
      if (item.kind === "choice" || item.kind === "listen-choice") {
        expect(item.options.length, item.id).toBeGreaterThanOrEqual(3);
        expect(item.options[item.answer], item.id).toBeDefined();
        expect(new Set(item.options.map((option) => option.text)).size, item.id).toBe(item.options.length);
      }
      if (item.kind === "cloze") expect(item.source, item.id).toContain("___");
      if (item.kind === "order") expect(item.tokens.length, item.id).toBeGreaterThanOrEqual(3);
      if (item.kind === "minimal-pair") expect(item.pair[0], item.id).not.toBe(item.pair[1]);
      if (item.kind === "match") expect(new Set(item.pairs.map(([, right]) => right)).size, item.id).toBe(item.pairs.length);
      if (item.kind === "spot-error") expect(item.tokens[item.errorIndex], item.id).toBeDefined();
      if (["cloze", "transform", "translate", "dictation"].includes(item.kind)) expect(acceptedAnswers(item).every((answer) => answer.trim()), item.id).toBe(true);
    }
  });

  it("runs every bank in its real stage, with listening input before the items", () => {
    for (const { language, stageId, bank } of banks) {
      const base = practiceTestTracks[language].stages.find((candidate) => candidate.id === stageId);
      expect(base, stageId).toBeDefined();
      const stage = withExercises(base!, bank);
      expect(stagePool(stage!, language)).toBe(bank.items);
      expect(stage!.review?.status).toBe("automated");
      expect(bank.items.every((item) => item.skill === stage!.skill), stageId).toBe(true);
      if (stage!.skill === "listening") {
        expect(stage!.input?.audio, stageId).toBeTruthy();
        expect(bank.task?.prompt, stageId).toBeTruthy();
      }
    }
  });
});

describe("concept labels (Phase 10.6)", () => {
  const used = new Set(banks.flatMap(({ bank }) => Object.keys(bank.concepts)));

  it("name every concept of the banks, and only those", () => {
    expect([...used].filter((concept) => !conceptLabels[concept])).toEqual([]);
    expect(Object.keys(conceptLabels).filter((concept) => !used.has(concept))).toEqual([]);
  });

  it("are short, in Spanish, and also in English for English concepts", () => {
    for (const [concept, label] of Object.entries(conceptLabels)) {
      expect.soft(label.es?.length ?? 0, concept).toBeGreaterThan(0);
      expect.soft(label.es?.length ?? 99, concept).toBeLessThanOrEqual(48);
      if (concept.startsWith("en:")) expect.soft(label.en?.length ?? 99, concept).toBeLessThanOrEqual(48);
    }
  });
});
