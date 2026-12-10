import "@/styles/routes/test-session-page.css";
import "@/styles/cycle-session.css";
import "@/styles/exercise-kinds.css";
import "@/styles/advanced-path.css";
import "@/styles/spiral-learning.css";
import "@/styles/tailwind-study.css";
import { useEffect, useMemo, useReducer, useRef, useState } from "react";
import { Link, Navigate, useParams, useSearchParams } from "react-router-dom";
import { useI18n } from "@/application/i18n/I18nContext";
import { useLanguageTestProgress } from "@/application/controllers/useLanguageTestProgress";
import { useExerciseBanks } from "@/application/controllers/useExerciseBanks";
import { saveCycle, useLearnerModel, useStudyPlan } from "@/application/controllers/usePracticeCycle";
import { buildCycle, stageInputKind, stagePool, type CycleGoal } from "@/domain/models/cycle";
import { companionState } from "@/domain/models/companion";
import { applyEvidence, cycleProgress, cycleReducer, initialCycleState, itemsToReview, summarizeCycle } from "@/domain/models/cycle-session";
import { helpLocaleOf, helpText } from "@/domain/models/exercise";
import { checkAnswer, draftText, isDraftReady, type Draft } from "@/domain/models/item-check";
import type { StageProgress, TestLanguage, TestStage } from "@/domain/models/language-test";
import { fadingConcepts } from "@/domain/models/learner-model";
import { localDateKey } from "@/domain/models/learning-journey";
import { removedOptions, shouldAskWhy } from "@/domain/models/socratic";
import { getLanguageStage, isLanguageStageUnlocked } from "@/infrastructure/data/language-paths";
import { recordLearningError } from "@/infrastructure/data/learning-error-log";
import { clearSavedCycle, readSavedCycle, writeSavedCycle } from "@/infrastructure/data/cycle-session-store";
import type { SavedCycle } from "@/domain/models/saved-cycle";
import { practiceTestTracks } from "@/infrastructure/data/practice-tests";
import { withExercises } from "@/infrastructure/data/exercises/attach";
import type { ExerciseBanks } from "@/infrastructure/data/exercises/load";
import { advancedPathCopy } from "@/infrastructure/i18n/advanced-path-copy";
import { cycleCopy } from "@/infrastructure/i18n/cycle-copy";
import { exerciseMethodCopy } from "@/infrastructure/i18n/exercise-method-copy";
import { motivationCopy } from "@/infrastructure/i18n/motivation-copy";
import { AppIcon } from "@/shared/ui/AppIcon";
import { Companion } from "@/shared/ui/Companion";
import { LanguageCulture } from "@/shared/ui/LanguageCulture";
import { LoadingSkeleton } from "@/shared/ui/LoadingSkeleton";
import { getMotionScrollBehavior } from "@/shared/ui/motion-preferences";
import { useModal } from "@/shared/ui/useModal";
import { CycleApplyView } from "../components/cycle/CycleApplyView";
import { CycleInputView } from "../components/cycle/CycleInputView";
import { CyclePlanView } from "../components/cycle/CyclePlanView";
import { CycleResultView } from "../components/cycle/CycleResultView";
import { rememberPathBeforeAttempt } from "../components/learning-path-journey";
import { useStageRecording } from "../components/cycle/useStageRecording";
import { ExerciseView } from "../components/exercises/ExerciseView";
import { KIND_ICONS } from "../components/exercises/exercise-kinds";
import { ItemCoach } from "../components/exercises/ItemCoach";
import { LearningAudioPlayer } from "../components/LearningAudioPlayer";
import { getLanguagePathHref } from "../components/learning-path-layout";

