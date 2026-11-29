import "@/styles/tailwind-study.css";
import { useMemo } from "react";
import { useI18n } from "@/application/i18n/I18nContext";
import { useLocalStore } from "@/application/controllers/useLocalStore";
import { useLocalToday } from "@/application/controllers/useLocalToday";
import { learningInsights, percent } from "@/domain/models/learning-insights";
import { learnerModelStore } from "@/infrastructure/data/learner-model-store";
import { learningInsightsCopy } from "@/infrastructure/i18n/learning-insights-copy";

/** Below this many answers a share is too noisy to interpret. */
const ENOUGH = 5;

/**
 * "How you learn" (Phase 10.9): first-time answers per week, hint use, practice time, delayed
 * retention and confidence calibration, worked out on this device from the learner model and the
 * journey. No telemetry. Text first: the weekly figures are a table, the bars only repeat them.
 */
export function LearningInsightsPanel({ dailySeconds }: { dailySeconds: Readonly<Record<string, number>> }) {
  const { locale } = useI18n();
  const copy = learningInsightsCopy[locale];
  const model = useLocalStore(learnerModelStore);
  const today = useLocalToday();
  const insights = useMemo(() => learningInsights(model, dailySeconds, today), [model, dailySeconds, today]);
  const date = new Intl.DateTimeFormat({ es: "es-ES", en: "en-GB", ko: "ko-KR" }[locale], { day: "numeric", month: "short", timeZone: "UTC" });
  const sure = percent(insights.calibration.sure);
  const unsure = percent(insights.calibration.unsure);
  const advice = insights.calibration.sure.total >= ENOUGH
    ? (sure! >= 80 ? copy.trustworthy : copy.overconfident)
    : null;
  const doubtful = insights.calibration.unsure.total >= ENOUGH && unsure! >= 70 ? copy.underconfident : null;

  return (
    <section className="ui-panel my-4 gap-3 p-[clamp(16px,4vw,28px)] text-left" aria-labelledby="learning-insights-title" data-learning-insights>
      <div className="grid gap-1">
        <span className="eyebrow">{copy.kicker}</span>
        <h2 id="learning-insights-title" className="m-0 text-[clamp(1.2rem,3.4vw,1.5rem)] leading-tight">{copy.title}</h2>
        <p className="m-0 text-sm leading-relaxed">{copy.intro}</p>
      </div>
      {insights.evidence === "low" && <p className="m-0 text-sm font-bold">{copy.lowEvidence}</p>}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[420px] border-collapse text-left text-sm">
          <caption className="sr-only">{copy.title}</caption>
          <thead>
            <tr className="border-b-2 border-edge">
              {[copy.columns.week, copy.columns.cycles, copy.columns.minutes, copy.columns.firstTry, copy.columns.hinted].map((label) => <th key={label} scope="col" className="py-1 pr-2">{label}</th>)}
            </tr>
          </thead>
          <tbody>
            {insights.weeks.map((week) => {
              const first = percent({ part: week.firstTry, total: week.graded });
              const hinted = percent({ part: week.hinted, total: week.graded });
              return (
                <tr key={week.start} className="border-b border-current/20" data-insight-week={week.start}>
                  <th scope="row" className="py-1.5 pr-2 font-bold">{date.format(new Date(`${week.start}T12:00:00Z`))}</th>
                  <td className="py-1.5 pr-2">{week.cycles}</td>
                  <td className="py-1.5 pr-2">{week.minutes}</td>
                  <td className="py-1.5 pr-2">
                    <span className="flex items-center gap-2">
                      <span className="w-10 tabular-nums">{first === null ? copy.none : `${first} %`}</span>
                      <span className="h-2 w-16 overflow-hidden rounded-full bg-current/15" aria-hidden="true"><span className="block h-full bg-accent" style={{ width: `${first ?? 0}%` }} /></span>
                    </span>
                  </td>
                  <td className="py-1.5 tabular-nums">{hinted === null ? copy.none : `${hinted} %`}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <ul className="m-0 grid gap-1.5 pl-5 leading-relaxed">
        <li>{copy.hints(percent(insights.hints.thisWeek), percent(insights.hints.previous))}</li>
        <li>{insights.retention.total ? copy.retention(insights.retention.part, insights.retention.total, percent(insights.retention)) : copy.noRetention}</li>
        <li>{insights.calibration.sure.total + insights.calibration.unsure.total ? copy.calibration(sure, unsure) : copy.noCalibration}</li>
        {advice && <li className="font-bold">{advice}</li>}
        {doubtful && <li className="font-bold">{doubtful}</li>}
      </ul>
      <small>{copy.privacy}</small>
    </section>
  );
}
