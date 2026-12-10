import { stagePool } from "@/domain/models/cycle";
import type { ExerciseItem } from "@/domain/models/exercise";
import { solutionOf } from "@/domain/models/exercise-solution";
import type { TestLanguage } from "@/domain/models/language-test";
import { voiceClipKey, voiceClipText } from "@/domain/models/voice-clip";
import { withBanks } from "./exercises";
import { practiceTestTracks } from "./practice-tests";

/**
 * The fixed texts of the practice that are read aloud (story 67): what scripts/generate-voices.mjs
 * records and src/app/voice-clips.test.ts checks. A stage's input audio, its listening script and
 * its spoken model; each item's audio and shadow model; and the correct form of every item whose
 * solution can be heard («Listen to it»). Texts with a gap left in them are never recorded.
 */
export type VoiceText = { key: string; text: string; source: string };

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
  const add = (text: string | undefined, source: string) => {
    if (!text) return;
    const value = voiceClipText(text);
    if (!value || GAP.test(value)) return;
    const key = voiceClipKey(value);
    if (!found.has(key)) found.set(key, { key, text: value, source });
  };
  for (const stage of withBanks(practiceTestTracks[language]).stages) {
    add(stage.input?.audio, `${stage.id}:input`);
    if (stage.productionTask.mode === "listening") add(stage.productionTask.listeningScript, `${stage.id}:script`);
    // The model the apply step plays in speaking stages (CycleSessionPage, spokenModel).
    if (stage.productionTask.mode === "speaking") add(stage.productionTask.speakingModel ?? stage.questions[0]?.passage ?? stage.productionTask.prompt, `${stage.id}:model`);
    for (const item of stagePool(stage, language)) for (const text of itemTexts(item)) add(text, item.id);
  }
  return [...found.values()];
}
