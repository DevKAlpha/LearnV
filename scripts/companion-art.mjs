/**
 * The companion (Phase 10.6): a tulip bookmark in six poses, drawn once here and written to
 * public/illustrations/companion/<pose>.svg. The bloom is the LearnV tulip (src/shared/ui/brand-tulip.ts);
 * flat fills, one ink outline, no text. Run: node scripts/companion-art.mjs
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { TULIP, TULIP_COLORS } from "../src/shared/ui/brand-tulip.ts";

const INK = TULIP_COLORS.ink;
const C = { ribbon: "#efe0f4", bloom: TULIP_COLORS.bloom, inner: TULIP_COLORS.inner, leaf: TULIP_COLORS.leafLeft, leafInk: TULIP_COLORS.leafInk, cheek: "#f2a7b8", star: "#f2c94c" };
const BLOOM = TULIP.bloom;
const INNER = TULIP.inner;

const line = (d, width = 2.8) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
const shape = (d, fill, width = 2.6, stroke = INK) => `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" stroke-linejoin="round"/>`;
const dot = (x, y, r = 3.2) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${INK}"/>`;
const star = (x, y, s = 1) => shape(`M${x} ${y - 10 * s}l${3 * s} ${7 * s} ${7 * s} ${3 * s}-${7 * s} ${3 * s}-${3 * s} ${7 * s}-${3 * s}-${7 * s}-${7 * s}-${3 * s} ${7 * s}-${3 * s}Z`, C.star, 2);

const body = [
  shape("M38 54H82V150L60 134 38 150Z", C.ribbon, 3),
  `<g transform="translate(24 4)">${shape(BLOOM, C.bloom)}${shape(INNER, C.inner, 1.8)}</g>`,
  `<circle cx="45" cy="98" r="4" fill="${C.cheek}"/><circle cx="75" cy="98" r="4" fill="${C.cheek}"/>`,
].join("");
const leftLeaf = shape("M38 114c-10-2-16 2-18 9 8 2 14-1 18-9Z", C.leaf, 2, C.leafInk);
const rightLeaf = shape("M82 114c10-2 16 2 18 9-8 2-14-1-18-9Z", C.leaf, 2, C.leafInk);
const raisedLeaf = shape("M82 104c7-9 15-11 21-6-4 8-12 10-21 6Z", C.leaf, 2, C.leafInk);

const POSES = {
  idle: [leftLeaf, rightLeaf, dot(51, 88), dot(69, 88), line("M53 99Q60 105 67 99")],
  focused: [leftLeaf, rightLeaf, line("M47 89h7M66 89h7", 3.2), line("M46 81l8 3M74 81l-8 3", 2.4), line("M55 101h10")],
  encouraging: [leftLeaf, raisedLeaf, dot(51, 88), dot(69, 88), line("M51 98Q60 108 69 98"), shape("M101 80c-3-4-9-1-6 4l6 6 6-6c3-5-3-8-6-4Z", C.bloom, 2)],
  proud: [leftLeaf, rightLeaf, line("M47 90Q51 85 55 90M65 90Q69 85 73 90"), shape("M51 98Q60 111 69 98Q60 102 51 98Z", INK, 1.6), star(20, 44), star(102, 50, 0.8)],
  resting: [leftLeaf, rightLeaf, line("M47 88Q51 92 55 88M65 88Q69 92 73 88"), line("M55 100Q60 103 65 100"), shape("M100 22a10 10 0 1 0 9 15 8 8 0 1 1-9-15Z", C.star, 2)],
  curious: [leftLeaf, rightLeaf, dot(51, 88, 3), dot(69, 88, 4.2), line("M64 80q5-4 10-1", 2.4), `<circle cx="60" cy="101" r="3.2" fill="none" stroke="${INK}" stroke-width="2.4"/>`, dot(98, 60, 2.4), dot(104, 52, 2), dot(108, 43, 1.6)],
};

const out = new URL("../public/illustrations/companion/", import.meta.url);
mkdirSync(out, { recursive: true });
for (const [pose, parts] of Object.entries(POSES)) {
  const figure = pose === "curious" ? `<g transform="rotate(-7 60 100)">${body}${parts.slice(0, 6).join("")}</g>${parts.slice(6).join("")}` : `${body}${parts.join("")}`;
  writeFileSync(new URL(`${pose}.svg`, out), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 160" width="120" height="160">${figure}</svg>\n`);
}
console.log(`Companion: ${Object.keys(POSES).length} poses written.`);
