import { EMPTY_MISSION_DRAFTS, EMPTY_MISSIONS, normalizeMissionDrafts, normalizeMissions, type MissionDrafts, type MissionState } from "@/domain/models/missions";
import { scopedStorageKey } from "@/infrastructure/config/app-scope";
import { createLocalStore } from "@/infrastructure/storage/local-store";

/** Dated stamps of the completed missions (Phase 10.6). Synced with the account. */
export const missionStore = createLocalStore<MissionState>({
  key: scopedStorageKey("learnv-missions-v1"),
  fallback: EMPTY_MISSIONS,
  parse: normalizeMissions,
});

/** The learner's mission texts. Free text: synced only with draft synchronisation turned on. */
export const missionDraftStore = createLocalStore<MissionDrafts>({
  key: scopedStorageKey("learnv-mission-drafts-v1"),
  fallback: EMPTY_MISSION_DRAFTS,
  parse: normalizeMissionDrafts,
});
