import { DEFAULT_PATH_VIEW, normalizePathView, type PathViewPreference } from "@/domain/models/path-journey";
import { scopedStorageKey } from "@/infrastructure/config/app-scope";
import { createLocalStore } from "@/infrastructure/storage/local-store";

/** Full or trimmed learning route (Story 65). Device-only: it is a display preference, like the theme. */
export const pathViewStore = createLocalStore<PathViewPreference>({
  key: scopedStorageKey("learnv-path-view-v1"),
  fallback: DEFAULT_PATH_VIEW,
  parse: normalizePathView,
});
