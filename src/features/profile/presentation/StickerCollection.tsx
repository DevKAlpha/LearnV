import "@/styles/tailwind-study.css";
import { useI18n } from "@/application/i18n/I18nContext";
import { useStickers } from "@/application/controllers/useMilestones";
import { stickerIds, type StickerId } from "@/domain/models/milestones";
import { immersionCopy } from "@/infrastructure/i18n/immersion-copy";

/**
 * The face of each sticker: a die-cut drawing in the style of the app's illustrations, tied to what
 * it celebrates (public/illustrations/stickers/<id>.svg), never a system emoji.
 */
const stickerArt = (id: StickerId) => `${import.meta.env.BASE_URL}illustrations/stickers/${id}.svg`;

/** Every sticker, held or still hidden. Hidden ones show how to earn them: nothing is a dead end. */
export function StickerCollection({ longestStreak }: { longestStreak: number }) {
  const { locale } = useI18n();
  const copy = immersionCopy[locale].stickers;
  const held = useStickers(longestStreak);
  const dateFormat = new Intl.DateTimeFormat({ es: "es-ES", en: "en-GB", ko: "ko-KR" }[locale], { dateStyle: "medium" });

  return (
    <section className="ui-panel my-3 gap-3 p-[clamp(14px,3vw,22px)] text-left" aria-labelledby="stickers-title" data-sticker-collection>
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
        <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(120px,1fr))] gap-2 p-0">
          {stickerIds.filter((id) => held.has(id)).map((id) => {
            const sticker = copy.items[id];
            const date = held.get(id);
            return (
              <li key={id} className="grid content-start justify-items-center gap-1 rounded-2xl border-2 border-edge bg-cream p-2.5 text-center" data-sticker={id} data-held="true">
                <img src={stickerArt(id)} alt="" aria-hidden="true" width={64} height={64} decoding="async" loading="lazy" className="size-16 -rotate-6 drop-shadow-[2px_3px_0_var(--edge)]" />
                <strong className="text-sm leading-tight">{sticker.name}</strong>
                <small className="text-xs leading-snug">{date ? copy.earnedOn(dateFormat.format(new Date(date))) : sticker.hint}</small>
              </li>
            );
          })}
        </ul>
      )}
      {held.size < stickerIds.length && (
        <details className="rounded-2xl border-2 border-dashed border-current/40">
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
