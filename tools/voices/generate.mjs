// Recorded neural voices of the practice (story 67), generated offline with open models.
// Run from tools/voices after `npm install` (its dependencies never reach the app):
//   npm run voices -- --dry-run      count texts and characters, synthesise nothing
//   npm run voices                   record what is missing (incremental: run it again after a stop)
//   npm run voices -- --prune        also delete clips no text uses any more
//   npm run voices -- --only=ko-kr   one accent (en-gb, en-us or ko-kr)
//   npm run voices -- --limit=12     at most this many new clips per accent (a sample)
//
// Engines, run on this machine; once the models are downloaded nothing leaves it:
//   English  Kokoro-82M v1.0 (Apache-2.0) through kokoro-js, q8 ONNX, 24 kHz.
//   Korean   Supertonic 2 (code MIT, weights OpenRAIL-M) through Transformers.js, 44.1 kHz.
// Each engine runs in a child process of its own, because they ship different ONNX Runtime builds.
//
// Texts come from src/infrastructure/data/voice-texts.ts, loaded through Vite's module runner like
// scripts/content-audit.mjs. Each text is read sentence by sentence with a short pause between
// sentences, trimmed of silence, peak-normalised and saved as mono mp3 at 48 kbps in
// public/audio/voices/<accent>/<key>.mp3. The manifest of each language,
// public/audio/voices/<language>/manifest.json, lists the clips, their voice and their length.
// Korean syllables on their own (syllableTexts, 3,192) are recorded the same way but stay out of
// the manifest, so it stays small; the app finds them by key.
import { spawn } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { mkdir, readdir, rm, stat, writeFile } from "node:fs/promises";
import { createInterface } from "node:readline";
import { fileURLToPath } from "node:url";

const here = fileURLToPath(new URL(".", import.meta.url));
const root = fileURLToPath(new URL("../..", import.meta.url));
const voicesDir = `${root}public/audio/voices`;
const modelsDir = `${here}.models`;
const manifestPath = (language) => `${voicesDir}/${language}/manifest.json`;
const clipPath = (accent, key) => `${voicesDir}/${accent}/${key}.mp3`;

const args = process.argv.slice(2);
const flag = (name) => args.includes(`--${name}`);
const option = (name) => args.find((arg) => arg.startsWith(`--${name}=`))?.slice(name.length + 3);

/**
 * The voices of each accent, chosen by listening (2026-12-12). A Korean text alternates between
 * two by its key, unless it pins one (voice-texts.ts): Korean syllables and the Hangul drills keep
 * to the first.
 */
const VOICES = {
  "en-gb": [{ id: "kokoro-bf_emma", engine: "kokoro", model: "bf_emma", name: "Emma", gender: "female" }],
  "en-us": [{ id: "kokoro-am_michael", engine: "kokoro", model: "am_michael", name: "Michael", gender: "male" }],
  "ko-kr": [
    { id: "supertonic-F2", engine: "supertonic", model: "F2", name: "Haeun", gender: "female" },
    { id: "supertonic-M1", engine: "supertonic", model: "M1", name: "Minjun", gender: "male" },
  ],
};
const LANGUAGE_ACCENTS = { en: ["en-gb", "en-us"], ko: ["ko-kr"] };
const KBPS = 48;
const MAX_CLIP_BYTES = 320 * 1024; // about 53 s at 48 kbps; the longest passages run about 45 s
const voiceFor = (accent, key) => VOICES[accent][parseInt(key.slice(-4), 36) % VOICES[accent].length];
const voiceOf = (accent, entry) => VOICES[accent].find((voice) => voice.id === entry.voice) ?? voiceFor(accent, entry.key);

// ---------------------------------------------------------------- engine (child process)

/** Sentences read one at a time: long texts stay within what the models handle well. */
const sentences = (text) => text.split(/(?<=[.!?。！？])\s+/u).map((part) => part.trim()).filter(Boolean);

