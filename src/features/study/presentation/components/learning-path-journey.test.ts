// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from "vitest";
import type { StageProgress } from "@/domain/models/language-test";
import { advancedPracticeTracks } from "@/infrastructure/data/advanced-practice-tests";
import { readPathSnapshot } from "@/infrastructure/data/path-journey-session";
import { practiceTestTracks } from "@/infrastructure/data/practice-tests";
import { encodeSkillPath, pathJourneyId, rememberPathBeforeAttempt } from "./learning-path-journey";

const passed: StageProgress = { attempts: 1, bestScore: 90, lastScore: 90, passed: true, lastCompletedAt: "2026-12-01T10:00:00Z" };
const reading = practiceTestTracks.en.stages.filter((stage) => stage.skill === "reading");

beforeEach(() => sessionStorage.clear());

describe("route journey before an attempt (story 65)", () => {
  it("encodes a skill's route as passed, open and locked steps", () => {
    const progress = { [reading[0]!.id]: passed };
    expect(encodeSkillPath("en", reading, progress)).toBe(`po${"l".repeat(20)}`);
    expect(pathJourneyId("ko", "advanced", "writing")).toBe("ko:advanced:writing");
  });

  it("remembers the route before a pass unless the learner already saw it in this tab", () => {
    rememberPathBeforeAttempt("en", reading[1]!.id, { [reading[0]!.id]: passed });
    expect(readPathSnapshot("en:foundation:reading")).toBe(`po${"l".repeat(20)}`);
    rememberPathBeforeAttempt("en", reading[2]!.id, { [reading[0]!.id]: passed, [reading[1]!.id]: passed });
    expect(readPathSnapshot("en:foundation:reading")).toBe(`po${"l".repeat(20)}`);
  });

  it("files advanced activities under the advanced route and ignores unknown ones", () => {
    const advanced = advancedPracticeTracks.en.stages[0]!;
    rememberPathBeforeAttempt("en", advanced.id, {});
    expect(readPathSnapshot(pathJourneyId("en", "advanced", advanced.skill))).toMatch(/^[ol]+$/);
    rememberPathBeforeAttempt("en", "en-unknown-01", {});
    expect(sessionStorage.length).toBe(1);
  });
});
