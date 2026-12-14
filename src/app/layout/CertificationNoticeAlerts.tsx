import { useI18n } from "@/application/i18n/I18nContext";
import { useCertificationNoticeAlerts } from "@/application/controllers/useCertificationNotices";

/** Story 80: sends new certification notices as system notifications (opt-in only). */
export function CertificationNoticeAlerts() {
  const { locale } = useI18n();
  useCertificationNoticeAlerts(locale);
  return null;
}
