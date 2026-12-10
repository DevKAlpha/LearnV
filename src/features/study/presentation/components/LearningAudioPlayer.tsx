import "@/styles/learning-audio.css";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { useI18n } from "@/application/i18n/I18nContext";
import { useLearningVoice } from "@/application/controllers/useLearningVoice";
import { useVoiceManifest } from "@/application/controllers/useVoiceManifest";
import type { TestLanguage } from "@/domain/models/language-test";
import { normalizeVoiceLanguage, voiceAccents, voicePaces, type VoicePreference } from "@/domain/models/learning-voice";
import { findVoiceClip, recordedAccentFor, type VoiceAccent } from "@/domain/models/voice-clip";
import { learningVoiceCopy } from "@/infrastructure/i18n/learning-voice-copy";
import { createLearningSpeech } from "@/infrastructure/audio/learning-speech";
import { createLessonVoice, type LessonVoice } from "@/infrastructure/audio/lesson-voice";
import { prepareVoiceClip } from "@/infrastructure/audio/recorded-voice";
import { recordLearningError } from "@/infrastructure/data/learning-error-log";
import { AppIcon } from "@/shared/ui/AppIcon";

type Props = { text: string; language: TestLanguage; stageId: string; questionId?: string; label?: string; disabled?: boolean; onCompleted?: () => void; onTranscript?: () => void };

/** "en-gb" as the settings write it: "en-GB". */
const accentTag = (accent: VoiceAccent) => accent.replace(/-(\w+)$/u, (_, region: string) => `-${region.toUpperCase()}`) as keyof typeof learningVoiceCopy.en.accents;

/**
 * The audio of an exercise. Story 67: a text with a recorded neural clip plays it (British or
 * American English, Seoul Korean); any other text, accent or a voice the learner picked uses the
 * device voice, which also takes over if the clip fails. The transcript is always one tap away.
 */
