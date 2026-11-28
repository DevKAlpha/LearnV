import type { TestLanguage } from "../../../domain/models/language-test";
import type { StageExercises } from "./build";

export type ExerciseBanks = Record<string, StageExercises>;

/**
 * Authored banks by language, loaded on demand: one chunk per language (`exercise-bank-en`,
 * `exercise-bank-ko`), fetched by the practice cycle and the level test only. The service worker
 * precaches both (CORE_CHUNKS), so practice keeps working offline.
 */
const loaded: Partial<Record<TestLanguage, ExerciseBanks>> = {};
const pending: Partial<Record<TestLanguage, Promise<ExerciseBanks>>> = {};
const loaders: Record<TestLanguage, () => Promise<{ default: ExerciseBanks }>> = {
  en: () => import("./exercise-bank-en"),
  ko: () => import("./exercise-bank-ko"),
};

/** The banks of a language once loaded, synchronously; null before. */
export function loadedExerciseBanks(language: TestLanguage): ExerciseBanks | null {
  return loaded[language] ?? null;
}

export function loadExerciseBanks(language: TestLanguage): Promise<ExerciseBanks> {
  const ready = loaded[language];
  if (ready) return Promise.resolve(ready);
  pending[language] ??= loaders[language]()
    .then((module) => { loaded[language] = module.default; return module.default; })
    .finally(() => { delete pending[language]; });
  return pending[language];
}
