// @vitest-environment jsdom
import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { isSyncKey } from "@learnv/schemas/sync-keys";
import { fallbackCertificationCatalog } from "@/infrastructure/data/gks-certification-opportunities";
import {
  certificationNoticeStore,
  MAX_NOTICE_IDS,
  normalizeNoticeState,
} from "@/infrastructure/data/certification-notice-store";
import { useCertificationNoticeAlerts, useCertificationNotices } from "./useCertificationNotices";
import { loadCertificationCatalog } from "./useGksCertificationCatalog";

const shown: Array<{ title: string; options?: NotificationOptions }> = [];
let permission: NotificationPermission = "granted";

class FakeNotification {
  static get permission() { return permission; }
  static requestPermission = vi.fn(async () => permission);
  onclick: (() => void) | null = null;
  constructor(title: string, options?: NotificationOptions) { shown.push({ title, options }); }
}

const fetchMock = vi.fn(async () => new Response(JSON.stringify(fallbackCertificationCatalog), { status: 200 }));

beforeEach(() => {
  localStorage.clear();
  certificationNoticeStore.refresh();
  shown.length = 0;
  permission = "granted";
  FakeNotification.requestPermission.mockClear();
  fetchMock.mockClear();
  vi.stubGlobal("Notification", FakeNotification);
  vi.stubGlobal("fetch", fetchMock);
  vi.useFakeTimers({ toFake: ["Date"] });
  // Preparing GKS-U 2028: the application is estimated to close on 15 Oct 2027.
  vi.setSystemTime(new Date(2026, 11, 13, 10, 0));
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("certification notice state (story 80)", () => {
  it("stays on this device and keeps only well-formed, recent ids", () => {
    expect(isSyncKey("learnv-certification-notices-v1")).toBe(false);
    expect(normalizeNoticeState(null)).toEqual({ dismissed: [], notified: [], system: false });
    expect(normalizeNoticeState({ dismissed: ["ielts:2028", "ielts:2028", "<script>", 4], notified: "x", system: "yes" }))
      .toEqual({ dismissed: ["ielts:2028"], notified: [], system: false });
    const many = Array.from({ length: MAX_NOTICE_IDS + 5 }, (_, index) => `toefl:${index}`);
    expect(normalizeNoticeState({ dismissed: many }).dismissed).toHaveLength(MAX_NOTICE_IDS);
  });
});

describe("loadCertificationCatalog", () => {
  it("shares one request between screens mounted together, and fetches again later", async () => {
    const [first, second] = await Promise.all([loadCertificationCatalog(), loadCertificationCatalog()]);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(first).toBe(second);
    expect(first.source).toBe("runtime");
    await loadCertificationCatalog();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("falls back to the bundled catalog when the published one is invalid", async () => {
    fetchMock.mockImplementationOnce(async () => new Response(JSON.stringify({ schemaVersion: 2 }), { status: 200 }));
    const loaded = await loadCertificationCatalog();
    expect(loaded.source).toBe("fallback");
    expect(loaded.catalog).toBe(fallbackCertificationCatalog);
  });
});

describe("useCertificationNotices", () => {
  it("lists the on-demand English tests for the next cycle and TOPIK as pending", async () => {
    const { result } = renderHook(() => useCertificationNotices());
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.entryYear).toBe(2028);
    expect(result.current.notices.map((notice) => [notice.id, notice.deadline])).toEqual([
      ["ielts-academic:2028", "2027-09-25"],
      ["toefl-ibt:2028", "2027-09-30"],
    ]);
    expect(result.current.pending.map((opportunity) => opportunity.id)).toEqual(["topik-official"]);

    act(() => result.current.dismiss("ielts-academic:2028"));
    expect(result.current.notices.map((notice) => notice.id)).toEqual(["toefl-ibt:2028"]);
    expect(certificationNoticeStore.get().dismissed).toEqual(["ielts-academic:2028"]);
  });

  it("asks for permission on opt-in and does not resend what is already on screen", async () => {
    permission = "default";
    FakeNotification.requestPermission.mockImplementationOnce(async () => { permission = "granted"; return "granted"; });
    const { result } = renderHook(() => useCertificationNotices());
    await waitFor(() => expect(result.current.notices).toHaveLength(2));
    await act(() => result.current.enableSystem());
    expect(FakeNotification.requestPermission).toHaveBeenCalledTimes(1);
    expect(result.current.systemEnabled).toBe(true);
    expect(certificationNoticeStore.get().notified).toEqual(["ielts-academic:2028", "toefl-ibt:2028"]);

    act(() => result.current.disableSystem());
    expect(result.current.systemEnabled).toBe(false);
  });

  it("keeps notifications off when the browser denies them", async () => {
    permission = "denied";
    const { result } = renderHook(() => useCertificationNotices());
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    await act(() => result.current.enableSystem());
    expect(result.current.permission).toBe("denied");
    expect(certificationNoticeStore.get().system).toBe(false);
  });
});

describe("useCertificationNoticeAlerts", () => {
  it("sends each new notice once, leading to the scholarship page", async () => {
    certificationNoticeStore.set({ dismissed: [], notified: [], system: true });
    const { rerender } = renderHook(() => useCertificationNoticeAlerts("es"));
    await waitFor(() => expect(shown).toHaveLength(2));
    expect(shown[0].title).toBe("IELTS Academic suma puntos en tu GKS");
    expect(shown[0].options).toMatchObject({ tag: "learnv-certification-ielts-academic:2028", data: { path: "gks#certification-notices" } });
    expect(shown[0].options?.body).toContain("25 de septiembre de 2027");

    rerender();
    renderHook(() => useCertificationNoticeAlerts("es"));
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
    expect(shown).toHaveLength(2);
  });

  it("sends nothing without the opt-in or without permission", async () => {
    renderHook(() => useCertificationNoticeAlerts("es"));
    await waitFor(() => expect(fetchMock).toHaveBeenCalled());
    certificationNoticeStore.set({ dismissed: [], notified: [], system: true });
    permission = "denied";
    renderHook(() => useCertificationNoticeAlerts("en"));
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(shown).toEqual([]);
  });
});
