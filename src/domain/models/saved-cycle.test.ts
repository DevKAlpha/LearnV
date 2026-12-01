import { describe, expect, it } from "vitest";
import { initialCycleState, type CycleState } from "./cycle-session";
import { normalizeSavedCycle, SAVED_CYCLE_MAX_AGE_MS } from "./saved-cycle";

const now = new Date("2026-12-01T10:00:00Z");
const running: CycleState = { ...initialCycleState, phase: "items", plan: { seed: 1 } as unknown as CycleState["plan"], records: [{} as CycleState["records"][number], {} as CycleState["records"][number]], index: 1 };
const saved = { version: 1, language: "en", stageId: "en-reading-01", attempt: 2, savedAt: "2026-12-01T09:30:00Z", elapsedSeconds: 125.4, secondsLeft: 0, goal: 10, text: "I have lived here since 2020.", state: running };

describe("a practice cycle saved half-way", () => {
  it("comes back intact when it is recent and still running", () => {
    expect(normalizeSavedCycle(saved, now)).toEqual({ ...saved, elapsedSeconds: 125 });
  });

  it("starts again when it is stale, finished, from the future or malformed", () => {
    expect(normalizeSavedCycle({ ...saved, savedAt: new Date(now.getTime() - SAVED_CYCLE_MAX_AGE_MS - 1).toISOString() }, now)).toBeNull();
    expect(normalizeSavedCycle({ ...saved, savedAt: "2026-12-02T00:00:00Z" }, now)).toBeNull();
    expect(normalizeSavedCycle({ ...saved, state: { ...running, phase: "result" } }, now)).toBeNull();
    expect(normalizeSavedCycle({ ...saved, state: { ...running, phase: "plan" } }, now)).toBeNull();
    expect(normalizeSavedCycle({ ...saved, state: { ...running, index: 5 } }, now)).toBeNull();
    expect(normalizeSavedCycle({ ...saved, version: 2 }, now)).toBeNull();
    expect(normalizeSavedCycle({ ...saved, language: "fr" }, now)).toBeNull();
    expect(normalizeSavedCycle({ ...saved, attempt: 0 }, now)).toBeNull();
    expect(normalizeSavedCycle("{}", now)).toBeNull();
  });

  it("repairs the small fields instead of throwing the work away", () => {
    const repaired = normalizeSavedCycle({ ...saved, goal: 15, secondsLeft: -3, text: 42 }, now);
    expect(repaired).toMatchObject({ goal: 10, secondsLeft: 0, text: "" });
  });
});
