import { useMemo } from "react";
import { sessionSeed } from "@/domain/models/adaptive-selection";
import { seededRandom, shuffle } from "@/domain/models/random";
import type { ExerciseProps } from "./exercise-props";

/** Matching with one native select per item: no dragging, every pair reachable by keyboard. */
export function MatchExercise({ record, draft, onDraft, locked, copy, labelId }: ExerciseProps) {
  const { item } = record;
  const rights = useMemo(() => (item.kind === "match" ? shuffle(item.pairs.map(([, right]) => right), seededRandom(sessionSeed(item.id, 0, "match"))) : []), [item]);
  if (item.kind !== "match") return null;
  const { pairs } = item;
  const chosen = draft?.kind === "match" ? draft.chosen : {};
  return (
    <fieldset className="m-0 grid gap-2 border-0 p-0" aria-labelledby={labelId}>
      <p className="m-0 text-sm">{copy.matchHelp}</p>
      {pairs.map(([left], index) => (
        <label key={left} className="match-pair" data-filled={Boolean(chosen[left])}>
          {/* Story 67: a numbered pair card, the word linked to its choice. */}
          <span className="match-pair__number" aria-hidden="true">{index + 1}</span>
          <span className="match-pair__left font-bold" lang={item.language}>{left}</span>
          <span className="match-pair__link" aria-hidden="true" />
          <select className="match-pair__select min-h-11 rounded-xl border-2 border-edge bg-cream px-2 text-base text-fg" value={chosen[left] ?? ""} disabled={locked}
            onChange={(event) => onDraft({ kind: "match", chosen: { ...chosen, [left]: event.target.value } })}>
            <option value="" disabled>{copy.matchPlaceholder}</option>
            {rights.map((right) => <option key={right} value={right}>{right}</option>)}
          </select>
        </label>
      ))}
    </fieldset>
  );
}
