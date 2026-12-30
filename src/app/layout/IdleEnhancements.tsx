import { lazy, Suspense, useEffect, type ReactElement } from "react";
import { useLocalStore } from "@/application/controllers/useLocalStore";
import { isLearningQa } from "@/application/qa/qa-learning-scope";
import { certificationNoticeStore } from "@/infrastructure/data/certification-notice-store";
import { DynamicFavicon } from "@/app/layout/DynamicFavicon";
import { RouteBackdrop, useBackdropRoom } from "@/app/layout/RouteBackdrop";
import { SecretWords } from "@/app/layout/SecretWords";
import { RoutePrefetcher } from "@/app/routing/RoutePrefetcher";

// Story 80: loaded only once the person has turned certification notifications on.
const CertificationNoticeAlerts = lazy(() => import("@/app/layout/CertificationNoticeAlerts").then((module) => ({ default: module.CertificationNoticeAlerts })).catch(() => ({ default: () => null })));

/**
 * What the app adds once the first screen has painted, out of the startup bundle: the route
 * prefetcher, the dynamic favicon and the secret word (since the Phase 10 close), so none of them
 * weighs on startup or competes with the first paint. The journal scrollbars and cursor (story 64)
 * do not wait for idle: the scrollbars are part of the startup sheet and the cursor starts from App
 * (journal-cursor.ts). The daily study reminder (Phase 10.6) no longer runs: its settings left the
 * profile (2026-12-04), and a notification nobody can turn off would be worse than none.
 * Certification notices (story 80) do notify, but only after the person turns them on from the
 * scholarship page, where they can also turn them off. The page backdrop around the book (stamps
 * and the route from Spain to Korea, 2026-12-25) is pure decoration, so it waits here too.
 */
export function IdleEnhancements({ readiness }: { readiness: number }): ReactElement | null {
  const notices = useLocalStore(certificationNoticeStore);
  const backdropRoom = useBackdropRoom();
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
      {backdropRoom && <RouteBackdrop />}
      {!isLearningQa && notices.system && <Suspense fallback={null}><CertificationNoticeAlerts /></Suspense>}
    </>
  );
}
