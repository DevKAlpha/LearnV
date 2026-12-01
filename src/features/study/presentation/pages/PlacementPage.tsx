import "@/styles/tailwind-study.css";
import { useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useI18n } from "@/application/i18n/I18nContext";
import { useExerciseBanks } from "@/application/controllers/useExerciseBanks";
import { savePlacementPriors } from "@/application/controllers/usePracticeCycle";
import { helpLocaleOf, helpText, type ExerciseItem } from "@/domain/models/exercise";
import type { TestLanguage } from "@/domain/models/language-test";
import { applyPlacement, PLACEMENT_SKILLS, placedStages, type PlacementSkill } from "@/domain/models/placement";
import { placementItems } from "@/domain/models/placement-items";
import { placementStore } from "@/infrastructure/data/placement-store";
import { practiceTestTracks } from "@/infrastructure/data/practice-tests";
import { withExercises } from "@/infrastructure/data/exercises/attach";
import type { ExerciseBanks } from "@/infrastructure/data/exercises/load";
import { placementCopy } from "@/infrastructure/i18n/placement-copy";
import { LoadingSkeleton } from "@/shared/ui/LoadingSkeleton";
import { PageEmblem } from "@/shared/ui/PageEmblem";
import { AppIcon } from "@/shared/ui/AppIcon";
import { LearningAudioPlayer } from "../components/LearningAudioPlayer";

type Copy = (typeof placementCopy)[keyof typeof placementCopy];
type Results = Partial<Record<PlacementSkill, boolean[]>>;
type Answer = { item: ExerciseItem; correct: boolean };

const panel = "ui-panel gap-3 p-[clamp(16px,4vw,28px)]";
const button = "ui-btn w-fit px-5 py-2 no-underline disabled:opacity-50";
const primary = `${button} border-ink bg-accent text-ink`;
const secondary = `${button} border-edge bg-paper text-fg`;

function Runner({ language, banks, copy, onSkill, onDone }: { language: TestLanguage; banks: ExerciseBanks; copy: Copy; onSkill: (skill: PlacementSkill, passes: boolean[], answers: Answer[]) => void; onDone: () => void }) {
  const { locale } = useI18n();
  // Checkpoint items per skill (see placementItems); a skill without any is skipped.
  const bank = useMemo(() => {
    const stages = practiceTestTracks[language].stages.map((stage) => withExercises(stage, banks[stage.id]));
    return Object.fromEntries(PLACEMENT_SKILLS.map((skill) => [skill, placementItems(stages, language, skill)])) as Record<PlacementSkill, ExerciseItem[][]>;
  }, [language, banks]);
  const skills = useMemo(() => PLACEMENT_SKILLS.filter((skill) => bank[skill].length > 0), [bank]);
  const [skillIndex, setSkillIndex] = useState(0);
  const [checkpoint, setCheckpoint] = useState(0);
  const [step, setStep] = useState(0);
  const [firstRight, setFirstRight] = useState(false);
  const [picked, setPicked] = useState<number | null>(null);
  const [transcript, setTranscript] = useState(false);
  const [results, setResults] = useState<Results>({});
  const answers = useRef<Answer[]>([]);
  const skillStart = useRef(0);
  const skill = skills[skillIndex]!;
  const checkpoints = bank[skill];
  const items = checkpoints[checkpoint]!;
  const item = items[step]!;
  if (item.kind !== "choice" && item.kind !== "listen-choice") return null;

  const advance = () => {
    if (picked === null) return;
    // A question answered from its transcript was read, not heard: it does not count as right.
    const right = picked === item.answer && !transcript;
    answers.current.push({ item, correct: right });
    const lastStep = step + 1 >= items.length;
    setPicked(null); setTranscript(false);
    if (!lastStep && right) { setFirstRight(true); setStep(step + 1); return; }
    const passed = right && (step === 0 || firstRight);
    const nextResults = { ...results, [skill]: [...(results[skill] ?? []), passed] };
    setResults(nextResults);
    setStep(0); setFirstRight(false);
    // A miss (or the last checkpoint) ends this skill; the next skill starts from its easiest level.
    if (passed && checkpoint + 1 < checkpoints.length) { setCheckpoint(checkpoint + 1); return; }
    // The skill ends here and is saved at once: leaving the test half-way keeps the skills already placed.
    onSkill(skill, nextResults[skill]!, answers.current.slice(skillStart.current));
    skillStart.current = answers.current.length;
    if (skillIndex + 1 < skills.length) { setSkillIndex(skillIndex + 1); setCheckpoint(0); return; }
    onDone();
  };

  const promptLang = helpLocaleOf(item.prompt, locale);
  return (
    <section className={panel} aria-labelledby="placement-question">
      <p className="m-0 text-sm font-extrabold uppercase tracking-wide">{copy.skills[skill]} · {copy.level(checkpoint + 1, checkpoints.length)}</p>
      {item.passage && <blockquote className="m-0 whitespace-pre-line rounded-2xl border-l-4 border-edge bg-cream p-3" lang={language}>{item.passage}</blockquote>}
      {item.audio && <LearningAudioPlayer key={item.id} text={item.audio} language={language} stageId="placement" questionId={item.id} label={copy.listen} onTranscript={() => setTranscript(true)} />}
      {transcript && <p className="m-0 text-sm font-bold" role="status">{copy.transcriptUsed}</p>}
      <h2 id="placement-question" className="m-0 text-xl" lang={promptLang ?? undefined}>{helpText(item.prompt, locale)}</h2>
      <div className="grid gap-2" role="radiogroup" aria-labelledby="placement-question">
        {item.options.map((option, index) => (
          <label key={`${item.id}-${index}`} className={`flex min-h-11 cursor-pointer items-center gap-3 rounded-2xl border-2 px-3 py-2 ${picked === index ? "border-ink bg-accent-soft text-ink" : "border-current/30"}`}>
            <input type="radio" name={item.id} checked={picked === index} onChange={() => setPicked(index)} />
            <span lang={language}>{option.text}</span>
          </label>
        ))}
      </div>
      <button type="button" className={primary} disabled={picked === null} onClick={advance}>{copy.next} <AppIcon name="arrow-right" className="app-icon--glyph" /></button>
    </section>
  );
}

