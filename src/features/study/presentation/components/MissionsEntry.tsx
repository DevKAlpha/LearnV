import "@/styles/tailwind-study.css";
import { Link } from "react-router-dom";
import { useI18n } from "@/application/i18n/I18nContext";
import { useMissionStamps } from "@/application/controllers/useMissions";
import { missions } from "@/infrastructure/data/missions";
import { motivationCopy } from "@/infrastructure/i18n/motivation-copy";
import { AppIcon } from "@/shared/ui/AppIcon";
import { SceneArt } from "@/shared/ui/SceneArt";

/** The way into the missions from the study hub (Phase 10.6). Lazy, with its own copy. */
export function MissionsEntry() {
  const { locale } = useI18n();
  const copy = motivationCopy[locale].missions;
  const stamps = useMissionStamps();
  const stamped = missions.filter((mission) => stamps[mission.id]).length;
  return (
    <section className="ui-panel my-(--cutout-gap) gap-3 p-(--cutout-inset) text-left sm:grid-cols-[minmax(0,220px)_1fr] sm:items-center" aria-labelledby="missions-entry-title" data-missions-entry>
      <SceneArt scene="reader" className="h-28 w-auto rounded-2xl sm:h-auto sm:w-full sm:max-w-56" />
      <div className="grid gap-2">
        <span className="eyebrow">{copy.entry.kicker}</span>
        <h2 id="missions-entry-title" className="m-0 text-[clamp(1.2rem,3.4vw,1.5rem)] leading-tight">{copy.entry.title}</h2>
        <p className="m-0 leading-relaxed">{copy.entry.text}</p>
        <p className="m-0 flex flex-wrap items-center gap-3">
          <Link className="ui-btn inline-flex items-center gap-2 border-ink bg-accent px-4 text-ink no-underline" to="/study/missions">{copy.entry.action}<span aria-hidden="true"><AppIcon name="arrow-right" className="app-icon--glyph" /></span></Link>
          <span className="count-pill">{copy.count(stamped, missions.length)}</span>
        </p>
      </div>
    </section>
  );
}
