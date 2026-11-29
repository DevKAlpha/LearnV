import type { EffectsPreferences } from "./effects";

/** What the device reports about itself, read from media queries. */
export type CursorMedia = {
  /** `(hover: hover) and (pointer: fine)`: a mouse or a trackpad. */
  finePointer: boolean;
  reducedMotion: boolean;
  forcedColors: boolean;
};

export type CursorPlan = { enabled: true } | { enabled: false; reason: "setting" | "effects" | "touch" | "reduced-motion" | "forced-colors" };

/**
 * The journal cursor (story 64) runs only when every condition holds: the learner keeps it on,
 * visual effects are on, the device has a fine hovering pointer, and the system asks for neither
 * reduced motion nor forced colours. Anything else keeps the system cursor, untouched.
 */
export function cursorPlan(effects: Pick<EffectsPreferences, "cursor" | "celebrations">, media: CursorMedia): CursorPlan {
  if (!effects.cursor) return { enabled: false, reason: "setting" };
  if (!effects.celebrations) return { enabled: false, reason: "effects" };
  if (!media.finePointer) return { enabled: false, reason: "touch" };
  if (media.reducedMotion) return { enabled: false, reason: "reduced-motion" };
  if (media.forcedColors) return { enabled: false, reason: "forced-colors" };
  return { enabled: true };
}
