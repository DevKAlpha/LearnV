import { describe, expect, it } from "vitest";
import { practiceTestTracks } from "@/infrastructure/data/practice-tests";
import { advancedPracticeTracks } from "@/infrastructure/data/advanced-practice-tests";
import type { StageProgress } from "@/domain/models/language-test";
import { getLanguagePathHref, getPathChapter, getPathCompanionPose, getPathPlacement, getPathSkill, getPathWindow, isPathChapterStart, isPathMotifStop, pathSkillOrder, TRIMMED_STEPS } from "./learning-path-layout";

const passed: StageProgress = { attempts: 1, bestScore: 100, lastScore: 100, passed: true, lastCompletedAt: "2026-10-15T12:00:00Z" };

describe.each(["en", "ko"] as const)("story 55 route windows for %s", (language) => {
  for (const skill of pathSkillOrder) {
    it(`shows the whole ${skill} route by default and keeps the next step in the trimmed view`, () => {
      const stages = practiceTestTracks[language].stages.filter((stage) => stage.skill === skill);
      for (let completed = 0; completed <= stages.length; completed++) {
        const progress = Object.fromEntries(stages.slice(0, completed).map((stage) => [stage.id, passed]));
        const before = JSON.stringify(progress);
        const compact = getPathWindow(stages, progress, "trimmed");
        const full = getPathWindow(stages, progress);
        expect(full.trimmed).toBe(false);
        expect(full.start).toBe(0);
        expect(compact.trimmed).toBe(true);
        expect(compact.visibleStages).toHaveLength(TRIMMED_STEPS);
        expect(compact.visibleStages).toContain(stages[Math.min(completed, stages.length - 1)]);
        expect(compact.visibleStages).toEqual(stages.slice(compact.start, compact.start + 3));
        expect(full.visibleStages.map((stage) => stage.id)).toEqual(stages.map((stage) => stage.id));
        expect(compact.completed).toBe(completed);
        expect(JSON.stringify(progress)).toBe(before);
      }
    });
    it(`never hides the third advanced ${skill} activity`, () => {
      const stages = advancedPracticeTracks[language].stages.filter((stage) => stage.skill === skill);
      expect(stages).toHaveLength(3);
      for (let completed = 0; completed <= stages.length; completed++) {
        const progress = Object.fromEntries(stages.slice(0, completed).map((stage) => [stage.id, passed]));
        const trimmed = getPathWindow(stages, progress, "trimmed");
        expect(trimmed.visibleStages).toEqual(stages);
        expect(trimmed.trimmed).toBe(false);
      }
    });
  }
});

it("fits every node on both layouts and places art in the free side, independent of its visible row", () => {
  const signatures = new Set<string>();
  for (const skill of pathSkillOrder) {
    const placements = Array.from({ length: 22 }, (_, index) => getPathPlacement(skill, index));
    signatures.add(placements.map((position) => position.x).join(","));
    for (const position of placements) {
      expect(position.x - 18).toBeGreaterThanOrEqual(0);
      expect(position.x + 18).toBeLessThanOrEqual(100);
      expect(position.mobileX - 34).toBeGreaterThanOrEqual(0);
      expect(position.mobileX + 34).toBeLessThanOrEqual(100);
      if (position.x !== 50) expect(position.decorationSide).toBe(position.x < 50 ? "right" : "left");
      // Story 65: the companion stands on the other side of the ring from the scenery.
      expect(position.companionSide).not.toBe(position.decorationSide);
    }
  }
  expect(signatures.size).toBe(pathSkillOrder.length);
});

it("retains the selected skill and archive when returning from a practice", () => {
  for (const language of ["en", "ko"] as const) {
    for (const skill of pathSkillOrder) {
      const path = new URL(getLanguagePathHref(language, skill, "foundation"), "https://learnv.test");
      expect(path.pathname).toBe(`/tests/${language}`);
      expect(path.searchParams.get("phase")).toBe("foundation");
      expect(getPathSkill(path.searchParams.get("skill"))).toBe(skill);
      expect(getLanguagePathHref(language, skill, "advanced")).not.toContain("phase=foundation");
    }
  }
  expect(getPathSkill("unknown")).toBe("reading");
  expect(getPathSkill(null)).toBe("reading");
});

it("splits the route into parts of four with a landmark at the start and a skill motif half-way (story 65)", () => {
  const indexes = Array.from({ length: 22 }, (_, index) => index);
  expect(indexes.filter(isPathChapterStart)).toEqual([0, 4, 8, 12, 16, 20]);
  expect(indexes.filter(isPathMotifStop)).toEqual([2, 6, 10, 14, 18]);
  expect(indexes.map(getPathChapter)).toEqual([0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5]);
});

it("keeps the tulip companion beside the next activity without leaving narrow screens (story 65)", () => {
  // At 280 px the map is about 248 px wide; the ring is 98 px and the companion 42 px, set 42 px from the centre.
  const map = 248;
  for (const skill of pathSkillOrder) {
    for (let index = 0; index < 22; index++) {
      const { mobileX, companionSide } = getPathPlacement(skill, index);
      const centre = (mobileX / 100) * map;
      const [from, to] = companionSide === "left" ? [centre - 42 - 42, centre - 42] : [centre + 42, centre + 42 + 42];
      expect(from).toBeGreaterThanOrEqual(0);
      expect(to).toBeLessThanOrEqual(map);
    }
  }
  expect(getPathCompanionPose({ complete: false, arrived: false })).toBe("curious");
  expect(getPathCompanionPose({ complete: true, arrived: false })).toBe("resting");
  expect(getPathCompanionPose({ complete: false, arrived: true })).toBe("proud");
});
