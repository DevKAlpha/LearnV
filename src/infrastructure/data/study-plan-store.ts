import { defaultStudyPlan, normalizeStudyPlan, type StudyPlan } from "@/domain/models/study-plan";
import { scopedStorageKey } from "@/infrastructure/config/app-scope";
import { createLocalStore } from "@/infrastructure/storage/local-store";

/** Daily goal and "when / where" intention (Phase 10.4). Fixed chips only; synced with the account. */
export const studyPlanStore = createLocalStore<StudyPlan>({
  key: scopedStorageKey("learnv-study-plan-v1"),
  fallback: defaultStudyPlan,
  parse: normalizeStudyPlan,
});
