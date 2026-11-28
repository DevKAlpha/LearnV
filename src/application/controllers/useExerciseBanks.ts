import { useEffect, useState } from "react";
import type { TestLanguage } from "@/domain/models/language-test";
import { recordLearningError } from "@/infrastructure/data/learning-error-log";
import { loadedExerciseBanks, loadExerciseBanks, type ExerciseBanks } from "@/infrastructure/data/exercises/load";

/**
 * The authored exercise banks of a language: null while they load. Already loaded banks are
 * returned on the first render, so a screen opened again (or rendered on the server in a test
 * after `loadExerciseBanks`) never flashes a loading state.
 */
export function useExerciseBanks(language: TestLanguage): ExerciseBanks | null {
  const [banks, setBanks] = useState(() => ({ language, value: loadedExerciseBanks(language) }));
  const current = banks.language === language ? banks.value : loadedExerciseBanks(language);
  useEffect(() => {
    if (current) return;
    let active = true;
    loadExerciseBanks(language)
      .then((value) => { if (active) setBanks({ language, value }); })
      .catch((error: unknown) => {
        recordLearningError({ area: language === "ko" ? "korean-learning" : "english-learning", code: "exercise-banks-load-failed", error });
        // Without the banks (offline before they were ever cached) every stage still runs on its
        // own questions through the adapter: an empty set, not a screen stuck loading.
        if (active) setBanks({ language, value: {} });
      });
    return () => { active = false; };
  }, [language, current]);
  return current;
}
