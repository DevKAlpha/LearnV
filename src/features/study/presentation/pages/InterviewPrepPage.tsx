import "@/styles/routes/interview-prep-page.css";
import { scopedStorageKey } from "@/infrastructure/config/app-scope";
import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { openInterviewChatbot } from "@/application/controllers/interviewChatbotEvents";
import { trackLearning } from "@/application/controllers/learningJourneyEvents";
import type { LearningJourneyController } from "@/application/controllers/useLearningJourney";
import { useI18n } from "@/application/i18n/I18nContext";
import { localize } from "@/domain/models/i18n";
import { interviewLearningLinkCopy } from "@/infrastructure/data/interview-learning-link";
import { interviewQuestions, interviewTips } from "@/infrastructure/data/interview-prep";
import { recordLearningError } from "@/infrastructure/data/learning-error-log";
import { onStorageKeyChange } from "@/infrastructure/storage/storage-events";
import { AppIcon } from "@/shared/ui/AppIcon";
import { LiteYouTube } from "@/shared/ui/LiteYouTube";
import { InterviewPreparation2027 } from "@/shared/ui/InterviewPreparation2027";
import { interview2027 } from "@/infrastructure/data/interview-2027";
import { syncApiBase } from "@/infrastructure/sync/sync-config";

// Only builds with an account API ship it (it brings the API client and zod).
const AiFeedbackPanel = lazy(() => import("@/shared/ui/AiFeedbackPanel").then((module) => ({ default: module.AiFeedbackPanel })));
/** Shorter answers get the self-check only: there is not enough to comment on. */
const MIN_AI_ANSWER = 40;

type Category = "all" | "motivation" | "academic" | "adaptation" | "contribution";
type SavedPractice = Record<string, { answer: string; checked: boolean[] }>;
const INTERVIEW_STORAGE_KEY = scopedStorageKey("learnv-interview-practice-v1");

function readSavedPractice(): SavedPractice {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(INTERVIEW_STORAGE_KEY) ?? "{}");
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("Invalid interview practice shape");
    // Keep only well-formed entries for known questions; a damaged entry never breaks the page.
    const known = new Set(interviewQuestions.map((question) => question.id));
    const safe: SavedPractice = {};
    for (const [id, entry] of Object.entries(parsed as Record<string, unknown>)) {
      if (!known.has(id) || !entry || typeof entry !== "object") continue;
      const { answer, checked } = entry as { answer?: unknown; checked?: unknown };
      safe[id] = {
        answer: typeof answer === "string" ? answer.slice(0, 6000) : "",
        checked: Array.from({ length: 4 }, (_, index) => Array.isArray(checked) && checked[index] === true),
      };
    }
    return safe;
  } catch (error) {
    recordLearningError({ area: "interview-preparation", code: "interview-practice-read-failed", error });
    return {};
  }
}

function questionIndexFor(category: Category, questionId: string) {
  return Math.max(0, interviewQuestions
    .filter((question) => question.category === category)
    .findIndex((question) => question.id === questionId));
}

