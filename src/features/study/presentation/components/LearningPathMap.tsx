import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { Link } from "react-router-dom";
import { useLocalStore } from "@/application/controllers/useLocalStore";
import { useI18n } from "@/application/i18n/I18nContext";
import type { StageProgress, TestLanguage, TestSkill, TestStage } from "@/domain/models/language-test";
import type { LanguagePathPhase } from "@/domain/models/language-path";
import { pathCelebrationsAllowed, planPathArrival } from "@/domain/models/path-journey";
import { effectsStore } from "@/infrastructure/data/effects-store";
import { readPathSnapshot, writePathSnapshot } from "@/infrastructure/data/path-journey-session";
import { pathViewStore } from "@/infrastructure/data/path-view-store";
import { learningPathCopy } from "@/infrastructure/i18n/learning-path-copy";
import { AppIcon, type AppIconName } from "@/shared/ui/AppIcon";
import { allowsRichMotion, getMotionScrollBehavior } from "@/shared/ui/motion-preferences";
import { getPathChapter, getPathCompanionPose, getPathPlacement, getPathWindow, isPathChapterStart, isPathMotifStop, TRIMMED_STEPS } from "./learning-path-layout";
import { encodeSkillPath, pathJourneyId, pathStepState } from "./learning-path-journey";
import { PathCompanion } from "./PathCompanion";
import { PathCultureAccent } from "./PathCultureAccent";
import { PathSkillMotif } from "./PathSkillMotif";
import { usePathArrival } from "./usePathArrival";
import { usePathReveal } from "./usePathReveal";

/** Story 65: each connector is a small road: ink edge, bed and centre line share one curve. */
function Road({ d }: { d: string }) {
  return <><path className="test-path-road__edge" d={d} /><path className="test-path-road__bed" d={d} /><path className="test-path-road__line" d={d} /></>;
}

type Props = {
  language: TestLanguage;
  phase: LanguagePathPhase;
  skill: TestSkill;
  stages: TestStage[];
  progress: Record<string, StageProgress>;
  icon: AppIconName;
  label: string;
  description: string;
};

