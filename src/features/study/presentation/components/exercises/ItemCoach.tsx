import { Fragment, useEffect } from "react";
import { useQuickSpeech } from "@/application/controllers/useQuickSpeech";
import type { ItemRecord } from "@/domain/models/cycle-session";
import { helpText, type ExerciseItem, type HelpLocale } from "@/domain/models/exercise";
import { answerDiff, matchReview, responseText, solutionOf, whyOf, type AnswerDiff, type Solution } from "@/domain/models/exercise-solution";
import type { Draft } from "@/domain/models/item-check";
import { currentRung, isExplained, isRevealed, itemOutcome } from "@/domain/models/socratic";
import type { CycleCopy } from "@/infrastructure/i18n/cycle-copy";
import { exerciseMethodCopy, type ExerciseMethodCopy } from "@/infrastructure/i18n/exercise-method-copy";
import { AppIcon } from "@/shared/ui/AppIcon";

type Props = {
  record: ItemRecord;
  locale: HelpLocale;
  copy: CycleCopy;
  onWhy: (choice: number) => void;
  /** The learner's last wrong answer on this item, for "How to fix it" (story 67). */
  missed?: Draft | null;
};

const CHOICES = new Set<ExerciseItem["kind"]>(["choice", "listen-choice", "dialogue"]);
const SOUND = new Set<ExerciseItem["kind"]>(["shadow", "minimal-pair"]);
/** Kinds whose solution marks its own key part; the others are compared word by word. */
const MARKED = new Set<ExerciseItem["kind"]>(["cloze", "spot-error", "minimal-pair"]);

/** The correct form, with the part to learn highlighted. */
function Form({ solution, diff, language }: { solution: Solution; diff: AnswerDiff | null; language: string }) {
  return (
    <p className="cycle-form" lang={language}>
      {diff
        ? diff.expected.map((token, index) => <Fragment key={index}>{index ? " " : ""}{token.state === "changed" ? <mark>{token.text}</mark> : token.text}</Fragment>)
        : solution.parts.map((part, index) => (part.mark ? <mark key={index}>{part.text}</mark> : <Fragment key={index}>{part.text}</Fragment>))}
    </p>
  );
}

function Steps({ method, kind }: { method: ExerciseMethodCopy; kind: ExerciseItem["kind"] }) {
  return (
    <div className="cycle-steps">
      <strong>{method.method}</strong>
      <ol>{method.kinds[kind].steps.map((step) => <li key={step}>{step}</li>)}</ol>
    </div>
  );
}

/**
 * The coach under an item (stories 63 and 67). After a miss, the next rung of the ladder, with
 * the method of the activity once the explanation is reached. A miss after the explanation shows
 * "How to fix it": the learner's answer with the words to change, the correct form and its rule;
 * they still type or choose it themselves. Once solved, "Why" is always visible: the correct
 * form, the reason or rule, and "Listen to it"; the lesson and example stay under "See more".
 * Announced politely to screen readers.
 */
