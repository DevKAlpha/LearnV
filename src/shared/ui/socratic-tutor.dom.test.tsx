// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AI_CONSENT_VERSION, type TutorTurn } from "@learnv/schemas/feedback-api";
import { PRIVACY_VERSION } from "@learnv/schemas/sync-api";
import { I18nProvider } from "@/application/i18n/I18nContext";
import type { LadderStep } from "@/domain/models/socratic-writing";
import { socraticTutorCopy } from "@/infrastructure/i18n/socratic-tutor-copy";
import { emptySyncMeta, syncMetaStore } from "@/infrastructure/sync/sync-meta-store";
import { SocraticTutorPanel } from "./SocraticTutorPanel";

vi.mock("@/infrastructure/sync/sync-config", () => ({ syncApiBase: "/api/v1/" }));

const copy = socraticTutorCopy.es;
const account = { id: "0b8c7a52-9a52-4b0e-8a8f-0d9f1f2b6c11", email: "ana@example.com", createdAt: "2026-11-15T10:00:00.000Z", consent: { age: "14-plus" as const, privacy: PRIVACY_VERSION, at: "2026-11-15T10:00:00.000Z" } };
type Call = { method: string; path: string; body: { dialogue?: unknown[]; focus?: string[] } | undefined };
let calls: Call[];
let turns: TutorTurn[];
let tutor: () => Response;
const json = (body: unknown, code = 200) => new Response(JSON.stringify(body), { status: code, headers: { "Content-Type": "application/json" } });

beforeEach(() => {
  localStorage.clear();
  localStorage.setItem("learnv-locale-v1", "es");
  syncMetaStore.refresh();
  syncMetaStore.set({ ...emptySyncMeta, account });
  calls = [];
  turns = [
    { question: "¿Qué une tus dos primeras frases?", focus: "connectors", quote: "유학은 좋다", done: false },
    { question: "¿Qué cambiarás en tu próximo texto?", focus: "reflection", done: true },
  ];
  tutor = () => json({ turn: turns.shift(), quota: { used: 4 - turns.length, limit: 10 } });
  vi.stubGlobal("fetch", vi.fn(async (url: string, init: RequestInit) => {
    const method = init.method ?? "GET";
    const path = url.replace("/api/v1/", "");
    calls.push({ method, path, body: init.body ? JSON.parse(init.body as string) : undefined });
    if (method === "GET" && path === "feedback") return json({ enabled: true, consent: { version: AI_CONSENT_VERSION, at: "2026-11-28T10:00:00.000Z" }, consentOutdated: false, quota: { used: 2, limit: 10 } });
    if (method === "POST" && path === "feedback/tutor") return tutor();
    return json({ error: "not-found" }, 404);
  }));
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

const ladder = (focus: LadderStep["focus"], items?: string[]): LadderStep[] =>
  (["open", "locate", "rule"] as const).map((level) => ({ focus, level, ...(items ? { items } : {}) }));
const wrap = (steps: LadderStep[], draft = "유학은 좋다. 비용이 많이 든다.") =>
  render(<I18nProvider><MemoryRouter><SocraticTutorPanel mode="writing" language="ko" task="유학에 대해 쓰십시오." draft={draft} steps={steps} /></MemoryRouter></I18nProvider>);

describe("Socratic tutor panel (story 63)", () => {
  it("climbs the offline ladder one hint at a time, quoting only the learner's words", async () => {
    const { rerender } = wrap(ladder("repetition", ["좋다"]));
    expect(screen.getByText(copy.ladder.repetition.open)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: copy.nextHint }));
    expect(screen.getByText(copy.ladder.repetition.locate(["좋다"]))).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: copy.nextHint }));
    expect(screen.getByText(copy.ladder.repetition.rule)).toBeTruthy();
    expect(screen.queryByRole("button", { name: copy.nextHint })).toBeNull();
    expect(screen.getByText(copy.noMoreHints)).toBeTruthy();
    // A new weak point starts again at the open question.
    rerender(<I18nProvider><MemoryRouter><SocraticTutorPanel mode="writing" language="ko" task="…" draft="…" steps={ladder("conclusion")} /></MemoryRouter></I18nProvider>);
    expect(screen.getByText(copy.ladder.conclusion.open)).toBeTruthy();
    await screen.findByRole("button", { name: copy.ai.start });
  });

  it("holds a dialogue with the AI tutor that sends the whole conversation each turn and ends when it closes", async () => {
    wrap(ladder("connectors"));
    fireEvent.click(await screen.findByRole("button", { name: copy.ai.start }));
    await screen.findByText("¿Qué une tus dos primeras frases?");
    expect(screen.getByText("유학은 좋다", { selector: "q" })).toBeTruthy();
    const first = calls.find((call) => call.path === "feedback/tutor")!;
    expect(first.body).toMatchObject({ mode: "writing", language: "ko", focus: ["connectors"], dialogue: [], locale: "es" });

    fireEvent.change(screen.getByRole("textbox", { name: copy.ai.reply }), { target: { value: "그래서" } });
    fireEvent.click(screen.getByRole("button", { name: copy.ai.send }));
    await screen.findByText(copy.ai.done);
    const second = calls.filter((call) => call.path === "feedback/tutor")[1]!;
    expect(second.body?.dialogue).toEqual([{ role: "tutor", text: "¿Qué une tus dos primeras frases?" }, { role: "learner", text: "그래서" }]);
    expect(screen.queryByRole("textbox", { name: copy.ai.reply })).toBeNull();
    expect(screen.getByRole("button", { name: copy.ai.restart })).toBeTruthy();
    // Nothing of the dialogue is kept on the device.
    expect(Object.keys(localStorage).some((key) => /tutor/i.test(key))).toBe(false);
  });

  it("falls back to the guiding questions when the AI tutor fails", async () => {
    tutor = () => json({ error: "ai-invalid" }, 502);
    wrap(ladder("connectors"));
    fireEvent.click(await screen.findByRole("button", { name: copy.ai.start }));
    await screen.findByText(copy.ai.fallback);
    const panel = screen.getByRole("region", { name: copy.title });
    expect(within(panel).getByText(copy.ladder.connectors.open)).toBeTruthy();
    await waitFor(() => expect(screen.getByRole("button", { name: copy.ai.start })).toBeTruthy());
  });
});
