import { scopedStorageKey } from "@/infrastructure/config/app-scope";

/**
 * Story 65: the last route each learner saw in this tab, per `language:phase:skill`, so the
 * companion can walk to the new activity after a pass. Session-only (never synchronised or
 * backed up), and optional: without sessionStorage the route simply shows without a journey.
 */
const KEY = scopedStorageKey("learnv-path-seen-v1");
const STEPS = /^[pol]{1,64}$/;
const JOURNEY = /^[a-z]{2}:[a-z]+:[a-z]+$/;

function readAll(): Record<string, string> {
  try {
    const raw: unknown = JSON.parse(sessionStorage.getItem(KEY) ?? "{}");
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
    return Object.fromEntries(Object.entries(raw).filter(([journey, steps]) => JOURNEY.test(journey) && typeof steps === "string" && STEPS.test(steps)));
  } catch {
    return {};
  }
}

export function readPathSnapshot(journey: string): string | null {
  return readAll()[journey] ?? null;
}

export function writePathSnapshot(journey: string, steps: string, { onlyIfMissing = false } = {}): void {
  if (!JOURNEY.test(journey) || !STEPS.test(steps)) return;
  const all = readAll();
  if (onlyIfMissing && all[journey]) return;
  try {
    sessionStorage.setItem(KEY, JSON.stringify({ ...all, [journey]: steps }));
  } catch {
    // Storage full or blocked: the route still works, only without the arrival.
  }
}
