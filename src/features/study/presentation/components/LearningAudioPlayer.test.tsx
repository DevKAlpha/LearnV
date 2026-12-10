import { beforeEach, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { LearningAudioPlayer } from "./LearningAudioPlayer";
import { learningVoiceCopy } from "@/infrastructure/i18n/learning-voice-copy";
import { selectLearningVoice, type LearningVoice } from "@/domain/models/learning-voice";
import { voiceClipKey, type VoiceManifest } from "@/domain/models/voice-clip";

const scenario = vi.hoisted(() => ({ locale: "en" as "es" | "en" | "ko", voices: [] as LearningVoice[], loading: false, supported: true, manifest: null as VoiceManifest | null }));
vi.mock("@/application/controllers/useVoiceManifest", () => ({ useVoiceManifest: () => scenario.manifest }));
vi.mock("@/application/i18n/I18nContext", () => ({ useI18n: () => ({ locale: scenario.locale }) }));
vi.mock("@/application/controllers/useLearningVoice", () => ({ useLearningVoice: (language: "en" | "ko") => {
  const preference = { accent: "auto", voiceURI: "", pace: "natural" as const };
  return { preference, update: vi.fn(), voices: scenario.voices, loading: scenario.loading, supported: scenario.supported, ...selectLearningVoice(scenario.voices, language, preference) };
} }));

const voice = { name: "Natural sample", voiceURI: "sample", lang: "en-GB", localService: true, default: false };
const render = (language: "en" | "ko", disabled = false) => renderToStaticMarkup(<LearningAudioPlayer text="Exercise sample." language={language} stageId="sample" disabled={disabled} />);

describe("study audio controls", () => {
  beforeEach(() => { scenario.locale = "en"; scenario.voices = [voice]; scenario.loading = false; scenario.supported = true; scenario.manifest = null; });
  it("plays the recorded neural voice when the text has a clip, and says it is not a real person (story 67)", () => {
    scenario.manifest = { version: 1, voices: { "ko-KR-SunHiNeural": { name: "SunHi", accent: "ko-kr", gender: "female" } }, clips: { "ko-kr": { [voiceClipKey("Exercise sample.")]: { v: "ko-KR-SunHiNeural", ms: 1200 } } } };
    scenario.locale = "es";
    const html = render("ko");
    expect(html).toContain(`SunHi · ${learningVoiceCopy.es.accents["ko-KR"]} · ${learningVoiceCopy.es.neural}`);
    expect(html).toContain(learningVoiceCopy.es.neuralLabel);
    expect(html).toContain(learningVoiceCopy.es.neuralNotice);
    expect(html).not.toMatch(/class="model-audio-button" disabled=""/);
    expect(html).toContain('data-source="recorded"');
  });
  it("keeps the device voice for a text without a clip", () => {
    scenario.manifest = { version: 1, voices: {}, clips: { "en-gb": {} } };
    const html = render("en");
    expect(html).toContain("Natural sample · en-GB");
    expect(html).toContain('data-source="device"');
  });
  it.each(["es", "en", "ko"] as const)("localises controls and keeps settings optional in %s", (locale) => {
    scenario.locale = locale;
    const html = render("en");
    const copy = learningVoiceCopy[locale];
    for (const label of [copy.play, copy.settings, copy.accent, copy.voice, copy.pace, copy.notice]) expect(html).toContain(label);
    expect(html).toContain("Natural sample · en-GB");
    expect(html).not.toContain("<details class=\"learning-audio-settings\" open");
    expect(html).not.toContain("Exercise sample."); // Transcript is not shown by default.
  });
  it("does not offer English audio as a Korean voice", () => {
    scenario.locale = "ko";
    const html = render("ko");
    expect(html).toContain(learningVoiceCopy.ko.unavailable);
    expect(html).toMatch(/class="model-audio-button" disabled=""/);
    expect(html).not.toContain("Natural sample");
  });
  it("disables model playback while recording", () => {
    expect(render("en", true)).toMatch(/class="model-audio-button" disabled=""/);
    expect(render("en", false)).not.toMatch(/class="model-audio-button" disabled=""/);
  });
  it("shows a bounded-loading message without pretending a voice exists", () => {
    scenario.voices = []; scenario.loading = true;
    expect(render("en")).toContain(learningVoiceCopy.en.loading);
    scenario.loading = false; scenario.supported = false;
    expect(render("en")).toContain(learningVoiceCopy.en.unavailable);
  });
});
