import { flushSync } from "react-dom";
import { allowsRichMotion } from "@/shared/ui/motion-preferences";

const SWITCHING = "theme-switching";

/**
 * Theme reveal (2026-12-24): the new theme spreads from the toggle across the screen as a growing
 * circle instead of every colour flipping at once. A same-document view transition snapshots the
 * old page, `apply` swaps the theme synchronously, and app.css grows the new page's circle from
 * `--theme-x`/`--theme-y` to `--theme-r`, the distance to the farthest corner of the viewport.
 *
 * While the colours change, `.theme-switching` turns off every CSS transition, so no background or
 * border fades on its own schedule behind the wave. Without view transitions or rich motion
 * (reduced motion, slow screens, forced colours) the theme still swaps at once, cleanly.
 */
export function revealTheme(origin: HTMLElement, apply: () => void): void {
  const root = document.documentElement;
  const release = () => root.classList.remove(SWITCHING);
  const swap = () => {
    root.classList.add(SWITCHING);
    flushSync(apply);
  };

  if (typeof document.startViewTransition !== "function" || !allowsRichMotion()) {
    swap();
    requestAnimationFrame(() => requestAnimationFrame(release));
    return;
  }

  const box = origin.getBoundingClientRect();
  const x = box.left + box.width / 2;
  const y = box.top + box.height / 2;
  const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
  root.style.setProperty("--theme-x", `${Math.round(x)}px`);
  root.style.setProperty("--theme-y", `${Math.round(y)}px`);
  root.style.setProperty("--theme-r", `${Math.ceil(radius)}px`);
  document.startViewTransition(swap).finished.then(release, release);
}
