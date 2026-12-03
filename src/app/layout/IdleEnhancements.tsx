import { useEffect, type ReactElement } from "react";
import type { Locale } from "@/domain/models/i18n";
import { useStudyReminder } from "@/application/controllers/useStudyReminder";
import { DynamicFavicon } from "@/app/layout/DynamicFavicon";
import { SecretWords } from "@/app/layout/SecretWords";
import { RoutePrefetcher } from "@/app/routing/RoutePrefetcher";

/**
 * What the app adds once the first screen has painted, out of the startup bundle: the daily
 * reminder (Phase 10.6) and, since the Phase 10 close, the route prefetcher, the dynamic favicon
 * and the secret word, so none of them weighs on startup or competes with the first paint. The
 * journal scrollbars and cursor (story 64) no longer wait for idle: the scrollbars are part of the
 * startup sheet and the cursor starts from App (journal-cursor.ts), so both show on arrival.
 */
export function IdleEnhancements({ activeDates, locale, readiness }: { activeDates: readonly string[]; locale: Locale; readiness: number }): ReactElement | null {
  useStudyReminder(activeDates, locale);
  // A mark for tests and diagnostics: the idle extras (secret word, prefetching) are listening.
  useEffect(() => {
    document.documentElement.dataset.idleReady = "true";
    return () => { delete document.documentElement.dataset.idleReady; };
  }, []);
  return (
    <>
      <RoutePrefetcher />
      <DynamicFavicon readiness={readiness} />
      <SecretWords />
    </>
  );
}
