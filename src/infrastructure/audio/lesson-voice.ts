import { claimVoice } from "./voice-channel";
import { createRecordedVoice, voiceClipSource, type RecordedVoice } from "./recorded-voice";
import type { createLearningSpeech } from "./learning-speech";

type SpeechPlayer = ReturnType<typeof createLearningSpeech>;
type Options = {
  text: string;
  /** The recorded clip of the text, when there is one (findVoiceClip). */
  clipPath: string | null;
  voice: SpeechSynthesisVoice | null;
  rate: number;
  onComplete: () => void;
  onFailure: (code: string) => void;
  onInterrupted?: () => void;
  /** Which voice is reading: the recorded clip, or the browser after a missing or failed clip. */
  onSource?: (source: "recorded" | "device") => void;
};

/**
 * The voice of a lesson (story 67): the recorded neural clip when the text has one, the browser
 * voice otherwise or when the clip fails. One voice plays at a time across the app.
 */
export function createLessonVoice(speech: SpeechPlayer | null, recorded: RecordedVoice = createRecordedVoice()) {
  let release = () => {};
  const stop = () => { release(); release = () => {}; speech?.stop(); recorded.stop(); };
  const play = (options: Options) => {
    stop();
    const interrupted = () => { speech?.stop(); recorded.stop(); options.onInterrupted?.(); };
    const own = claimVoice(interrupted);
    release = own;
    const done = () => { own(); options.onComplete(); };
    const failed = (code: string) => { own(); options.onFailure(code); };
    const device = () => {
      if (!speech || !options.voice) { failed("study-audio-unavailable"); return; }
      options.onSource?.("device");
      speech.play({ text: options.text, voice: options.voice, rate: options.rate, onComplete: done, onFailure: failed, ...(options.onInterrupted ? { onInterrupted: options.onInterrupted } : {}) });
    };
    if (!options.clipPath) { device(); return; }
    options.onSource?.("recorded");
    recorded.play({ src: voiceClipSource(options.clipPath), rate: options.rate, onComplete: done, onFailure: device });
  };
  return { play, stop };
}

export type LessonVoice = ReturnType<typeof createLessonVoice>;
