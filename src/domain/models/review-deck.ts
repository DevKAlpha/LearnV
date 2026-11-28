import { localDateKey } from "./learning-journey";
import { buildQueue, interleave, newCard, normalizeCard, review, type CardState, type Rating } from "./srs";

export type ReviewLanguage = "en" | "ko";
export type ReviewGroup = "vocabulary" | "grammar" | "word-order" | "listening" | "mistake";
/**
 * - recall: see the item, think, reveal, rate yourself.
 * - cloze: type the missing piece of a sentence.
 * - order: rebuild a sentence from shuffled blocks (word order, particles, endings).
 * - dictation: listen (TTS) and type what you hear; nothing is shown before answering.
 * - choice: a practice-test question you got wrong, asked again.
 */
export type ReviewExercise = "recall" | "cloze" | "order" | "dictation" | "choice";
export type Localized = { es: string; en: string };

export type ReviewCard = {
  id: string;
  language: ReviewLanguage;
  group: ReviewGroup;
  exercise: ReviewExercise;
  /** What the learner sees: a word, or a sentence with "___" for cloze. Empty for dictation. */
  prompt: string;
  /** The target-language answer (cloze gap, full sentence for order/dictation). */
  answer: string;
  /** Other accepted typed answers. */
  accept?: string[];
  /** Meaning or translation, shown as a hint (cloze/order) or on reveal (recall). */
  meaning: Localized;
  /** Why it matters, with the typical mistake of a Spanish speaker where there is one. */
  note: Localized;
  /** Text for speech synthesis, in the target language. */
  audio?: string;
  /** Correct block order for "order" cards. */
  tokens?: string[];
  /** Options for "choice" cards. */
  options?: string[];
  correctIndex?: number;
  passage?: string;
  /** Mistake cards (Phase 10.4): why each option is right or wrong, by option. */
  reasons?: Localized[];
  /** Mistake cards: the Socratic questions of the item, offered one by one before answering. */
  hints?: Localized[];
  /** Mistake cards: the item's concepts (learner model ids) and its exercise kind. */
  concepts?: string[];
  kind?: string;
};

/**
 * A practice item to send to the review deck. `options` and `correctIndex` are always set, also
 * for typed items (the right answer and the learner's own wrong one): a client older than
 * Phase 10.4 reads every mistake as a choice card, so it keeps these cards instead of dropping
 * them, and a sync from that client cannot delete them.
 */
export type MistakeSource = {
  questionId: string;
  language: ReviewLanguage;
  prompt: string;
  passage?: string;
  /** Text of an audio-only question, replayed with speech synthesis. */
  audio?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  /** Review mode for the card; "choice" when left out. */
  exercise?: "choice" | "cloze" | "dictation" | "order";
  /** Typed cards: the answer and other accepted answers; order cards: the blocks. */
  answer?: string;
  accept?: string[];
  tokens?: string[];
  /** Instruction shown with a typed or order card. */
  meaning?: Localized;
  /** The lesson in both help languages; `explanation` fills both when left out. */
  note?: Localized;
  reasons?: Localized[];
  hints?: Localized[];
  concepts?: string[];
  kind?: string;
};

export type ReviewState = {
  version: 1;
  cards: Record<string, CardState>;
  mistakes: ReviewCard[];
  /** Reviews done per local day (last 60 days). */
  days: Record<string, number>;
  /** New cards introduced per local day (last 7 days), to cap new work. */
  introduced: Record<string, number>;
};

export const MAX_MISTAKES = 150;
export const NEW_CARDS_PER_DAY = 10;
export const MAX_REVIEWS_PER_SESSION = 40;

export const emptyReviewState: ReviewState = { version: 1, cards: {}, mistakes: [], days: {}, introduced: {} };

const DATE_KEY = /^\d{4}-\d{2}-\d{2}$/;
const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);
const text = (value: unknown, max: number) => typeof value === "string" && value.length > 0 && value.length <= max ? value : null;

function counts(value: unknown, keep: number): Record<string, number> {
  if (!isRecord(value)) return {};
  const entries = Object.entries(value)
    .filter((entry): entry is [string, number] => DATE_KEY.test(entry[0]) && typeof entry[1] === "number" && Number.isInteger(entry[1]) && entry[1] >= 0 && entry[1] < 100_000)
    .sort(([a], [b]) => b.localeCompare(a))
    .slice(0, keep);
  return Object.fromEntries(entries);
}

