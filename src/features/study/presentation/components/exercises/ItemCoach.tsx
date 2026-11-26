import type { ItemRecord } from "@/domain/models/cycle-session";
import { helpText, type HelpLocale } from "@/domain/models/exercise";
import { currentRung, isExplained, itemOutcome } from "@/domain/models/socratic";
import type { CycleCopy } from "@/infrastructure/i18n/cycle-copy";
import { AppIcon } from "@/shared/ui/AppIcon";

type Props = { record: ItemRecord; locale: HelpLocale; copy: CycleCopy; onWhy: (choice: number) => void };

/**
 * The Socratic coach under an item: after a miss, the next rung of the ladder (never the answer);
 * once solved, one line of feedback with the lesson and example on demand, and sometimes
 * "why does it work?". Announced politely to screen readers.
 */
export function ItemCoach({ record, locale, copy, onWhy }: Props) {
  const { item, progress, last } = record;
  const rung = currentRung(item, progress);
  const outcome = itemOutcome(item, progress);
  const explain = item.ladder.rungs.filter((step) => step.kind === "explain").at(-1);
  const triedReasons = item.kind === "choice" || item.kind === "listen-choice"
    ? record.tried.map((index) => ({ text: item.options[index]?.text ?? "", reason: helpText(item.options[index]?.reason, locale) })).filter((entry) => entry.reason)
    : [];
  return (
    <div className="cycle-coach" aria-live="polite">
      {record.transcript && <p className="cycle-transcript-note">{copy.transcriptItem}</p>}
      {!progress.solved && rung && (
        <aside className={`question-feedback question-feedback--review cycle-rung cycle-rung--${rung.kind}`}>
          <header><span aria-hidden="true"><AppIcon name="sparkle" className="app-icon--glyph" /></span><strong>{copy.notYet} {copy.rung[rung.kind]}</strong></header>
          {last?.reason && item.kind === "dialogue" && <p>{helpText(last.reason, locale)}</p>}
          <p>{helpText(rung.text, locale)}</p>
          {isExplained(item, progress) && <p className="cycle-rung__then"><strong>{copy.nowAnswer}</strong></p>}
        </aside>
      )}
      {progress.solved && outcome && (
        <aside className="question-feedback question-feedback--correct">
          <header><span aria-hidden="true"><AppIcon name="check" className="app-icon--glyph" /></span><strong>{copy.solved[outcome]}</strong></header>
          {last?.reason && <p>{helpText(last.reason, locale)}</p>}
          {last?.notes.map((note) => <p key={note}>{copy.notes[note]}</p>)}
          {(explain || item.example || triedReasons.length > 0) && (
            <details className="cycle-lesson">
              <summary>{copy.lessonToggle}</summary>
              <dl>
                {explain && <div><dt>{copy.lesson}</dt><dd>{helpText(explain.text, locale)}</dd></div>}
                {item.example && <div><dt>{copy.example}</dt><dd lang={item.language}>{item.example}</dd></div>}
                {triedReasons.length > 0 && <div><dt>{copy.otherReasons}</dt><dd><ul>{triedReasons.map((entry) => <li key={entry.text}><span lang={item.language}>{entry.text}</span>: {entry.reason}</li>)}</ul></dd></div>}
              </dl>
            </details>
          )}
        </aside>
      )}
      {progress.solved && record.why.asked && item.why && (
        <fieldset className="cycle-why">
          <legend>{copy.whyTitle}</legend>
          {item.why.options.map((option, index) => (
            <label key={index} className={`answer-option${record.why.chosen === index ? " answer-option--selected" : ""}${record.why.chosen !== null ? " answer-option--locked" : ""}`}>
              <input type="radio" name={`${item.id}-why`} checked={record.why.chosen === index} disabled={record.why.chosen !== null} onChange={() => onWhy(index)} />
              <span>{String.fromCharCode(65 + index)}</span>
              <strong>{helpText(option, locale)}</strong>
            </label>
          ))}
          {record.why.chosen !== null && (
            <p role="status">{record.why.chosen === item.why.answer ? copy.whyRight : `${copy.whyWrong} ${helpText(item.why.options[item.why.answer], locale)}`}</p>
          )}
        </fieldset>
      )}
    </div>
  );
}
