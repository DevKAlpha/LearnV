import { useCallback } from "react";
import { saveMissionDraft, stampMission, type Mission } from "@/domain/models/missions";
import { missionDraftStore, missionStore } from "@/infrastructure/data/mission-store";
import { trackLearning } from "./learningJourneyEvents";
import { useLocalStore } from "./useLocalStore";

/** Stamps of every mission (Phase 10.6). */
export function useMissionStamps() {
  return useLocalStore(missionStore).stamps;
}

/** One mission's draft, and the stamp once its checks pass. */
export function useMission(mission: Mission) {
  const drafts = useLocalStore(missionDraftStore);
  const stamps = useLocalStore(missionStore).stamps;
  const draft = drafts.drafts[mission.id]?.text ?? "";
  const setDraft = useCallback((text: string) => missionDraftStore.set((current) => saveMissionDraft(current, mission.id, text, new Date())), [mission.id]);
  /** Records the completion once: the stamp keeps its first date and the journey counts it as writing practice. */
  const complete = useCallback(() => {
    missionStore.refresh();
    if (missionStore.get().stamps[mission.id]) return false;
    missionStore.set((current) => stampMission(current, mission.id, new Date()));
    trackLearning({ kind: "practice", itemId: `mission-${mission.id}`, language: mission.language, skill: "writing", score: 100, passed: true });
    return true;
  }, [mission.id, mission.language]);
  return { draft, setDraft, stamp: stamps[mission.id] ?? null, complete };
}