const MISTAKE_EXERCISES = new Set<ReviewExercise>(["choice", "cloze", "dictation", "order"]);
const CONCEPT = /^(?:en|ko):[a-z0-9-]{1,60}$/u;
const localized = (value: unknown, max: number): Localized | null => isRecord(value) && (text(value.es, max) || text(value.en, max))
  ? { es: text(value.es, max) ?? "", en: text(value.en, max) ?? "" }
  : null;
const localizedList = (value: unknown, max: number, limit: number): Localized[] | undefined => {
  if (!Array.isArray(value)) return undefined;
  const list = value.map((entry) => localized(entry, max)).filter((entry): entry is Localized => entry !== null).slice(0, limit);
  return list.length ? list : undefined;
};
const strings = (value: unknown, max: number, limit: number): string[] => Array.isArray(value)
  ? value.filter((entry): entry is string => typeof entry === "string" && entry.length > 0 && entry.length <= max).slice(0, limit)
  : [];

function normalizeMistake(raw: unknown): ReviewCard | null {
  if (!isRecord(raw)) return null;
  const id = text(raw.id, 200);
  const prompt = text(raw.prompt, 1_000);
  const answer = text(raw.answer, 600);
  const options = Array.isArray(raw.options) ? raw.options.filter((option): option is string => typeof option === "string" && option.length <= 600) : [];
  const correctIndex = raw.correctIndex;
  if (!id?.startsWith("mistake:") || !prompt || !answer || (raw.language !== "en" && raw.language !== "ko")) return null;
  if (options.length < 2 || typeof correctIndex !== "number" || !Number.isInteger(correctIndex) || correctIndex < 0 || correctIndex >= options.length) return null;
  const note = isRecord(raw.note) ? { es: text(raw.note.es, 1_500) ?? "", en: text(raw.note.en, 1_500) ?? "" } : { es: "", en: "" };
  // Phase 10.4 review modes; a card that cannot run in its mode falls back to its options.
  const tokens = strings(raw.tokens, 120, 30);
  const audio = text(raw.audio, 3_000) ?? undefined;
  const wanted = MISTAKE_EXERCISES.has(raw.exercise as ReviewExercise) ? raw.exercise as ReviewExercise : "choice";
  const exercise = (wanted === "order" && tokens.length < 2) || (wanted === "dictation" && !audio) ? "choice" : wanted;
  const reasons = localizedList(raw.reasons, 600, options.length);
  const hints = localizedList(raw.hints, 300, 4);
  const concepts = strings(raw.concepts, 70, 6).filter((concept) => CONCEPT.test(concept));
  const accept = strings(raw.accept, 600, 12);
  const meaning = localized(raw.meaning, 600) ?? { es: "", en: "" };
  return {
    id, language: raw.language, group: "mistake", exercise, prompt, answer, options, correctIndex,
    passage: text(raw.passage, 3_000) ?? undefined,
    audio,
    meaning,
    note,
    ...(exercise === "order" ? { tokens } : {}),
    ...(accept.length ? { accept } : {}),
    ...(reasons && reasons.length === options.length ? { reasons } : {}),
    ...(hints ? { hints } : {}),
    ...(concepts.length ? { concepts } : {}),
    ...(typeof raw.kind === "string" && /^[a-z-]{1,20}$/u.test(raw.kind) ? { kind: raw.kind } : {}),
  };
}

export function normalizeReviewState(raw: unknown): ReviewState {
  if (!isRecord(raw)) return emptyReviewState;
  const cards: Record<string, CardState> = {};
  if (isRecord(raw.cards)) {
    for (const [id, value] of Object.entries(raw.cards)) {
      const card = normalizeCard(value);
      if (card && card.id === id) cards[id] = card;
    }
  }
  const mistakes = Array.isArray(raw.mistakes)
    ? raw.mistakes.map(normalizeMistake).filter((card): card is ReviewCard => card !== null).slice(-MAX_MISTAKES)
    : [];
  return { version: 1, cards, mistakes, days: counts(raw.days, 60), introduced: counts(raw.introduced, 7) };
}