export function PlacementPage() {
  const { locale, copy: app } = useI18n();
  const copy = placementCopy[locale];
  const [params, setParams] = useSearchParams();
  const language: TestLanguage = params.get("lang") === "ko" ? "ko" : "en";
  const banks = useExerciseBanks(language);
  const [phase, setPhase] = useState<"intro" | "test" | "done">("intro");
  const [placed, setPlaced] = useState<Partial<Record<PlacementSkill, number>>>({});
  const [run, setRun] = useState(0);

  // Each skill is saved when it ends (unlocked stages and the learner model's priors), not only at the
  // end of the test: a reload or a closed tab half-way loses at most the skill in progress.
  const saveSkill = (skill: PlacementSkill, passes: boolean[], answers: Answer[]) => {
    const stages = placedStages(passes);
    placementStore.refresh();
    placementStore.set((state) => applyPlacement(state, language, { [skill]: stages }));
    savePlacementPriors(answers);
    setPlaced((current) => ({ ...current, [skill]: stages }));
  };
  const finish = () => setPhase("done");

  return (
    <div className="page page--placement">
      <header className="page-header">
        <PageEmblem icon="study" />
        <span className="eyebrow">{copy.kicker}</span>
        <h1>{copy.title}</h1>
        <p>{copy.intro}</p>
      </header>
      <div className="grid gap-4">
        {phase === "intro" && (
          <section className={panel} aria-labelledby="placement-intro">
            <h2 id="placement-intro" className="m-0 text-xl">{copy.choose}</h2>
            <div className="flex flex-wrap gap-2">
              {(["en", "ko"] as const).map((value) => (
                <button key={value} type="button" aria-pressed={language === value} className={language === value ? primary : secondary} onClick={() => setParams({ lang: value }, { replace: true })}>{copy[value]}</button>
              ))}
            </div>
            <ul className="m-0 grid gap-1 pl-5">{copy.rules.map((rule) => <li key={rule}>{rule}</li>)}</ul>
            <button type="button" className={primary} onClick={() => { setRun(run + 1); setPlaced({}); setPhase("test"); }}>{copy.start}</button>
          </section>
        )}
        {phase === "test" && (banks
          ? <Runner key={`${language}:${run}`} language={language} banks={banks} copy={copy} onSkill={saveSkill} onDone={finish} />
          : <LoadingSkeleton label={app.common.loadingContent} lines={4} />)}
        {phase === "done" && (
          <section className={panel} aria-labelledby="placement-result" role="status">
            <h2 id="placement-result" className="m-0 text-xl">{copy.resultTitle}</h2>
            <ul className="m-0 grid list-none gap-2 p-0">
              {PLACEMENT_SKILLS.map((skill) => (
                <li key={skill} className="rounded-2xl border-2 border-current/30 px-3 py-2"><strong>{copy.skills[skill]}:</strong> {copy.unlocked(placed[skill] ?? 0)}</li>
              ))}
            </ul>
            <small>{copy.note}</small>
            <div className="flex flex-wrap gap-2.5">
              <Link className={primary} to={`/tests/${language}`}>{copy.toPath} <AppIcon name="arrow-right" className="app-icon--glyph" /></Link>
              <button type="button" className={secondary} onClick={() => setPhase("intro")}>{copy.again}</button>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
