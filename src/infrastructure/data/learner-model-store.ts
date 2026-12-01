import { emptyLearnerModel, normalizeLearnerModel, type LearnerModel } from "@/domain/models/learner-model";
import { scopedStorageKey } from "@/infrastructure/config/app-scope";
import { createLocalStore } from "@/infrastructure/storage/local-store";

/** Ability and memory per concept (Phase 10). Synced with the account; merged by sync-merge.ts. */
export const learnerModelStore = createLocalStore<LearnerModel>({
  key: scopedStorageKey("learnv-learner-model-v1"),
  fallback: emptyLearnerModel,
  parse: normalizeLearnerModel,
});
