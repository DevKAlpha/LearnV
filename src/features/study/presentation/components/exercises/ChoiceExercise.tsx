import { LearningAudioPlayer } from "../LearningAudioPlayer";
import type { ExerciseProps } from "./exercise-props";

/**
 * Choice, listen-and-choose and minimal pairs. Choosing selects; "Check" grades. Options already
 * tried or removed by a hint stay visible but disabled, so the layout never jumps.
 */
export function ChoiceExercise({ record, draft, onDraft, locked, removed, copy, stageId, labelId, onTranscript }: ExerciseProps) {
  const { item } = record;
  if (item.kind !== "choice" && item.kind !== "listen-choice" && item.kind !== "minimal-pair") return null;
  const options = item.kind === "minimal-pair" ? item.pair.map((text) => ({ text })) : item.options;
  const audio = item.audio;
  const selected = draft?.kind === "option" ? draft.index : null;
  const answer = item.answer;
  return (
    <>
      {item.kind !== "minimal-pair" && item.passage && <blockquote className="question-passage" lang={item.language}>{item.passage}</blockquote>}
      {audio && <LearningAudioPlayer key={item.id} text={audio} language={item.language} stageId={stageId} questionId={item.id} label={copy.listen} onTranscript={onTranscript} />}
      <div className="answer-options" role="radiogroup" aria-labelledby={labelId}>
        {options.map((option, index) => {
          const tried = record.tried.includes(index);
          const out = removed.includes(index);
          const disabled = locked || tried || out;
          const classes = ["answer-option",
            selected === index && !locked ? "answer-option--selected" : "",
            locked && index === answer ? "answer-option--correct" : "",
            tried ? "answer-option--tried" : "",
            out ? "answer-option--removed" : "",
            disabled ? "answer-option--locked" : ""].filter(Boolean).join(" ");
          return (
            <label className={classes} key={`${item.id}-${index}`}>
              <input type="radio" name={item.id} checked={locked ? index === answer : selected === index} disabled={disabled} onChange={() => onDraft({ kind: "option", index })} />
              <span>{String.fromCharCode(65 + index)}</span>
              <strong lang={item.language}>{option.text}</strong>
            </label>
          );
        })}
      </div>
    </>
  );
}
