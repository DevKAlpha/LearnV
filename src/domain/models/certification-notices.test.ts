import { describe, expect, it } from "vitest";
import { certificationNotices, pendingScoringOpportunities, type CertificationNoticeInput } from "./certification-notices";
import type { CertificationOpportunity, CertificationSession } from "./gks";

const text = { es: "x", en: "x", ko: "x" };
const opportunity = (patch: Partial<CertificationOpportunity>): CertificationOpportunity => ({
  id: "test",
  name: "Test",
  issuer: "Issuer",
  language: "english",
  cost: "paid",
  modalities: ["in-person"],
  gksUse: "scoring",
  availability: "open",
  url: "https://example.org",
  verifiedAt: "2026-12-13",
  content: { summary: text, price: text, schedule: text, caution: text },
  ...patch,
});
const sitting = (patch: Partial<CertificationSession> = {}): CertificationSession => ({
  id: "s1",
  registrationOpens: "2027-02-01",
  registrationCloses: "2027-02-10",
  testDate: "2027-04-11",
  resultsDate: "2027-05-20",
  sourceUrl: "https://example.org/topik",
  verifiedAt: "2026-12-13",
  ...patch,
});
const topik = opportunity({ id: "topik", availability: "scheduled", validityMonths: 24, sessions: [sitting()] });
const ielts = opportunity({ id: "ielts", resultDays: 13, validityMonths: 24 });
const toefl = opportunity({ id: "toefl", resultDays: 8, validityMonths: 24 });
const input = (patch: Partial<CertificationNoticeInput>): CertificationNoticeInput => ({
  opportunities: [topik, ielts, toefl],
  today: "2026-12-13",
  entryYear: 2028,
  applicationEnd: "2027-10-15",
  applicationEstimated: true,
  dismissed: [],
  ...patch,
});
const ids = (patch: Partial<CertificationNoticeInput>) => certificationNotices(input(patch)).map((notice) => notice.id);

describe("certification notices (story 80)", () => {
  it("announces a sitting a week before registration opens, and while it is open", () => {
    expect(ids({ opportunities: [topik], today: "2027-01-24" })).toEqual([]);
    const soon = certificationNotices(input({ opportunities: [topik], today: "2027-01-25" }));
    expect(soon).toMatchObject([{ id: "topik:s1", kind: "registration-soon", opensOn: "2027-02-01", deadline: "2027-02-10", estimated: false }]);
    const open = certificationNotices(input({ opportunities: [topik], today: "2027-02-01" }));
    expect(open).toMatchObject([{ kind: "registration-open", opensOn: null, daysLeft: 9, testDate: "2027-04-11", resultsDate: "2027-05-20" }]);
    expect(ids({ opportunities: [topik], today: "2027-02-10" })).toEqual(["topik:s1"]);
    expect(ids({ opportunities: [topik], today: "2027-02-11" })).toEqual([]);
  });

  it("skips a sitting whose result arrives after the application closes", () => {
    const late = opportunity({ id: "topik", availability: "scheduled", sessions: [sitting({ resultsDate: "2027-10-16" })] });
    expect(ids({ opportunities: [late], today: "2027-02-01" })).toEqual([]);
    expect(pendingScoringOpportunities(input({ opportunities: [late], today: "2027-02-01" })).map((item) => item.id)).toEqual(["topik"]);
  });

  it("gives an on-demand test one notice per cycle, up to the last day its result still arrives", () => {
    const [notice] = certificationNotices(input({ opportunities: [ielts] }));
    // 15 Oct − 13 days to the result − 7 days of margin.
    expect(notice).toMatchObject({ id: "ielts:2028", kind: "available", deadline: "2027-09-25", entryYear: 2028, estimated: true });
    expect(notice.daysLeft).toBe(286);
    expect(ids({ opportunities: [ielts], today: "2027-09-25" })).toEqual(["ielts:2028:final"]);
    expect(ids({ opportunities: [ielts], today: "2027-09-26" })).toEqual([]);
    expect(certificationNotices(input({ opportunities: [ielts], applicationEstimated: false }))[0].estimated).toBe(false);
  });

  it("waits until a result taken today would still be valid at the deadline", () => {
    expect(ids({ opportunities: [ielts], applicationEnd: "2029-10-15", entryYear: 2030 })).toEqual([]);
    expect(ids({ opportunities: [ielts], applicationEnd: "2029-10-15", entryYear: 2030, today: "2027-10-15" })).toEqual(["ielts:2030"]);
  });

  it("keeps a dismissed notice away, except one last call in its final month", () => {
    expect(ids({ opportunities: [ielts], dismissed: ["ielts:2028"] })).toEqual([]);
    expect(ids({ opportunities: [ielts], dismissed: ["ielts:2028"], today: "2027-08-26" })).toEqual(["ielts:2028:final"]);
    expect(ids({ opportunities: [ielts], dismissed: ["ielts:2028", "ielts:2028:final"], today: "2027-08-26" })).toEqual([]);
    expect(ids({ opportunities: [topik], dismissed: ["topik:s1"], today: "2027-02-05" })).toEqual([]);
  });

  it("only counts tests that score, most urgent first", () => {
    const supporting = opportunity({ id: "ksi", gksUse: "supporting", resultDays: 1 });
    expect(ids({ opportunities: [supporting, ielts, toefl, topik], today: "2027-02-05" })).toEqual(["topik:s1", "ielts:2028", "toefl:2028"]);
  });

  it("never guesses dates: a scheduled test without sittings is pending, not announced", () => {
    const unpublished = opportunity({ id: "topik", availability: "scheduled", sessions: [] });
    expect(ids({ opportunities: [unpublished] })).toEqual([]);
    expect(pendingScoringOpportunities(input({ opportunities: [unpublished, ielts] })).map((item) => item.id)).toEqual(["topik"]);
    expect(pendingScoringOpportunities(input({ opportunities: [topik], today: "2027-02-01" }))).toEqual([]);
  });
});
