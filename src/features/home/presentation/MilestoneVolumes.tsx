import "@/styles/tailwind-study.css";
import { Link } from "react-router-dom";
import { useI18n } from "@/application/i18n/I18nContext";
import { useVolumes } from "@/application/controllers/useMilestones";
import { volumeIds, type VolumeId } from "@/domain/models/milestones";
import { immersionCopy } from "@/infrastructure/i18n/immersion-copy";
import { storybookCopy } from "@/infrastructure/i18n/storybook-copy";
import { SceneArt } from "@/shared/ui/SceneArt";
import { AppIcon } from "@/shared/ui/AppIcon";

const ROUTES: Record<VolumeId, string> = { "hangul-first": "/study/korean", "topik-bridge": "/study/korean", "c1-summit": "/study/english" };
const card = "grid content-start gap-2 overflow-hidden rounded-3xl border-2 p-3 text-left no-underline";

/** Volumes 03–05 of the storybook: each one opens with a real milestone in saved practice. */
export function MilestoneVolumes({ longestStreak }: { longestStreak: number }) {
  const { locale } = useI18n();
  const copy = immersionCopy[locale].volumes;
  const reached = useVolumes(longestStreak);

  return (
    <div className="mt-4 grid gap-2" data-milestone-volumes>
      <span className="eyebrow">{copy.kicker}</span>
      <ul className="m-0 grid list-none gap-(--cutout-gap-sm) p-0 sm:grid-cols-3">
        {volumeIds.map((id, index) => {
          const text = copy.items[id];
          const label = `${storybookCopy[locale].volume} ${String(index + 3).padStart(2, "0")}`;
          if (!reached.has(id)) {
            return (
              // A locked volume is a promise, not a picture yet: a padlock beside what opens it.
              <li key={id} className="flex items-start gap-3 rounded-2xl ui-tile border-dashed bg-cream p-3 text-left text-fg" data-volume={id} data-locked="true">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl border-2 border-dashed border-current/40 text-xl" aria-hidden="true"><AppIcon name="lock" /></span>
                <span className="grid min-w-0 gap-0.5">
                  <small className="text-xs font-extrabold uppercase tracking-wider">{label} · {copy.locked}</small>
                  <strong className="leading-tight">{text.title}</strong>
                  <p className="m-0 text-sm leading-snug">{text.hint}</p>
                </span>
              </li>
            );
          }
          return (
            <li key={id} data-volume={id} data-locked="false" className="grid">
              <Link className={`${card} border-edge bg-paper text-fg focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-current`} to={ROUTES[id]}>
                <SceneArt scene={id} className="aspect-[8/5] h-auto w-full rounded-2xl object-cover" />
                <small className="text-xs font-extrabold uppercase tracking-wider">{label}</small>
                <strong className="text-lg leading-tight">{text.title}</strong>
                <p className="m-0 text-sm leading-relaxed">{text.caption}</p>
                <b className="font-extrabold">{copy.open} <span aria-hidden="true"><AppIcon name="external" className="app-icon--glyph" /></span></b>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
