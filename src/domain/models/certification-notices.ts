import type { CertificationOpportunity, CertificationSession } from "./gks";
import { daysBetween } from "./gks-cycle";

/**
 * Notices about certifications that add points to a GKS application (story 80).
 *
 * Only tests the guidelines score ("scoring" in the catalog) are considered, and only when their
 * result would arrive before the application closes and still be valid then. Two shapes:
 * - a scheduled test (TOPIK) gives a notice per confirmed sitting, from a week before its
 *   registration opens until it closes;
 * - an on-demand test (TOEFL, IELTS) gives one notice per cycle, up to the last day a test can be
 *   taken so its result arrives in time; once dismissed, it comes back once in its last month.
 * Dates are never guessed: a scheduled test without confirmed sittings gives no notice and is
 * listed as pending instead.
 */
export type CertificationNoticeKind = "registration-soon" | "registration-open" | "available";

export type CertificationNotice = {
  /** `<opportunity>:<sitting>` or `<opportunity>:<entry year>`, with `:final` for the last-month reminder. */
  id: string;
  opportunityId: string;
  kind: CertificationNoticeKind;
  /** Registration closes (sittings) or the last useful test day (on-demand tests). */
  deadline: string;
  daysLeft: number;
  /** When registration opens, for a sitting whose registration is not open yet. */
  opensOn: string | null;
  testDate: string | null;
  resultsDate: string | null;
  /** The intake the result counts for. */
  entryYear: number;
  /** The deadline depends on an application window that is still an estimate. */
  estimated: boolean;
};

export type CertificationNoticeInput = {
  opportunities: readonly CertificationOpportunity[];
  today: string;
  entryYear: number;
  applicationEnd: string;
  applicationEstimated: boolean;
  dismissed: readonly string[];
};

/** A sitting is announced this many days before its registration opens. */
export const NOTICE_LEAD_DAYS = 7;
/** Spare days between an on-demand result and the application deadline (delivery, upload). */
export const RESULT_MARGIN_DAYS = 7;
/** An on-demand notice comes back once when this many days or fewer are left. */
export const FINAL_CALL_DAYS = 30;

function addDays(date: string, days: number) {
  const value = new Date(`${date}T12:00:00Z`);
  value.setUTCDate(value.getUTCDate() + days);
  return value.toISOString().slice(0, 10);
}

function addMonths(date: string, months: number) {
  const [year, month, day] = date.split("-").map(Number);
  const value = new Date(Date.UTC(year, month - 1 + months, 1, 12));
  const lastDay = new Date(Date.UTC(value.getUTCFullYear(), value.getUTCMonth() + 1, 0, 12)).getUTCDate();
  value.setUTCDate(Math.min(day, lastDay));
  return value.toISOString().slice(0, 10);
}

/** A result issued on `issued` is still valid on `deadline`. Unknown validity never excludes it. */
function validOn(issued: string, deadline: string, validityMonths: number | undefined) {
  return validityMonths === undefined || addMonths(issued, validityMonths) >= deadline;
}

function sessionNotice(opportunity: CertificationOpportunity, session: CertificationSession, input: CertificationNoticeInput): CertificationNotice | null {
  const { today, applicationEnd } = input;
  if (session.resultsDate > applicationEnd || !validOn(session.resultsDate, applicationEnd, opportunity.validityMonths)) return null;
  if (today < addDays(session.registrationOpens, -NOTICE_LEAD_DAYS) || today > session.registrationCloses) return null;
  const open = today >= session.registrationOpens;
  return {
    id: `${opportunity.id}:${session.id}`,
    opportunityId: opportunity.id,
    kind: open ? "registration-open" : "registration-soon",
    deadline: session.registrationCloses,
    daysLeft: daysBetween(today, session.registrationCloses),
    opensOn: open ? null : session.registrationOpens,
    testDate: session.testDate,
    resultsDate: session.resultsDate,
    entryYear: input.entryYear,
    estimated: false,
  };
}

function onDemandNotice(opportunity: CertificationOpportunity, input: CertificationNoticeInput): CertificationNotice | null {
  const { today, applicationEnd } = input;
  if (opportunity.resultDays === undefined) return null;
  const lastTestDay = addDays(applicationEnd, -(opportunity.resultDays + RESULT_MARGIN_DAYS));
  if (today > lastTestDay) return null;
  // Too early: a result obtained today would have expired by the deadline.
  if (!validOn(today, applicationEnd, opportunity.validityMonths)) return null;
  const daysLeft = daysBetween(today, lastTestDay);
  const base = `${opportunity.id}:${input.entryYear}`;
  return {
    id: daysLeft <= FINAL_CALL_DAYS ? `${base}:final` : base,
    opportunityId: opportunity.id,
    kind: "available",
    deadline: lastTestDay,
    daysLeft,
    opensOn: null,
    testDate: null,
    resultsDate: null,
    entryYear: input.entryYear,
    estimated: input.applicationEstimated,
  };
}

/** The notices to show today, most urgent first; dismissed ones are left out. */
export function certificationNotices(input: CertificationNoticeInput): CertificationNotice[] {
  const dismissed = new Set(input.dismissed);
  const notices = input.opportunities
    .filter((opportunity) => opportunity.gksUse === "scoring")
    .flatMap((opportunity) => opportunity.sessions?.length
      ? opportunity.sessions.map((session) => sessionNotice(opportunity, session, input))
      : opportunity.availability === "open" ? [onDemandNotice(opportunity, input)] : [])
    .filter((notice): notice is CertificationNotice => notice !== null && !dismissed.has(notice.id));
  return notices.sort((a, b) => a.deadline.localeCompare(b.deadline) || a.id.localeCompare(b.id));
}

/**
 * Scoring tests with no confirmed sitting still ahead that would count for this cycle: their next
 * dates are not published yet, so the person is told to watch the official organiser instead.
 */
export function pendingScoringOpportunities(input: Pick<CertificationNoticeInput, "opportunities" | "today" | "applicationEnd">): CertificationOpportunity[] {
  return input.opportunities.filter((opportunity) => opportunity.gksUse === "scoring"
    && opportunity.availability !== "open"
    && !(opportunity.sessions ?? []).some((session) => session.registrationCloses >= input.today && session.resultsDate <= input.applicationEnd));
}