/** Joins sentences with a pause, trims the silence at both ends and brings the peak to -1 dBFS. */
function finish(parts, rate) {
  const pause = new Float32Array(Math.round(rate * 0.3));
  const joined = new Float32Array(parts.reduce((total, part, index) => total + part.length + (index ? pause.length : 0), 0));
  let offset = 0;
  parts.forEach((part, index) => {
    if (index) { joined.set(pause, offset); offset += pause.length; }
    joined.set(part, offset); offset += part.length;
  });
  const loud = (value) => Math.abs(value) > 0.01;
  const pad = Math.round(rate * 0.06);
  const start = Math.max(0, joined.findIndex(loud) - pad);
  const end = Math.min(joined.length, joined.findLastIndex(loud) + pad + 1);
  const trimmed = end > start ? joined.subarray(start, end) : joined;
  const peak = trimmed.reduce((max, value) => Math.max(max, Math.abs(value)), 0) || 1;
  const gain = 0.89 / peak;
  return Int16Array.from(trimmed, (value) => Math.max(-32768, Math.min(32767, Math.round(value * gain * 32767))));
}

async function encode(samples, rate) {
  const { Mp3Encoder } = await import("@breezystack/lamejs");
  const encoder = new Mp3Encoder(1, rate, KBPS);
  const chunks = [];
  for (let index = 0; index < samples.length; index += 1152) chunks.push(encoder.encodeBuffer(samples.subarray(index, index + 1152)));
  chunks.push(encoder.flush());
  return Buffer.concat(chunks.map((chunk) => Buffer.from(chunk.buffer, chunk.byteOffset, chunk.byteLength)));
}

async function kokoroEngine() {
  const { KokoroTTS } = await import("kokoro-js");
  const tts = await KokoroTTS.from_pretrained("onnx-community/Kokoro-82M-v1.0-ONNX", { dtype: "q8", device: "cpu" });
  // A touch slower than the default, for learners (the pace the samples were approved at).
  return async (text, voice) => {
    const parts = [];
    let rate = 24_000;
    for (const sentence of sentences(text)) {
      const audio = await tts.generate(sentence, { voice: voice.model, speed: 0.95 });
      parts.push(audio.audio);
      rate = audio.sampling_rate;
    }
    return { parts, rate };
  };
}

async function supertonicEngine() {
  const { pipeline } = await import("@huggingface/transformers");
  const tts = await pipeline("text-to-speech", "onnx-community/Supertonic-TTS-2-ONNX", { device: "cpu" });
  const styles = new Map();
  const style = async (name) => {
    if (!styles.has(name)) {
      // The voice styles are fetched once and kept next to the models.
      const file = `${modelsDir}/supertonic-${name}.bin`;
      if (!existsSync(file)) {
        const response = await fetch(`https://huggingface.co/onnx-community/Supertonic-TTS-2-ONNX/resolve/main/voices/${name}.bin`);
        if (!response.ok) throw new Error(`Supertonic voice ${name}: ${response.status}`);
        await mkdir(modelsDir, { recursive: true });
        await writeFile(file, Buffer.from(await response.arrayBuffer()));
      }
      const bytes = readFileSync(file);
      styles.set(name, new Float32Array(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength)));
    }
    return styles.get(name);
  };
  return async (text, voice) => {
    const parts = [];
    let rate = 44_100;
    for (const sentence of sentences(text)) {
      const audio = await tts(`<ko>${sentence}</ko>`, { speaker_embeddings: await style(voice.model), num_inference_steps: 10, speed: 1 });
      parts.push(audio.audio);
      rate = audio.sampling_rate;
    }
    return { parts, rate };
  };
}

/** The shortest plausible reading of a text: 120 ms a Korean syllable, never under 300 ms. */
const shortest = (text) => Math.max(300, 120 * (text.match(/[\uac00-\ud7a3]/gu)?.length ?? 0));

