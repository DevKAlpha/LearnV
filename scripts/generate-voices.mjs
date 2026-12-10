// Recorded neural voices of the practice (story 67). Usage:
//   node scripts/generate-voices.mjs --dry-run      count texts and characters, call nothing
//   node scripts/generate-voices.mjs                record what is missing (incremental)
//   node scripts/generate-voices.mjs --prune        also delete clips no text uses any more
//   node scripts/generate-voices.mjs --only=ko-kr   one accent (en-gb, en-us or ko-kr)
//   node scripts/generate-voices.mjs --limit=20     at most this many new clips (a sample)
//   node scripts/generate-voices.mjs --pace=0       no pause between requests (a Standard S0 resource)
//
// The free tier (F0) allows 20 synthesis requests per 60 seconds, not adjustable: by default each
// request starts at least 3.1 s after the previous one, so a full run takes about an hour.
//
// Texts come from src/infrastructure/data/voice-texts.ts, loaded through Vite's module runner like
// content-audit.mjs. Each text is recorded once per accent with Azure AI Speech (REST, SSML, mp3
// at 24 kHz 48 kbps) and saved as public/audio/voices/<accent>/<key>.mp3; the manifest of each
// language, public/audio/voices/<language>/manifest.json, lists the clips and their voice.
//
// The key is read from .env.voices.local (ignored by git) or from the environment:
//   AZURE_SPEECH_KEY=...
//   AZURE_SPEECH_ENDPOINT=https://<resource>.cognitiveservices.azure.com   (or)
//   AZURE_SPEECH_REGION=westeurope
// The key is never printed, logged or written anywhere else.
import { existsSync, readFileSync } from "node:fs";
import { mkdir, readdir, rm, stat, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { runnerImport } from "vite";

const root = fileURLToPath(new URL("..", import.meta.url));
const config = { root, configFile: false, logLevel: "silent", resolve: { alias: { "@": `${root}src` } } };
const load = async (path) => (await runnerImport(path, config)).module;

const args = process.argv.slice(2);
const flag = (name) => args.includes(`--${name}`);
const option = (name) => args.find((arg) => arg.startsWith(`--${name}=`))?.slice(name.length + 3);
const dryRun = flag("dry-run");
const prune = flag("prune");
const only = option("only");
const limit = Number(option("limit") ?? Infinity);
const pace = Number(option("pace") ?? 3100);

/** The voices of each accent; a text alternates between them by its key, so the practice is not one voice. */
const VOICES = {
  "en-gb": [{ id: "en-GB-SoniaNeural", name: "Sonia", gender: "female" }, { id: "en-GB-RyanNeural", name: "Ryan", gender: "male" }],
  "en-us": [{ id: "en-US-AvaNeural", name: "Ava", gender: "female" }, { id: "en-US-AndrewNeural", name: "Andrew", gender: "male" }],
  "ko-kr": [{ id: "ko-KR-SunHiNeural", name: "SunHi", gender: "female" }, { id: "ko-KR-InJoonNeural", name: "InJoon", gender: "male" }],
};
const LANGUAGE_ACCENTS = { en: ["en-gb", "en-us"], ko: ["ko-kr"] };
/** English is read a touch slower than the default for learners; Korean keeps its natural pace. */
const RATE = { "en-gb": "-4%", "en-us": "-4%", "ko-kr": "0%" };
const KBPS = 48;
const MAX_CLIP_BYTES = 120 * 1024;

const voicesDir = `${root}public/audio/voices`;
const manifestPath = (language) => `${voicesDir}/${language}/manifest.json`;
const clipPath = (accent, key) => `${voicesDir}/${accent}/${key}.mp3`;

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

function readCredentials() {
  const values = { ...process.env };
  const file = `${root}.env.voices.local`;
  if (existsSync(file)) {
    for (const line of readFileSync(file, "utf8").split(/\r?\n/u)) {
      const match = /^\s*([A-Z_]+)\s*=\s*(.*?)\s*$/u.exec(line);
      if (match && !line.trimStart().startsWith("#")) values[match[1]] = match[2].replace(/^["']|["']$/gu, "");
    }
  }
  const key = values.AZURE_SPEECH_KEY;
  const endpoint = values.AZURE_SPEECH_ENDPOINT?.replace(/\/+$/u, "");
  const region = values.AZURE_SPEECH_REGION;
  if (!key || (!endpoint && !region)) return null;
  return endpoint
    ? { key, synth: `${endpoint}/tts/cognitiveservices/v1`, list: `${endpoint}/tts/cognitiveservices/voices/list` }
    : { key, synth: `https://${region}.tts.speech.microsoft.com/cognitiveservices/v1`, list: `https://${region}.tts.speech.microsoft.com/cognitiveservices/voices/list` };
}

const escapeXml = (text) => text.replace(/[<>&'"]/gu, (character) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;" })[character]);
const tag = (accent) => accent.replace(/-(\w+)$/u, (_, region) => `-${region.toUpperCase()}`);
const voiceFor = (accent, key) => VOICES[accent][parseInt(key.slice(-4), 36) % VOICES[accent].length];
const sleep = (ms) => new Promise((resolve) => { setTimeout(resolve, ms); });

let lastRequest = 0;
async function synthesize(credentials, accent, voice, text) {
  const wait = lastRequest + pace - Date.now();
  if (wait > 0) await sleep(wait);
  lastRequest = Date.now();
  const ssml = `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="${tag(accent)}"><voice name="${voice.id}"><prosody rate="${RATE[accent]}">${escapeXml(text)}</prosody></voice></speak>`;
  for (let attempt = 1; ; attempt++) {
    const response = await fetch(credentials.synth, {
      method: "POST",
      headers: {
        "Ocp-Apim-Subscription-Key": credentials.key,
        "Content-Type": "application/ssml+xml",
        "X-Microsoft-OutputFormat": `audio-24khz-${KBPS}kbitrate-mono-mp3`,
        "User-Agent": "learnv-voice-generator",
      },
      body: ssml,
    });
    if (response.ok) return Buffer.from(await response.arrayBuffer());
    // Throttled or a passing server error: wait (as asked, or longer each time) and try again.
    if ((response.status === 429 || response.status >= 500) && attempt < 8) {
      const asked = Number(response.headers.get("retry-after"));
      await sleep(Number.isFinite(asked) && asked > 0 ? asked * 1000 : Math.min(60_000, 2_000 * 2 ** (attempt - 1)));
      lastRequest = Date.now();
      continue;
    }
    throw new Error(`Azure AI Speech answered ${response.status} ${response.statusText} for a ${accent} clip`);
  }
}

async function checkVoices(credentials) {
  const response = await fetch(credentials.list, { headers: { "Ocp-Apim-Subscription-Key": credentials.key, "User-Agent": "learnv-voice-generator" } });
  if (!response.ok) throw new Error(`The voice list answered ${response.status} ${response.statusText}: check the key and the endpoint or region.`);
  const available = new Set((await response.json()).map((voice) => voice.ShortName));
  const missing = Object.values(VOICES).flat().filter((voice) => !available.has(voice.id)).map((voice) => voice.id);
  if (missing.length) throw new Error(`These voices are not offered by the resource: ${missing.join(", ")}`);
}

const { voiceTexts } = await load("/src/infrastructure/data/voice-texts.ts");
const credentials = dryRun ? null : readCredentials();
if (!dryRun && !credentials) {
  console.error("No Azure AI Speech key: put AZURE_SPEECH_KEY and AZURE_SPEECH_ENDPOINT (or AZURE_SPEECH_REGION) in .env.voices.local, or run with --dry-run.");
  process.exit(1);
}
if (credentials) await checkVoices(credentials);

let created = 0;
let characters = 0;
const report = [];
for (const [language, accents] of Object.entries(LANGUAGE_ACCENTS)) {
  const texts = voiceTexts(language);
  const manifest = readManifest(language);
  const wanted = new Set(texts.map((entry) => entry.key));
  for (const accent of accents) {
    if (only && only !== accent) continue;
    const clips = (manifest.clips[accent] ??= {});
    const missing = texts.filter((entry) => !clips[entry.key] || !existsSync(clipPath(accent, entry.key)));
    const missingCharacters = missing.reduce((total, entry) => total + entry.text.length, 0);
    report.push(`${accent}: ${texts.length} texts, ${texts.reduce((total, entry) => total + entry.text.length, 0)} characters; ${missing.length} to record (${missingCharacters} characters)`);
    if (!dryRun) {
      await mkdir(`${voicesDir}/${accent}`, { recursive: true });
      for (const entry of missing) {
        if (created >= limit) break;
        const voice = voiceFor(accent, entry.key);
        const audio = await synthesize(credentials, accent, voice, entry.text);
        if (audio.length > MAX_CLIP_BYTES) console.warn(`  large clip (${Math.round(audio.length / 1024)} KB): ${entry.source}`);
        await writeFile(clipPath(accent, entry.key), audio);
        clips[entry.key] = { v: voice.id, ms: Math.round((audio.length * 8) / KBPS) };
        manifest.voices[voice.id] = { name: voice.name, accent, gender: voice.gender };
        created++;
        characters += entry.text.length;
        if (created % 25 === 0) { await writeManifest(language, manifest); console.log(`  ${created} clips recorded…`); }
      }
    }
    if (prune && !dryRun) {
      for (const key of Object.keys(clips)) if (!wanted.has(key)) delete clips[key];
      const files = existsSync(`${voicesDir}/${accent}`) ? await readdir(`${voicesDir}/${accent}`) : [];
      for (const file of files) if (file.endsWith(".mp3") && !wanted.has(file.slice(0, -4))) await rm(`${voicesDir}/${accent}/${file}`);
    }
  }
  if (!dryRun) {
    const used = new Set(Object.values(manifest.clips).flatMap((clips) => Object.values(clips).map((clip) => clip.v)));
    for (const id of Object.keys(manifest.voices)) if (!used.has(id)) delete manifest.voices[id];
    await writeManifest(language, manifest);
  }
}

console.log(report.join("\n"));
if (!dryRun) {
  let bytes = 0;
  for (const accent of Object.keys(VOICES)) {
    if (!existsSync(`${voicesDir}/${accent}`)) continue;
    for (const file of await readdir(`${voicesDir}/${accent}`)) bytes += (await stat(`${voicesDir}/${accent}/${file}`)).size;
  }
  console.log(`Recorded ${created} clips (${characters} characters). Voices on disk: ${(bytes / 1024 / 1024).toFixed(1)} MB.`);
}
