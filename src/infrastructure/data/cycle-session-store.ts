import { normalizeSavedCycle, type SavedCycle } from "@/domain/models/saved-cycle";
import { scopedStorageKey } from "@/infrastructure/config/app-scope";
import { recordLearningError } from "@/infrastructure/data/learning-error-log";

/**
 * The practice cycle in progress (see saved-cycle.ts). Device only: it is neither synchronised nor
 * part of the device backup. Stamped with the build, so a saved cycle never meets a newer app whose
 * cycle state has another shape: after an update a half-done cycle starts again.
 */
export const CYCLE_SESSION_STORAGE_KEY = scopedStorageKey("learnv-cycle-session-v1");
const BUILD = import.meta.env.VITE_BUILD_SHA ?? "dev";

export function readSavedCycle(now = new Date()): SavedCycle | null {
  try {
    const raw = window.localStorage.getItem(CYCLE_SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || (parsed as { build?: unknown }).build !== BUILD) return null;
    return normalizeSavedCycle(parsed, now);
  } catch {
    return null;
  }
}

export function writeSavedCycle(saved: SavedCycle): void {
  try {
    window.localStorage.setItem(CYCLE_SESSION_STORAGE_KEY, JSON.stringify({ ...saved, build: BUILD }));
  } catch (error) {
    // Storage full or blocked: the cycle goes on, it just cannot resume after a reload.
    recordLearningError({ area: saved.language === "ko" ? "korean-learning" : "english-learning", severity: "warning", code: "cycle-session-save-failed", error });
  }
}

export function clearSavedCycle(): void {
  try { window.localStorage.removeItem(CYCLE_SESSION_STORAGE_KEY); } catch { /* Nothing to clear. */ }
}
