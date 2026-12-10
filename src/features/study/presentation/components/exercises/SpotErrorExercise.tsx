import { submitOnEnter } from "./TypedExercise";
import type { ExerciseProps } from "./exercise-props";

/**
 * Find the mistake: the sentence reads as one line of tappable words (a toggle), then the
 * correction is typed right under it. Once solved, the wrong word is struck and the fix shown in
 * place (story 67).
 */
export function SpotErrorExercise({ record, draft, onDraft, onSubmit, locked, copy, labelId }: ExerciseProps) {
  const { item } = record;
  if (item.kind !== "spot-error") return null;
  const current = draft?.kind === "spot" ? draft : { kind: "spot" as const, index: null, text: "" };
  return (
    <div className="grid gap-3">
      <p className="m-0 text-sm">{copy.spotHelp}</p>
      <div className="spot-line" role="group" aria-labelledby={labelId} lang={item.language}>
        {item.tokens.map((token, index) => (locked && index === item.errorIndex
          ? <span key={index} className="spot-fix"><del>{token}</del> <ins>{item.correction}</ins></span>
          : <button key={index} type="button" className="spot-word" aria-pressed={current.index === index} disabled={locked}
            onClick={() => onDraft({ ...current, index: current.index === index ? null : index })}>{token}</button>))}
      </div>
      {current.index !== null && !locked && (
        <div className="spot-correction">
          <span className="spot-correction__from" aria-hidden="true" lang={item.language}>{item.tokens[current.index]}</span>
          <label className="grid gap-1.5">
            <span className="text-sm font-bold">{copy.spotCorrection}</span>
            <input type="text" lang={item.language} value={current.text} spellCheck={false} autoCapitalize="off" autoCorrect="off" autoComplete="off"
              className="w-full rounded-2xl border-2 border-edge bg-paper p-3 text-lg text-fg"
              onChange={(event) => onDraft({ ...current, text: event.target.value })} onKeyDown={(event) => submitOnEnter(event, onSubmit)} />
          </label>
        </div>
      )}
    </div>
  );
}
