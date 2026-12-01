import { ChoiceExercise } from "./ChoiceExercise";
import { DialogueExercise } from "./DialogueExercise";
import { MatchExercise } from "./MatchExercise";
import { OrderExercise } from "./OrderExercise";
import { ShadowExercise } from "./ShadowExercise";
import { SpotErrorExercise } from "./SpotErrorExercise";
import { TypedExercise } from "./TypedExercise";
import type { ExerciseProps } from "./exercise-props";

/** The input for an item's kind. Each kind edits a draft; the session checks it. */
export function ExerciseView(props: ExerciseProps) {
  switch (props.record.item.kind) {
    case "choice": case "listen-choice": case "minimal-pair": return <ChoiceExercise {...props} />;
    case "order": return <OrderExercise {...props} />;
    case "match": return <MatchExercise {...props} />;
    case "spot-error": return <SpotErrorExercise {...props} />;
    case "dialogue": return <DialogueExercise {...props} />;
    case "shadow": return <ShadowExercise {...props} />;
    default: return <TypedExercise {...props} />;
  }
}