function formatTime(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  return `${String(minutes).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
}

const scrollTop = () => document.getElementById("test-session-top")?.scrollIntoView({ behavior: getMotionScrollBehavior() });

/**
 * One practice cycle (Phase 10.2, docs/LEARNING-METHOD.md): plan, input, warm-up and guided items
 * with the Socratic ladder, apply, result. Retrying remounts it (see CycleSessionPage), so every
 * piece of cycle state starts fresh.
 */
function CycleSession({ banks, onRestart }: { banks: ExerciseBanks; onRestart: () => void }) {
  const { language: languageParam, stageId } = useParams();
  const language = languageParam === "ko" ? "ko" : "en";
  const invalidLanguage = languageParam !== "en" && languageParam !== "ko";
  const requestedStage = getLanguageStage(language, stageId ?? "");
  // Stable per mount: the plan below is memoised on the stage.
  const stage: TestStage = useMemo(() => {
    const base = requestedStage ?? practiceTestTracks[language].stages[0]!;
    return withExercises(base, banks[base.id]);
  }, [requestedStage, language, banks]);
  const { copy: app, locale } = useI18n();
  const copy = cycleCopy[locale];
  const { progress, recordAttempt } = useLanguageTestProgress();
  const model = useLearnerModel();
  const trackProgress = progress[language];
  const unlocked = isLanguageStageUnlocked(language, stage.id, trackProgress);
  const isAdvancedStage = stage.id.startsWith(`${language}-c1-`);
  const advanced = advancedPathCopy[locale];

  // Fixed for this mount: the attempt number, the day, and the learner model the plan starts from.
  const [attempt] = useState(() => (trackProgress[stage.id]?.attempts ?? 0) + 1);
  // A cycle left half-way (reload, a tab the phone discarded, a closed browser) resumes where it stopped.
  const [resumed] = useState(() => {
    const saved = readSavedCycle();
    return saved && saved.language === language && saved.stageId === stage.id && saved.attempt === attempt ? saved : null;
  });
  const [startModel] = useState(model);
  const [now] = useState(() => new Date());
  // "Review what is fading" (mastery map, Phase 10.6): this cycle practises the fading concepts first.
  const [searchParams] = useSearchParams();
  const [focus] = useState(() => searchParams.get("focus") === "fading" ? fadingConcepts(startModel, now) : []);
  const { plan: studyPlan, setGoal: setStudyGoal } = useStudyPlan();
  const [goal, setGoal] = useState<CycleGoal>(resumed?.goal ?? studyPlan.goal);
  const [timed, setTimed] = useState(false);
  const warmUpPool = useMemo(() => Object.entries(trackProgress)
    .filter(([id, entry]) => id !== stage.id && entry.attempts > 0)
    .flatMap(([id]) => { const other = getLanguageStage(language, id); return other ? stagePool(withExercises(other, banks[id]), language) : []; }), [trackProgress, stage.id, language, banks]);
  const plan = useMemo(() => buildCycle({ stage, language, warmUpPool, model: startModel, goal, attempt, day: localDateKey(now), now, focus }), [stage, language, warmUpPool, startModel, goal, attempt, now, focus]);
  const inputKind = stageInputKind(stage);

  const [state, dispatch] = useReducer(cycleReducer, resumed?.state ?? initialCycleState);
  const [draft, setDraft] = useState<Draft | null>(null);
  // Story 67: the last wrong answer of the item on screen, for "How to fix it".
  const [missed, setMissed] = useState<Draft | null>(null);
  const [text, setText] = useState(resumed?.text ?? "");
  const [speech, setSpeech] = useState<{ share: number | null; said: number; total: number } | null>(null);
  const [listenedBack, setListenedBack] = useState(false);
  const [played, setPlayed] = useState(false);
  const [transcriptUsed, setTranscriptUsed] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(resumed?.secondsLeft ?? 0);
  // Time already practised before a resume still counts towards the cycle's minutes.
  const [resumeStart] = useState(() => (resumed ? Date.now() - resumed.elapsedSeconds * 1000 : 0));
  const startedAt = useRef(resumeStart);
  const saved = useRef(false);
  const recording = useStageRecording(language, stage.id);

  const [exitOpen, setExitOpen] = useState(false);
  const exitDialog = useRef<HTMLElement>(null);
  const keepPractising = useRef<HTMLButtonElement>(null);
  const exitButton = useRef<HTMLButtonElement>(null);
  const actionButton = useRef<HTMLButtonElement>(null);
  // The dialog lives inside #root, so the shell is not made inert here.
  useModal({ open: exitOpen, onClose: () => setExitOpen(false), dialogRef: exitDialog, initialFocusRef: keepPractising, returnFocusRef: exitButton, inertRoot: false });

  const record = state.phase === "items" ? state.records[state.index] : undefined;
  const solved = Boolean(record?.progress.solved);
  // Phase 10.6: the companion is curious while a guiding question is open, focused otherwise.
  const buddy = companionState({ place: "cycle", rungShown: Boolean(record && record.progress.rungsShown > 0 && !solved) });
  const applyPlan = state.plan?.apply ?? plan.apply;
  const spokenModel = stage.productionTask.speakingModel ?? stage.questions[0]?.passage ?? stage.productionTask.prompt;
  const inputAudio = inputKind === "script" || (inputKind === "authored" && Boolean(stage.input?.audio));
  const production = applyEvidence({
    language, apply: applyPlan, text,
    speech: { share: speech?.share ?? null, recorded: Boolean(recording.url), listenedBack },
    listening: { audio: inputAudio, played, transcriptUsed },
  });
  const running = state.phase === "input" || state.phase === "items" || state.phase === "apply";

  // Saved on the device after every step (and the text shortly after typing stops), and at once
  // when the tab is hidden, the page is left or the screen closes: nothing done half-way is lost.
  const latest = useRef<SavedCycle | null>(null);
  useEffect(() => {
    latest.current = running ? {
      version: 1, language, stageId: stage.id, attempt, savedAt: new Date().toISOString(),
      elapsedSeconds: Math.round((Date.now() - startedAt.current) / 1000), secondsLeft, goal, text, state,
    } : null;
  });
  useEffect(() => { if (running && latest.current) writeSavedCycle(latest.current); }, [running, state, goal]);
  useEffect(() => {
    if (!running) return;
    const timer = window.setTimeout(() => { if (latest.current) writeSavedCycle(latest.current); }, 500);
    return () => window.clearTimeout(timer);
  }, [running, text]);
  useEffect(() => {
    const flush = () => { if (latest.current) writeSavedCycle(latest.current); };
    const onHidden = () => { if (document.visibilityState === "hidden") flush(); };
    document.addEventListener("visibilitychange", onHidden);
    window.addEventListener("pagehide", flush);
    return () => {
      document.removeEventListener("visibilitychange", onHidden);
      window.removeEventListener("pagehide", flush);
      flush();
    };
  }, []);
  // Starting again is the learner's choice: nothing is flushed back when this cycle unmounts.
  const startOver = () => { latest.current = null; clearSavedCycle(); onRestart(); };

  // Exam mode: the clock runs from the start of the cycle; at zero what was done is graded.
  useEffect(() => {
    if (!state.timed || !running) return;
    if (secondsLeft <= 0) { dispatch({ type: "time-up" }); return; }
    const timer = window.setTimeout(() => setSecondsLeft((value) => value - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [state.timed, running, secondsLeft]);

  // A solved item moves focus to "Continue", so keyboard and screen-reader users land on it.
  useEffect(() => { if (solved) actionButton.current?.focus(); }, [solved, state.index]);

  // Save once when the cycle ends: stage result, learner model and review cards.
  const summary = useMemo(() => summarizeCycle(state, stage.passScore), [state, stage.passScore]);
  const reviewCount = useMemo(() => itemsToReview(state.records).length, [state.records]);
  useEffect(() => {
    if (state.phase !== "result" || saved.current) return;
    saved.current = true;
    clearSavedCycle();
    // Story 65: keep the route as it was before this pass, so returning to it walks the companion forward.
    if (summary.passed) rememberPathBeforeAttempt(language, stage.id, progress[language]);
    recordAttempt(language, stage.id, summary.score, summary.passed);
    saveCycle(state.records, Math.round((Date.now() - startedAt.current) / 1000));
    scrollTop();
  }, [state.phase, state.records, language, stage.id, summary, recordAttempt, progress]);

  useEffect(() => {
    if (!invalidLanguage && requestedStage && unlocked) return;
    recordLearningError({
      area: language === "ko" ? "korean-learning" : "english-learning",
      severity: "warning",
      code: invalidLanguage ? "invalid-test-language-route" : !requestedStage ? "test-stage-not-found" : "locked-test-route-requested",
      context: { languageParam: languageParam ?? null, stageId: stageId ?? null },
    });
  }, [invalidLanguage, requestedStage, unlocked, language, languageParam, stageId]);

  if (invalidLanguage || !requestedStage || !unlocked) return <Navigate to={`/tests/${invalidLanguage ? "en" : language}`} replace />;

  if (state.phase === "result") {
    return <CycleResultView language={language} stage={stage} state={state} summary={summary} trackProgress={trackProgress} isAdvancedStage={isAdvancedStage}
      recordingUrl={recording.url} reviewCount={reviewCount} onRestart={onRestart} copy={copy} />;
  }

  const start = () => {
    startedAt.current = Date.now();
    setSecondsLeft(Math.ceil(plan.estimatedSeconds / 60) * 60);
    dispatch({ type: "start", plan, timed, hasInput: inputKind !== null });
    // The chosen length becomes the daily goal (study plan) for the next cycles and the plan on Home.
    setStudyGoal(goal);
    scrollTop();
  };
  const check = () => {
    if (!record || !draft || !isDraftReady(record.item, draft)) return;
    const result = checkAnswer(record.item, draft);
    const option = draft.kind === "option" ? draft.index : undefined;
    dispatch({ type: "answer", check: result, response: draftText(record.item, draft), ...(option !== undefined ? { option } : {}) });
    if (!result.correct && !result.next) setMissed(draft);
    if (result.correct && shouldAskWhy(record.item, (state.plan ?? plan).seed, { conceptSeen: Math.min(...record.item.concepts.map((concept) => startModel.concepts[concept]?.n ?? 0)), unsure: record.confidence === "unsure" })) dispatch({ type: "ask-why" });
    // A miss on a choice clears the selection, so the next try is a new decision; typed text stays to edit.
    if (!result.correct && (draft.kind === "option" || draft.kind === "reply")) setDraft(null);
  };
  const next = () => { setDraft(null); setMissed(null); dispatch({ type: "next" }); scrollTop(); };
  const finish = () => { if (production.canFinish) dispatch({ type: "produce", evidence: production.evidence }); };

  const { step, total } = cycleProgress(state);
  const last = state.index === state.records.length - 1;
  const ready = record ? isDraftReady(record.item, draft) : false;
  const action = state.phase === "plan" ? { label: copy.start, run: start, disabled: false }
    : state.phase === "input" ? { label: copy.inputDone, run: () => { dispatch({ type: "input-done" }); scrollTop(); }, disabled: false }
    : state.phase === "items" ? (solved ? { label: last ? copy.toApply : copy.next, run: next, disabled: false } : { label: copy.check, run: check, disabled: !ready })
    : { label: copy.finish, run: finish, disabled: !production.canFinish };
  const hint = state.phase === "items" && !solved && !ready ? (record?.item.kind === "choice" || record?.item.kind === "listen-choice" ? copy.chooseFirst : copy.typeFirst) : "";
  const promptLang = record ? helpLocaleOf(record.item.prompt, locale) : null;

  return (
    <div className={`page test-session-page cycle-session-page test-session-page--${language}`} id="test-session-top"
      data-help-practice={state.phase} data-help-mode={stage.productionTask.mode} data-help-retake={state.timed}
      data-help-phase={isAdvancedStage ? "advanced" : "foundation"} data-help-timed-running={state.timed && running}>
      <LanguageCulture language={language} variant="badge" />
      {isAdvancedStage && state.phase === "plan" && <aside className="advanced-path-notice"><strong>{language === "en" ? advanced.title : advanced.koreanTitle}</strong><p>{advanced.criteria}</p><details><summary>{advanced.scope}</summary><small>{advanced.notice}</small></details></aside>}
      {resumed && running && (
        <p className="cycle-resumed" role="status" data-cycle-resumed>
          <span>{copy.resumed(step, total)}</span>
          <button type="button" onClick={startOver}>{copy.startOver}</button>
        </p>
      )}
      <header className="session-topbar">
        <button ref={exitButton} className="session-exit-button" type="button" aria-label={app.tests.sessionExit} onClick={() => setExitOpen(true)}><AppIcon name="close" className="app-icon--glyph" /></button>
        <div className="session-progress" role="progressbar" aria-label={app.tests.progress} aria-valuemin={0} aria-valuemax={total} aria-valuenow={step} aria-valuetext={`${step} ${app.tests.of} ${total}`}><span style={{ width: `${(step / total) * 100}%` }} /></div>
        <span className={state.timed ? "session-timer session-timer--active" : "session-timer"}>
          <small>{state.timed ? app.tests.timeLeft : app.tests.untimed}</small>
          <strong>{state.timed ? formatTime(secondsLeft) : `#${attempt}`}</strong>
        </span>
      </header>

      {state.phase === "plan" && <CyclePlanView stage={stage} language={language} plan={plan} goal={goal} onGoal={setGoal} timed={timed} onTimed={setTimed} firstAttempt={attempt === 1} copy={copy} />}
      {state.phase === "input" && inputKind && <CycleInputView stage={stage} language={language} kind={inputKind} copy={copy} onPlayed={() => setPlayed(true)} onTranscript={() => setTranscriptUsed(true)} />}
      {state.phase === "items" && record && (
        <section className={`question-stage cycle-item cycle-item--${record.item.skill}`} aria-labelledby="cycle-item-title" data-kind={record.item.kind}>
          <div className="question-meta">
            {/* Story 67: what kind of activity this is, tinted by its skill. */}
            <span className="cycle-kind"><span aria-hidden="true"><AppIcon name={KIND_ICONS[record.item.kind]} className="app-icon--glyph" /></span>{exerciseMethodCopy[locale].kinds[record.item.kind].name}</span>
            <span>{copy.section[record.section]} · {copy.itemOf(state.index + 1, state.records.length)}</span>
            <span>{app.tests.attempt} {attempt}</span>
          </div>
          <h1 id="cycle-item-title" lang={promptLang ?? undefined}>{helpText(record.item.prompt, locale)}</h1>
          {record.progress.attempts === 0 && record.item.kind !== "shadow" && (
            <div className="cycle-confidence" role="group" aria-label={copy.confidence}>
              <span>{copy.confidence}</span>
              {(["sure", "unsure"] as const).map((value) => (
                <button key={value} type="button" aria-pressed={record.confidence === value}
                  onClick={() => dispatch({ type: "confidence", value: record.confidence === value ? null : value })}>{value === "sure" ? copy.sure : copy.unsure}</button>
              ))}
            </div>
          )}
          {/* The cycle's own audio stays available while answering about it, as a second listening. */}
          {record.section !== "warm-up" && stage.input?.audio && (
            <LearningAudioPlayer text={stage.input.audio} language={language} stageId={stage.id} label={copy.inputReplay} onTranscript={() => setTranscriptUsed(true)} />
          )}
          {/* The work surface: a nudge after each miss (the parity restarts it), a stamp once solved. */}
          <div className="cycle-workspace" data-state={solved ? "solved" : record.progress.attempts > 0 ? "missed" : "fresh"} data-miss={record.progress.attempts % 2}>
          {solved && <span className="cycle-stamp" aria-hidden="true"><AppIcon name="check" className="app-icon--glyph" /></span>}
          <ExerciseView key={`${state.index}-${record.item.id}`} record={record} draft={draft} onDraft={setDraft} onSubmit={check} locked={solved}
            removed={removedOptions(record.item, record.progress)} locale={locale} copy={copy} stageId={stage.id} labelId="cycle-item-title"
            onTranscript={() => dispatch({ type: "transcript" })} />
          </div>
          <ItemCoach record={record} locale={locale} copy={copy} missed={missed} onWhy={(choice) => dispatch({ type: "why", choice })} />
          <Companion size="sm" pose={buddy.pose} message={motivationCopy[locale].companion.messages[buddy.message](0)} />
        </section>
      )}
      {state.phase === "apply" && (
        <CycleApplyView stage={stage} language={language} apply={applyPlan} retake={attempt > 1} copy={copy} text={text} onText={setText} spokenModel={spokenModel}
          recording={recording} speech={speech} onSpeech={(said, count) => setSpeech({ share: count ? said / count : null, said, total: count })}
          listenedBack={listenedBack} onListenedBack={setListenedBack} transcriptUsed={production.evidence.transcriptUsed === true}
          onSkip={() => dispatch({ type: "produce", evidence: { verified: false, method: "none", ...(text.trim() ? { text: text.trim() } : {}) } })} />
      )}

      <footer className="session-action-bar">
        <p aria-live="polite">{hint}</p>
        <button ref={actionButton} type="button" disabled={action.disabled} onClick={action.run}>
          {action.label}<span aria-hidden="true"><AppIcon name="arrow-right" className="app-icon--glyph" /></span>
        </button>
      </footer>
      {exitOpen && (
        <div className="test-exit-modal" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setExitOpen(false); }}>
          <section ref={exitDialog} role="dialog" aria-modal="true" aria-labelledby="test-exit-title" aria-describedby="test-exit-text">
            <h2 id="test-exit-title">{copy.exitTitle}</h2>
            <p id="test-exit-text">{copy.exitText}</p>
            <div><button ref={keepPractising} type="button" onClick={() => setExitOpen(false)}>{copy.keepPractising}</button><Link to={getLanguagePathHref(language, stage.skill, isAdvancedStage ? "advanced" : "foundation")}>{copy.leave}</Link></div>
          </section>
        </div>
      )}
    </div>
  );
}

