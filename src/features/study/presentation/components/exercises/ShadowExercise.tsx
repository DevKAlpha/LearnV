import { LearningAudioPlayer } from "../LearningAudioPlayer";
import { SpeechCheck } from "../SpeechCheck";
import type { ExerciseProps } from "./exercise-props";

/** Shadowing: model, repeat along, then a speech check (or self-assessment without recognition). */
export function ShadowExercise({ record, draft, onDraft, locked, copy, stageId }: ExerciseProps) {
  const { item } = record;
  if (item.kind !== "shadow") return null;
  const self = draft?.kind === "speech" && draft.keywordShare === null;
  return (
    <div className="grid gap-3">
      <p className="m-0 text-sm">{copy.shadowHelp}</p>
      <blockquote className="question-passage" lang={item.language}>{item.model}</blockquote>
      <LearningAudioPlayer key={item.id} text={item.model} language={item.language} stageId={stageId} questionId={item.id} label={copy.listen} />
      {!locked && (
        <>
          <SpeechCheck language={item.language} model={item.model} stageId={stageId}
            onResult={(analysis) => onDraft({ kind: "speech", keywordShare: analysis.keywords.length ? analysis.saidKeywords.length / analysis.keywords.length : 0 })} />
          <button type="button" className="ui-btn w-fit border-edge bg-paper px-4 py-2 text-sm text-fg" aria-pressed={self} onClick={() => onDraft({ kind: "speech", keywordShare: null })}>{copy.shadowSelf}</button>
        </>
      )}
    </div>
  );
}