async function runEngine(engine, jobsFile) {
  const synthesize = engine === "kokoro" ? await kokoroEngine() : await supertonicEngine();
  // Supertonic starts from random noise: now and then a short text comes out clipped, a click
  // instead of a syllable (2026-12-20). Such a take is read again, keeping the longest of five.
  const takes = engine === "supertonic" ? 5 : 1;
  for (const job of JSON.parse(readFileSync(jobsFile, "utf8"))) {
    let samples = null;
    let rate = 0;
    for (let take = 0; take < takes; take++) {
      const reading = await synthesize(job.text, job.voice);
      const candidate = finish(reading.parts, reading.rate);
      if (!samples || candidate.length > samples.length) { samples = candidate; rate = reading.rate; }
      if ((samples.length / rate) * 1000 >= shortest(job.text)) break;
    }
    const mp3 = await encode(samples, rate);
    await mkdir(`${voicesDir}/${job.accent}`, { recursive: true });
    await writeFile(clipPath(job.accent, job.key), mp3);
    process.stdout.write(`${JSON.stringify({ key: job.key, accent: job.accent, voice: job.voice.id, ms: Math.round((samples.length / rate) * 1000), bytes: mp3.length })}\n`);
  }
}

// ---------------------------------------------------------------- driver

function readManifest(language) {
  try {
    const value = JSON.parse(readFileSync(manifestPath(language), "utf8"));
    if (value?.version === 1 && value.voices && value.clips) return value;
  } catch { /* A missing or broken manifest starts empty. */ }
  return { version: 1, voices: {}, clips: {} };
}

async function writeManifest(language, manifest) {
  // Stable order keeps the diff of a regeneration small.
  const sorted = { version: 1, voices: Object.fromEntries(Object.entries(manifest.voices).sort(([a], [b]) => a.localeCompare(b))), clips: {} };
  for (const accent of Object.keys(manifest.clips).sort()) {
    sorted.clips[accent] = Object.fromEntries(Object.entries(manifest.clips[accent]).sort(([a], [b]) => a.localeCompare(b)));
  }
  await mkdir(`${voicesDir}/${language}`, { recursive: true });
  await writeFile(manifestPath(language), `${JSON.stringify(sorted)}\n`);
}

/** Runs one engine over its jobs in a child process and reports each clip as it is written. */
function runChild(engine, jobs, onClip) {
  return new Promise((resolve, reject) => {
    const jobsFile = `${modelsDir}/jobs-${engine}.json`;
    mkdir(modelsDir, { recursive: true })
      .then(() => writeFile(jobsFile, JSON.stringify(jobs)))
      .then(() => {
        const child = spawn(process.execPath, [fileURLToPath(import.meta.url), `--engine=${engine}`, `--jobs=${jobsFile}`], { cwd: here, stdio: ["ignore", "pipe", "pipe"] });
        createInterface({ input: child.stdout }).on("line", (line) => {
          if (line.startsWith("{")) onClip(JSON.parse(line));
        });
        // ONNX Runtime prints warnings on stderr; only real errors are shown.
        createInterface({ input: child.stderr }).on("line", (line) => {
          if (/error|exception|failed/iu.test(line) && !/API version \[\d+\] is not available/u.test(line)) console.error(`  [${engine}] ${line}`);
        });
        child.on("error", reject);
        child.on("exit", (code) => (code === 0 ? resolve() : reject(new Error(`The ${engine} engine stopped with code ${code}`))));
      }, reject);
  });
}

