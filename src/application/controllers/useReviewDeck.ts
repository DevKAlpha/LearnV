import { useCallback, useMemo } from "react";
import type { ItemRecord } from "@/domain/models/cycle-session";
import { mistakeSource } from "@/domain/models/mistake-cards";
import {
  addMistakes,
  emptyReviewState,
  normalizeReviewState,
  recordReview,
  removeMistake,
  reviewSummary,
  type MistakeSource,
  type ReviewCard,
  type ReviewState,
} from "@/domain/models/review-deck";
import type { Rating } from "@/domain/models/srs";
import { scopedStorageKey } from "@/infrastructure/config/app-scope";
import { recordLearningError } from "@/infrastructure/data/learning-error-log";
import { createLocalStore } from "@/infrastructure/storage/local-store";
import { useLocalStore } from "./useLocalStore";

export const reviewStore = createLocalStore<ReviewState>({
  key: scopedStorageKey("learnv-review-v1"),
  fallback: emptyReviewState,
  parse: normalizeReviewState,
  onError: (code, error) => recordLearningError({ area: "study-overview", code: `review-${code}`, error }),
});

/**
 * Sends the items a practice cycle needed help with to the review deck, each in its own review
 * mode with its hints, reasons and concepts (see `mistakeSource`). Called once per finished
 * cycle; items already in the deck are not duplicated.
 */
export function recordCycleMistakes(records: readonly ItemRecord[]) {
  const sources = records.map(mistakeSource).filter((source): source is MistakeSource => source !== null);
  if (!sources.length) return;
  reviewStore.refresh();
  reviewStore.set((state) => addMistakes(state, sources));
}

export function useReviewDeck(deck: readonly ReviewCard[]) {
  const state = useLocalStore(reviewStore);
  const rate = useCallback((cardId: string, rating: Rating) => {
    // Re-read first so a review saved in another tab is kept.
    reviewStore.refresh();
    reviewStore.set((current) => recordReview(current, cardId, rating, new Date()));
  }, []);
  const forget = useCallback((cardId: string) => reviewStore.set((current) => removeMistake(current, cardId)), []);
  // Recomputed when the stored state changes; "now" only needs minute precision here.
  const summary = useMemo(() => reviewSummary(deck, state, new Date()), [deck, state]);
  return { state, summary, rate, forget };
}
