import { stagePool } from "@/domain/models/cycle";
import type { ExerciseItem } from "@/domain/models/exercise";
import { solutionOf } from "@/domain/models/exercise-solution";
import { soundingSyllables } from "@/domain/models/hangul";
import type { TestLanguage } from "@/domain/models/language-test";
import { STEADY_KOREAN_VOICE, syllableClipText, voiceClipKey, voiceClipText } from "@/domain/models/voice-clip";
import { festivalLessons } from "@/infrastructure/i18n/cultural-calendar-copy";
import { withBanks } from "./exercises";
import { BATCHIM, LIAISON, VOWEL_PAIRS } from "./hangul-drills";
import { practiceTestTracks } from "./practice-tests";
import { reviewDeck } from "./review-deck-cards";

/**
 * The fixed texts of the app that are read aloud (story 67): what tools/voices/generate.mjs
 * records and src/app/voice-clips.test.ts checks.
 *
 * - The practice: a stage's input audio, its listening script and its spoken model; each item's
 *   audio and shadow model; and the correct form of every item whose solution can be heard
 *   («Listen to it»).
 * - The review deck, which also gives the word of the day.
 * - The festival phrases of the cultural calendar.
 * - The Hangul drills: the final-consonant and liaison examples and the vowel minimal pairs.
 *
 * Texts with a gap left in them are never recorded. A Korean syllable on its own is left to the
 * syllable set (syllableTexts). `voice` pins the voice that reads a text; without it, the
 * generator picks one by the text's key.
 */
export type VoiceText = { key: string; text: string; source: string; voice?: string };

const GAP = /_{2,}/u;

function itemTexts(item: ExerciseItem): string[] {
  const texts: string[] = [];
  if ("audio" in item && typeof item.audio === "string") texts.push(item.audio);
  if (item.kind === "shadow") texts.push(item.model);
  const nodes = item.kind === "dialogue" ? item.nodes.map((node) => node.id) : [null];
  for (const node of nodes) {
    const solution = solutionOf(item, { node });
    if (solution?.speakable) texts.push(solution.text);
  }
  return texts;
}

export function voiceTexts(language: TestLanguage): VoiceText[] {
  const found = new Map<string, VoiceText>();
  const add = (text: string | undefined, source: string, voice?: string) => {
    if (!text) return;
    const value = voiceClipText(text);
    if (!value || GAP.test(value) || (language === "ko" && syllableClipText(value))) return;
    const key = voiceClipKey(value);
    if (!found.has(key)) found.set(key, { key, text: value, source, ...(voice ? { voice } : {}) });
  };
  // First, so their steady voice wins over a practice text that reads the same word.
  if (language === "ko") {
    for (const row of BATCHIM) for (const [word] of row.examples) add(word, `hangul:batchim-${row.sound}`, STEADY_KOREAN_VOICE);
    for (const [word] of LIAISON) add(word, "hangul:liaison", STEADY_KOREAN_VOICE);
    for (const pair of VOWEL_PAIRS) for (const word of pair) add(word, "hangul:vowel-pairs", STEADY_KOREAN_VOICE);
  }
  for (const stage of withBanks(practiceTestTracks[language]).stages) {
    add(stage.input?.audio, `${stage.id}:input`);
    if (stage.productionTask.mode === "listening") add(stage.productionTask.listeningScript, `${stage.id}:script`);
    // The model the apply step plays in speaking stages (CycleSessionPage, spokenModel).
    if (stage.productionTask.mode === "speaking") add(stage.productionTask.speakingModel ?? stage.questions[0]?.passage ?? stage.productionTask.prompt, `${stage.id}:model`);
    for (const item of stagePool(stage, language)) for (const text of itemTexts(item)) add(text, item.id);
  }
  // ReviewPage plays card.audio, or the answer without it; the word of the day plays the same.
  for (const card of reviewDeck) if (card.language === language) add(card.audio ?? card.answer, card.id);
  if (language === "ko") {
    for (const [id, lesson] of Object.entries(festivalLessons)) for (const phrase of lesson.phrases) add(phrase.ko, `calendar:${id}`);
  }
  return [...found.values()];
}

/**
 * Every way a Korean syllable can sound on its own (3,192), read by one steady voice: the Hangul
 * tables and the syllable builder, and any single syllable elsewhere (밖 plays the clip of 박).
 * They stay out of the manifest; their files are found by key (findVoiceClip).
 */
export function syllableTexts(): VoiceText[] {
  return soundingSyllables().map((text) => ({ key: voiceClipKey(text), text, source: "hangul:syllable", voice: STEADY_KOREAN_VOICE }));
}
