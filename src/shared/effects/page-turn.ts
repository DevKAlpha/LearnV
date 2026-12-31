/**
 * The page-turn cue of the main navigation (2026-12-31, owner's request): a soft paper swish when the
 * learner opens another section from the nav bar, and nowhere else, so the ear knows the chapter changed.
 * Generated with Web Audio (no audio file), a third of a second, quieter than the celebration chime.
 * It plays without a setting: the web app shows no effects settings (owner, 2026-12-04) and the owner
 * asked for it to be heard. Audio is a bonus: any failure stays silent and never blocks navigation.
 */
export const PAGE_TURN_SECONDS = 0.34;
/** Gain ceilings before filtering. The filters remove most of the noise, so it lands well under the chime's 0.1 sine. */
export const PAGE_TURN_GAIN = { rustle: 0.16, air: 0.1 } as const;
/** The live context sleeps once the swish has faded, so an idle tab keeps no audio device busy. */
export const PAGE_TURN_SLEEP_MS = 700;

type ContextClass = typeof AudioContext;

let live: AudioContext | null = null;
let sleepTimer: ReturnType<typeof setTimeout> | undefined;
const grains = new WeakMap<BaseAudioContext, AudioBuffer>();

/** Paper is not smooth hiss: a grain that wanders every millisecond, with a few crinkles, makes it rustle. */
function paperGrain(context: BaseAudioContext): AudioBuffer {
  const cached = grains.get(context);
  if (cached) return cached;
  const length = Math.ceil(context.sampleRate * PAGE_TURN_SECONDS);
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

function envelope(gain: GainNode, at: number, points: Array<[seconds: number, level: number]>) {
  gain.gain.setValueAtTime(0.0001, at);
  for (const [seconds, level] of points) gain.gain.exponentialRampToValueAtTime(level, at + seconds);
}

/** Schedules one page turn on any context: the live one, or an offline one for tests and previews. */
export function schedulePageTurn(context: BaseAudioContext, at: number): void {
  const paper = paperGrain(context);

  // The edge sliding off the page: the grain through a band that rises as the page lifts, then settles.
  const rustle = context.createBufferSource();
  rustle.buffer = paper;
  const edge = context.createBiquadFilter();
  edge.type = "highpass";
  edge.frequency.value = 700;
  const band = context.createBiquadFilter();
  band.type = "bandpass";
  band.Q.value = 0.7;
  band.frequency.setValueAtTime(1600, at);
  band.frequency.exponentialRampToValueAtTime(4800, at + 0.16);
  band.frequency.exponentialRampToValueAtTime(3000, at + 0.32);
  const rustleGain = context.createGain();
  envelope(rustleGain, at, [[0.05, PAGE_TURN_GAIN.rustle], [0.16, PAGE_TURN_GAIN.rustle * 0.4], [0.33, 0.0001]]);
  rustle.connect(edge).connect(band).connect(rustleGain).connect(context.destination);

  // The air the page moves as it falls: the same grain, low and soft.
  const air = context.createBufferSource();
  air.buffer = paper;
  const low = context.createBiquadFilter();
  low.type = "lowpass";
  low.Q.value = 0.5;
  low.frequency.setValueAtTime(500, at);
  low.frequency.exponentialRampToValueAtTime(1100, at + 0.12);
  low.frequency.exponentialRampToValueAtTime(400, at + 0.3);
  const airGain = context.createGain();
  envelope(airGain, at, [[0.1, PAGE_TURN_GAIN.air], [0.3, 0.0001]]);
  air.connect(low).connect(airGain).connect(context.destination);

  for (const source of [rustle, air]) {
    source.start(at);
    source.stop(at + PAGE_TURN_SECONDS);
  }
}

/** Plays the cue now. Call it from the click itself: Safari unlocks audio only inside a user gesture. */
export function playPageTurn(): void {
  if (typeof window === "undefined") return;
  const Context: ContextClass | undefined = window.AudioContext ?? (window as unknown as { webkitAudioContext?: ContextClass }).webkitAudioContext;
  if (!Context) return;
  try {
    live ??= new Context();
    const context = live;
    clearTimeout(sleepTimer);
    if (context.state === "suspended") void context.resume().catch(() => undefined);
    schedulePageTurn(context, context.currentTime + 0.005);
    sleepTimer = setTimeout(() => { void context.suspend().catch(() => undefined); }, PAGE_TURN_SLEEP_MS);
  } catch { /* Audio is a bonus: never let it break navigation. */ }
}
