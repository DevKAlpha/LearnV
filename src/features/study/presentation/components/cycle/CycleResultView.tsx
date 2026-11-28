import "@/styles/advanced-path.css";
import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { useI18n } from "@/application/i18n/I18nContext";
import { companionState } from "@/domain/models/companion";
import { conceptToRevisit, type CycleState, type CycleSummary } from "@/domain/models/cycle-session";
import { acceptedAnswers, helpText, type HelpLocale } from "@/domain/models/exercise";
import type { StageProgress, TestLanguage, TestStage } from "@/domain/models/language-test";
import { itemOutcome } from "@/domain/models/socratic";
import { conceptLabels } from "@/infrastructure/data/exercises/concept-labels";
import { getLanguagePath, getNextLanguageStage } from "@/infrastructure/data/language-paths";
import { advancedPathCopy } from "@/infrastructure/i18n/advanced-path-copy";
import type { CycleCopy } from "@/infrastructure/i18n/cycle-copy";
import { motivationCopy } from "@/infrastructure/i18n/motivation-copy";
import { celebrate } from "@/shared/effects/celebrate";
import { AppIcon } from "@/shared/ui/AppIcon";
import { Companion } from "@/shared/ui/Companion";
import { LanguageCulture } from "@/shared/ui/LanguageCulture";
import { getLanguagePathHref } from "../learning-path-layout";
import { SpiralLearningNote } from "../SpiralLearningNote";

type Props = {
  language: TestLanguage;
  stage: TestStage;
  state: Pick<CycleState, "records" | "production" | "timedOut">;
  summary: CycleSummary;
  trackProgress: Record<string, StageProgress>;
  isAdvancedStage: boolean;
  recordingUrl: string | null;
  reviewCount: number;
  onRestart: () => void;
  copy: CycleCopy;
};

