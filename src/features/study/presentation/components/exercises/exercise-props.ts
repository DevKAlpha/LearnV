import type { ItemRecord } from "@/domain/models/cycle-session";
import type { HelpLocale } from "@/domain/models/exercise";
import type { Draft } from "@/domain/models/item-check";
import type { CycleCopy } from "@/infrastructure/i18n/cycle-copy";

/** Props every exercise kind receives from the cycle session. */
export type ExerciseProps = {
  record: ItemRecord;
  draft: Draft | null;
  onDraft: (draft: Draft) => void;
  /** Check now (Enter in a text field). */
  onSubmit: () => void;
  /** The item is solved: inputs are read-only. */
  locked: boolean;
  /** Choice options a narrowing hint removed. */
  removed: readonly number[];
  locale: HelpLocale;
  copy: CycleCopy;
  stageId: string;
  /** The item audio's transcript was opened: the item is no longer graded. */
  onTranscript: () => void;
  /** Id of the element holding the prompt, to label the inputs. */
  labelId: string;
};