export function LearningPathMap({ language, phase, skill, stages, progress, icon, label, description }: Props) {
  const { copy, locale } = useI18n();
  const text = learningPathCopy[locale];
  // Story 65: the route is complete by default; trimming is a device preference shared by every route.
  const view = useLocalStore(pathViewStore);
  // Set only by the learner's own click, so a change from another tab never moves focus or scrolls.
  const pendingFocus = useRef(false);
  const mapRef = useRef<HTMLOListElement>(null);
  const { currentIndex, start, visibleStages, completed, trimmed } = getPathWindow(stages, progress, view.trimmed ? "trimmed" : "full");
  const canTrim = stages.length > TRIMMED_STEPS;
  const complete = completed === stages.length;
  const stateOf = (stage: TestStage) => pathStepState(language, stage, progress);
  // Story 65: compare with the route seen last in this tab; after a pass the companion walks to the new activity.
  const journey = pathJourneyId(language, phase, skill);
  const steps = encodeSkillPath(language, stages, progress);
  const [arrival] = useState(() => planPathArrival(readPathSnapshot(journey), steps));
  const [celebrating] = useState(() => arrival !== null && pathCelebrationsAllowed(effectsStore.get(), allowsRichMotion()) && document.visibilityState === "visible");
  const [arrived, setArrived] = useState(arrival !== null);
  useEffect(() => { writePathSnapshot(journey, steps); }, [journey, steps]);
  usePathArrival(mapRef, arrival, stages.map((stage) => stage.id), celebrating, () => setArrived(false));
  // Roads walked on the way, and sparks only on activities that are newly open (not on the steps just passed).
  const arrivalOf = (index: number, state: ReturnType<typeof stateOf>) => {
    if (!celebrating || !arrival) return undefined;
    const tokens = [arrival.walked.includes(index) && "walked", arrival.unlocked.includes(index) && state === "open" && "unlocked"].filter(Boolean);
    return tokens.length ? tokens.join(" ") : undefined;
  };
  // The companion waits at the next activity, or rests on the last one once the route is complete.
  const companionIndex = complete ? stages.length - 1 : currentIndex;
  usePathReveal(mapRef, visibleStages.map((stage) => stage.id).join(" "));
  const mapId = `learning-path-${language}-${phase}-${skill}`;
  const headingId = `${mapId}-heading`;
  const captionId = `${mapId}-caption`;

  const focusCurrent = useCallback(() => {
    const target = mapRef.current?.querySelector<HTMLAnchorElement>('[aria-current="step"]')
      ?? mapRef.current?.querySelector<HTMLAnchorElement>("li:last-child a");
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({ block: "center", behavior: getMotionScrollBehavior() });
  }, []);

  useEffect(() => {
    if (!pendingFocus.current) return;
    pendingFocus.current = false;
    focusCurrent();
  }, [trimmed, focusCurrent]);

  // Trimming moves focus to the next activity (the bottom button disappears); opening keeps it on the button.
  const toggle = (bottom = false) => <button className={`test-path-expand${bottom ? " test-path-expand--bottom" : ""}`} type="button" aria-expanded={!trimmed} aria-controls={mapId} onClick={() => {
    pendingFocus.current = !trimmed;
    pathViewStore.set({ trimmed: !trimmed });
  }}>{trimmed ? text.expand(stages.length) : text.collapse}</button>;

  return <section className={`test-skill-section test-skill-section--${skill}`} aria-labelledby={headingId}>
    <header className="test-skill-header">
      <span aria-hidden="true"><AppIcon name={icon} /></span>
      <div><small>{completed}/{stages.length} {copy.tests.completed}</small><h2 id={headingId}>{label}</h2><p>{description}</p></div>
    </header>
    <div className="test-path-tools">
      <p id={captionId}>{complete ? text.finished : trimmed ? text.window(start + 1, start + visibleStages.length, stages.length) : text.full(stages.length)}</p>
      {canTrim && <div className="test-path-actions">
        {!trimmed && !complete && currentIndex >= 2 && <button className="test-path-expand test-path-expand--jump" type="button" onClick={focusCurrent}>{text.jump(currentIndex + 1)}</button>}
        {toggle()}
      </div>}
    </div>
    <div className="test-path-ribbon" aria-hidden="true">
      {stages.map((stage, index) => <span key={stage.id} data-state={stateOf(stage)} data-current={index === companionIndex ? "" : undefined} />)}
    </div>
    <p className="test-path-legend">{text.legend}</p>
    <ol className="test-map" id={mapId} ref={mapRef} start={start + 1} role="list" aria-labelledby={headingId} aria-describedby={captionId}>
      {visibleStages.map((stage, visibleIndex) => {
        const index = start + visibleIndex;
        const placement = getPathPlacement(skill, index);
        const next = getPathPlacement(skill, index + 1);
        const result = progress[stage.id];
        const state = stateOf(stage);
        const passed = state === "passed";
        const unlocked = state !== "locked";
        const chapter = getPathChapter(index);
        const landmark = trimmed ? visibleIndex === 0 : isPathChapterStart(index);
        const motif = trimmed ? visibleIndex === 2 : isPathMotifStop(index);
        const stateLabel = passed ? copy.tests.passed : unlocked ? copy.tests.current : copy.tests.locked;
        const style = { "--path-x": placement.x, "--path-mobile-x": placement.mobileX } as CSSProperties;
        const content = <>
          <span className="test-node-ring" aria-hidden="true">
            <span className="test-node-core"><AppIcon name={icon} /><b>{String(index + 1).padStart(2, "0")}</b></span>
            {passed && <i aria-hidden="true"><AppIcon name="check" className="app-icon--glyph" /></i>}
            {!unlocked && <i><AppIcon name="lock" /></i>}
          </span>
          <span className="test-node-copy">
            <small>{phase === "advanced" && <span className="test-path-c1-label">C1</span>}{String(index + 1).padStart(2, "0")} · {stateLabel}</small>
            <strong>{stage.title}</strong>
            {result && <b>{copy.tests.best} · {result.bestScore}%</b>}
          </span>
        </>;

        return <li className={`test-path-step test-path-step--${placement.shape} test-path-step--${state}`} id={`path-${stage.id}`} value={index + 1} style={style} data-chapter={chapter} data-chapter-start={isPathChapterStart(index) ? "" : undefined} data-arrival={arrivalOf(index, state)} key={stage.id}>
          {visibleIndex < visibleStages.length - 1 && <>
            <svg className={`test-path-connector test-path-connector--${state}`} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false"><Road d={`M ${placement.x} 0 C ${placement.x} 48, ${next.x} 52, ${next.x} 100`} /></svg>
            <svg className={`test-path-connector test-path-connector--mobile test-path-connector--${state}`} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false"><Road d={`M ${placement.mobileX} 0 C ${placement.mobileX} 48, ${next.mobileX} 52, ${next.mobileX} 100`} /></svg>
          </>}
          {landmark && <span className="test-path-decoration" data-side={placement.decorationSide} data-kind="landmark" aria-hidden="true">
            <span className="test-path-scenery"><PathCultureAccent language={language} skill={skill} stageIndex={index} /><span className="test-path-signpost">{text.chapter(chapter + 1)}</span></span>
          </span>}
          {motif && <span className="test-path-decoration" data-side={placement.decorationSide} data-kind="motif" aria-hidden="true">
            <span className="test-path-scenery"><PathSkillMotif skill={skill} /></span>
          </span>}
          <div className="test-path-stop">
            {index === companionIndex && <PathCompanion pose={getPathCompanionPose({ complete, arrived })} side={placement.companionSide} />}
            {unlocked ? <Link className={`test-map-node test-map-node--${state}`} aria-current={index === currentIndex && !passed ? "step" : undefined} to={`/tests/${language}/${stage.id}`}>{content}</Link>
              : <div className="test-map-node test-map-node--locked" aria-disabled="true" aria-label={`${stage.title} · ${stateLabel}. ${copy.tests.unlockHint}`}>{content}</div>}
            {index === currentIndex && !passed && unlocked && <details className="test-path-preparation">
              <summary>{text.preparation}</summary>
              <div>
                <strong>{stage.focus}</strong>
                <p>{result ? copy.tests.retakeAttempt : copy.tests.firstAttempt}</p>
                {stage.learningBridge && <p>{copy.tests.spiralPrevious}: {stage.learningBridge.recall}</p>}
              </div>
            </details>}
          </div>
        </li>;
      })}
    </ol>
    {canTrim && !trimmed && toggle(true)}
  </section>;
}