async function drive() {
  const { runnerImport } = await import("vite");
  const config = { root, configFile: false, logLevel: "silent", resolve: { alias: { "@": `${root}src` } } };
  const { voiceTexts, syllableTexts } = (await runnerImport("/src/infrastructure/data/voice-texts.ts", config)).module;
  const dryRun = flag("dry-run");
  const prune = flag("prune");
  const only = option("only");
  const limit = Number(option("limit") ?? Infinity);

  const manifests = {};
  const wanted = {};
  const jobs = { kokoro: [], supertonic: [] };
  const report = [];
  // Korean syllables on their own: recorded like any text, but kept out of the manifest (the app finds them by key).
  const syllables = syllableTexts();
  const syllableKeys = new Set(syllables.map((entry) => entry.key));
  const outside = new Set();
  for (const [language, accents] of Object.entries(LANGUAGE_ACCENTS)) {
    const texts = voiceTexts(language);
    manifests[language] = readManifest(language);
    for (const accent of accents) {
      wanted[accent] = new Set(texts.map((entry) => entry.key));
      if (only && only !== accent) continue;
      const clips = (manifests[language].clips[accent] ??= {});
      // A clip whose pinned voice changed is recorded again.
      const missing = texts.filter((entry) => !clips[entry.key] || !existsSync(clipPath(accent, entry.key)) || clips[entry.key].v !== voiceOf(accent, entry).id);
      report.push(`${accent}: ${texts.length} texts, ${texts.reduce((total, entry) => total + entry.text.length, 0)} characters; ${missing.length} to record`);
      for (const entry of missing.slice(0, limit)) {
        const voice = voiceOf(accent, entry);
        jobs[voice.engine].push({ key: entry.key, text: entry.text, accent, voice });
      }
      if (accent !== "ko-kr") continue;
      // A syllable the manifest still lists from before was read by whichever voice its key picked.
      const missingSyllables = syllables.filter((entry) => !existsSync(clipPath(accent, entry.key)) || (clips[entry.key] && clips[entry.key].v !== entry.voice));
      report.push(`${accent} syllables: ${syllables.length} outside the manifest; ${missingSyllables.length} to record`);
      for (const entry of missingSyllables.slice(0, limit)) {
        const voice = voiceOf(accent, entry);
        outside.add(entry.key);
        jobs[voice.engine].push({ key: entry.key, text: entry.text, accent, voice });
      }
    }
  }
  console.log(report.join("\n"));
  if (dryRun) return;

  const languageOf = (accent) => Object.keys(LANGUAGE_ACCENTS).find((language) => LANGUAGE_ACCENTS[language].includes(accent));
  const total = jobs.kokoro.length + jobs.supertonic.length;
  let created = 0;
  const started = Date.now();
  for (const engine of ["supertonic", "kokoro"]) {
    if (!jobs[engine].length) continue;
    console.log(`${engine}: ${jobs[engine].length} clips`);
    await runChild(engine, jobs[engine], async (clip) => {
      const language = languageOf(clip.accent);
      const voice = VOICES[clip.accent].find((entry) => entry.id === clip.voice);
      if (outside.has(clip.key)) delete manifests[language].clips[clip.accent][clip.key];
      else manifests[language].clips[clip.accent][clip.key] = { v: clip.voice, ms: clip.ms };
      manifests[language].voices[clip.voice] = { name: voice.name, accent: clip.accent, gender: voice.gender };
      if (clip.bytes > MAX_CLIP_BYTES) console.warn(`  large clip (${Math.round(clip.bytes / 1024)} KB): ${clip.accent}/${clip.key}`);
      created++;
      if (created % 25 === 0 || created === total) {
        await writeManifest(language, manifests[language]);
        const minutes = (Date.now() - started) / 60_000;
        console.log(`  ${created}/${total} clips · ${minutes.toFixed(1)} min · about ${((minutes / created) * (total - created)).toFixed(0)} min left`);
      }
    });
  }

  for (const [language, manifest] of Object.entries(manifests)) {
    if (prune) {
      for (const accent of LANGUAGE_ACCENTS[language]) {
        const clips = manifest.clips[accent] ?? {};
        for (const key of Object.keys(clips)) if (!wanted[accent].has(key)) delete clips[key];
        const files = existsSync(`${voicesDir}/${accent}`) ? await readdir(`${voicesDir}/${accent}`) : [];
        const keep = (key) => wanted[accent].has(key) || (accent === "ko-kr" && syllableKeys.has(key));
        for (const file of files) if (file.endsWith(".mp3") && !keep(file.slice(0, -4))) await rm(`${voicesDir}/${accent}/${file}`);
      }
    }
    const used = new Set(Object.values(manifest.clips).flatMap((clips) => Object.values(clips).map((clip) => clip.v)));
    for (const id of Object.keys(manifest.voices)) if (!used.has(id)) delete manifest.voices[id];
    await writeManifest(language, manifest);
  }

  let bytes = 0;
  for (const accent of Object.keys(VOICES)) {
    if (!existsSync(`${voicesDir}/${accent}`)) continue;
    for (const file of await readdir(`${voicesDir}/${accent}`)) bytes += (await stat(`${voicesDir}/${accent}/${file}`)).size;
  }
  console.log(`Recorded ${created} clips in ${((Date.now() - started) / 60_000).toFixed(1)} min. Voices on disk: ${(bytes / 1024 / 1024).toFixed(1)} MB.`);
}

const engine = option("engine");
if (engine) await runEngine(engine, option("jobs"));
else await drive();
