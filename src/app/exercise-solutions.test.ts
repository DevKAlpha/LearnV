import { expect, it } from "vitest";
import { solutionOf, whyOf } from "@/domain/models/exercise-solution";
import { exerciseBanks } from "@/infrastructure/data/exercises";

// Story 67: the correction card and the "why" after a correct answer need, for every authored item,
// one correct form (except open production) and a concept rule to explain it.
it("gives every authored item a correct form to show and a rule to explain it", () => {
  for (const language of ["en", "ko"] as const) {
    for (const bank of Object.values(exerciseBanks[language])) {
      for (const item of bank.items) {
        expect(whyOf(item, null).rule, item.id).toBeTruthy();
        if (item.kind === "describe" || item.kind === "produce") continue;
        const solution = solutionOf(item);
        expect(solution?.text, item.id).toBeTruthy();
        expect(solution?.text, item.id).not.toMatch(/_{2,}/u);
      }
    }
  }
});
