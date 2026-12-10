import type { ExerciseKind } from "@/domain/models/exercise";
import type { AppIconName } from "@/shared/ui/AppIcon";

/** Story 67: the icon of every activity kind, next to its name above the prompt. */
export const KIND_ICONS: Record<ExerciseKind, AppIconName> = {
  "choice": "checklist",
  "listen-choice": "listening",
  "minimal-pair": "speaking",
  "cloze": "writing",
  "transform": "refresh",
  "translate": "chat",
  "dictation": "listening",
  "order": "arrow-right",
  "match": "sparkle",
  "spot-error": "test",
  "describe": "book-open",
  "dialogue": "chat",
  "shadow": "speaking",
  "produce": "writing",
};
