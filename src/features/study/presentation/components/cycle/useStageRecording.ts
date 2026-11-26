import { useCallback, useEffect, useRef, useState } from "react";
import type { TestLanguage } from "@/domain/models/language-test";
import { createLearningRecording } from "@/infrastructure/audio/learning-recording";
import { recordLearningError } from "@/infrastructure/data/learning-error-log";

/**
 * Microphone recording for one practice cycle. The recording stays on the device (an object URL
 * revoked when replaced or when the cycle ends) and stops when the page is hidden.
 */
export function useStageRecording(language: TestLanguage, stageId: string) {
  const [url, setUrl] = useState<string | null>(null);
  const [recording, setRecording] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(false);
  const recorder = useRef<ReturnType<typeof createLearningRecording> | null>(null);
  const area = language === "ko" ? "korean-learning" : "english-learning";

  useEffect(() => {
    const instance = createLearningRecording({
      getStream: () => navigator.mediaDevices.getUserMedia({ audio: true }),
      makeRecorder: (stream) => new MediaRecorder(stream),
      onPending: () => setPending(true),
      onStarted: () => {
        setPending(false); setRecording(true);
        setUrl((current) => { if (current) URL.revokeObjectURL(current); return null; });
      },
      onRecorded: (blob) => { setUrl(URL.createObjectURL(blob)); setRecording(false); },
      onFailure: (code, failure) => {
        setError(true); setPending(false); setRecording(false);
        recordLearningError({ area, severity: "warning", code, error: failure, context: { stageId } });
      },
    });
    recorder.current = instance;
    const suspend = () => { instance.dispose(); setPending(false); setRecording(false); };
    const visibility = () => { if (document.visibilityState === "hidden") suspend(); };
    window.addEventListener("pagehide", suspend);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      window.removeEventListener("pagehide", suspend);
      document.removeEventListener("visibilitychange", visibility);
      instance.dispose();
      if (recorder.current === instance) recorder.current = null;
    };
  }, [area, stageId]);

  useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);

  const start = useCallback(async () => {
    setError(false);
    if (!("MediaRecorder" in window) || !navigator.mediaDevices?.getUserMedia) {
      setError(true);
      recordLearningError({ area, severity: "warning", code: "media-recorder-unavailable", context: { stageId } });
      return;
    }
    await recorder.current?.start();
  }, [area, stageId]);

  const stop = useCallback(() => recorder.current?.stop(), []);
  return { url, recording, pending, error, start, stop };
}

export type StageRecording = ReturnType<typeof useStageRecording>;
