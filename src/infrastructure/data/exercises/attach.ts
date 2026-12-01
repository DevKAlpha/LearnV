import type { TestStage } from "../../../domain/models/language-test";
import type { StageExercises } from "./build";

/**
 * The stage with its authored bank, when it has one: items, concepts, input, task changes and
 * provenance. The banks load lazily with the practice screens (see load.ts), so the path pages
 * never download them; the stage list itself comes without banks.
 */
export function withExercises(stage: TestStage, bank: StageExercises | undefined): TestStage {
  if (!bank) return stage;
  const authored = bank.task?.checklist;
  // The spiral bridge to the previous stage stays the third criterion (spiral-practice.ts).
  const checklist = authored && stage.learningBridge
    ? [authored[0] ?? stage.productionTask.checklist[0]!, authored[1] ?? stage.productionTask.checklist[1]!, stage.productionTask.checklist[2]!]
    : authored;
  return {
    ...stage,
    pool: bank.items,
    concepts: Object.keys(bank.concepts),
    ...(bank.input ? { input: bank.input } : {}),
    review: bank.review,
    productionTask: { ...stage.productionTask, ...bank.task, ...(checklist ? { checklist } : {}) },
  };
}
