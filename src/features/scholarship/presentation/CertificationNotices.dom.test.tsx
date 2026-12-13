// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { certificationNoticeStore } from "@/infrastructure/data/certification-notice-store";
import { certificationNoticeCopy } from "@/infrastructure/i18n/certification-notice-copy";
import { fallbackCertificationCatalog } from "@/infrastructure/data/gks-certification-opportunities";
import { translations } from "@/infrastructure/i18n/translations";
import { CertificationNotices } from "./CertificationNotices";

vi.mock("@/application/i18n/I18nContext", () => ({ useI18n: () => ({ locale: "es", copy: translations.es }) }));

const copy = certificationNoticeCopy.es;
let permission: NotificationPermission = "default";
const requestPermission = vi.fn(async () => { permission = "granted"; return permission; });

beforeEach(() => {
  localStorage.clear();
  certificationNoticeStore.refresh();
  permission = "default";
  requestPermission.mockClear();
  vi.stubGlobal("Notification", { get permission() { return permission; }, requestPermission });
  vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify(fallbackCertificationCatalog), { status: 200 })));
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(2026, 11, 13, 10, 0));
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("CertificationNotices (story 80)", () => {
  it("lists what adds points, why, until when and where to sign up", async () => {
    render(<CertificationNotices />);
    const ielts = await screen.findByRole("heading", { level: 3, name: "IELTS Academic" });
    const item = ielts.closest("li")!;
    expect(item.textContent).toContain(copy.kinds.available);
    expect(item.textContent).toContain("Examínate antes del 25 de septiembre de 2027");
    expect(item.textContent).toContain("Cuenta para la GKS-U 2028");
    expect(item.textContent).toContain("Suma en la GKS: IELTS 8.0+ → 90%");
    expect(item.textContent).toContain(copy.estimated);
    expect(item.querySelector("a")?.getAttribute("href")).toMatch(/^https:\/\//);
    expect(screen.getByRole("heading", { level: 3, name: "TOEFL iBT" })).toBeTruthy();
    // TOPIK has no published sitting for the cycle: said plainly, never guessed.
    expect(document.querySelector("[data-certification-pending='topik-official']")?.textContent).toContain("aún no están publicadas");
  });

  it("dismisses a notice for good and keeps focus in the notices", async () => {
    render(<CertificationNotices />);
    fireEvent.click(await screen.findByRole("button", { name: copy.dismissLabel("IELTS Academic") }));
    expect(screen.queryByRole("heading", { level: 3, name: "IELTS Academic" })).toBeNull();
    expect(document.activeElement?.id).toBe("certification-notices-title");
    expect(certificationNoticeStore.get().dismissed).toEqual(["ielts-academic:2028"]);
  });

  it("turns system notifications on only through the browser permission", async () => {
    render(<CertificationNotices />);
    await screen.findByRole("heading", { level: 3, name: "TOEFL iBT" });
    fireEvent.click(screen.getByRole("button", { name: copy.system.enable }));
    await screen.findByRole("button", { name: copy.system.disable });
    expect(requestPermission).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("status").textContent).toBe(copy.system.on);
    fireEvent.click(screen.getByRole("button", { name: copy.system.disable }));
    expect(certificationNoticeStore.get().system).toBe(false);
  });

  it("explains a blocked permission instead of offering the button", async () => {
    permission = "denied";
    render(<CertificationNotices />);
    await screen.findByText(copy.system.denied);
    expect(screen.queryByRole("button", { name: copy.system.enable })).toBeNull();
  });

  it("says so when nothing can arrive in time", async () => {
    // Too late for GKS-U 2028 and too early for 2029: no result taken now would be valid then.
    vi.setSystemTime(new Date(2027, 9, 1, 10, 0));
    render(<CertificationNotices />);
    await screen.findByText(copy.empty);
  });
});
