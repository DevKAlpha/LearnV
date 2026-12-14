// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { certificationNoticeStore } from "@/infrastructure/data/certification-notice-store";
import { certificationNoticeCopy } from "@/infrastructure/i18n/certification-notice-copy";
import { fallbackCertificationCatalog } from "@/infrastructure/data/gks-certification-opportunities";
import { translations } from "@/infrastructure/i18n/translations";
import { CertificationNoticeCard } from "./CertificationNoticeCard";

vi.mock("@/application/i18n/I18nContext", () => ({ useI18n: () => ({ locale: "es", copy: translations.es }) }));

const copy = certificationNoticeCopy.es;

beforeEach(() => {
  localStorage.clear();
  certificationNoticeStore.refresh();
  vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify(fallbackCertificationCatalog), { status: 200 })));
  vi.useFakeTimers({ toFake: ["Date"] });
  // Preparing GKS-U 2028: IELTS and TOEFL can still arrive in time; TOPIK has no sitting yet.
  vi.setSystemTime(new Date(2026, 11, 13, 10, 0));
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("CertificationNoticeCard (story 80)", () => {
  it("shows the count and leads to the notices on the scholarship page", async () => {
    render(<MemoryRouter><CertificationNoticeCard /></MemoryRouter>);
    await screen.findByRole("heading", { name: copy.homeTitle(2) });
    expect(screen.getByRole("link", { name: copy.homeLink }).getAttribute("href")).toBe("/gks#certification-notices");
  });

  it("takes no space when every notice is dismissed", async () => {
    certificationNoticeStore.set({ dismissed: ["ielts-academic:2028", "toefl-ibt:2028"], notified: [], system: false });
    const { container } = render(<MemoryRouter><CertificationNoticeCard /></MemoryRouter>);
    await waitFor(() => expect(container.querySelector("[data-visual-pending]")).toBeNull());
    expect(container.innerHTML).toBe("");
  });
});
