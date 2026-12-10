import { useEffect, useState } from "react";
import type { TestLanguage } from "@/domain/models/language-test";
import type { VoiceManifest } from "@/domain/models/voice-clip";
import { loadVoiceManifest, loadedVoiceManifest } from "@/infrastructure/audio/recorded-voice";

/** The recorded voices of a language (story 67), loaded once per page; null until then or without any. */
export function useVoiceManifest(language: TestLanguage, enabled = true): VoiceManifest | null {
  const [manifest, setManifest] = useState(() => loadedVoiceManifest(language));
  useEffect(() => {
    if (!enabled) return;
    let live = true;
    setManifest(loadedVoiceManifest(language));
    void loadVoiceManifest(language).then((value) => { if (live) setManifest(value); });
    return () => { live = false; };
  }, [language, enabled]);
  return enabled ? manifest : null;
}
