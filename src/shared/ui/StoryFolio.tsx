import { useI18n } from "@/application/i18n/I18nContext";
import { storybookCopy } from "@/infrastructure/i18n/storybook-copy";
import { storyChapter, storyNumber } from "@/shared/ui/story-chapter";

/** A quiet chapter marker, never another navigation bar or an exercise distraction. */
export function StoryFolio({ pathname }: { pathname: string }) {
  const { locale, copy } = useI18n();
  const chapter = storyChapter(pathname);
  if (chapter === null) return null;
  const name = pathname === "/" ? copy.nav.home
    : pathname === "/gks" ? copy.nav.gks
      : pathname.startsWith("/study") ? copy.nav.study
        : pathname === "/checklist" ? copy.nav.documents : copy.nav.profile;
  const text = storybookCopy[locale];
  return <div className="story-folio">
    <span className="story-folio__chapter"><b>{storyNumber(chapter)}</b>{text.chapter} · {name}</span>
    <span className="story-folio__edition">{text.edition}<i aria-hidden="true">✦</i></span>
    {/* 까치: in Korean tales the magpie brings good news. Decorative, and never ahead of the page's own art. */}
    <img className="story-folio__magpie" src={`${import.meta.env.BASE_URL}illustrations/storybook/magpie.svg`} width="72" height="42" alt="" aria-hidden="true" decoding="async" fetchPriority="low" draggable={false} />
  </div>;
}
