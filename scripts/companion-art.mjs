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
// An eye with a catch-light in the ribbon colour (keeps the 8-colour palette).
const eye = (x, y, r = 3.2) => `${dot(x, y, r)}<circle cx="${x + r * 0.35}" cy="${y - r * 0.35}" r="${(r * 0.34).toFixed(2)}" fill="${C.ribbon}"/>`;
const vein = (d) => `<path d="${d}" stroke="${C.leafInk}" stroke-width="1.2" stroke-linecap="round" opacity=".7"/>`;
// Star offsets are rounded to two decimals (Illustration Grammar): 3 × 0.8 is 2.4000000000000004 in floats.
const star = (x, y, s = 1) => { const [a, b, c] = [3, 7, 10].map((n) => +(n * s).toFixed(2)); return shape(`M${x} ${+(y - c).toFixed(2)}l${a} ${b} ${b} ${a}-${b} ${a}-${a} ${b}-${a}-${b}-${b}-${a} ${b}-${a}Z`, C.star, 2); };

// Depth without new colours: ink at low opacity for shade, the ribbon colour for highlights.
const body = [
  shape("M38 54H82V150L60 134 38 150Z", C.ribbon, 3),
  `<path d="M71 57h9v89l-9-6.5Z" fill="${INK}" opacity=".1"/>`,
  `<path d="M44.5 63v73m31-73v73" stroke="${INK}" stroke-width="1.3" stroke-dasharray="3 4" stroke-linecap="round" opacity=".32"/>`,
  `<g transform="translate(24 4)">${shape(BLOOM, C.bloom)}${shape(INNER, C.inner, 1.8)}<path d="M16 30c.5 4 2.5 8 5.5 11" stroke="${C.ribbon}" stroke-width="2.4" stroke-linecap="round" opacity=".85"/></g>`,
  `<circle cx="45" cy="98" r="4" fill="${C.cheek}"/><circle cx="75" cy="98" r="4" fill="${C.cheek}"/>`,
].join("");
const leftLeaf = shape("M38 114c-10-2-16 2-18 9 8 2 14-1 18-9Z", C.leaf, 2, C.leafInk) + vein("M36 116c-5 1-9 3-12 6");
const rightLeaf = shape("M82 114c10-2 16 2 18 9-8 2-14-1-18-9Z", C.leaf, 2, C.leafInk) + vein("M84 116c5 1 9 3 12 6");
const raisedLeaf = shape("M82 104c7-9 15-11 21-6-4 8-12 10-21 6Z", C.leaf, 2, C.leafInk) + vein("M84 103c5-3 11-5 16-5");

const POSES = {
  idle: [leftLeaf, rightLeaf, eye(51, 88), eye(69, 88), line("M53 99Q60 105 67 99")],
  focused: [leftLeaf, rightLeaf, line("M47 89h7M66 89h7", 3.2), line("M46 81l8 3M74 81l-8 3", 2.4), line("M55 101h10")],
  encouraging: [leftLeaf, raisedLeaf, eye(51, 88), eye(69, 88), line("M51 98Q60 108 69 98"), shape("M101 80c-3-4-9-1-6 4l6 6 6-6c3-5-3-8-6-4Z", C.bloom, 2)],
  proud: [leftLeaf, rightLeaf, line("M47 90Q51 85 55 90M65 90Q69 85 73 90"), shape("M51 98Q60 111 69 98Q60 102 51 98Z", INK, 1.6), star(20, 44), star(102, 50, 0.8)],
  resting: [leftLeaf, rightLeaf, line("M47 88Q51 92 55 88M65 88Q69 92 73 88"), line("M55 100Q60 103 65 100"), shape("M100 22a10 10 0 1 0 9 15 8 8 0 1 1-9-15Z", C.star, 2)],
  curious: [leftLeaf, rightLeaf, eye(51, 88, 3), eye(69, 88, 4.2), line("M64 80q5-4 10-1", 2.4), `<circle cx="60" cy="101" r="3.2" fill="none" stroke="${INK}" stroke-width="2.4"/>`, dot(98, 60, 2.4), dot(104, 52, 2), dot(108, 43, 1.6)],
};

const out = new URL("../public/illustrations/companion/", import.meta.url);
mkdirSync(out, { recursive: true });
for (const [pose, parts] of Object.entries(POSES)) {
  const figure = pose === "curious" ? `<g transform="rotate(-7 60 100)">${body}${parts.slice(0, 6).join("")}</g>${parts.slice(6).join("")}` : `${body}${parts.join("")}`;
  const ground = `<ellipse cx="60" cy="154" rx="24" ry="3.5" fill="${INK}" opacity=".12"/>`;
  writeFileSync(new URL(`${pose}.svg`, out), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 160" width="120" height="160">${ground}${figure}</svg>\n`);
}
console.log(`Companion: ${Object.keys(POSES).length} poses written.`);
