import "@/styles/tailwind-study.css";
import { Link } from "react-router-dom";
import { useI18n } from "@/application/i18n/I18nContext";
import { useGksCycle } from "@/application/controllers/useApplicantProfile";
import { ACTION_ROUTES } from "./gks-action-routes";
import { gksProfileCopy } from "@/infrastructure/i18n/gks-profile-copy";
import { AppIcon } from "@/shared/ui/AppIcon";

const link = "ui-btn inline-flex w-fit items-center border-ink bg-accent px-5 py-2 text-ink no-underline";

/** "You are here" in the GKS-U cycle with the one next action that matters now. */
export function GksCycleCard() {
  const { locale } = useI18n();
  const copy = gksProfileCopy[locale].cycle;
  const cycle = useGksCycle();
  const phase = copy.phases[cycle.phase];
  const action = copy.actions[cycle.action];
  const target = ACTION_ROUTES[cycle.action];
  const external = target.startsWith("https://");
  return (
    <section className="ui-panel my-3 gap-2 p-[clamp(14px,3vw,20px)] text-left" aria-labelledby="gks-cycle-card-title" data-gks-cycle-card>
      <span className="eyebrow">{copy.kicker} · {copy.cycle(cycle.entryYear)}</span>
      <p className="m-0 text-sm font-extrabold uppercase tracking-wide">{copy.here}: {phase.title}</p>
      <h2 id="gks-cycle-card-title" className="m-0 text-[clamp(1.2rem,3.4vw,1.5rem)] leading-tight">{action.title}</h2>
      <p className="m-0 text-[0.95rem] leading-relaxed">{action.text}</p>
      {cycle.phase === "preparation" && <p className="m-0 text-sm">{copy.daysToCall(cycle.daysToCall)} <small>({copy.estimated})</small></p>}
      {external
        ? <a className={link} href={target} target="_blank" rel="noreferrer">{action.cta} <AppIcon name="external" className="app-icon--glyph" /></a>
        : <Link className={link} to={target}>{action.cta} <AppIcon name="arrow-right" className="app-icon--glyph" /></Link>}
    </section>
  );
}
