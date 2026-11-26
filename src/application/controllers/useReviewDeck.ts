import { useCallback, useMemo } from "react";
import { helpText, type ExerciseItem } from "@/domain/models/exercise";
import type { TestLanguage } from "@/domain/models/language-test";
import {
  addMistakes,
  emptyReviewState,
  normalizeReviewState,
  recordReview,
  removeMistake,
  reviewSummary,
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
 * Sends the items a practice cycle needed help with to the review deck: choice items become
 * choice cards with the item's lesson as explanation. Called once per finished cycle; items
 * already in the deck are not duplicated. Typed kinds get their own cards in Phase 10.4.
 */
export function recordCycleMistakes(language: TestLanguage, items: readonly ExerciseItem[]) {
  const sources = items.flatMap((item) => {
    if (item.kind !== "choice" && item.kind !== "listen-choice") return [];
    const lesson = item.ladder.rungs.filter((rung) => rung.kind === "explain").at(-1);
    return [{
      questionId: item.id,
      language,
      prompt: helpText(item.prompt, language),
      ...(item.passage ? { passage: item.passage } : {}),
      ...(item.audio ? { audio: item.audio } : {}),
      options: item.options.map((option) => option.text),
      correctIndex: item.answer,
      explanation: helpText(lesson?.text, language),
    }];
  });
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
