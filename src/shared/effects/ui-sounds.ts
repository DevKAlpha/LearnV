import type { Locale } from "@/domain/models/i18n";

/**
 * The sounds of the app's chrome, generated with Web Audio (no audio files), each one shaped like
 * what its control does. Owner's requests: the page turn of the main nav (2026-12-31), then the
 * header controls (2027-01-01). All of them are short and quieter than the celebration chime:
 *   - page-turn: a paper swish when the nav opens another section;
 *   - language-*: the seal slides and stamps the chosen language, a wooden tap tuned per language
 *     (ES C5, EN E5, 한 G5: together they make a C major chord);
 *   - theme-dark / theme-light: a lamp's pull-chain click and a glide that falls an octave at dusk
 *     and rises at dawn; night adds the small star of the moon icon;
 *   - help: two bells a fifth apart, rising like a question.
 * They play without a setting: the web app shows no effects settings (owner, 2026-12-04) and the
 * owner asked for them to be heard. Audio is a bonus: any failure stays silent and blocks nothing.
 * This module loads off the startup path; ui-sound-cue.ts loads and plays it.
 */
export type UiSound = "page-turn" | `language-${Locale}` | "theme-dark" | "theme-light" | "help";

/** How long each sound schedules its sources, in seconds. */
export const UI_SOUND_SECONDS: Record<UiSound, number> = {
  "page-turn": 0.34,
  "language-es": 0.3,
  "language-en": 0.3,
  "language-ko": 0.3,
  "theme-dark": 0.5,
  "theme-light": 0.36,
  help: 0.5,
};
/** No gain stage ever goes above this. The chime peaks at 0.1 with plain sines. */
export const UI_SOUND_CEILING = 0.16;
/** The live context sleeps once a sound has faded, so an idle tab keeps no audio device busy. */
export const UI_SOUND_SLEEP_MS = 700;

const SEAL_NOTES: Record<Locale, number> = { es: 523.25, en: 659.25, ko: 783.99 };

let live: AudioContext | null = null;
let sleepTimer: ReturnType<typeof setTimeout> | undefined;
const grains = new WeakMap<BaseAudioContext, AudioBuffer>();

/** Paper is not smooth hiss: a grain that wanders every millisecond, with a few crinkles, makes it rustle. */
function paperGrain(context: BaseAudioContext): AudioBuffer {
  const cached = grains.get(context);
  if (cached) return cached;
  const length = Math.ceil(context.sampleRate * UI_SOUND_SECONDS["page-turn"]);
  const buffer = context.createBuffer(1, length, context.sampleRate);
  const data = buffer.getChannelData(0);
  const block = Math.max(1, Math.round(context.sampleRate / 1000));
  let grain = 1;
  let crinkle = 0;
  for (let index = 0; index < length; index += 1) {
    if (index % block === 0) grain = 0.35 + Math.random() * 0.65;
    if (Math.random() < 0.0015) crinkle = 0.6;
    data[index] = (Math.random() * 2 - 1) * (grain + crinkle);
    crinkle *= 0.9;
  }
  grains.set(context, buffer);
  return buffer;
}

function envelope(context: BaseAudioContext, at: number, points: Array<[seconds: number, level: number]>): GainNode {
  const gain = context.createGain();
  gain.gain.setValueAtTime(0.0001, at);
  for (const [seconds, level] of points) gain.gain.exponentialRampToValueAtTime(level, at + seconds);
  gain.connect(context.destination);
  return gain;
}

function filter(context: BaseAudioContext, type: BiquadFilterType, frequency: number, q = 0.7): BiquadFilterNode {
  const node = context.createBiquadFilter();
  node.type = type;
  node.frequency.value = frequency;
  node.Q.value = q;
  return node;
}

/** A slice of paper grain through a filter chain into an envelope. */
function grainBurst(context: BaseAudioContext, at: number, seconds: number, chain: BiquadFilterNode[], points: Array<[number, number]>) {
  const source = context.createBufferSource();
  source.buffer = paperGrain(context);
  const out = envelope(context, at, points);
  chain.reduce<AudioNode>((node, next) => node.connect(next), source).connect(out);
  source.start(at);
  source.stop(at + seconds);
}

/** One plucked or bell-like partial: a quick rise, then an exponential fade. */
function partial(context: BaseAudioContext, at: number, frequency: number, peak: number, fade: number, type: OscillatorType = "sine") {
  const oscillator = context.createOscillator();
  oscillator.type = type;
  oscillator.frequency.value = frequency;
  oscillator.connect(envelope(context, at, [[0.006, peak], [fade, 0.0001]]));
  oscillator.start(at);
  oscillator.stop(at + fade + 0.02);
}

