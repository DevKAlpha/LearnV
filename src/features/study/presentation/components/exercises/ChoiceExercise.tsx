import { useQuickSpeech } from "@/application/controllers/useQuickSpeech";
import { AppIcon } from "@/shared/ui/AppIcon";
import { LearningAudioPlayer } from "../LearningAudioPlayer";
import type { ExerciseProps } from "./exercise-props";

/**
 * Choice, listen-and-choose and minimal pairs. Choosing selects; "Check" grades. Options already
 * tried or removed by a hint stay visible but disabled, so the layout never jumps. Story 67: the
 * answer is marked with a tick and tried options with a cross (never colour alone); a minimal
 * pair shows two large tiles, and once solved each word can be heard to contrast them.
 */
export function ChoiceExercise({ record, draft, onDraft, locked, removed, copy, stageId, labelId, onTranscript }: ExerciseProps) {
  const { item } = record;
  const speech = useQuickSpeech(item.language, true);
  if (item.kind !== "choice" && item.kind !== "listen-choice" && item.kind !== "minimal-pair") return null;
  const pair = item.kind === "minimal-pair";
  const options = pair ? item.pair.map((text) => ({ text })) : item.options;
  const audio = item.audio;
  const selected = draft?.kind === "option" ? draft.index : null;
  const answer = item.answer;
  return (
    <>
      {!pair && item.passage && <blockquote className="question-passage cycle-notice" lang={item.language}>{item.passage}</blockquote>}
      {audio && <LearningAudioPlayer key={item.id} text={audio} language={item.language} stageId={stageId} questionId={item.id} label={copy.listen} onTranscript={onTranscript} />}
      <div className={`answer-options${pair ? " answer-options--pair" : ""}`} role="radiogroup" aria-labelledby={labelId}>
        {options.map((option, index) => {
          const tried = record.tried.includes(index);
          const out = removed.includes(index);
          const disabled = locked || tried || out;
          const right = locked && index === answer;
          const classes = ["answer-option",
            selected === index && !locked ? "answer-option--selected" : "",
            right ? "answer-option--correct" : "",
            tried ? "answer-option--tried" : "",
            out ? "answer-option--removed" : "",
            disabled ? "answer-option--locked" : ""].filter(Boolean).join(" ");
          return (
            <label className={classes} key={`${item.id}-${index}`}>
              <input type="radio" name={item.id} checked={locked ? index === answer : selected === index} disabled={disabled} onChange={() => onDraft({ kind: "option", index })} />
              <span>{String.fromCharCode(65 + index)}</span>
              <strong lang={item.language}>{option.text}</strong>
              {(right || tried) && <i className="answer-option__mark" aria-hidden="true"><AppIcon name={right ? "check" : "close"} className="app-icon--glyph" /></i>}
            </label>
          );
        })}
      </div>
      {pair && locked && speech.available && (
        <div className="pair-contrast">
          {item.pair.map((word) => (
            <button key={word} type="button" className="cycle-listen" lang={item.language} onClick={() => speech.speak(word)}>
              <AppIcon name="play" className="app-icon--glyph" /> {word}
            </button>
          ))}
        </div>
      )}
    </>
  );
}
