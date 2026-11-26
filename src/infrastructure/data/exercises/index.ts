import type { TestLanguage, TestStage } from "../../../domain/models/language-test";
import type { StageExercises } from "./build";
import enListening01 from "./en/listening-01";
import enListening02 from "./en/listening-02";
import enListening03 from "./en/listening-03";
import enListening04 from "./en/listening-04";
import enListening05 from "./en/listening-05";
import enListening06 from "./en/listening-06";
import enWriting01 from "./en/writing-01";
import enWriting02 from "./en/writing-02";
import enWriting03 from "./en/writing-03";
import enWriting04 from "./en/writing-04";
import enWriting05 from "./en/writing-05";
import enWriting06 from "./en/writing-06";
import enPronunciation01 from "./en/pronunciation-01";
import enPronunciation02 from "./en/pronunciation-02";
import enPronunciation03 from "./en/pronunciation-03";
import enPronunciation04 from "./en/pronunciation-04";
import enPronunciation05 from "./en/pronunciation-05";
import enPronunciation06 from "./en/pronunciation-06";
import koListening01 from "./ko/listening-01";
import koListening02 from "./ko/listening-02";
import koListening03 from "./ko/listening-03";
import koListening04 from "./ko/listening-04";
import koListening05 from "./ko/listening-05";
import koListening06 from "./ko/listening-06";
import koWriting01 from "./ko/writing-01";
import koWriting02 from "./ko/writing-02";
import koWriting03 from "./ko/writing-03";
import koWriting04 from "./ko/writing-04";
import koWriting05 from "./ko/writing-05";
import koWriting06 from "./ko/writing-06";
import koPronunciation01 from "./ko/pronunciation-01";
import koPronunciation02 from "./ko/pronunciation-02";
import koPronunciation03 from "./ko/pronunciation-03";
import koPronunciation04 from "./ko/pronunciation-04";
import koPronunciation05 from "./ko/pronunciation-05";
import koPronunciation06 from "./ko/pronunciation-06";

/**
 * Authored exercise banks (Phase 10 content waves), by stage id. A stage listed here runs its own
 * items in the practice cycle; every other stage keeps its questions through the adapter.
 * Wave A (10.3): listening, writing and pronunciation, stages 1–6, both languages.
 */
export const exerciseBanks: Record<TestLanguage, Record<string, StageExercises>> = {
  en: {
    "en-listening-01": enListening01,
    "en-listening-02": enListening02,
    "en-listening-03": enListening03,
    "en-listening-04": enListening04,
    "en-listening-05": enListening05,
    "en-listening-06": enListening06,
    "en-writing-01": enWriting01,
    "en-writing-02": enWriting02,
    "en-writing-03": enWriting03,
    "en-writing-04": enWriting04,
    "en-writing-05": enWriting05,
    "en-writing-06": enWriting06,
    "en-pronunciation-01": enPronunciation01,
    "en-pronunciation-02": enPronunciation02,
    "en-pronunciation-03": enPronunciation03,
    "en-pronunciation-04": enPronunciation04,
    "en-pronunciation-05": enPronunciation05,
    "en-pronunciation-06": enPronunciation06,
  },
  ko: {
    "ko-listening-01": koListening01,
    "ko-listening-02": koListening02,
    "ko-listening-03": koListening03,
    "ko-listening-04": koListening04,
    "ko-listening-05": koListening05,
    "ko-listening-06": koListening06,
    "ko-writing-01": koWriting01,
    "ko-writing-02": koWriting02,
    "ko-writing-03": koWriting03,
    "ko-writing-04": koWriting04,
    "ko-writing-05": koWriting05,
    "ko-writing-06": koWriting06,
    "ko-pronunciation-01": koPronunciation01,
    "ko-pronunciation-02": koPronunciation02,
    "ko-pronunciation-03": koPronunciation03,
    "ko-pronunciation-04": koPronunciation04,
    "ko-pronunciation-05": koPronunciation05,
    "ko-pronunciation-06": koPronunciation06,
  },
};

/** The stage with its authored bank, when it has one: items, concepts, input, task changes, provenance. */
export function withExercises(language: TestLanguage, stage: TestStage): TestStage {
  const bank = exerciseBanks[language][stage.id];
  if (!bank) return stage;
  return {
    ...stage,
    pool: bank.items,
    concepts: Object.keys(bank.concepts),
    ...(bank.input ? { input: bank.input } : {}),
    review: bank.review,
    productionTask: { ...stage.productionTask, ...bank.task },
  };
}