/** End of a cycle: how items were solved, the production evidence, each item to revisit, next step. */
export function CycleResultView({ language, stage, state, summary, trackProgress, isAdvancedStage, recordingUrl, reviewCount, onRestart, copy }: Props) {
  const { copy: app, locale } = useI18n();
  const help = locale as HelpLocale;
  const path = getLanguagePath(language, trackProgress);
  const advanced = advancedPathCopy[locale];
  const nextStage = getNextLanguageStage(language, stage.id, trackProgress);
  const promoted = summary.passed && !isAdvancedStage && path.advancedUnlocked;
  const method = state.production?.method ?? "none";
  // Phase 10.6: one line to close the cycle, where to start tomorrow.
  const reflection = motivationCopy[locale].reflection;
  const revisit = conceptToRevisit(state.records);
  const revisitLabel = revisit ? conceptLabels[revisit] : undefined;
  const buddy = companionState({ place: "result", firstTry: summary.firstTry, total: summary.total });
  const revisitName = revisit ? (revisitLabel ? helpText(revisitLabel, help) : motivationCopy[locale].mastery.general(app.analysis.skillLabels[stage.skill])) : null;
  const celebrated = useRef(false);
  useEffect(() => {
    if (!summary.passed || celebrated.current) return;
    celebrated.current = true;
    void celebrate("pass", locale);
  }, [summary.passed, locale]);

  return (
    <div className={`page test-result-page test-result-page--${language}`} id="test-session-top" data-help-practice="result" data-help-phase={isAdvancedStage ? "advanced" : "foundation"}>
      <header className="result-hero">
        <LanguageCulture language={language} variant="badge" />
        <span className="eyebrow">{app.tests.resultKicker}</span>
        <span className="result-hero__icon" aria-hidden="true"><AppIcon name={summary.passed ? "test" : "refresh"} /></span>
        <h1>{app.tests.resultTitle}</h1>
        <p>{summary.passed ? app.tests.resultPass : app.tests.resultRetry}</p>
        {state.timedOut && <p role="status">{copy.timedOut}</p>}
        {promoted && <aside className="advanced-path-notice" role="status"><strong>{language === "en" ? advanced.title : advanced.koreanTitle}</strong><p>{advanced.intro}</p><small>{advanced.notice}</small></aside>}
        {isAdvancedStage && path.complete && <p role="status">{advanced.finished}</p>}
        <div className="result-score-row">
          <div><strong>{summary.score}</strong><small>/ 100 · {app.tests.score}</small></div>
          <div><strong>{method === "none" ? "!" : <AppIcon name="check" className="app-icon--glyph" />}</strong><small>{copy.evidence[method]}</small></div>
        </div>
        <span className="result-correct-count">{copy.outcomeLine(summary.firstTry, summary.assisted, summary.explained)}{summary.unsolved ? ` · ${copy.unsolved(summary.unsolved)}` : ""}</span>
        {summary.sure.total > 0 && <p className="cycle-calibration">{copy.calibration(summary.sure.right, summary.sure.total)}</p>}
        {reviewCount > 0 && <p className="cycle-calibration">{copy.toReview(reviewCount)}</p>}
        <Companion size="sm" pose={buddy.pose} message={motivationCopy[locale].companion.messages[buddy.message](0)} />
        <p className="cycle-calibration" data-cycle-reflection><strong>{reflection.title}:</strong> {revisitName ? reflection.focus(revisitName) : reflection.allFirst}</p>
      </header>

      <section className="production-review" aria-labelledby="production-review-title">
        <span className="eyebrow">{app.tests.productiveTask}</span>
        <h2 id="production-review-title">{copy.evidence[method]}</h2>
        <p lang={language}>{stage.productionTask.prompt}</p>
        {state.production?.transcriptUsed && <p role="status">{copy.transcriptUsed}</p>}
        {state.production?.text && <blockquote lang={language}><small>{app.tests.yourDraft}</small>{state.production.text}</blockquote>}
        {recordingUrl && (
          // The learner's own recording: no caption track exists for it.
          // eslint-disable-next-line jsx-a11y/media-has-caption
          <div className="production-recording"><small>{app.tests.recordingReady}</small><audio controls src={recordingUrl} aria-label={app.tests.playRecording} /></div>
        )}
        <small className="production-privacy">{app.tests.productionNotice}</small>
      </section>

      <section className="answer-review" aria-labelledby="answer-review-title">
        <div className="section-heading"><div><span className="eyebrow">{app.ui.feedback}</span><h2 id="answer-review-title">{copy.reviewTitle}</h2></div></div>
        {state.records.map((entry, index) => {
          const outcome = itemOutcome(entry.item, entry.progress);
          const explain = entry.item.ladder.rungs.filter((rung) => rung.kind === "explain").at(-1);
          const answer = acceptedAnswers(entry.item)[0];
          const reason = entry.item.kind === "choice" || entry.item.kind === "listen-choice" ? entry.item.options[entry.item.answer]?.reason : undefined;
          return (
            <details className={`answer-review-item answer-review-item--${outcome === "first-try" ? "correct" : "wrong"}`} key={entry.item.id}>
              <summary>
                <span>{outcome === "first-try" ? <AppIcon name="check" className="app-icon--glyph" /> : <AppIcon name="sparkle" className="app-icon--glyph" />}</span>
                <strong>{index + 1}. {copy.section[entry.section]} · {copy.path[outcome ?? "unsolved"]}</strong>
                <i aria-hidden="true">＋</i>
              </summary>
              <div>
                <p className="answer-review-prompt">{helpText(entry.item.prompt, help)}</p>
                <dl>
                  {answer && <div><dt>{app.tests.correctAnswer}</dt><dd lang={language}>{answer}</dd></div>}
                  {reason && <div><dt>{app.tests.explanation}</dt><dd>{helpText(reason, help)}</dd></div>}
                  {explain && <div><dt>{copy.lesson}</dt><dd>{helpText(explain.text, help)}</dd></div>}
                  {entry.item.example && <div><dt>{copy.example}</dt><dd lang={language}>{entry.item.example}</dd></div>}
                </dl>
              </div>
            </details>
          );
        })}
      </section>

      {language === "ko" && stage.review?.status === "automated" && <p className="cycle-review-notice" role="note">{copy.reviewNotice}</p>}
      {summary.passed && nextStage && <SpiralLearningNote stage={nextStage} next />}
      <p className="test-disclaimer">◎ {app.tests.nonOfficial}</p>
      <div className="result-actions">
        {summary.passed && nextStage && <Link className="test-primary-action" to={`/tests/${language}/${nextStage.id}`}>{app.tests.nextTest}<span aria-hidden="true"><AppIcon name="arrow-right" className="app-icon--glyph" /></span></Link>}
        <button className="test-secondary-action" type="button" onClick={onRestart}>{app.tests.repeatTest}<span aria-hidden="true"><AppIcon name="refresh" className="app-icon--glyph" /></span></button>
        <Link className="test-text-action" to={getLanguagePathHref(language, stage.skill, !isAdvancedStage && !promoted ? "foundation" : "advanced")}>{app.tests.backPath}</Link>
      </div>
    </div>
  );
}
