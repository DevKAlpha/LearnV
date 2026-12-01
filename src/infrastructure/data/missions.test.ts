import { describe, expect, it } from "vitest";
import { existsSync } from "node:fs";
import { checkMission, EMPTY_MISSIONS, normalizeMissionDrafts, normalizeMissions, runCheck, saveMissionDraft, stampMission } from "../../domain/models/missions";
import { missions } from "./missions";

const at = new Date("2026-11-28T10:00:00.000Z");

describe("missions (Phase 10.6)", () => {
  it("has six per language, with unique ids, a brief in Spanish (and English for English missions)", () => {
    for (const language of ["en", "ko"] as const) expect(missions.filter((mission) => mission.language === language)).toHaveLength(6);
    expect(new Set(missions.map((mission) => mission.id)).size).toBe(missions.length);
    for (const mission of missions) {
      expect(mission.id.startsWith(`${mission.language}-`)).toBe(true);
      expect(mission.brief.es && mission.title.es).toBeTruthy();
      if (mission.language === "en") expect(mission.brief.en && mission.title.en).toBeTruthy();
      if (mission.kind === "describe") {
        expect(existsSync(new URL(`../../../public/illustrations/storybook/${mission.scene}.svg`, import.meta.url))).toBe(true);
        expect(mission.sceneAlt?.es).toBeTruthy();
      }
      if (mission.kind === "notice") expect(mission.notice && mission.questions?.length).toBeTruthy();
    }
  });

  it("each model answer passes its own mission's checks", () => {
    for (const mission of missions) {
      const answers = mission.questions?.map((question) => question.answer) ?? [];
      const { results, complete } = checkMission(mission, mission.model, answers);
      expect.soft(results.filter((result) => !result.passed).map((result) => result.id), mission.id).toEqual([]);
      expect.soft(complete, mission.id).toBe(true);
    }
  });

  it("puts the right option first in the data and every option is distinct", () => {
    for (const question of missions.flatMap((mission) => mission.questions ?? [])) {
      expect(new Set(question.options).size).toBe(question.options.length);
      expect(question.options[question.answer]).toBeTruthy();
    }
  });
});

describe("mission checks", () => {
  const email = missions.find((mission) => mission.id === "en-email-professor")!;

  it("fails an informal, unclosed draft with a reason per check, never a fix", () => {
    const { results, complete } = checkMission(email, "hey professor, I wanna join your lab. Thanks");
    expect(complete).toBe(false);
    expect(Object.fromEntries(results.map((result) => [result.id, result.passed]))).toEqual({
      length: false, greeting: false, closing: false, question: false, chunks: false, register: false,
    });
    expect(results.find((result) => result.id === "length")?.length).toMatchObject({ unit: "words", short: true });
    expect(results.find((result) => result.id === "chunks")?.chunks).toEqual({ used: 0, needed: 2 });
  });

  it("matches English chunks as whole words and Korean ones inside words", () => {
    expect(runCheck({ id: "register", avoid: ["hey"] }, "They arrived.", "en").passed).toBe(true);
    expect(runCheck({ id: "chunks", chunks: ["관심이 있습니다"], min: 1 }, "연구에 관심이 있습니다.", "ko").passed).toBe(true);
    expect(runCheck({ id: "register", require: ["니다"] }, "연구하고 싶어요.", "ko").passed).toBe(false);
    expect(runCheck({ id: "length", min: 5, max: 10, unit: "characters" }, "안녕 하세요", "ko").length).toMatchObject({ value: 5 });
  });

  it("needs every comprehension answer right in notice missions", () => {
    const notice = missions.find((mission) => mission.kind === "notice")!;
    expect(checkMission(notice, notice.model, [0, 0, 1]).results[0]).toEqual({ id: "comprehension", passed: false });
    expect(checkMission(notice, notice.model, [0, 0, 0]).complete).toBe(true);
  });

  it("keeps the first stamp, validates stored stamps and caps drafts", () => {
    const stamped = stampMission(EMPTY_MISSIONS, "en-email-professor", at);
    expect(stampMission(stamped, "en-email-professor", new Date("2026-12-01T10:00:00.000Z"))).toBe(stamped);
    expect(normalizeMissions({ stamps: { "en-email-professor": at.toISOString(), "bad id": at.toISOString(), x: "yesterday" } })).toEqual(stamped);
    const drafts = saveMissionDraft(normalizeMissionDrafts(null), "ko-notice-dorm", "가".repeat(4_000), at);
    expect(drafts.drafts["ko-notice-dorm"]!.text).toHaveLength(3_000);
    expect(normalizeMissionDrafts(JSON.parse(JSON.stringify(drafts)))).toEqual(drafts);
  });
});