/** Turns wrong practice-test answers into review cards (the learner's own mistake log). */
export function addMistakes(state: ReviewState, sources: readonly MistakeSource[]): ReviewState {
  if (!sources.length) return state;
  const known = new Set(state.mistakes.map((card) => card.id));
  const added: ReviewCard[] = [];
  for (const source of sources) {
    const id = `mistake:${source.language}:${source.questionId}`.slice(0, 200);
    if (known.has(id) || !source.options[source.correctIndex]) continue;
    known.add(id);
    // Same limits as `normalizeMistake`, so a card survives the next load unchanged.
    const card = normalizeMistake({
      id, language: source.language, exercise: source.exercise ?? "choice",
      prompt: source.prompt.slice(0, 1_000),
      passage: source.passage?.slice(0, 3_000),
      audio: source.audio?.slice(0, 3_000),
      answer: (source.answer ?? source.options[source.correctIndex]).slice(0, 600),
      accept: source.accept,
      tokens: source.tokens,
      options: source.options.map((option) => option.slice(0, 600)),
      correctIndex: source.correctIndex,
      meaning: source.meaning,
      note: source.note ?? { es: source.explanation.slice(0, 1_500), en: source.explanation.slice(0, 1_500) },
      reasons: source.reasons,
      hints: source.hints,
      concepts: source.concepts,
      kind: source.kind,
    });
    if (card) added.push(card);
  }
  if (!added.length) return state;
  // A mistake that is already scheduled keeps its history; new ones start as new cards.
  return { ...state, mistakes: [...state.mistakes, ...added].slice(-MAX_MISTAKES) };
}

export function recordReview(state: ReviewState, cardId: string, rating: Rating, now: Date): ReviewState {
  const previous = state.cards[cardId];
  const wasNew = !previous || previous.reps === 0;
  const today = localDateKey(now);
  const next = review(previous ?? newCard(cardId, now), rating, now);
  return {
    ...state,
    cards: { ...state.cards, [cardId]: next },
    days: counts({ ...state.days, [today]: (state.days[today] ?? 0) + 1 }, 60),
    introduced: wasNew ? counts({ ...state.introduced, [today]: (state.introduced[today] ?? 0) + 1 }, 7) : state.introduced,
  };
}

export function removeMistake(state: ReviewState, cardId: string): ReviewState {
  const cards = { ...state.cards };
  delete cards[cardId];
  return { ...state, cards, mistakes: state.mistakes.filter((card) => card.id !== cardId) };
}

/**
 * Today's session: due cards (mistakes included) first, then new cards up to the daily
 * cap, interleaved by group so the same kind of exercise rarely appears twice in a row.
 */
export function buildSession(deck: readonly ReviewCard[], state: ReviewState, now: Date, language?: ReviewLanguage): ReviewCard[] {
  const all = [...state.mistakes, ...deck].filter((card) => !language || card.language === language);
  const byId = new Map(all.map((card) => [card.id, card]));
  const newLeft = Math.max(0, NEW_CARDS_PER_DAY - (state.introduced[localDateKey(now)] ?? 0));
  const queue = buildQueue(all.map((card) => card.id), state.cards, now, { newLimit: newLeft, reviewLimit: MAX_REVIEWS_PER_SESSION });
  const due = queue.due.map((id) => byId.get(id)!);
  const fresh = interleave(queue.fresh.map((id) => byId.get(id)!), (card) => `${card.language}:${card.group}`);
  return interleave(due, (card) => `${card.language}:${card.group}`).concat(fresh).slice(0, MAX_REVIEWS_PER_SESSION);
}

export type ReviewSummary = { due: number; fresh: number; reviewedToday: number; mistakes: number; learned: number };

export function reviewSummary(deck: readonly ReviewCard[], state: ReviewState, now: Date): ReviewSummary {
  const all = [...state.mistakes, ...deck];
  const session = buildSession(deck, state, now);
  const isFresh = (card: ReviewCard) => !state.cards[card.id] || state.cards[card.id].reps === 0;
  return {
    due: session.filter((card) => !isFresh(card)).length,
    fresh: session.filter(isFresh).length,
    reviewedToday: state.days[localDateKey(now)] ?? 0,
    mistakes: state.mistakes.length,
    learned: all.filter((card) => (state.cards[card.id]?.stability ?? 0) >= 21).length,
  };
}

/** Lenient comparison for typed answers: case, spacing and final punctuation do not count. */
export function normalizeTyped(value: string) {
  return value.normalize("NFC").toLocaleLowerCase("en").replace(/[’']/gu, "'").replace(/[.,!?。…\s]+$/u, "").replace(/\s+/gu, " ").trim();
}

export function isTypedAnswerCorrect(input: string, card: Pick<ReviewCard, "answer" | "accept">) {
  const typed = normalizeTyped(input);
  if (!typed) return false;
  return [card.answer, ...(card.accept ?? [])].some((candidate) => normalizeTyped(candidate) === typed);
}

/** Blocks are compared by text, so two identical blocks may appear in either position. */
export function isOrderCorrect(blocks: readonly string[], card: Pick<ReviewCard, "tokens">) {
  return Boolean(card.tokens) && blocks.length === card.tokens!.length && blocks.every((block, index) => block === card.tokens![index]);
}
