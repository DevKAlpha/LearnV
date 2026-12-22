import type { FestivalId } from "@/domain/models/cultural-calendar";
import { activeFestival } from "@/domain/models/cultural-calendar";
import { festivals } from "@/infrastructure/data/cultural-calendar";
import { effectsStore } from "@/infrastructure/data/effects-store";
import { useLocalStore } from "./useLocalStore";
import { useLocalToday } from "./useLocalToday";

/** Today's Korean festival while the learner keeps the seasonal theme on (Profile, Effects); null otherwise. */
export function useActiveFestival(): FestivalId | null {
  const effects = useLocalStore(effectsStore);
  const today = useLocalToday();
  return effects.seasonal ? activeFestival(today, festivals)?.id ?? null : null;
}
