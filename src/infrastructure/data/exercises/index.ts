import type { TestLanguage, TestTrack } from "../../../domain/models/language-test";
import { withExercises } from "./attach";
import enBanks from "./exercise-bank-en";
import koBanks from "./exercise-bank-ko";
import type { ExerciseBanks } from "./load";

/**
 * Every authored bank at once, synchronously: for tests and Node scripts (content audit). The app
 * never imports this module; it loads one language's banks on demand through load.ts.
 * Wave A (10.3): listening, writing and pronunciation 1–6. Wave B (10.5): reading, grammar and
 * vocabulary 1–6. Both languages.
 */
export const exerciseBanks: Record<TestLanguage, ExerciseBanks> = { en: enBanks, ko: koBanks };

/** A track with its authored banks attached, as the practice cycle sees it. */
export function withBanks(track: TestTrack): TestTrack {
  return { ...track, stages: track.stages.map((stage) => withExercises(stage, exerciseBanks[track.language][stage.id])) };
}

export { withExercises };
