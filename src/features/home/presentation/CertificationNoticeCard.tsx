import "@/styles/tailwind-study.css";
import { Link } from "react-router-dom";
import { useI18n } from "@/application/i18n/I18nContext";
import { useCertificationNotices } from "@/application/controllers/useCertificationNotices";
import { certificationNoticeCopy, formatNoticeDate } from "@/infrastructure/i18n/certification-notice-copy";
import { AppIcon } from "@/shared/ui/AppIcon";

const link = "ui-btn inline-flex w-fit items-center gap-2 border-ink bg-accent px-5 py-2 text-ink no-underline";
const SHOWN = 3;

/** Story 80 on Home: a short list of certifications that add points now, leading to Beca. */
export function CertificationNoticeCard() {
  const { locale } = useI18n();
  const copy = certificationNoticeCopy[locale];
  const { notices, opportunities, isLoading } = useCertificationNotices();
  // Nothing to show takes no space; while loading, only a mark for the visual tests.
  if (isLoading) return <div hidden data-visual-pending="true" />;
  if (notices.length === 0) return null;
  return (
    <section className="ui-panel my-3 gap-2 p-[clamp(14px,3vw,20px)] text-left" aria-labelledby="certification-notice-card-title" data-certification-notice-card>
      <span className="eyebrow">{copy.kicker}</span>
      <h2 id="certification-notice-card-title" className="m-0 text-[clamp(1.2rem,3.4vw,1.5rem)] leading-tight">{copy.homeTitle(notices.length)}</h2>
      <ul className="m-0 grid list-none gap-1 p-0">
        {notices.slice(0, SHOWN).map((notice) => (
          <li key={notice.id} className="m-0 text-[0.95rem] leading-relaxed">
            <strong>{opportunities.get(notice.opportunityId)?.name ?? notice.opportunityId}</strong>
            {" · "}
            {copy.deadline[notice.kind](formatNoticeDate(locale, notice.deadline), notice.opensOn ? formatNoticeDate(locale, notice.opensOn) : null)}
          </li>
        ))}
      </ul>
      <Link className={link} to="/gks#certification-notices">{copy.homeLink} <AppIcon name="arrow-right" className="app-icon--glyph" /></Link>
    </section>
  );
}
