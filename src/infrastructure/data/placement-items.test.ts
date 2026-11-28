import { describe, expect, it } from "vitest";
import { PLACEMENT_CHECKPOINTS, PLACEMENT_SKILLS } from "../../domain/models/placement";
import { placementItems } from "../../domain/models/placement-items";
import { withBanks } from "./exercises";
import { practiceTestTracks as rawTracks } from "./practice-tests";

const practiceTestTracks = { en: withBanks(rawTracks.en), ko: withBanks(rawTracks.ko) };

describe("level test items from the real banks", () => {
  it.each(["en", "ko"] as const)("asks every %s skill with checkable choices, listening only with its own audio", (language) => {
    const stages = practiceTestTracks[language].stages;
    for (const skill of PLACEMENT_SKILLS) {
      const checkpoints = placementItems(stages, language, skill);
      expect(checkpoints.length, `${language} ${skill}`).toBeGreaterThanOrEqual(skill === "listening" ? 2 : PLACEMENT_CHECKPOINTS.length);
      for (const items of checkpoints) {
        expect(items.length).toBeGreaterThanOrEqual(1);
        for (const item of items) {
          expect(item.kind === "choice" || item.kind === "listen-choice").toBe(true);
          if (skill === "listening") expect(item.kind === "listen-choice" && item.audio).toBeTruthy();
        }
      }
    }
  });

  it("does not keep authored answers in the first position", () => {
    const listening = placementItems(practiceTestTracks.en.stages, "en", "listening").flat();
    const answers = listening.map((item) => (item.kind === "choice" || item.kind === "listen-choice" ? item.answer : -1));
    expect(new Set(answers).size).toBeGreaterThan(1);
  });
});
