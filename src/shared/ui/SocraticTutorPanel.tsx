import "@/styles/tailwind-study.css";
import { useId, useState } from "react";
import { AI_CONSENT_VERSION, type TutorMode } from "@learnv/schemas/feedback-api";
import { useI18n } from "@/application/i18n/I18nContext";
import { useAiFeedback } from "@/application/controllers/useAiFeedback";
import { tutorFocusOf, useSocraticTutor, type TutorContext } from "@/application/controllers/useSocraticTutor";
import type { LadderStep } from "@/domain/models/socratic-writing";
import { syncApiBase } from "@/infrastructure/sync/sync-config";
import { aiFeedbackCopy } from "@/infrastructure/i18n/ai-feedback-copy";
import { socraticTutorCopy } from "@/infrastructure/i18n/socratic-tutor-copy";
import { AiConsent } from "./AiFeedbackPanel";

const button = "ui-btn w-fit px-4 disabled:opacity-60";
const primary = `${button} border-ink bg-accent text-ink`;
const secondary = `${button} border-edge bg-paper text-fg`;

type Props = {
  mode: TutorMode;
  language: "en" | "ko";
  /** The task as the learner sees it. */
  task: string;
  /** The learner's draft, or the transcript of their spoken answer. */
  draft: string;
  /** The offline ladder for the weakest point (see socratic-writing.ts); empty to show only the AI tutor. */
  steps: readonly LadderStep[];
};

/**
 * The Socratic tutor (story 63). The guiding questions of the offline ladder work everywhere; in
 * builds with an account API, a signed-in learner who accepted the AI notice can also talk to the
 * AI tutor, one question per turn. Any failure leaves the offline ladder in place. Loaded lazily.
 */
export function SocraticTutorPanel({ mode, language, task, draft, steps }: Props) {
  const { locale } = useI18n();
  const copy = socraticTutorCopy[locale];
  const id = useId();
  const [level, setLevel] = useState(0);
  const ladderKey = steps.map((step) => `${step.focus}:${step.level}`).join("|");
  const [shownFor, setShownFor] = useState(ladderKey);
  // A new weak point starts its ladder again at the open question.
  if (shownFor !== ladderKey) { setShownFor(ladderKey); setLevel(0); }
  const step = steps[Math.min(level, steps.length - 1)];

  return (
    <section className="ui-panel gap-3 p-[clamp(14px,3vw,20px)] text-left" aria-labelledby={`${id}-title`} data-socratic-tutor={mode}>
      <div className="grid gap-1">
        <span className="eyebrow">{copy.kicker}</span>
        <h3 id={`${id}-title`} className="m-0 text-xl leading-tight">{copy.title}</h3>
        <p className="m-0 text-[0.95rem] leading-relaxed">{copy.intro}</p>
      </div>
      {step && (
        <div className="grid gap-2 rounded-2xl border-2 border-dashed border-edge p-3" data-ladder-focus={step.focus} data-ladder-level={step.level}>
          <small className="font-extrabold uppercase tracking-wider">{copy.guided} · {copy.levels[step.level]}</small>
          <p className="m-0 font-bold leading-relaxed" aria-live="polite">{step.level === "open" ? copy.ladder[step.focus].open : step.level === "locate" ? copy.ladder[step.focus].locate(step.items ?? []) : copy.ladder[step.focus].rule}</p>
          {level < steps.length - 1
            ? <button type="button" className={secondary} onClick={() => setLevel((value) => value + 1)}>{copy.nextHint}</button>
            : steps.length > 1 && <small>{copy.noMoreHints}</small>}
        </div>
      )}
      {syncApiBase && <AiTutor context={{ mode, language, task, draft, focus: steps.map((entry) => tutorFocusOf(entry.focus)), locale }} />}
    </section>
  );
}

/** The AI part: only with a session, the server's AI enabled and the current consent. */
function AiTutor({ context }: { context: TutorContext }) {
  const { locale } = useI18n();
  const copy = socraticTutorCopy[locale].ai;
  const notice = aiFeedbackCopy[locale];
  const id = useId();
  const ai = useAiFeedback();
  const tutor = useSocraticTutor();
  const [answer, setAnswer] = useState("");

  if (!ai.signedIn || !ai.status?.enabled) return null;
  const consented = ai.status.consent?.version === AI_CONSENT_VERSION;
  const quota = tutor.quota ?? ai.status.quota;
  const spent = quota.used >= quota.limit;
  const lastTutor = tutor.dialogue.at(-1)?.role === "tutor";
  const canReply = lastTutor && !tutor.done && !tutor.busy && tutor.replies < tutor.maxReplies && !tutor.failed;

  return (
    <div className="grid gap-2 border-x-0 border-b-0 border-t-2 border-dashed border-current/25 pt-3" data-ai-tutor>
      <strong>{copy.title}</strong>
      <p className="m-0 text-sm">{copy.intro}</p>
      {!consented ? <AiConsent ai={ai} copy={notice} /> : (
        <>
          {tutor.dialogue.length > 0 && (
            <ol className="m-0 grid list-none gap-2 p-0" aria-label={copy.title}>
              {tutor.dialogue.map((entry, index) => (
                <li key={index} className={`grid gap-1 rounded-2xl border-2 p-2.5 ${entry.role === "tutor" ? "border-edge bg-cream" : "border-current/25 bg-paper"}`} data-tutor-entry={entry.role}>
                  <small className="font-extrabold">{entry.role === "tutor" ? copy.tutor : copy.you}</small>
                  {entry.quote && <span className="text-sm"><small className="font-extrabold">{copy.quote}: </small><q lang={context.language}>{entry.quote}</q></span>}
                  <span>{entry.text}</span>
                </li>
              ))}
            </ol>
          )}
          {tutor.busy && <p className="m-0 text-sm" role="status">{copy.thinking}</p>}
          {tutor.failed && <p className="m-0 font-bold" role="alert">{copy.fallback}</p>}
          {tutor.done && <p className="m-0 font-bold" role="status">{copy.done}</p>}
          {canReply && (
            <form className="grid gap-2" onSubmit={(event) => { event.preventDefault(); void tutor.reply(context, answer).then(() => setAnswer("")); }}>
              <label htmlFor={`${id}-answer`} className="font-extrabold">{copy.reply}</label>
              <textarea id={`${id}-answer`} className="ui-field min-h-24 w-full py-2" maxLength={1_500} value={answer} onChange={(event) => setAnswer(event.target.value)} />
              <span className="flex flex-wrap items-center gap-3">
                <button type="submit" className={primary} disabled={!answer.trim()}>{copy.send}</button>
                <small>{copy.replies(tutor.replies, tutor.maxReplies)}</small>
              </span>
            </form>
          )}
          {(tutor.dialogue.length === 0 || tutor.done || tutor.failed) && !tutor.busy && (
            <span className="flex flex-wrap items-center gap-3">
              <button type="button" className={primary} disabled={spent || !context.draft.trim()} onClick={() => void tutor.start(context)}>{tutor.dialogue.length ? copy.restart : copy.start}</button>
              <small>{notice.quota(quota.used, quota.limit)}</small>
            </span>
          )}
        </>
      )}
    </div>
  );
}