function schedulePageTurn(context: BaseAudioContext, at: number) {
  // The edge sliding off the page: the grain through a band that rises as the page lifts, then settles.
  const band = filter(context, "bandpass", 1600);
  band.frequency.setValueAtTime(1600, at);
  band.frequency.exponentialRampToValueAtTime(4800, at + 0.16);
  band.frequency.exponentialRampToValueAtTime(3000, at + 0.32);
  grainBurst(context, at, 0.34, [filter(context, "highpass", 700), band], [[0.05, 0.16], [0.16, 0.064], [0.33, 0.0001]]);
  // The air the page moves as it falls: the same grain, low and soft.
  const low = filter(context, "lowpass", 500, 0.5);
  low.frequency.setValueAtTime(500, at);
  low.frequency.exponentialRampToValueAtTime(1100, at + 0.12);
  low.frequency.exponentialRampToValueAtTime(400, at + 0.3);
  grainBurst(context, at, 0.34, [low], [[0.1, 0.1], [0.3, 0.0001]]);
}

function scheduleSeal(context: BaseAudioContext, at: number, locale: Locale) {
  // The sticker sliding across the switcher: a short, bright brush of paper.
  grainBurst(context, at, 0.1, [filter(context, "bandpass", 2600, 1)], [[0.03, 0.07], [0.09, 0.0001]]);
  // The stamp: a dull thud of the press and a wooden tap tuned to the language (2.76 is a marimba bar's overtone).
  const press = at + 0.07;
  grainBurst(context, press, 0.03, [filter(context, "lowpass", 1200)], [[0.004, 0.06], [0.025, 0.0001]]);
  partial(context, press, SEAL_NOTES[locale], 0.055, 0.2);
  partial(context, press, SEAL_NOTES[locale] * 2.76, 0.012, 0.06);
}

function scheduleTheme(context: BaseAudioContext, at: number, dark: boolean) {
  // The lamp's pull-chain: one small, dry click.
  grainBurst(context, at, 0.015, [filter(context, "highpass", 2000)], [[0.002, 0.06], [0.012, 0.0001]]);
  // The light changing: a soft glide down an octave at dusk, up an octave at dawn.
  const [from, to] = dark ? [740, 370] : [370, 740];
  const glide = context.createOscillator();
  glide.type = "triangle";
  glide.frequency.setValueAtTime(from, at + 0.02);
  glide.frequency.exponentialRampToValueAtTime(to, at + 0.3);
  glide.connect(filter(context, "lowpass", 1800)).connect(envelope(context, at + 0.02, [[0.03, 0.05], [0.32, 0.0001]]));
  glide.start(at + 0.02);
  glide.stop(at + 0.36);
  // Night brings the moon icon's little star.
  if (dark) partial(context, at + 0.2, 1567.98, 0.014, 0.28);
}

function scheduleHelp(context: BaseAudioContext, at: number) {
  // Two bells rising a fifth (G5, then D6), like the lift at the end of a question.
  [[783.99, 0], [1174.66, 0.11]].forEach(([frequency, delay]) => {
    partial(context, at + delay, frequency, 0.04, 0.36);
    partial(context, at + delay, frequency * 2, 0.008, 0.16);
  });
}

/** Schedules one sound on any context: the live one, or an offline one for tests and previews. */
export function scheduleUiSound(context: BaseAudioContext, sound: UiSound, at: number): void {
  if (sound === "page-turn") schedulePageTurn(context, at);
  else if (sound === "theme-dark" || sound === "theme-light") scheduleTheme(context, at, sound === "theme-dark");
  else if (sound === "help") scheduleHelp(context, at);
  else scheduleSeal(context, at, sound.slice("language-".length) as Locale);
}

/** Plays a sound now. Call it from the click itself: Safari unlocks audio only inside a user gesture. */
export function playUiSound(sound: UiSound): void {
  if (typeof window === "undefined") return;
  const Context: typeof AudioContext | undefined = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Context) return;
  try {
    live ??= new Context();
    const context = live;
    clearTimeout(sleepTimer);
    if (context.state === "suspended") void context.resume().catch(() => undefined);
    scheduleUiSound(context, sound, context.currentTime + 0.005);
    sleepTimer = setTimeout(() => { void context.suspend().catch(() => undefined); }, UI_SOUND_SLEEP_MS);
  } catch { /* Audio is a bonus: never let it break the flow. */ }
}
