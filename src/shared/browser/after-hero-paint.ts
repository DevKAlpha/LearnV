/** A stalled image or a missing paint entry never holds the islands back for longer than this. */
const HERO_WAIT_MS = 2_500;

/** Resolves on the page's first largest-contentful-paint entry (first paint where unsupported, at once without either). */
function firstPaint(): Promise<unknown> {
  if (typeof PerformanceObserver === "undefined") return Promise.resolve();
  const supported = PerformanceObserver.supportedEntryTypes ?? [];
  const type = supported.includes("largest-contentful-paint") ? "largest-contentful-paint" : supported.includes("paint") ? "paint" : null;
  if (!type) return Promise.resolve();
  return new Promise((resolve) => {
    const observer = new PerformanceObserver(() => { observer.disconnect(); resolve(undefined); });
    observer.observe({ type, buffered: true });
  });
}

/**
 * Calls `run` once the page's high-priority images (its LCP candidates, `fetchpriority="high"`)
 * have loaded and painted and the browser is idle, so islands that are not needed for the first
 * meaningful paint never queue in front of it on a slow connection (Phase 10.9). After the first
 * screen, the paint entries are already there and only the images are awaited. Returns a cancel
 * function.
 */
export function afterHeroPaint(run: () => void): () => void {
  let live = true;
  const pending = [...document.querySelectorAll<HTMLImageElement>('img[fetchpriority="high"]')].filter((image) => !image.complete);
  const loaded = Promise.all(pending.map((image) => new Promise((resolve) => {
    image.addEventListener("load", resolve, { once: true });
    image.addEventListener("error", resolve, { once: true });
  })));
  // Safari has no requestIdleCallback: a short timer stands in for it.
  const idle = (callback: () => void) => "requestIdleCallback" in window ? window.requestIdleCallback(callback, { timeout: 1_000 }) : setTimeout(callback, 200);
  void Promise.race([Promise.all([loaded, firstPaint()]), new Promise((resolve) => window.setTimeout(resolve, HERO_WAIT_MS))])
    .then(() => idle(() => { if (live) run(); }));
  return () => { live = false; };
}
