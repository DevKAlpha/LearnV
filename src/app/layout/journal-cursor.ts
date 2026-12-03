const QUERIES = ["(hover: hover) and (pointer: fine)", "(prefers-reduced-motion: reduce)", "(forced-colors: active)"] as const;

/**
 * Starts the journal cursor (story 64) as soon as the app mounts, not at idle: the cursor is the
 * first thing a mouse user sees change. Only this watcher is in the startup bundle; the cursor
 * module (its drawings, sheet and layer) loads on demand, and only for a fine hovering pointer
 * without forced colours. It restarts when a media fact changes (a mouse plugged in, reduced
 * motion turned on or off); the module follows the effects setting itself. Returns the stop.
 */
export function startJournalCursor(win: Window = window): () => void {
  const lists = QUERIES.map((query) => win.matchMedia(query));
  let stop: (() => void) | null = null;
  let generation = 0;
  const update = () => {
    const ticket = ++generation;
    stop?.();
    stop = null;
    const [finePointer = false, reducedMotion = false, forcedColors = false] = lists.map((list) => list.matches);
    if (!finePointer || forcedColors) return;
    void import("@/shared/effects/cursor/cursor")
      .then((module) => { if (ticket === generation) stop = module.watchCursor({ finePointer, reducedMotion, forcedColors }); })
      .catch(() => { /* Decoration only: without it the system cursor stays. */ });
  };
  update();
  for (const list of lists) list.addEventListener("change", update);
  return () => {
    generation += 1;
    for (const list of lists) list.removeEventListener("change", update);
    stop?.();
    stop = null;
  };
}
