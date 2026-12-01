import { submitOnEnter } from "./TypedExercise";
import type { ExerciseProps } from "./exercise-props";

/** Find the mistake: tap the wrong word (a toggle), then type the correction. */
export function SpotErrorExercise({ record, draft, onDraft, onSubmit, locked, copy, labelId }: ExerciseProps) {
  const { item } = record;
  if (item.kind !== "spot-error") return null;
  const current = draft?.kind === "spot" ? draft : { kind: "spot" as const, index: null, text: "" };
  return (
    <div className="grid gap-3">
      <p className="m-0 text-sm">{copy.spotHelp}</p>
      <div className="flex flex-wrap gap-1.5" role="group" aria-labelledby={labelId} lang={item.language}>
        {item.tokens.map((token, index) => (
          <button key={index} type="button" aria-pressed={current.index === index} disabled={locked}
            className={`ui-btn min-h-11 px-3 py-1 text-lg ${current.index === index ? "border-ink bg-accent text-ink" : "border-edge bg-paper text-fg"}`}
            onClick={() => onDraft({ ...current, index: current.index === index ? null : index })}>{token}</button>
        ))}
      </div>
      {current.index !== null && (
        <label className="grid gap-1.5">
          <span className="text-sm font-bold">{copy.spotCorrection}</span>
          <input type="text" lang={item.language} value={current.text} readOnly={locked} spellCheck={false} autoCapitalize="off" autoCorrect="off" autoComplete="off"
            className="w-full rounded-2xl border-2 border-edge bg-paper p-3 text-lg text-fg"
            onChange={(event) => onDraft({ ...current, text: event.target.value })} onKeyDown={(event) => submitOnEnter(event, onSubmit)} />
        </label>
      )}
    </div>
  );
}
