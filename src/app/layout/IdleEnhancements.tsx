import "@/styles/scrollbars.css";
import { useEffect, useState, type ReactElement } from "react";
import type { Locale } from "@/domain/models/i18n";
import { useStudyReminder } from "@/application/controllers/useStudyReminder";
import { DynamicFavicon } from "@/app/layout/DynamicFavicon";
import { SecretWords } from "@/app/layout/SecretWords";
import { RoutePrefetcher } from "@/app/routing/RoutePrefetcher";

const QUERIES = {
  finePointer: "(hover: hover) and (pointer: fine)",
  reducedMotion: "(prefers-reduced-motion: reduce)",
  forcedColors: "(forced-colors: active)",
} as const;

const readMedia = () => ({
  finePointer: window.matchMedia(QUERIES.finePointer).matches,
  reducedMotion: window.matchMedia(QUERIES.reducedMotion).matches,
  forcedColors: window.matchMedia(QUERIES.forcedColors).matches,
});

/** The media facts the cursor plan needs, kept current when a mouse is plugged in or a setting changes. */
function useCursorMedia() {
  const [media, setMedia] = useState(readMedia);
  useEffect(() => {
    const lists = Object.values(QUERIES).map((query) => window.matchMedia(query));
    const update = () => setMedia(readMedia());
    for (const list of lists) list.addEventListener("change", update);
    return () => { for (const list of lists) list.removeEventListener("change", update); };
  }, []);
  return media;
}

/**
 * What the app adds once the first screen has painted, out of the startup bundle: the daily
 * reminder (Phase 10.6), the journal scrollbars and, on a device that could show it, the journal
 * cursor (story 64), whose module then follows the effects settings itself (cursor-plan.ts); since
 * the Phase 10 close, also the route prefetcher, the dynamic favicon and the secret word, so none
 * of them weighs on startup or competes with the first paint. Neither this file nor the cursor
 * imports the effects store module directly: see the note in celebrate.ts.
 */
export function IdleEnhancements({ activeDates, locale, readiness }: { activeDates: readonly string[]; locale: Locale; readiness: number }): ReactElement | null {
  useStudyReminder(activeDates, locale);
  // A mark for tests and diagnostics: the idle extras (secret word, prefetching) are listening.
  useEffect(() => {
    document.documentElement.dataset.idleReady = "true";
    return () => { delete document.documentElement.dataset.idleReady; };
  }, []);
  const media = useCursorMedia();
  const possible = media.finePointer && !media.reducedMotion && !media.forcedColors;

  useEffect(() => {
    if (!possible) return;
    let stop: (() => void) | null = null;
    let active = true;
    void import("@/shared/effects/cursor/cursor")
      .then((module) => { if (active) stop = module.watchCursor({ finePointer: true, reducedMotion: false, forcedColors: false }); })
      .catch(() => { /* Decoration only: without it the system cursor stays. */ });
    return () => { active = false; stop?.(); };
  }, [possible]);

  return (
    <>
      <RoutePrefetcher />
      <DynamicFavicon readiness={readiness} />
      <SecretWords />
    </>
  );
}