export function LearningAudioPlayer({ text, language, stageId, questionId, label, disabled = false, onCompleted, onTranscript }: Props) {
  const { locale } = useI18n();
  const copy = learningVoiceCopy[locale];
  const controls = useLearningVoice(language);
  const manifest = useVoiceManifest(language);
  const id = useId();
  const [status, setStatus] = useState<"idle" | "playing" | "finished" | "failed">("idle");
  const [source, setSource] = useState<"recorded" | "device" | null>(null);
  const [transcript, setTranscript] = useState(false);
  const player = useRef<LessonVoice | null>(null);
  const callbacks = useRef({ onCompleted, onTranscript });
  callbacks.current = { onCompleted, onTranscript };
  const accent = controls.preference.voiceURI ? null : recordedAccentFor(language, controls.preference.accent);
  const clip = useMemo(() => findVoiceClip(manifest, accent, text), [manifest, accent, text]);
  useEffect(() => {
    const engine = controls.supported ? window.speechSynthesis : null;
    player.current = createLessonVoice(engine ? createLearningSpeech({
      speak: (utterance) => engine.speak(utterance as SpeechSynthesisUtterance),
      cancel: () => engine.cancel(), resume: () => engine.resume(), get paused() { return engine.paused; },
    }, (value) => new SpeechSynthesisUtterance(value), engine) : null);
    const suspend = () => { player.current?.stop(); setStatus("idle"); };
    const visibility = () => { if (document.visibilityState === "hidden") suspend(); };
    window.addEventListener("pagehide", suspend);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      window.removeEventListener("pagehide", suspend);
      document.removeEventListener("visibilitychange", visibility);
      player.current?.stop(); player.current = null;
    };
  }, [controls.supported]);
  // The clip is fetched whole before the tap: play() then starts inside it, as iOS requires.
  const clipPath = clip?.path ?? null;
  useEffect(() => { if (clipPath && !disabled) void prepareVoiceClip(clipPath); }, [clipPath, disabled]);
  useEffect(() => { player.current?.stop(); setStatus("idle"); setSource(null); setTranscript(false); }, [text, language, stageId, questionId]);
  useEffect(() => { player.current?.stop(); setStatus("idle"); setSource(null); }, [controls.preference.accent, controls.preference.voiceURI, controls.preference.pace]);
  useEffect(() => { if (disabled) { player.current?.stop(); setStatus("idle"); } }, [disabled]);
  const stop = () => { player.current?.stop(); setStatus("idle"); };
  const reveal = () => { stop(); setTranscript(true); callbacks.current.onTranscript?.(); };
  const change = (value: Partial<VoicePreference>) => { stop(); controls.update(value); };
  const canPlay = Boolean(clip) || (controls.supported && Boolean(controls.voice));
  const play = () => {
    if (disabled) return;
    if (!canPlay || !player.current) { reveal(); return; }
    setStatus("playing");
    player.current.play({ text, clipPath, voice: controls.voice, rate: voicePaces[controls.preference.pace],
      onSource: setSource,
      onComplete: () => { setStatus("finished"); callbacks.current.onCompleted?.(); },
      onInterrupted: () => setStatus("idle"),
      onFailure: (code) => {
        setStatus("failed"); setTranscript(true); callbacks.current.onTranscript?.();
        recordLearningError({ area: language === "ko" ? "korean-learning" : "english-learning", severity: "warning", code, context: { stageId, questionId, language, accent: controls.voice?.lang, pace: controls.preference.pace } });
      },
    });
  };
  useEffect(() => {
    if (controls.loading || canPlay) return;
    recordLearningError({ area: language === "ko" ? "korean-learning" : "english-learning", severity: "warning", code: controls.supported ? "study-language-voice-unavailable" : "study-speech-unavailable", context: { stageId, questionId, language } });
  }, [controls.loading, controls.supported, canPlay, language, stageId, questionId]);
  const recorded = Boolean(clip) && source !== "device";
  const title = label ?? (clip ? copy.neuralLabel : copy.synthetic);
  const voiceLine = recorded && clip
    ? `${clip.voice?.name ?? copy.neural} · ${copy.accents[accentTag(clip.voice?.accent ?? accent ?? "en-gb")]} · ${copy.neural}`
    : controls.voice ? `${controls.voice.name} · ${controls.voice.lang} · ${controls.voice.localService ? copy.local : copy.online}` : controls.loading ? copy.loading : copy.unavailable;
  const recordedAccents = manifest ? new Set(Object.keys(manifest.clips)) : new Set<string>();
  return <section className="learning-audio-player" data-status={status} data-source={recorded ? "recorded" : "device"} aria-label={title}>
    <strong>{title}</strong>
    <div className="learning-audio-player__actions">
      <button type="button" className="model-audio-button" onClick={status === "playing" ? stop : play} disabled={disabled || (!canPlay && status !== "playing")}>
        <span aria-hidden="true">{status === "playing" ? <AppIcon name="stop" className="app-icon--glyph" /> : <AppIcon name="play" className="app-icon--glyph" />}</span> {status === "playing" ? copy.stop : copy.play}
      </button>
      <span className="learning-audio-player__bars" aria-hidden="true"><i /><i /><i /><i /><i /></span>
      <button type="button" className="test-text-action" onClick={reveal}>{copy.transcript}</button>
    </div>
    <p className="learning-audio-player__voice">{voiceLine}</p>
    {!recorded && (controls.accentUnavailable || controls.voiceUnavailable) && <p role="status">{copy.fallback}</p>}
    <details className="learning-audio-settings">
      <summary>{copy.settings}</summary>
      <div className="learning-audio-settings__fields">
        <label htmlFor={`${id}-accent`}>{copy.accent}<select id={`${id}-accent`} value={controls.preference.accent} onChange={(event) => change({ accent: event.target.value, voiceURI: "" })}>
          <option value="auto">{manifest ? copy.autoRecorded : copy.auto}</option>
          {voiceAccents[language].map((option) => {
            const available = recordedAccents.has(option.toLowerCase()) || controls.voices.some((voice) => normalizeVoiceLanguage(voice.lang) === normalizeVoiceLanguage(option));
            return <option key={option} value={option} disabled={!available}>{copy.accents[option]}{available ? "" : ` · ${copy.unavailableOption}`}</option>;
          })}
        </select></label>
        <label htmlFor={`${id}-voice`}>{copy.voice}<select id={`${id}-voice`} disabled={controls.candidates.length === 0} value={controls.candidates.some((voice) => voice.voiceURI === controls.preference.voiceURI) ? controls.preference.voiceURI : ""} onChange={(event) => change({ voiceURI: event.target.value })}>
          <option value="">{accent && manifest ? copy.autoRecorded : copy.auto}</option>
          {controls.candidates.map((voice) => <option key={`${voice.voiceURI}-${voice.name}`} value={voice.voiceURI}>{voice.name} · {voice.lang}</option>)}
        </select></label>
        <label htmlFor={`${id}-pace`}>{copy.pace}<select id={`${id}-pace`} value={controls.preference.pace} onChange={(event) => change({ pace: event.target.value as VoicePreference["pace"] })}>
          <option value="clear">{copy.clear}</option><option value="natural">{copy.natural}</option><option value="challenge">{copy.challenge}</option>
        </select></label>
      </div>
      <p>{copy.tip}</p>
      {manifest && <p>{copy.neuralNotice}</p>}
      <p>{copy.notice}</p>
    </details>
    <p role="status" aria-live="polite">{status === "finished" ? copy.finished : status === "failed" ? copy.failed : ""}</p>
    {transcript && <blockquote className="question-passage">{text}</blockquote>}
  </section>;
}
