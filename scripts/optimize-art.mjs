// Illustration optimiser (2026-12-26, Illustration Grammar in DESIGN.md): runs SVGO with
// svgo.config.mjs over every folder in public/illustrations and keeps a result only when it is
// smaller, because on some hand-tuned files (the path motifs) SVGO's rewrite comes out longer.
// The companion is skipped: scripts/companion-art.mjs writes it from brand-tulip.ts and
// brand-tulip.test.ts checks the files are exactly that output.
// Usage: node scripts/optimize-art.mjs [--check]   (--check reports savings and writes nothing)
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { optimize } from "svgo";
import config from "../svgo.config.mjs";

const root = new URL("../public/illustrations/", import.meta.url);
const check = process.argv.includes("--check");
const GENERATED = new Set(["companion"]);
let before = 0;
let after = 0;

for (const folder of readdirSync(root, { withFileTypes: true }).filter((entry) => entry.isDirectory() && !GENERATED.has(entry.name)).map((entry) => entry.name).sort()) {
  let folderBefore = 0;
  let folderAfter = 0;
  for (const name of readdirSync(new URL(`${folder}/`, root)).filter((file) => file.endsWith(".svg")).sort()) {
    const file = new URL(`${folder}/${name}`, root);
    const source = readFileSync(file, "utf8");
    const { data } = optimize(source, { ...config, path: fileURLToPath(file) });
    const best = data.length < source.length ? data : source;
    if (!check && best !== source) writeFileSync(file, best);
    folderBefore += source.length;
    folderAfter += best.length;
  }
  console.log(`${folder.padEnd(14)} ${String(folderBefore).padStart(6)} B -> ${String(folderAfter).padStart(6)} B`);
  before += folderBefore;
  after += folderAfter;
}
console.log(`${"total".padEnd(14)} ${String(before).padStart(6)} B -> ${String(after).padStart(6)} B${check ? " (check only, nothing written)" : ""}`);
