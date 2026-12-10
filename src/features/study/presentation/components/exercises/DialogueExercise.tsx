import { helpText } from "@/domain/models/exercise";
import type { ExerciseProps } from "./exercise-props";

/**
 * A branching conversation: one line at a time, the learner picks a reply. Story 67: the other
 * person speaks in a bubble on the left; the replies are bubbles on the right.
 */
export function DialogueExercise({ record, draft, onDraft, locked, locale, copy, labelId }: ExerciseProps) {
  const { item } = record;
  if (item.kind !== "dialogue") return null;
  const node = item.nodes.find((candidate) => candidate.id === record.node) ?? item.nodes[0];
  if (!node) return null;
  const selected = draft?.kind === "reply" && draft.node === node.id ? draft.choice : null;
  const previous = record.last?.next ? record.last.reason : undefined;
  return (
    <div className="dialogue grid gap-3">
      {previous && <p className="m-0 text-sm" role="status">{helpText(previous, locale)}</p>}
      <p className="dialogue-line m-0" lang={item.language}><strong>{node.speaker}</strong> {node.line}</p>
      <div className="answer-options answer-options--replies" role="radiogroup" aria-labelledby={labelId}>
        {node.choices.map((choice, index) => (
          <label key={`${node.id}-${index}`} className={`answer-option${selected === index ? " answer-option--selected" : ""}${locked ? " answer-option--locked" : ""}`}>
            <input type="radio" name={`${item.id}-${node.id}`} checked={selected === index} disabled={locked} onChange={() => onDraft({ kind: "reply", node: node.id, choice: index })} />
            <span>{copy.you}</span>
            <strong lang={item.language}>{choice.text}</strong>
          </label>
        ))}
      </div>
    </div>
  );
}
