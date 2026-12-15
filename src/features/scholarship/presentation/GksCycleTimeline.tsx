import "@/styles/tailwind-study.css";
import { useI18n } from "@/application/i18n/I18nContext";
import { useApplicantProfile, useGksCycle } from "@/application/controllers/useApplicantProfile";
import { useCalendarExport } from "@/application/controllers/useCalendarExport";
import { localDateKey } from "@/domain/models/learning-journey";
import { dailyHabitCopy } from "@/infrastructure/i18n/daily-habit-copy";
import { downloadText } from "@/shared/ui/download-text";
import { gksProfileCopy } from "@/infrastructure/i18n/gks-profile-copy";
import { GksCycleCard } from "@/shared/ui/GksCycleCard";

const dateLocales = { es: "es-ES", en: "en-GB", ko: "ko-KR" } as const;

/** The whole cycle, with the current phase marked and estimated dates labelled. */
export function GksCycleTimeline() {
  const { locale } = useI18n();
  const copy = gksProfileCopy[locale].cycle;
  const cycle = useGksCycle();
  const { update } = useApplicantProfile();
  const buildCalendar = useCalendarExport(locale);
  const addToCalendar = () => downloadText(buildCalendar({ gks: true, board: false, study: false }), `learnv-gks-${cycle.entryYear}-${localDateKey(new Date())}.ics`, "text/calendar");
  const format = (date: string) => new Intl.DateTimeFormat(dateLocales[locale], { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(`${date}T12:00:00Z`));

  return (
    // Wide screens: where you are and your status on the left, the whole timeline beside them.
    <section className="grid gap-(--cutout-gap) min-[1100px]:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] min-[1100px]:items-start" aria-labelledby="gks-cycle-timeline-title">
      <div className="grid content-start gap-(--cutout-gap-sm)">
        <GksCycleCard />
        <fieldset className="m-0 flex flex-wrap items-center gap-2 border-0 p-0">
          <legend className="mb-1 font-extrabold">{copy.statusLabel}</legend>
          {(["preparing", "applied"] as const).map((status) => (
            <label key={status} className={`ui-chip gap-2 font-bold ${cycle.status === status ? "border-ink bg-accent text-ink" : "border-edge bg-paper text-fg"}`}>
              <input className="sr-only" type="radio" name="gks-application-status" checked={cycle.status === status} onChange={() => update({ applicationStatus: status })} />
              {status === "preparing" ? copy.preparing : copy.applied}
            </label>
          ))}
        </fieldset>
      </div>
      <div className="ui-panel gap-(--cutout-gap-sm) p-(--cutout-inset)">
        <h3 id="gks-cycle-timeline-title" className="m-0 text-lg">{copy.timelineTitle} · {copy.cycle(cycle.entryYear)}</h3>
        <ol className="m-0 grid list-none gap-(--cutout-gap-sm) p-0">
          {cycle.timeline.map((milestone) => {
            const current = milestone.phase === cycle.phase;
            const past = milestone.end < cycle.today && !current;
            return (
              <li key={milestone.phase} aria-current={current ? "step" : undefined} className={`grid gap-0.5 rounded-2xl ui-tile px-3 py-1.5 ${current ? "bg-accent text-ink" : past ? "opacity-70" : ""}`}>
                <span className="flex flex-wrap items-baseline justify-between gap-x-3">
                  <strong>{copy.phases[milestone.phase].title}{current ? ` · ${copy.here}` : ""}</strong>
                  <small>{format(milestone.start)} – {format(milestone.end)} · {milestone.estimated ? copy.estimated : copy.confirmed}</small>
                </span>
                <span className="text-sm leading-snug">{copy.phases[milestone.phase].text}</span>
              </li>
            );
          })}
        </ol>
        <small>{copy.estimateNote}</small>
        <button type="button" className="ui-btn w-fit border-edge bg-paper px-4 text-fg" onClick={addToCalendar}>{dailyHabitCopy[locale].reminders.gksButton} (.ics)</button>
      </div>
    </section>
  );
}
