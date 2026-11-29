import type { Locale } from "@/domain/models/i18n";
import { useStudyReminder } from "@/application/controllers/useStudyReminder";

/**
 * The daily reminder, loaded when the browser is idle (Phase 10.6): its code and texts stay out of
 * the startup bundle. A reminder a few seconds late is still on time.
 */
export function ReminderScheduler({ activeDates, locale }: { activeDates: readonly string[]; locale: Locale }) {
  useStudyReminder(activeDates, locale);
  return null;
}
