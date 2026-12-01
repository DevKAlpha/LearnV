import { CYCLE_GOALS, type CycleGoal, type CyclePlan } from "@/domain/models/cycle";
import type { TestLanguage, TestStage } from "@/domain/models/language-test";
import type { CycleCopy } from "@/infrastructure/i18n/cycle-copy";
import { AppIcon } from "@/shared/ui/AppIcon";
import { RestartToolNote } from "../RestartToolNote";
import { SpiralLearningNote } from "../SpiralLearningNote";

type Props = {
  stage: TestStage;
  language: TestLanguage;
  plan: CyclePlan;
  goal: CycleGoal;
  onGoal: (goal: CycleGoal) => void;
  timed: boolean;
  onTimed: (timed: boolean) => void;
  firstAttempt: boolean;
  copy: CycleCopy;
};

/** Planning step of self-regulated learning: how long today, and what the cycle contains. */
export function CyclePlanView({ stage, language, plan, goal, onGoal, timed, onTimed, firstAttempt, copy }: Props) {
  const { task, scope } = plan.apply;
  const kind = task.mode === "speaking" ? "speaking" : scope;
  const unit = language === "en" && task.minimumWords ? "words" : "characters";
  const minimum = unit === "words" ? task.minimumWords : task.minimumCharacters;
  const maximum = unit === "words" ? task.maximumWords : task.maximumCharacters;
  return (
    <section className="question-stage cycle-plan" aria-labelledby="cycle-plan-title">
      <div className="question-meta"><span>{copy.planKicker}</span><span>{stage.focus}</span></div>
      <h1 id="cycle-plan-title">{stage.title}</h1>
      <p className="production-instructions">{stage.description}</p>
      {language === "ko" && stage.review?.status === "automated" && <p className="cycle-review-notice" role="note">{copy.reviewNotice}</p>}
      {firstAttempt && <RestartToolNote key={stage.id} language={language} stageId={stage.id} />}
      <SpiralLearningNote stage={stage} />

      <fieldset className="cycle-goals">
        <legend>{copy.goalLabel}</legend>
        <div className="cycle-goals__options">
          {CYCLE_GOALS.map((value) => (
            <label key={value} className={`cycle-goal${goal === value ? " cycle-goal--selected" : ""}`}>
              <input type="radio" name="cycle-goal" checked={goal === value} onChange={() => onGoal(value)} />
              <strong>{copy.minutes(value)}</strong>
              <small>{copy.goalHint[value]}</small>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="cycle-contents">
        <p><AppIcon name="clock" className="app-icon--glyph" /> <strong>≈ {copy.minutes(Math.max(1, Math.round(plan.estimatedSeconds / 60)))}</strong></p>
        <p>{copy.contents({ warmUp: plan.warmUp.length, contrast: plan.contrast ? 1 : 0, guided: plan.guided.length })} · {copy.applyKind[kind]}</p>
        {scope === "full" && task.mode === "writing" && minimum ? <p><strong>{copy.range(minimum, maximum, unit)}</strong></p> : null}
        <p className="cycle-method">{copy.method}</p>
      </div>

      <label className="cycle-exam">
        <input type="checkbox" checked={timed} onChange={(event) => onTimed(event.target.checked)} />
        <span><strong>{copy.examMode}</strong><small>{copy.examHint}</small></span>
      </label>
    </section>
  );
}
