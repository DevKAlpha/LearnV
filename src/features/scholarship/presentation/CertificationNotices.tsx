import "@/styles/tailwind-study.css";
import { useEffect, useRef, type ReactElement } from "react";
import { useI18n } from "@/application/i18n/I18nContext";
import { topScoreBand, useCertificationNotices } from "@/application/controllers/useCertificationNotices";
import { certificationNoticeCopy, formatNoticeDate } from "@/infrastructure/i18n/certification-notice-copy";
import { AppIcon } from "@/shared/ui/AppIcon";

const quiet = "ui-btn inline-flex w-fit items-center gap-2 border-edge bg-paper px-4 py-1.5 text-fg";
const primary = "ui-btn inline-flex w-fit items-center gap-2 border-ink bg-accent px-4 py-1.5 text-ink no-underline";

/**
 * Story 80 on the scholarship page: certifications that add points and can still be used for
 * the application being prepared, with the official link, a dismiss button and the opt-in to
 * system notifications. Visible without opening the folded certification guide.
 */
export function CertificationNotices(): ReactElement | null {
  const { locale } = useI18n();
  const copy = certificationNoticeCopy[locale];
  const state = useCertificationNotices();
  const heading = useRef<HTMLHeadingElement>(null);
  const date = (value: string) => formatNoticeDate(locale, value);

  // Opened from a notification or the home card: bring the notices into view once they load.
  useEffect(() => {
    if (state.isLoading || window.location.hash !== "#certification-notices") return;
    const frame = requestAnimationFrame(() => document.getElementById("certification-notices")?.scrollIntoView({ block: "start" }));
    return () => cancelAnimationFrame(frame);
  }, [state.isLoading]);

  const dismiss = (id: string) => {
    state.dismiss(id);
    // The item leaves the page: keep keyboard focus inside the notices.
    heading.current?.focus();
  };

  return (
    <section
      id="certification-notices"
      className="ui-panel my-3 gap-3 p-(--cutout-inset) text-left"
      aria-labelledby="certification-notices-title"
      data-certification-notices
      data-visual-pending={state.isLoading ? "true" : undefined}
    >
      <div className="grid gap-1">
        <span className="eyebrow">{copy.kicker}</span>
        <h2 id="certification-notices-title" ref={heading} tabIndex={-1} className="m-0 text-[clamp(1.2rem,3.4vw,1.5rem)] leading-tight">{copy.title}</h2>
        <p className="m-0 text-sm">{copy.intro}</p>
      </div>

      {!state.isLoading && state.notices.length === 0 && <p className="m-0 text-[0.95rem]">{copy.empty}</p>}

      {state.notices.length > 0 && <ul className="mx-0 mt-0 mb-2 grid list-none gap-(--cutout-gap-sm) p-0">
        {state.notices.map((notice) => {
          const opportunity = state.opportunities.get(notice.opportunityId);
          const name = opportunity?.name ?? notice.opportunityId;
          const band = topScoreBand(notice.opportunityId);
          const dates = [notice.testDate && copy.test(date(notice.testDate)), notice.resultsDate && copy.results(date(notice.resultsDate))].filter(Boolean);
          return (
            <li key={notice.id} className="grid gap-1.5 rounded-2xl ui-tile bg-cream p-3" data-certification-notice={notice.id}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-extrabold uppercase tracking-wider">{copy.kinds[notice.kind]}</span>
                <span className="text-xs font-extrabold">{copy.daysLeft(notice.daysLeft)}</span>
              </div>
              <h3 className="m-0 text-lg leading-tight">{name}</h3>
              <p className="m-0 text-[0.95rem]">{copy.deadline[notice.kind](date(notice.deadline), notice.opensOn ? date(notice.opensOn) : null)}</p>
              {dates.length > 0 && <p className="m-0 text-sm">{dates.join(" · ")}</p>}
              <p className="m-0 text-sm">{copy.countsFor(notice.entryYear)}{band ? ` · ${copy.scores(band.score, band.weight)}` : ""}</p>
              {notice.estimated && <p className="m-0 text-sm italic">{copy.estimated}</p>}
              <div className="flex flex-wrap gap-2 pt-1">
                {opportunity && <a className={primary} href={opportunity.url} target="_blank" rel="noreferrer">{copy.official} <AppIcon name="external" className="app-icon--glyph" /></a>}
                <button type="button" className={quiet} aria-label={copy.dismissLabel(name)} onClick={() => dismiss(notice.id)}>{copy.dismiss}</button>
              </div>
            </li>
          );
        })}
      </ul>}

      {state.pending.map((opportunity) => (
        <p key={opportunity.id} className="m-0 text-sm" data-certification-pending={opportunity.id}>
          {copy.pending(opportunity.name)} <a href={opportunity.url} target="_blank" rel="noreferrer">{copy.official}</a>
        </p>
      ))}

      <div className="grid gap-2 border-0 border-t-2 border-solid border-edge pt-3" data-certification-system>
        <strong className="text-sm">{copy.system.title}</strong>
        {state.permission === "unsupported" && <p className="m-0 text-sm">{copy.system.unsupported}</p>}
        {state.permission === "denied" && <p className="m-0 text-sm">{copy.system.denied}</p>}
        {state.permission !== "unsupported" && state.permission !== "denied" && <>
          <p className="m-0 text-sm" role="status">{state.systemEnabled ? copy.system.on : copy.system.off}</p>
          <button
            type="button"
            className={quiet}
            onClick={() => { if (state.systemEnabled) state.disableSystem(); else void state.enableSystem(); }}
          >
            {state.systemEnabled ? copy.system.disable : copy.system.enable}
          </button>
        </>}
      </div>
    </section>
  );
}
