import { useCallback, useEffect, useRef } from "react";
import type { TestLanguage } from "@/domain/models/language-test";
import { voicePaces } from "@/domain/models/learning-voice";
import { findVoiceClip, recordedAccentFor } from "@/domain/models/voice-clip";
import { createLearningSpeech } from "@/infrastructure/audio/learning-speech";
import { createLessonVoice, type LessonVoice } from "@/infrastructure/audio/lesson-voice";
import { prepareVoiceClip } from "@/infrastructure/audio/recorded-voice";
import { useLearningVoice } from "./useLearningVoice";
import { useVoiceManifest } from "./useVoiceManifest";

/**
 * One-tap pronunciation for short items (letters, syllables, words, a corrected sentence). It
 * shares the learner's voice settings with the full audio player; failures are silent because
 * the text is always visible next to the button.
 *
 * A text with a recorded neural clip plays it (story 67): any fixed text of the app read aloud and
 * every Korean syllable on its own, unless the learner picked a device voice. Other texts use the
 * device voice, which also takes over when a clip fails. `prepare` fetches a
 * clip ahead of the tap, so it starts at once.
 */
export function useQuickSpeech(language: TestLanguage) {
  const controls = useLearningVoice(language);
  const manifest = useVoiceManifest(language);
  const player = useRef<LessonVoice | null>(null);
  useEffect(() => {
    const engine = controls.supported ? window.speechSynthesis : null;
    player.current = createLessonVoice(engine ? createLearningSpeech({
      speak: (utterance) => engine.speak(utterance as SpeechSynthesisUtterance),
      cancel: () => engine.cancel(), resume: () => engine.resume(), get paused() { return engine.paused; },
    }, (value) => new SpeechSynthesisUtterance(value), engine) : null);
    const stop = () => player.current?.stop();
    window.addEventListener("pagehide", stop);
    return () => { window.removeEventListener("pagehide", stop); stop(); player.current = null; };
  }, [controls.supported]);
  const voice = controls.voice;
  const pace = controls.preference.pace;
  const accent = controls.preference.voiceURI ? null : recordedAccentFor(language, controls.preference.accent);
  const clipOf = useCallback((text: string) => findVoiceClip(manifest, accent, text), [manifest, accent]);
  const speak = useCallback((text: string) => {
    const clip = clipOf(text);
    if (!player.current || (!clip && !voice)) return;
    player.current.play({ text, clipPath: clip?.path ?? null, voice, rate: voicePaces[pace], onComplete: () => undefined, onFailure: () => undefined });
  }, [clipOf, voice, pace]);
  const prepare = useCallback((text: string) => {
    const clip = clipOf(text);
    if (clip) void prepareVoiceClip(clip.path);
  }, [clipOf]);
  return { speak, prepare, available: Boolean((controls.supported && voice) || (manifest && accent)) };
}