/** The banks a cycle needs: its own stage's and those of the stages already practised in the language. */
function cycleBankIds(language: TestLanguage, stageId: string | undefined, trackProgress: Record<string, StageProgress> = {}): string[] {
  const stage = getLanguageStage(language, stageId ?? "") ?? practiceTestTracks[language].stages[0]!;
  return [stage.id, ...Object.entries(trackProgress).filter(([, entry]) => entry.attempts > 0).map(([id]) => id)];
}

/** Route entry: a new key per stage and per retry gives each cycle a clean state. */
export function CycleSessionPage() {
  const { language, stageId } = useParams();
  const track = language === "ko" ? "ko" : "en";
  const [attempt, setAttempt] = useState(0);
  const { progress } = useLanguageTestProgress();
  // Its stage's bank and those of the stages already practised (the warm-up draws on them), fixed
  // when the stage opens: progress saved from another tab never swaps the banks under a cycle.
  const opened = `${track}:${stageId ?? ""}`;
  const [needed, setNeeded] = useState(() => ({ opened, ids: cycleBankIds(track, stageId, progress[track]) }));
  if (needed.opened !== opened) setNeeded({ opened, ids: cycleBankIds(track, stageId, progress[track]) });
  const banks = useExerciseBanks(track, needed.ids);
  const { copy } = useI18n();
  useEffect(() => { if (attempt > 0) scrollTop(); }, [attempt]);
  // Only the banks this cycle needs load, one small chunk per stage.
  if (!banks) return <div className="page test-session-page" id="test-session-top"><LoadingSkeleton label={copy.common.loadingContent} lines={5} /></div>;
  return <CycleSession key={`${language}:${stageId}:${attempt}`} banks={banks} onRestart={() => setAttempt((value) => value + 1)} />;
}
