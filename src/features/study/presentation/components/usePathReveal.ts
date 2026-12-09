import { useLayoutEffect, type RefObject } from "react";
import { RICH_MOTION_QUERY } from "@/shared/ui/motion-preferences";

/** Steps entering together start one after another, up to this many staggers. */
const MAX_STAGGER = 5;
const STAGGER_MS = 70;

/**
 * Story 65: marks each step of the route once, as it enters the view (`data-seen`), so
 * `learning-path-motion.css` can draw its road and settle it. JavaScript only flags; CSS moves.
 *
 * - `data-motion` on the map turns the pre-reveal state on. It is set before paint and only when
 *   rich motion is allowed, so without JavaScript, or with reduced motion, the route is static.
 * - One IntersectionObserver; each step is unobserved once seen. No scroll listeners, no frames.
 * - If the preference changes or the page is printed, the observer stops and the route shows whole.
 * - `itemsKey` lists the visible steps: new steps (trimming, expanding) are observed, seen ones keep
 *   their flag, so a re-render never replays an animation.
 */
export function usePathReveal(mapRef: RefObject<HTMLElement | null>, itemsKey: string) {
  useLayoutEffect(() => {
    const map = mapRef.current;
    if (!map || typeof window.matchMedia !== "function" || typeof IntersectionObserver !== "function") return;
    const query = window.matchMedia(RICH_MOTION_QUERY);
    if (!query.matches) {
      delete map.dataset.motion;
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      const entering = entries.filter((entry) => entry.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
      entering.forEach((entry, order) => {
        const step = entry.target as HTMLElement;
        step.style.setProperty("--seen-delay", `${Math.min(order, MAX_STAGGER) * STAGGER_MS}ms`);
        step.dataset.seen = "";
        observer.unobserve(step);
      });
    }, { rootMargin: "0px 0px -10% 0px" });
    const stop = () => {
      observer.disconnect();
      delete map.dataset.motion;
    };
    map.dataset.motion = "";
    for (const step of map.querySelectorAll<HTMLElement>(":scope > li:not([data-seen])")) observer.observe(step);
    const onChange = (event: MediaQueryListEvent) => { if (!event.matches) stop(); };
    query.addEventListener?.("change", onChange);
    window.addEventListener("beforeprint", stop);
    return () => {
      observer.disconnect();
      query.removeEventListener?.("change", onChange);
      window.removeEventListener("beforeprint", stop);
    };
  }, [mapRef, itemsKey]);
}
