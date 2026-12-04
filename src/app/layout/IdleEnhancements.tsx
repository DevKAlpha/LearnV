import { useEffect, type ReactElement } from "react";
import { DynamicFavicon } from "@/app/layout/DynamicFavicon";
import { SecretWords } from "@/app/layout/SecretWords";
import { RoutePrefetcher } from "@/app/routing/RoutePrefetcher";

/**
 * What the app adds once the first screen has painted, out of the startup bundle: the route
 * prefetcher, the dynamic favicon and the secret word (since the Phase 10 close), so none of them
 * weighs on startup or competes with the first paint. The journal scrollbars and cursor (story 64)
 * do not wait for idle: the scrollbars are part of the startup sheet and the cursor starts from App
 * (journal-cursor.ts). The daily study reminder (Phase 10.6) no longer runs: its settings left the
 * profile (2026-12-04), and a notification nobody can turn off would be worse than none.
 */
export function IdleEnhancements({ readiness }: { readiness: number }): ReactElement | null {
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
