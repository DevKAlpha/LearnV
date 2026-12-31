/**
 * Calm hover while the page scrolls (2026-12-29). With a mouse resting over the page, every card
 * that slides under the pointer while scrolling used to lift (`:hover` transforms) and drop again:
 * each lift moves the card to its own layer and back, and the page had to be painted again for it.
 * On the language page that was five times the raster work of 0.1AV for one scroll. While the page
 * scrolls, the root carries `data-scrolling`; the hover lifts in the stylesheets are written under
 * `:where(:root:not([data-scrolling]))`, so they wait until the scroll settles. Clicks and focus are
 * untouched: the hover state itself still changes, only the movement waits.
 */
export const SCROLL_SETTLE_MS = 140;
const POINTER_QUERY = "(hover: hover) and (pointer: fine)";

export function watchScrolling(root: HTMLElement = document.documentElement): () => void {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return () => {};
  const pointer = window.matchMedia(POINTER_QUERY);
  let timer: number | undefined;
  const settle = () => { timer = undefined; delete root.dataset.scrolling; };
  const onScroll = () => {
    if (!pointer.matches) return;
    // Set once per scroll, not per event: one style change when it starts, one when it settles.
    if (timer === undefined) root.dataset.scrolling = "";
    else window.clearTimeout(timer);
    timer = window.setTimeout(settle, SCROLL_SETTLE_MS);
  };
  // Capture, so scrolling panels (drawers, the guide) calm their cards too.
  window.addEventListener("scroll", onScroll, { capture: true, passive: true });
  return () => {
    window.removeEventListener("scroll", onScroll, { capture: true });
    if (timer !== undefined) window.clearTimeout(timer);
    delete root.dataset.scrolling;
  };
}
