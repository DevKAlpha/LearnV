import { useCallback, useEffect, useMemo, useState } from "react";
import { certificationNotices, pendingScoringOpportunities, type CertificationNotice } from "@/domain/models/certification-notices";
import type { CertificationOpportunity } from "@/domain/models/gks";
import type { Locale } from "@/domain/models/i18n";
import { certificationNoticeStore, withNoticeIds } from "@/infrastructure/data/certification-notice-store";
import { gksCertifications } from "@/infrastructure/data/gks-2026";
import { certificationNoticeCopy, formatNoticeDate } from "@/infrastructure/i18n/certification-notice-copy";
import { useGksCycle } from "./useApplicantProfile";
import { useGksCertificationCatalog } from "./useGksCertificationCatalog";
import { useLocalStore } from "./useLocalStore";

export type NoticePermission = NotificationPermission | "unsupported";

/** Where a certification notice leads: the notices block on the scholarship page. */
export const NOTICE_PATH = "gks#certification-notices";

function permissionNow(): NoticePermission {
  return typeof Notification === "undefined" ? "unsupported" : Notification.permission;
}

/** The top score band of a catalog test ("topik-official" → TOPIK 5–6, 100% + 5%). */
export function topScoreBand(opportunityId: string) {
  const id = opportunityId.split("-")[0];
  return gksCertifications.find((certification) => certification.id === id)?.scoreBands[0] ?? null;
}

/**
 * Story 80: the certification notices for the cycle the person is preparing, with dismissal and
 * the opt-in to system notifications. The catalog is the published one (fetched on open), so a
 * deploy with new sittings reaches everyone without an update.
 */
export function useCertificationNotices() {
  const catalog = useGksCertificationCatalog();
  const cycle = useGksCycle();
  const state = useLocalStore(certificationNoticeStore);
  const [permission, setPermission] = useState(permissionNow);

  const notices = useMemo(() => catalog.isLoading ? [] : certificationNotices({
    opportunities: catalog.opportunities,
    today: cycle.today,
    entryYear: cycle.entryYear,
    applicationEnd: cycle.submissionDeadline,
    applicationEstimated: cycle.submissionEstimated,
    dismissed: state.dismissed,
  }), [catalog.isLoading, catalog.opportunities, cycle.today, cycle.entryYear, cycle.submissionDeadline, cycle.submissionEstimated, state.dismissed]);

  const pending = useMemo(() => catalog.isLoading ? [] : pendingScoringOpportunities({
    opportunities: catalog.opportunities,
    today: cycle.today,
    applicationEnd: cycle.submissionDeadline,
  }), [catalog.isLoading, catalog.opportunities, cycle.today, cycle.submissionDeadline]);

  const opportunities = useMemo(
    () => new Map<string, CertificationOpportunity>(catalog.opportunities.map((opportunity) => [opportunity.id, opportunity])),
    [catalog.opportunities],
  );

  const dismiss = useCallback((id: string) => {
    certificationNoticeStore.set((current) => ({ ...current, dismissed: withNoticeIds(current.dismissed, [id]) }));
  }, []);

  /** Asks for permission inside the click. The notices already on screen are not sent again. */
  const enableSystem = useCallback(async () => {
    if (typeof Notification === "undefined") {
      setPermission("unsupported");
      return;
    }
    const result = Notification.permission === "granted" ? "granted" : await Notification.requestPermission();
    setPermission(result);
    certificationNoticeStore.set((current) => ({
      ...current,
      system: result === "granted",
      notified: result === "granted" ? withNoticeIds(current.notified, notices.map((notice) => notice.id)) : current.notified,
    }));
  }, [notices]);

  const disableSystem = useCallback(() => {
    certificationNoticeStore.set((current) => ({ ...current, system: false }));
  }, []);

  return {
    notices,
    pending,
    opportunities,
    isLoading: catalog.isLoading,
    entryYear: cycle.entryYear,
    permission,
    systemEnabled: state.system && permission === "granted",
    dismiss,
    enableSystem,
    disableSystem,
  };
}

/** Shows one notice as a system notification, through the service worker when there is one. */
export async function showCertificationNotification(notice: CertificationNotice, name: string, locale: Locale) {
  const copy = certificationNoticeCopy[locale].notification;
  const title = copy.title(name);
  const options: NotificationOptions = {
    body: copy.body(notice.kind, formatNoticeDate(locale, notice.deadline)),
    tag: `learnv-certification-${notice.id}`,
    icon: `${import.meta.env.BASE_URL}icons/icon-192.png`,
    data: { path: NOTICE_PATH },
  };
  const registration = "serviceWorker" in navigator ? await navigator.serviceWorker.getRegistration() : undefined;
  if (registration) {
    await registration.showNotification(title, options);
    return;
  }
  const notification = new Notification(title, options);
  notification.onclick = () => {
    window.focus();
    window.location.assign(new URL(NOTICE_PATH, document.baseURI).href);
  };
}

/**
 * Sends each new notice once as a system notification, while LearnV is open (or installed and
 * kept alive). Runs only when the person opted in and the browser granted permission; it checks
 * again whenever the day changes or the app comes back to the front.
 */
export function useCertificationNoticeAlerts(locale: Locale) {
  const { notices, opportunities, isLoading } = useCertificationNotices();
  useEffect(() => {
    if (isLoading || notices.length === 0 || permissionNow() !== "granted") return;
    // Re-read storage: another tab may have sent these already.
    const current = certificationNoticeStore.refresh();
    if (!current.system) return;
    const fresh = notices.filter((notice) => !current.notified.includes(notice.id));
    if (fresh.length === 0) return;
    certificationNoticeStore.set({ ...current, notified: withNoticeIds(current.notified, fresh.map((notice) => notice.id)) });
    for (const notice of fresh) {
      const name = opportunities.get(notice.opportunityId)?.name ?? notice.opportunityId;
      void showCertificationNotification(notice, name, locale).catch(() => { /* A blocked notification is not an error worth showing. */ });
    }
  }, [notices, opportunities, isLoading, locale]);
}
