import { execSync, spawn } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { chromium } from "@playwright/test";

/**
 * Lighthouse performance on the production build (run `pnpm build` first), mobile form factor
 * with Lighthouse's default simulated throttling. Each route runs RUNS times; the median is
 * reported. Usage: node scripts/perf-report.mjs [label]   (writes test-results/perf-<label>.json)
 */
const LIGHTHOUSE = "lighthouse@13.5.0";
const PORT = 4174;
const RUNS = Number(process.env.PERF_RUNS ?? 3);
const ROUTES = process.env.PERF_ROUTES?.split(",").filter(Boolean) ?? ["/", "/study/korean", "/tests/en/en-reading-01", "/profile"];
const label = process.argv[2] ?? "current";

const preview = spawn(process.execPath, ["node_modules/vite/bin/vite.js", "preview", "--host", "127.0.0.1", "--port", String(PORT), "--strictPort"], { stdio: "ignore" });
const stop = () => { try { preview.kill(); } catch { /* already stopped */ } };
process.on("exit", stop);

async function waitForServer() {
  for (let attempt = 0; attempt < 60; attempt++) {
    try { if ((await fetch(`http://127.0.0.1:${PORT}/`)).ok) return; } catch { /* not up yet */ }
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  throw new Error("vite preview did not start");
}

const median = (values) => { const sorted = [...values].sort((a, b) => a - b); return sorted[Math.floor(sorted.length / 2)]; };

function lighthouse(url) {
  // One fixed command line (the URL is built here, never from input): npx needs a shell on Windows.
  const command = `npx --yes ${LIGHTHOUSE} ${url} --only-categories=performance --output=json --output-path=stdout --quiet "--chrome-flags=--headless=new --no-first-run"`;
  const output = execSync(command, { env: { ...process.env, CHROME_PATH: chromium.executablePath() }, maxBuffer: 64 * 1024 * 1024 });
  const report = JSON.parse(output.toString());
  const audit = (id) => report.audits[id]?.numericValue ?? NaN;
  return {
    score: Math.round((report.categories.performance.score ?? 0) * 100),
    fcp: audit("first-contentful-paint"),
    lcp: audit("largest-contentful-paint"),
    tbt: audit("total-blocking-time"),
    cls: audit("cumulative-layout-shift"),
    si: audit("speed-index"),
    bytes: audit("total-byte-weight"),
    requests: report.audits["network-requests"]?.details?.items?.length ?? NaN,
  };
}

await waitForServer();
const results = {};
for (const route of ROUTES) {
  const runs = [];
  for (let run = 0; run < RUNS; run++) runs.push(lighthouse(`http://127.0.0.1:${PORT}${route}`));
  results[route] = Object.fromEntries(Object.keys(runs[0]).map((key) => [key, median(runs.map((item) => item[key]))]));
}
stop();

mkdirSync("test-results", { recursive: true });
writeFileSync(`test-results/perf-${label}.json`, JSON.stringify({ label, lighthouse: LIGHTHOUSE, runs: RUNS, results }, null, 2));
const s = (ms) => `${(ms / 1000).toFixed(2)} s`;
console.log(`| Ruta | Puntuación | FCP | LCP | TBT | CLS | Speed Index | Bytes | Peticiones |`);
console.log(`| --- | --- | --- | --- | --- | --- | --- | --- | --- |`);
for (const [route, value] of Object.entries(results)) {
  console.log(`| \`${route}\` | ${value.score} | ${s(value.fcp)} | ${s(value.lcp)} | ${Math.round(value.tbt)} ms | ${value.cls.toFixed(3)} | ${s(value.si)} | ${Math.round(value.bytes / 1024)} KB | ${value.requests} |`);
}
