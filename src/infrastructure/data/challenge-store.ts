import { EMPTY_CHALLENGES, normalizeChallenges, type ChallengeState } from "@/domain/models/challenges";
import { scopedStorageKey } from "@/infrastructure/config/app-scope";
import { createLocalStore } from "@/infrastructure/storage/local-store";

/** When each weekly and seasonal challenge was completed (Phase 10.6). Synced with the account. */
export const challengeStore = createLocalStore<ChallengeState>({
  key: scopedStorageKey("learnv-challenges-v1"),
  fallback: EMPTY_CHALLENGES,
  parse: normalizeChallenges,
});
