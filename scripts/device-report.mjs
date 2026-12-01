import { readdirSync, readFileSync, existsSync } from "node:fs";
import { join } from "node:path";

/**
 * Summarises e2e/devices.spec.ts findings (test-results/device-findings/*.json) as Markdown:
 * one row per device project, then the worst routes per problem.
 */
const dir = join("test-results", "device-findings");
if (!existsSync(dir)) {
  console.error("No findings yet: run `npx playwright test e2e/devices.spec.ts` first.");
  process.exit(1);
}

const findings = readdirSync(dir).filter((file) => file.endsWith(".json")).map((file) => JSON.parse(readFileSync(join(dir, file), "utf8")));
const projects = [...new Set(findings.map((item) => item.project))].sort();

console.log("| Proyecto | Viewport | Rutas | Overflow > 1 px | Flotante tapa | Objetivos < 24 px | Objetivos < 44 px | Texto < 12 px | Errores |");
console.log("| --- | --- | --- | --- | --- | --- | --- | --- | --- |");
for (const project of projects) {
  const rows = findings.filter((item) => item.project === project);
  const viewport = rows[0]?.viewport ? `${rows[0].viewport.width}×${rows[0].viewport.height}` : "—";
  const count = (test) => rows.filter(test).length;
  const sum = (key) => rows.reduce((total, item) => total + (Array.isArray(item[key]) ? item[key].length : item[key]), 0);
  console.log(`| ${project} | ${viewport} | ${rows.length} | ${count((item) => item.overflowX > 1)} | ${count((item) => item.floatingOverlap > 0)} | ${sum("targetsUnder24")} | ${sum("targetsUnder44")} | ${sum("textUnder12")} | ${sum("errors")} |`);
}

const worst = (label, key, size) => {
  const sorted = findings.filter((item) => size(item) > 0).sort((a, b) => size(b) - size(a)).slice(0, 8);
  if (!sorted.length) return;
  console.log(`\n**${label}**`);
  for (const item of sorted) console.log(`- ${item.project} ${item.route}: ${typeof item[key] === "number" ? item[key] : item[key].slice(0, 4).join("; ")}`);
};
worst("Overflow horizontal (px)", "overflowX", (item) => item.overflowX > 1 ? item.overflowX : 0);
worst("Bloque flotante sobre el título o la primera acción (px²)", "floatingOverlap", (item) => item.floatingOverlap);
worst("Objetivos táctiles < 24 px", "targetsUnder24", (item) => item.targetsUnder24.length);
worst("Texto < 12 px", "textUnder12", (item) => item.textUnder12.length);