export function ItemCoach({ record, locale, copy, onWhy, missed = null }: Props) {
  const { item, progress, last } = record;
  const method = exerciseMethodCopy[locale];
  const speech = useQuickSpeech(item.language, true);
  const rung = currentRung(item, progress);
  const outcome = itemOutcome(item, progress);
  const revealed = isRevealed(progress);
  const response = responseText(item, missed) ?? record.wrong.at(-1) ?? null;
  const solution = solutionOf(item, { ...(response ? { response } : {}), node: record.node ?? null });
  const why = whyOf(item, last);
  const rule = helpText(why.rule ?? undefined, locale);
  const reason = helpText(why.reason ?? undefined, locale);
  const choice = CHOICES.has(item.kind);
  const diff = solution && response && !choice && !MARKED.has(item.kind) ? answerDiff(response, solution.text) : null;
  // The recorded clip of the solution is fetched as soon as it can be shown, so «Listen» starts at once.
  const shown = solution?.speakable && (progress.solved || revealed) ? solution.text : null;
  const { prepare } = speech;
  useEffect(() => { if (shown) prepare(shown); }, [shown, prepare]);
  const listen = solution?.speakable && speech.available
    ? <button type="button" className="cycle-listen" onClick={() => speech.speak(solution.text)}><AppIcon name="play" className="app-icon--glyph" /> {method.listenIt}</button>
    : null;
  const triedReasons = item.kind === "choice" || item.kind === "listen-choice"
    ? record.tried.map((index) => ({ text: item.options[index]?.text ?? "", reason: helpText(item.options[index]?.reason, locale) })).filter((entry) => entry.reason)
    : [];
  const wrongPairs = item.kind === "match" && missed?.kind === "match" ? matchReview(item, missed.chosen).filter((pair) => !pair.ok) : [];
  return (
    <div className="cycle-coach" aria-live="polite">
      {record.transcript && <p className="cycle-transcript-note">{copy.transcriptItem}</p>}
      {!progress.solved && revealed && (
        <aside className="question-feedback question-feedback--review cycle-solution" data-coach="solution">
          <header><span aria-hidden="true"><AppIcon name="sparkle" className="app-icon--glyph" /></span><strong>{method.correctionTitle}</strong></header>
          {last?.reason && item.kind === "dialogue" && <p>{helpText(last.reason, locale)}</p>}
          {(response || wrongPairs.length > 0) && (
            <div className="cycle-solution__row cycle-solution__row--yours">
              <span>{method.yourAnswer}</span>
              {wrongPairs.length > 0
                ? <ul lang={item.language}>{wrongPairs.map((pair) => <li key={pair.left}>{method.matchWrong(pair.left, pair.chosen, pair.right)}</li>)}</ul>
                : <p lang={item.language}>{choice || !solution
                  ? <del>{response}</del>
                  : answerDiff(response ?? "", solution.text).response.map((token, index) => <Fragment key={index}>{index ? " " : ""}{token.state === "changed" ? <del>{token.text}</del> : token.text}</Fragment>)}</p>}
            </div>
          )}
          {solution && (
            <div className="cycle-solution__row cycle-solution__row--right">
              <span>{method.correctForm}</span>
              {solution.pairs
                ? <ul lang={item.language}>{solution.pairs.map(([left, right]) => <li key={left}>{left} = <mark>{right}</mark></li>)}</ul>
                : <Form solution={solution} diff={diff} language={item.language} />}
              {solution.replaced && <p className="cycle-solution__note">{method.replaced(solution.replaced, item.kind === "spot-error" ? item.correction : "")}</p>}
              {listen}
            </div>
          )}
          {rule && <div className="cycle-solution__row"><span>{SOUND.has(item.kind) ? method.whySound : method.why}</span><p>{rule}</p></div>}
          <Steps method={method} kind={item.kind} />
          <p className="cycle-rung__then"><strong>{method.nowYou}</strong></p>
        </aside>
      )}
      {!progress.solved && !revealed && rung && (
        <aside className={`question-feedback question-feedback--review cycle-rung cycle-rung--${rung.kind}`} data-coach="hint">
          <header><span aria-hidden="true"><AppIcon name="sparkle" className="app-icon--glyph" /></span><strong>{copy.notYet} {copy.rung[rung.kind]}</strong></header>
          {last?.reason && item.kind === "dialogue" && <p>{helpText(last.reason, locale)}</p>}
          <p>{helpText(rung.text, locale)}</p>
          {isExplained(item, progress) && <Steps method={method} kind={item.kind} />}
          {isExplained(item, progress) && <p className="cycle-rung__then"><strong>{copy.nowAnswer}</strong></p>}
        </aside>
      )}
      {progress.solved && outcome && (
        <aside className="question-feedback question-feedback--correct cycle-success" data-coach="why">
          <header><span aria-hidden="true"><AppIcon name="check" className="app-icon--glyph" /></span><strong>{copy.solved[outcome]}</strong></header>
          {solution && !choice && !solution.pairs && <Form solution={solution} diff={null} language={item.language} />}
          {(reason || rule) && <p className="cycle-why-line"><strong>{SOUND.has(item.kind) ? method.whySound : method.why}:</strong> {reason || rule}</p>}
          {listen}
          {last?.notes.map((note) => <p key={note}>{copy.notes[note]}</p>)}
          {((reason && rule) || item.example || triedReasons.length > 0) && (
            <details className="cycle-lesson">
              <summary>{method.seeMore}</summary>
              <dl>
                {reason && rule && <div><dt>{copy.lesson}</dt><dd>{rule}</dd></div>}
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
