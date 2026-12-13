import { scopedStorageKey } from "@/infrastructure/config/app-scope";
import { createLocalStore } from "@/infrastructure/storage/local-store";

/**
 * What the person did with certification notices (story 80). Device-only: notification
 * permission belongs to each browser, and a notice dismissed on the phone may still be useful on
 * the laptop.
 * - `dismissed`: notices closed for good.
 * - `notified`: notices already sent as a system notification, so each goes out once.
 * - `system`: the person asked for system notifications too.
 */
export type CertificationNoticeState = {
  dismissed: string[];
  notified: string[];
  system: boolean;
};

/** Old ids drop off past this many; a notice id names one sitting or one cycle, so few are live. */
export const MAX_NOTICE_IDS = 60;
const NOTICE_ID = /^[a-z0-9:-]{1,100}$/;

export const EMPTY_NOTICE_STATE: CertificationNoticeState = { dismissed: [], notified: [], system: false };

function ids(value: unknown) {
  if (!Array.isArray(value)) return [];
  return [...new Set(value.filter((id): id is string => typeof id === "string" && NOTICE_ID.test(id)))].slice(-MAX_NOTICE_IDS);
}

export function normalizeNoticeState(raw: unknown): CertificationNoticeState {
  if (!raw || typeof raw !== "object") return EMPTY_NOTICE_STATE;
  const candidate = raw as Record<string, unknown>;
  return { dismissed: ids(candidate.dismissed), notified: ids(candidate.notified), system: candidate.system === true };
}

/** Adds ids, keeping the newest `MAX_NOTICE_IDS`. */
export function withNoticeIds(current: readonly string[], added: readonly string[]) {
  return ids([...current.filter((id) => !added.includes(id)), ...added]);
}

export const certificationNoticeStore = createLocalStore<CertificationNoticeState>({
  key: scopedStorageKey("learnv-certification-notices-v1"),
  fallback: EMPTY_NOTICE_STATE,
  parse: normalizeNoticeState,
});
