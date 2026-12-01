import type { Locale } from "@/domain/models/i18n";
import { studyPlanStore } from "@/infrastructure/data/study-plan-store";
import { intentionCopy } from "@/infrastructure/i18n/intention-copy";

/**
 * The reminder text with the learner's "when / where" intention (Phase 10.6), or null without one.
 * Loaded on demand by the reminder, so the intention copy stays out of the startup bundle.
 */
export function intentionReminder(locale: Locale): string | null {
  studyPlanStore.refresh();
  const plan = studyPlanStore.get();
  if (plan.when === null || plan.where === null) return null;
  const copy = intentionCopy[locale];
  return copy.reminder(copy.whenChips[plan.when], copy.whereChips[plan.where], plan.goal);
}