export function InterviewPrepPage({ learning }: { learning: LearningJourneyController }) {
  const { locale, copy } = useI18n();
  const { hash } = useLocation();
  const adaptation = learning.interviewAdaptation;
  const [category, setCategory] = useState<Category>(adaptation.category);
  const [practiceIndex, setPracticeIndex] = useState(() => questionIndexFor(adaptation.category, adaptation.questionId));
  const [savedPractice, setSavedPractice] = useState<SavedPractice>(readSavedPractice);
  const [secondsLeft, setSecondsLeft] = useState(75);
  const [timerRunning, setTimerRunning] = useState(false);
  const visibleQuestions = useMemo(() => interviewQuestions.filter((question) => category === "all" || question.category === category), [category]);
  const practiceQuestion = visibleQuestions[practiceIndex % visibleQuestions.length] ?? interviewQuestions[0];
  const currentPractice = savedPractice[practiceQuestion.id] ?? { answer: "", checked: [false, false, false, false] };
  const answer = currentPractice.answer;
  const checked = currentPractice.checked;
  const categories: Category[] = ["all", "motivation", "academic", "adaptation", "contribution"];
  const activeFocus = adaptation.focus;
  const learningLinkCopy = interviewLearningLinkCopy[locale];
  const scrollToSection = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });

  useEffect(() => onStorageKeyChange(INTERVIEW_STORAGE_KEY, () => setSavedPractice(readSavedPractice())), []);
  useEffect(() => {
    try {
      localStorage.setItem(INTERVIEW_STORAGE_KEY, JSON.stringify(savedPractice));
    } catch (error) {
      recordLearningError({ area: "interview-preparation", code: "interview-practice-write-failed", error });
    }
  }, [savedPractice]);
  useEffect(() => {
    if (!timerRunning || secondsLeft <= 0) return;
    const timer = window.setTimeout(() => setSecondsLeft((current) => current - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [secondsLeft, timerRunning]);
  useEffect(() => { if (secondsLeft === 0) setTimerRunning(false); }, [secondsLeft]);
  useEffect(() => {
    setCategory(adaptation.category);
    setPracticeIndex(questionIndexFor(adaptation.category, adaptation.questionId));
    setSecondsLeft(75);
    setTimerRunning(false);
  }, [adaptation.category, adaptation.questionId]);
  useEffect(() => {
    if (!hash) return;
    const frame = window.requestAnimationFrame(() => {
      document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: "auto", block: "start" });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [hash]);

  const changePractice = (direction: number) => {
    if (direction > 0 && (answer.trim().length > 0 || checked.some(Boolean))) {
      const score = Math.round((checked.filter(Boolean).length / checked.length) * 100);
      trackLearning({
        kind: "practice",
        itemId: practiceQuestion.id,
        language: adaptation.language,
        skill: "interview",
        score,
        passed: checked.every(Boolean),
        interviewFocus: activeFocus,
      });
    }
    setPracticeIndex((current) => (current + direction + visibleQuestions.length) % visibleQuestions.length);
    setSecondsLeft(75);
    setTimerRunning(false);
  };
  const updateCurrent = (next: Partial<{ answer: string; checked: boolean[] }>) => setSavedPractice((current) => ({ ...current, [practiceQuestion.id]: { ...currentPractice, ...next } }));
  const reviewLinkedMaterial = () => {
    trackLearning({ kind: "resource", itemId: `interview-material-${activeFocus}`, language: adaptation.language, skill: "interview" });
    scrollToSection(adaptation.sectionId);
  };
  const practiseLinkedFocus = () => {
    trackLearning({ kind: "resource", itemId: `interview-chat-link-${activeFocus}`, language: adaptation.language, skill: "interview" });
    openInterviewChatbot(activeFocus);
  };

  return (
    <div className="page interview-page" data-help-timed-running={timerRunning && secondsLeft > 0}>
      <header className="interview-hero">
        <div className="interview-hero__topline">
          <Link className="test-back-link" to="/study"><span aria-hidden="true"><AppIcon name="arrow-left" className="app-icon--glyph" /></span>{copy.interview.back}</Link>
          <span className="sticker sticker--yellow">{copy.interview.sticker}</span>
        </div>
        <h1>{copy.interview.title}</h1>
        <p>{copy.interview.intro}</p>
        <div className="interview-hero__facts">
          <button type="button" onClick={() => scrollToSection("simulator-title")}><b>01</b>{copy.interview.factDocuments}<i aria-hidden="true"><AppIcon name="arrow-down" className="app-icon--glyph" /></i></button>
          <button type="button" onClick={() => scrollToSection("interview-method-title")}><b>02</b>{copy.interview.factEvidence}<i aria-hidden="true"><AppIcon name="arrow-down" className="app-icon--glyph" /></i></button>
          <button type="button" onClick={() => scrollToSection("tips-title")}><b>03</b>{copy.interview.factAdaptation}<i aria-hidden="true"><AppIcon name="arrow-down" className="app-icon--glyph" /></i></button>
        </div>
      </header>

      <section className="interview-learning-bridge" id="interview-learning-bridge" aria-labelledby="interview-learning-bridge-title">
        <div className="interview-learning-bridge__heading">
          <span className="interview-learning-bridge__icon" aria-hidden="true"><AppIcon name="sparkle" /></span>
          <div>
            <span className="eyebrow">{learningLinkCopy.kicker}</span>
            <h2 id="interview-learning-bridge-title">{learningLinkCopy.title}</h2>
          </div>
        </div>
        <p>{learningLinkCopy.introduction}</p>
        <div className="interview-learning-bridge__actions">
          <button type="button" onClick={reviewLinkedMaterial}><AppIcon name="book" />{learningLinkCopy.review}</button>
          <button type="button" onClick={practiseLinkedFocus}><AppIcon name="chat" />{learningLinkCopy.practise}<span aria-hidden="true"><AppIcon name="arrow-right" className="app-icon--glyph" /></span></button>
        </div>
      </section>

      <InterviewPreparation2027 locale={locale} />

      <section className="interview-method" aria-labelledby="interview-method-title">
        <div className="section-heading"><div><span className="eyebrow">{copy.interview.methodKicker}</span><h2 id="interview-method-title">{copy.interview.methodTitle}</h2></div></div>
        <div className="interview-method-grid">
          {copy.interview.methodSteps.map((step, index) => <article key={step.title}><span>0{index + 1}</span><h3>{step.title}</h3><p>{step.text}</p></article>)}
        </div>
      </section>

      <section className="interview-simulator" aria-labelledby="simulator-title">
        <div className="section-heading"><div><span className="eyebrow">{copy.interview.practiceKicker}</span><h2 id="simulator-title">{copy.interview.practiceTitle}</h2></div><span className="count-pill">{interviewQuestions.length}</span></div>
        <div className="interview-category-chips" role="group" aria-label={copy.interview.categoriesLabel}>
          {categories.map((item) => <button type="button" className={category === item ? "type-chip type-chip--active" : "type-chip"} aria-pressed={category === item} onClick={() => { setCategory(item); setPracticeIndex(0); setSecondsLeft(75); setTimerRunning(false); }} key={item}>{copy.interview.categories[item]}</button>)}
        </div>
        <article className="interview-practice-card">
          <div className="interview-practice-card__top"><span>{practiceIndex + 1}/{visibleQuestions.length} · {copy.interview.randomQuestion}</span><small>{Math.floor(secondsLeft / 60)}:{String(secondsLeft % 60).padStart(2, "0")}</small></div>
          <h3>{localize(practiceQuestion.question, locale)}</h3>
          <p><strong>{copy.interview.whatItChecks}</strong>{localize(practiceQuestion.purpose, locale)}</p>
          <div className="interview-timer-controls"><button type="button" onClick={() => setTimerRunning((current) => !current)}>{timerRunning ? copy.ui.timerPause : copy.ui.timerStart}</button><button type="button" onClick={() => { setSecondsLeft(75); setTimerRunning(false); }}>{copy.ui.timerReset}</button></div>
          <textarea value={answer} onChange={(event) => updateCurrent({ answer: event.target.value })} placeholder={copy.interview.notesPlaceholder} aria-label={copy.interview.notesPlaceholder} />
          <details><summary>{copy.interview.showFollowUp}<span>＋</span></summary><p>{localize(practiceQuestion.followUp, locale)}</p></details>
          <div className="interview-self-check">
            <strong>{copy.interview.selfCheck}</strong>
            {copy.interview.rubric.map((item, index) => <label key={item}><input type="checkbox" checked={checked[index]} onChange={(event) => updateCurrent({ checked: checked.map((value, itemIndex) => itemIndex === index ? event.target.checked : value) })} /><span>{item}</span></label>)}
          </div>
          <div className="interview-question-navigation"><button type="button" onClick={() => changePractice(-1)}><span aria-hidden="true"><AppIcon name="arrow-left" className="app-icon--glyph" /></span>{copy.ui.previous}</button><button className="interview-next-button" type="button" onClick={() => changePractice(1)}>{copy.interview.nextQuestion}<span aria-hidden="true"><AppIcon name="arrow-right" className="app-icon--glyph" /></span></button></div>
        </article>
        {syncApiBase && (
          <Suspense fallback={null}>
            <AiFeedbackPanel
              key={practiceQuestion.id}
              text={answer}
              request={() => answer.trim().length >= MIN_AI_ANSWER
                ? { kind: "interview", body: { question: localize(practiceQuestion.question, locale), purpose: localize(practiceQuestion.purpose, locale), answer: answer.trim(), locale } }
                : null}
            />
          </Suspense>
        )}
      </section>

      <section className="interview-tips" aria-labelledby="tips-title">
        <div className="section-heading"><div><span className="eyebrow">{copy.interview.tipsKicker}</span><h2 id="tips-title">{copy.interview.tipsTitle}</h2></div></div>
        <div className="interview-tip-list">{interviewTips.map((tip, index) => <article key={index}><span>{String(index + 1).padStart(2, "0")}</span><p>{localize(tip, locale)}</p></article>)}</div>
      </section>

      <section className="interview-video" aria-labelledby="video-title">
        <div className="section-heading"><div><span className="eyebrow">{copy.interview.videoKicker}</span><h2 id="video-title">{copy.interview.videoTitle}</h2></div></div>
        <div className="interview-video__frame"><LiteYouTube videoId="VZhCWLIhcnA" title={copy.interview.videoTitle} /></div>
        <div className="interview-video__copy"><span>{copy.interview.experienceBadge}</span><p>{copy.interview.videoText}</p><a href="https://www.youtube.com/watch?v=VZhCWLIhcnA" target="_blank" rel="noreferrer">{copy.interview.openYoutube} <AppIcon name="external" className="app-icon--glyph" /></a></div>
      </section>

      <section className="interview-sources">
        <span className="eyebrow">{copy.interview.sourcesTitle}</span>
        <a href={interview2027.noticeUrl} target="_blank" rel="noopener noreferrer">Study in Korea · GKS-U 2027 <AppIcon name="external" className="app-icon--glyph" /></a>
        <a href="https://overseas.mofa.go.kr/es-es/brd/m_8065/list.do" target="_blank" rel="noreferrer">Embajada de Corea en España · avisos <AppIcon name="external" className="app-icon--glyph" /></a>
      </section>
    </div>
  );
}
