/** Read at interaction time so changing the OS preference applies immediately. */
export function getMotionScrollBehavior(): ScrollBehavior {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return "auto";
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches || window.matchMedia("(update: slow)").matches ? "auto" : "smooth";
}

export function scrollToLearningTop(): void {
  if (typeof window === "undefined" || typeof window.scrollTo !== "function") return;
  window.scrollTo({ top: 0, left: 0, behavior: getMotionScrollBehavior() });
}

/**
 * Story 65: rich, decorative motion (the learning route's reveal, pulse and parallax) runs only when the
 * person has not asked for less motion, the screen updates fast and colours are not forced. The same text
 * guards `learning-path-motion.css`; a test keeps both in step.
 */
export const RICH_MOTION_QUERY = "(prefers-reduced-motion: no-preference) and (update: fast) and (forced-colors: none)";

export function allowsRichMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
  return window.matchMedia(RICH_MOTION_QUERY).matches;
}
