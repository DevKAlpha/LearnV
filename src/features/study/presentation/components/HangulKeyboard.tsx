import { useState } from "react";
import { KEYBOARD_ROWS } from "@/domain/models/hangul";

type Labels = { group: string; erase: string; space: string; shift: string };
type Props =
  /** Reference picture of the 2-set layout (Hangul page): hidden from assistive technology. */
  | { onKey?: undefined }
  /** On-screen typing for learners without a Korean keyboard; keys compose blocks (see typeJamo). */
  | { onKey: (jamo: string) => void; onErase: () => void; onSpace: () => void; labels: Labels };

const key = "relative grid aspect-square min-w-0 flex-[0_1_min(8vw,3rem)] place-items-center rounded-xl border-2 border-edge bg-cream text-[clamp(0.95rem,4vw,1.35rem)] font-black";
const control = "ui-btn min-h-11 border-edge bg-paper px-3 text-sm text-fg";

/** The 2-set (두벌식) keyboard, as a picture or as keys that type. */
export function HangulKeyboard(props: Props) {
  const [shift, setShift] = useState(false);
  if (!props.onKey) {
    return (
      <div className="grid grid-cols-[minmax(0,1fr)] gap-1.5" aria-hidden="true">
        {KEYBOARD_ROWS.map((row, rowIndex) => (
          <div key={rowIndex} className="flex justify-center gap-1" style={{ paddingInlineStart: `${rowIndex * 0.9}rem` }}>
            {row.map(([letter, jamo, shifted]) => (
              <span key={letter} className={key} lang="ko">
                {jamo}
                <small className="absolute bottom-0.5 right-1 text-xs font-bold uppercase opacity-70">{letter}</small>
                {shifted && <small className="absolute left-1 top-0.5 text-xs opacity-70">{shifted}</small>}
              </span>
            ))}
          </div>
        ))}
      </div>
    );
  }
  const { onKey, onErase, onSpace, labels } = props;
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-1.5" role="group" aria-label={labels.group}>
      {KEYBOARD_ROWS.map((row, rowIndex) => (
        <div key={rowIndex} className="flex justify-center gap-1" style={{ paddingInlineStart: `${rowIndex * 0.9}rem` }}>
          {row.map(([letter, jamo, shifted]) => {
            const typed = shift && shifted ? shifted : jamo;
            return <button key={letter} type="button" className={`${key} cursor-pointer text-fg`} lang="ko" onClick={() => onKey(typed)}>{typed}</button>;
          })}
        </div>
      ))}
      <div className="flex flex-wrap justify-center gap-2">
        <button type="button" className={control} aria-pressed={shift} onClick={() => setShift((value) => !value)}>{labels.shift}</button>
        <button type="button" className={`${control} min-w-32`} onClick={onSpace}>{labels.space}</button>
        <button type="button" className={control} onClick={onErase}>{labels.erase}</button>
      </div>
    </div>
  );
}
