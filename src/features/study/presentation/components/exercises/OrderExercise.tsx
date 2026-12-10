import { useMemo, useState } from "react";
import { seededRandom, shuffle } from "@/domain/models/random";
import { sessionSeed } from "@/domain/models/adaptive-selection";
import { AppIcon } from "@/shared/ui/AppIcon";
import type { ExerciseProps } from "./exercise-props";

const chip = "ui-btn min-h-11 border-edge px-3 py-1.5 text-base";

/** The blocks in a stable shuffled order that is never already the answer. */
export function orderBank(tokens: readonly string[], id: string): string[] {
  const bank = shuffle([...tokens], seededRandom(sessionSeed(id, 0, "order")));
  if (bank.length > 1 && bank.join("\u0000") === tokens.join("\u0000")) bank.push(bank.shift()!);
  return bank;
}

/**
 * Arrange blocks without dragging: tap a block to place it, tap again to take it back, and move
 * placed blocks with buttons. Works the same with a mouse, a finger, a keyboard or a switch.
 */
export function OrderExercise({ record, onDraft, locked, copy, labelId }: ExerciseProps) {
  const { item } = record;
  const bank = useMemo(() => (item.kind === "order" ? orderBank(item.tokens, item.id) : []), [item]);
  const [placed, setPlaced] = useState<number[]>([]);
  if (item.kind !== "order") return null;
  const change = (next: number[]) => { setPlaced(next); onDraft({ kind: "order", blocks: next.map((index) => bank[index]!) }); };
  const toggle = (index: number) => change(placed.includes(index) ? placed.filter((value) => value !== index) : [...placed, index]);
  const move = (position: number, step: -1 | 1) => {
    const next = [...placed];
    const target = position + step;
    if (target < 0 || target >= next.length) return;
    [next[position], next[target]] = [next[target]!, next[position]!];
    change(next);
  };
  return (
    <div className="grid gap-3">
      <p className="m-0 text-sm">{copy.orderHelp}</p>
      <section className="order-rail grid gap-2 rounded-2xl border-2 border-edge bg-paper p-3" aria-label={copy.orderSentence}>
        <strong className="text-sm">{copy.orderSentence}</strong>
        {placed.length === 0 ? (
          <>
            <p className="m-0 text-sm" aria-live="polite">{copy.orderEmpty}</p>
            {/* Story 67: one empty slot per block, so the length of the sentence shows. */}
            <ol className="order-slots m-0 flex list-none flex-wrap gap-2 p-0" aria-hidden="true">{bank.map((_, index) => <li key={index} className="order-slot" />)}</ol>
          </>
        ) : (
          <ol className="m-0 flex list-none flex-wrap gap-2 p-0" aria-live="polite">
            {placed.map((bankIndex, position) => (
              <li key={bankIndex} className="order-block flex items-center gap-1 rounded-full border-2 border-ink bg-accent px-2 text-ink">
                <span lang={item.language} className="px-1 text-base font-bold">{bank[bankIndex]}</span>
                {!locked && <>
                  <button type="button" className="min-h-11 min-w-9 cursor-pointer border-0 bg-transparent text-ink disabled:opacity-40" disabled={position === 0} aria-label={`${copy.moveEarlier}: ${bank[bankIndex]}`} onClick={() => move(position, -1)}><AppIcon name="arrow-left" className="app-icon--glyph" /></button>
                  <button type="button" className="min-h-11 min-w-9 cursor-pointer border-0 bg-transparent text-ink disabled:opacity-40" disabled={position === placed.length - 1} aria-label={`${copy.moveLater}: ${bank[bankIndex]}`} onClick={() => move(position, 1)}><AppIcon name="arrow-right" className="app-icon--glyph" /></button>
                </>}
              </li>
            ))}
            {bank.slice(placed.length).map((_, index) => <li key={`slot-${index}`} className="order-slot" aria-hidden="true" />)}
          </ol>
        )}
      </section>
      <div className="grid gap-2" role="group" aria-labelledby={labelId}>
        <strong className="text-sm">{copy.orderBank}</strong>
        <div className="flex flex-wrap gap-2">
          {bank.map((token, index) => (
            <button key={index} type="button" lang={item.language} aria-pressed={placed.includes(index)} disabled={locked}
              className={`${chip} ${placed.includes(index) ? "bg-cream text-fg opacity-60" : "bg-paper text-fg"}`} onClick={() => toggle(index)}>{token}</button>
          ))}
        </div>
      </div>
    </div>
  );
}
