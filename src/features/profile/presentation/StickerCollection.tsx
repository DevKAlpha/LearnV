import "@/styles/tailwind-study.css";
import { useI18n } from "@/application/i18n/I18nContext";
import { useStickers } from "@/application/controllers/useMilestones";
import { stickerIds, type StickerId } from "@/domain/models/milestones";
import { immersionCopy } from "@/infrastructure/i18n/immersion-copy";

/**
 * The face of each sticker: a die-cut drawing in the style of the app's illustrations, tied to what
 * it celebrates (public/illustrations/stickers/<id>.svg), never a system emoji. The file is only the
 * round artwork; the page cuts it out like every card and the journal cursor (ink edge, light halo,
 * rim and offset drop from the cut-out tokens), so it follows the theme and stays sharp at any size.
 */
const stickerArt = (id: StickerId) => `${import.meta.env.BASE_URL}illustrations/stickers/${id}.svg`;

/** Every sticker, held or still hidden. Hidden ones show how to earn them: nothing is a dead end. */
export function StickerCollection({ longestStreak }: { longestStreak: number }) {
  const { locale } = useI18n();
  const copy = immersionCopy[locale].stickers;
  const held = useStickers(longestStreak);
  const dateFormat = new Intl.DateTimeFormat({ es: "es-ES", en: "en-GB", ko: "ko-KR" }[locale], { dateStyle: "medium" });

  return (
    <section className="ui-panel my-3 gap-3 p-(--cutout-inset) text-left" aria-labelledby="stickers-title" data-sticker-collection>
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div className="grid gap-1">
          <span className="eyebrow">{copy.kicker}</span>
          <h2 id="stickers-title" className="m-0 text-[clamp(1.2rem,3.4vw,1.5rem)] leading-tight">{copy.title}</h2>
        </div>
        <span className="count-pill">{copy.count(held.size, stickerIds.length)}</span>
      </div>
      <p className="m-0 text-[0.95rem] leading-relaxed">{copy.intro}</p>
      {/* Held stickers show as stickers; the ones still to find fold into a short list of how to earn them. */}
      {held.size > 0 && (
        <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(128px,1fr))] gap-x-(--cutout-gap-sm) gap-y-(--cutout-gap) px-0 pt-2 pb-0">
          {stickerIds.filter((id) => held.has(id)).map((id, index) => {
            const sticker = copy.items[id];
            const date = held.get(id);
            return (
              <li key={id} className="grid content-start justify-items-center gap-(--cutout-gap-sm) text-center" data-sticker={id} data-held="true">
                {/* Stuck on by hand: each one leans a little, alternating sides. */}
                <span className={`grid size-[clamp(76px,21vw,92px)] place-items-center overflow-hidden rounded-full border-[2.5px] border-solid bg-cream [border-color:var(--cutout-edge)] [box-shadow:var(--cutout)] ${index % 2 ? "rotate-2" : "-rotate-3"}`}>
                  <img src={stickerArt(id)} alt="" aria-hidden="true" width={92} height={92} decoding="async" loading="lazy" className="block size-full" />
                </span>
                <span className="grid gap-0.5">
                  <strong className="text-sm leading-tight">{sticker.name}</strong>
                  <span className="text-xs leading-snug">{date ? copy.earnedOn(dateFormat.format(new Date(date))) : sticker.hint}</span>
                </span>
              </li>
            );
          })}
        </ul>
      )}
      {held.size < stickerIds.length && (
        <details className="rounded-2xl ui-tile border-dashed">
          <summary className="flex min-h-11 cursor-pointer items-center px-3 text-sm font-extrabold">{copy.toFind(stickerIds.length - held.size)}</summary>
          <ul className="m-0 grid list-none gap-x-4 gap-y-1.5 px-3 pb-3 sm:grid-cols-2">
            {stickerIds.filter((id) => !held.has(id)).map((id) => (
              <li key={id} className="flex items-start gap-2 text-xs leading-snug" data-sticker={id} data-held="false">
                <span aria-hidden="true" className="grid size-6 shrink-0 place-items-center rounded-full border-2 border-dashed border-current/50 font-black">?</span>
                <span className="pt-0.5">{copy.items[id].hint}</span>
              </li>
            ))}
          </ul>
        </details>
      )}
    </section>
  );
}
