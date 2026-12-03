import type { EffectsPreferences } from "./effects";

/** What the device reports about itself, read from media queries. */
export type CursorMedia = {
  /** `(hover: hover) and (pointer: fine)`: a mouse or a trackpad. */
  finePointer: boolean;
  reducedMotion: boolean;
  forcedColors: boolean;
};

export type CursorPlan =
  | { enabled: true; animated: boolean; still?: "reduced-motion" | "effects" }
  | { enabled: false; reason: "setting" | "touch" | "forced-colors" };

/**
 * The journal cursor (story 64) shows whenever the learner keeps it on, the device has a fine
 * hovering pointer and the system does not force its colours; otherwise the system cursor stays,
 * untouched. Its animated layer (halo and click spark) is motion, so it runs only with visual
 * effects on and without a reduced-motion request: then the cursor is still the journal's, drawn
 * and changing with what it points at, just without animation. Windows sets reduced motion when
 * its animation effects are off, so turning the cursor off there would hide it from many desktops.
 */
export function cursorPlan(effects: Pick<EffectsPreferences, "cursor" | "celebrations">, media: CursorMedia): CursorPlan {
  if (!effects.cursor) return { enabled: false, reason: "setting" };
  if (!media.finePointer) return { enabled: false, reason: "touch" };
  if (media.forcedColors) return { enabled: false, reason: "forced-colors" };
  if (media.reducedMotion) return { enabled: true, animated: false, still: "reduced-motion" };
  if (!effects.celebrations) return { enabled: true, animated: false, still: "effects" };
  return { enabled: true, animated: true };
}
