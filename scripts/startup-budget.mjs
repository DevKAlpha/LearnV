import { gzipSync } from "node:zlib";

export const STARTUP_LIMITS = { bytes: 400_000, gzip: 130_000 };
// Phase 9.5: vite.config.ts aliases react-router to its production files (dev warnings compiled out).
const devRouter = /react-router\/dist\/development\//;
// Phase 10.3: the authored exercise banks (one file per stage) are question banks too.
const banks = /(?:^|\/)(?:(?:practice-tests|foundation-practice-tests|extension-practice-tests|advanced-practice-tests)\.ts|exercises\/[\w/-]+\.ts)$/;

/** Count the complete static entry graph, not lazy destinations or unrelated chunks. */
export function inspectStartup(manifest, readAsset, limits = STARTUP_LIMITS) {
  const entries = Object.values(manifest).filter((chunk) => chunk.isEntry);
  if (entries.length !== 1) throw new Error("Expected exactly one initial JavaScript entry.");
  const visited = new Set();
  const report = { files: [], bytes: 0, gzip: 0 };
  const visit = (chunk) => {
    if (visited.has(chunk.file)) return;
    visited.add(chunk.file);
    if (!chunk.file.endsWith(".js")) throw new Error(`Unexpected startup asset: ${chunk.file}`);
    const contents = readAsset(chunk.file);
    // The bundler's own helper chunks (Rolldown's module runtime, Vite's preload helper) hold no
    // sources of ours and ship without a map: they are counted, but there is nothing to check.
    const helper = /(?:^|\/)(?:rolldown-runtime|preload-helper)-[\w-]+\.js$/.test(chunk.file);
    const map = helper ? { sources: [] } : JSON.parse(readAsset(`${chunk.file}.map`).toString());
    if (!Array.isArray(map.sources)) throw new Error(`Missing source list for ${chunk.file}`);
    const leaked = map.sources.filter((source) => banks.test(source.replaceAll("\\", "/")));
    if (leaked.length) throw new Error(`Question banks leaked into startup: ${leaked.join(", ")}`);
    const dev = map.sources.filter((source) => devRouter.test(source.replaceAll("\\", "/")));
    if (dev.length) throw new Error(`Development build of React Router in startup: ${dev.join(", ")}`);
    report.files.push(chunk.file);
    report.bytes += Buffer.byteLength(contents);
    report.gzip += gzipSync(contents, { level: 9 }).length;
    for (const key of chunk.imports ?? []) {
      if (!manifest[key]) throw new Error(`Missing static startup dependency: ${key}`);
      visit(manifest[key]);
    }
  };
  visit(entries[0]);
  if (report.bytes > limits.bytes || report.gzip > limits.gzip)
    throw new Error(`Startup budget exceeded: ${report.bytes} B / ${report.gzip} B gzip.`);
  return report;
}

/** Render-blocking CSS of the entry graph. The limit only ever moves down. */
// Phase 9.2: Noto Sans KR and screen-specific sheets left the startup path (377,826 B before).
// Phase 9.5: rules that only match one lazy screen moved to styles/routes (282,701 B before;
// 199,091 B / 40,171 gzip measured, limit = measured + 3 %).
export const STARTUP_CSS_LIMITS = { bytes: 205_000, gzip: 41_400 };

export function inspectStartupCss(manifest, readAsset, limits = STARTUP_CSS_LIMITS) {
  const entry = Object.values(manifest).find((chunk) => chunk.isEntry);
  if (!entry) throw new Error("Expected an initial JavaScript entry.");
  const visited = new Set();
  const files = new Set();
  const visit = (chunk) => {
    if (!chunk || visited.has(chunk.file)) return;
    visited.add(chunk.file);
    for (const css of chunk.css ?? []) files.add(css);
    for (const key of chunk.imports ?? []) visit(manifest[key]);
  };
  visit(entry);
  const report = { files: [...files], bytes: 0, gzip: 0 };
  for (const file of files) {
    const contents = readAsset(file);
    report.bytes += Buffer.byteLength(contents);
    report.gzip += gzipSync(contents, { level: 9 }).length;
  }
  if (report.bytes > limits.bytes || report.gzip > limits.gzip)
    throw new Error(`Startup CSS budget exceeded: ${report.bytes} B / ${report.gzip} B gzip.`);
  return report;
}
