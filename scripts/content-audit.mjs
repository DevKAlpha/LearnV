// Content audit of the language practice (Phase 10.0). Usage:
//   node scripts/content-audit.mjs            Markdown report on stdout
//   node scripts/content-audit.mjs --json     the full audit as JSON
// Loads the TypeScript banks through Vite's module runner, so nothing is built or bundled.
import { fileURLToPath } from "node:url";
import { runnerImport } from "vite";

const root = fileURLToPath(new URL("..", import.meta.url));
const config = { root, configFile: false, logLevel: "silent", resolve: { alias: { "@": `${root}src` } } };
const load = async (path) => (await runnerImport(path, config)).module;

const { auditTracks } = await load("/src/infrastructure/data/content-audit.ts");
const { practiceTestTracks } = await load("/src/infrastructure/data/practice-tests.ts");
const { advancedPracticeTracks } = await load("/src/infrastructure/data/advanced-practice-tests.ts");
// Stages are audited as the practice cycle shows them: with their authored banks.
const { withBanks } = await load("/src/infrastructure/data/exercises/index.ts");

const audit = auditTracks([
  { track: withBanks(practiceTestTracks.en), advanced: false },
  { track: withBanks(practiceTestTracks.ko), advanced: false },
  { track: advancedPracticeTracks.en, advanced: true },
  { track: advancedPracticeTracks.ko, advanced: true },
]);

if (process.argv.includes("--json")) {
  console.log(JSON.stringify(audit, null, 2));
} else {
  const pct = (part, whole) => (whole ? `${Math.round((part / whole) * 100)} %` : "—");
  const count = (values) => { const map = new Map(); for (const value of values) map.set(value, (map.get(value) ?? 0) + 1); return [...map].sort((a, b) => a[0] - b[0]); };
  const bands = [["100 %", (w) => w >= 0.999], ["80–99 %", (w) => w >= 0.8 && w < 0.999], ["50–79 %", (w) => w >= 0.5 && w < 0.8], ["menos del 50 %", (w) => w < 0.5]]
    .map(([label, test]) => `${label}: ${audit.stages.filter((stage) => test(stage.weakness)).length}`);
  console.log([
    "| Idioma | Habilidad | Etapas | Ítems | Enunciado plantilla | Feedback genérico | Ítems débiles | Producción mínima |",
    "| --- | --- | --- | --- | --- | --- | --- | --- |",
    ...audit.groups.map((group) => `| ${group.language} | ${group.skill} | ${group.stages} | ${group.items} | ${group.templatePrompts} (${pct(group.templatePrompts, group.items)}) | ${group.genericFeedback} (${pct(group.genericFeedback, group.items)}) | ${group.weakItems} (${pct(group.weakItems, group.items)}) | ${group.minProduction} |`),
    `| **Total** | | ${audit.totals.stages} | ${audit.totals.items} | ${audit.totals.templatePrompts} (${pct(audit.totals.templatePrompts, audit.totals.items)}) | ${audit.totals.genericFeedback} (${pct(audit.totals.genericFeedback, audit.totals.items)}) | ${audit.totals.weakItems} (${pct(audit.totals.weakItems, audit.totals.items)}) | |`,
  ].join("\n"));
  console.log(`\nIntento en que ya se ha visto todo el banco de la etapa: ${count(audit.stages.map((stage) => stage.allSeenByAttempt)).map(([attempt, stages]) => `intento ${attempt}: ${stages} etapas`).join(" · ")}`);
  console.log(`Tipos de ejercicio por etapa: ${count(audit.stages.map((stage) => stage.kinds)).map(([kinds, stages]) => `${kinds}: ${stages} etapas`).join(" · ")}`);
  console.log(`Texto tras cada respuesta: ${audit.totals.feedbackCharacters} caracteres de media por ítem`);
  console.log(`Casillas autoevaluadas: ${audit.stages.reduce((total, stage) => total + stage.selfChecks, 0)} en ${audit.totals.stages} etapas`);
  console.log(`Etapas según su proporción de ítems débiles: ${bands.join(" · ")}`);
  console.log(`Menos del 50 %: ${audit.stages.filter((stage) => stage.weakness < 0.5).map((stage) => stage.id).join(", ") || "ninguna"}`);
}
