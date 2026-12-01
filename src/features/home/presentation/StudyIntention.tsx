import { useId, useState } from "react";
import { useI18n } from "@/application/i18n/I18nContext";
import { useStudyPlan } from "@/application/controllers/useStudyPlan";
import { WHEN_CHIPS, WHERE_CHIPS, type WhenChip, type WhereChip } from "@/domain/models/study-plan";
import { intentionCopy } from "@/infrastructure/i18n/intention-copy";

const chip = (selected: boolean) => `ui-chip text-sm font-bold ${selected ? "border-ink bg-accent text-ink" : "border-edge bg-paper text-fg"}`;

/**
 * "When ___, at ___" (Gollwitzer): two rows of fixed chips under today's plan. Nothing is typed,
 * so nothing personal is stored; the reminder notification repeats the same sentence.
 */
export function StudyIntention() {
  const { locale } = useI18n();
  const copy = intentionCopy[locale];
  const { plan, setIntention } = useStudyPlan();
  const set = plan.when !== null && plan.where !== null;
  const [editing, setEditing] = useState(false);
  const id = useId();
  const open = editing;

  return (
    <div className="grid gap-2 rounded-2xl border-2 border-dashed border-edge p-3" data-study-intention={set ? "set" : "empty"}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <strong id={`${id}-title`}>{copy.title}</strong>
        <button type="button" className="ui-btn border-edge bg-paper px-4 text-fg" aria-expanded={open} aria-controls={`${id}-chips`} onClick={() => setEditing((value) => !value)}>{set ? copy.edit : copy.choose}</button>
      </div>
      <p className="m-0 text-sm" aria-live="polite">{set ? copy.sentence(copy.whenChips[plan.when!], copy.whereChips[plan.where!], plan.goal) : copy.prompt}</p>
      {open && (
        <div id={`${id}-chips`} className="grid gap-2">
          <fieldset className="m-0 flex flex-wrap gap-2 border-0 p-0">
            <legend className="mb-1 text-sm font-extrabold">{copy.when}</legend>
            {WHEN_CHIPS.map((value: WhenChip) => (
              <label key={value} className={chip(plan.when === value)}>
                <input className="sr-only" type="radio" name={`${id}-when`} checked={plan.when === value} onChange={() => setIntention({ when: value, where: plan.where })} />
                {copy.whenChips[value]}
              </label>
            ))}
          </fieldset>
          <fieldset className="m-0 flex flex-wrap gap-2 border-0 p-0">
            <legend className="mb-1 text-sm font-extrabold">{copy.where}</legend>
            {WHERE_CHIPS.map((value: WhereChip) => (
              <label key={value} className={chip(plan.where === value)}>
                <input className="sr-only" type="radio" name={`${id}-where`} checked={plan.where === value} onChange={() => setIntention({ when: plan.when, where: value })} />
                {copy.whereChips[value]}
              </label>
            ))}
          </fieldset>
          {(plan.when !== null || plan.where !== null) && (
            <button type="button" className="ui-btn w-fit border-edge bg-paper px-4 text-sm text-fg" onClick={() => { setIntention({ when: null, where: null }); setEditing(false); }}>{copy.clear}</button>
          )}
        </div>
      )}
    </div>
  );
}
