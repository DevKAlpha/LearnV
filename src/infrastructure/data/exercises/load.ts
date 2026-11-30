import type { TestLanguage } from "../../../domain/models/language-test";
import { bankLoaders } from "./bank-loaders";
import type { StageExercises } from "./build";

export type ExerciseBanks = Record<string, StageExercises>;

/**
 * Authored banks, loaded on demand one stage at a time (bank-loaders.ts: one chunk per stage).
 * The practice cycle fetches its stage and the stages already practised (its warm-up draws on
 * them); the level test fetches every stage of a language; the mastery map fetches none (it reads
 * stage-concepts.ts). The service worker precaches every stage chunk, so practice works offline.
 */
const loaded = new Map<string, StageExercises>();
const pending = new Map<string, Promise<void>>();
/** One object per requested set, so a screen sees the same banks on every render. */
const composed = new Map<string, ExerciseBanks>();

/** The authored stages among the requested ones (every stage of the language when none are named). */
function authored(language: TestLanguage, stageIds?: readonly string[]): string[] {
  const ids = stageIds ?? Object.keys(bankLoaders).filter((id) => id.startsWith(`${language}-`));
  return [...new Set(ids)].filter((id) => id in bankLoaders).sort();
}

/** The requested banks once all are loaded, synchronously (stages without a bank are left out); null before. */
export function loadedExerciseBanks(language: TestLanguage, stageIds?: readonly string[]): ExerciseBanks | null {
  const ids = authored(language, stageIds);
  if (!ids.every((id) => loaded.has(id))) return null;
  const key = `${language}|${ids.join(",")}`;
  let banks = composed.get(key);
  if (!banks) {
    banks = Object.fromEntries(ids.map((id) => [id, loaded.get(id)!]));
    composed.set(key, banks);
  }
  return banks;
}

export async function loadExerciseBanks(language: TestLanguage, stageIds?: readonly string[]): Promise<ExerciseBanks> {
  const ids = authored(language, stageIds);
  await Promise.all(ids.filter((id) => !loaded.has(id)).map((id) => {
    let task = pending.get(id);
    if (!task) {
      task = bankLoaders[id]!()
        .then((module) => { loaded.set(id, module.default); })
        .finally(() => { pending.delete(id); });
      pending.set(id, task);
    }
    return task;
  }));
  return loadedExerciseBanks(language, ids)!;
}
