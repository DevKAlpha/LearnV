import { useEffect, useState } from "react";
import type { TestLanguage } from "@/domain/models/language-test";
import { recordLearningError } from "@/infrastructure/data/learning-error-log";
import { loadedExerciseBanks, loadExerciseBanks, type ExerciseBanks } from "@/infrastructure/data/exercises/load";

/**
 * The authored exercise banks of a language (only `stageIds` when given, all of them otherwise):
 * null while they load. Already loaded banks are returned on the first render, so a screen opened
 * again (or rendered on the server in a test after `loadExerciseBanks`) never flashes a loading
 * state. Callers keep `stageIds` stable (memoised), or the banks are looked up on every render.
 */
export function useExerciseBanks(language: TestLanguage, stageIds?: readonly string[]): ExerciseBanks | null {
  const ready = loadedExerciseBanks(language, stageIds);
  const [failed, setFailed] = useState<{ language: TestLanguage; stageIds?: readonly string[] } | null>(null);
  const [, setLoaded] = useState(0);
  useEffect(() => {
    if (ready) return;
    let active = true;
    loadExerciseBanks(language, stageIds)
      .then(() => { if (active) setLoaded((count) => count + 1); })
      .catch((error: unknown) => {
        recordLearningError({ area: language === "ko" ? "korean-learning" : "english-learning", code: "exercise-banks-load-failed", error });
        if (active) setFailed({ language, stageIds });
      });
    return () => { active = false; };
  }, [language, stageIds, ready]);
  // Without the banks (offline before they were ever cached) every stage still runs on its own
  // questions through the adapter: an empty set, not a screen stuck loading.
  if (!ready && failed?.language === language && failed.stageIds === stageIds) return EMPTY;
  return ready;
}

const EMPTY: ExerciseBanks = {};
