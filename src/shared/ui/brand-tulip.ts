/**
 * The LearnV tulip, drawn once. Two optical sizes share this file:
 * - TULIP (72 × 82): the full mark with inner petal and V. BrandMark and the boot loader.
 * - FAVICON_TULIP (64 × 64 tile): fewer, heavier shapes that stay legible at 16 px.
 *   public/favicon.svg, DynamicFavicon and the PWA icons (scripts/brand-icons.mjs).
 * Pure data and string builders: no React, no DOM, so vite.config.ts and Node scripts can import it.
 */

export const TULIP = {
  viewBox: "0 0 72 82",
  stem: "M35 48v29",
  leafLeft: "M34 65c-10-7-18-4-22 4 9 4 17 3 22-4Z",
  leafRight: "M38 59c8-7 15-6 20 0-7 5-14 5-20 0Z",
  bloom: "M36 52C21 52 10 41 11 25c8 1 15 5 20 12-1-11 1-21 5-31 5 10 7 20 5 31 5-7 12-11 20-12 1 16-10 27-25 27Z",
  inner: "M36 52c-9-3-14-11-13-25 6 4 10 9 13 17 3-8 7-13 13-17 1 14-4 22-13 25Z",
  highlight: "M18 27c3-7 8-11 14-13",
  letter: "m27 25 9 19 9-19",
} as const;

export const TULIP_COLORS = {
  stem: "#557645",
  leafLeft: "#78965a",
  leafRight: "#91aa6e",
  leafInk: "#2d3927",
  bloom: "#b86bd2",
  inner: "#a85bc5",
  ink: "#2b1830",
  letter: "#fffaf6",
} as const;

/** Flat tulip for the boot loader in index.html (no gradients, no ids: it is static HTML). */
export function loaderTulipSvg() {
  const c = TULIP_COLORS;
  return `<svg viewBox="${TULIP.viewBox}" fill="none">`
    + `<path d="${TULIP.stem}" stroke="${c.stem}" stroke-width="5" stroke-linecap="round"/>`
    + `<path d="${TULIP.leafLeft}" fill="${c.leafLeft}" stroke="${c.leafInk}" stroke-width="2"/>`
    + `<path d="${TULIP.leafRight}" fill="${c.leafRight}" stroke="${c.leafInk}" stroke-width="2"/>`
    + `<path d="${TULIP.bloom}" fill="${c.bloom}" stroke="${c.ink}" stroke-width="2.6" stroke-linejoin="round"/>`
    + `<path d="${TULIP.inner}" fill="${c.inner}" fill-opacity=".58" stroke="${c.ink}" stroke-width="1.8"/>`
    + `</svg>`;
}

export const FAVICON_TULIP = {
  viewBox: "0 0 64 64",
  stem: "M32 39v13",
  leaves: "M31 47c-6-4-10-2-12 2 5 3 9 2 12-2Zm3-3c5-4 9-3 12 0-5 3-9 3-12 0Z",
  bloom: "M32 40c-10 0-17-7-17-18 6 1 10 4 13 8-1-7 1-13 4-19 3 6 5 12 4 19 3-4 7-7 13-8 0 11-7 18-17 18Z",
  letter: "m26 22 6 13 6-13",
  /** Circumference of the r=24 progress ring. */
  ring: 150.8,
} as const;

export type FaviconOptions = {
  /** Outer rounded square. */
  base?: string;
  /** Inner tile behind the tulip. */
  surface?: string;
  ink?: string;
  /** Progress ring colour and share (0–100). 0 hides the ring. */
  ring?: string;
  progress?: number;
};

export const FAVICON_DEFAULTS = { base: "#fffaf6", surface: "#ead8f1", ink: "#241a24", ring: "#8d42aa", progress: 0 } as const;

/** The 64 × 64 favicon tile; DynamicFavicon passes the route's colours and progress. */
export function faviconSvg(options: FaviconOptions = {}) {
  const { base, surface, ink, ring, progress } = { ...FAVICON_DEFAULTS, ...options };
  const t = FAVICON_TULIP;
  const share = Math.max(0, Math.min(100, progress));
  const dashOffset = t.ring - (t.ring * share) / 100;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${t.viewBox}">`
    + `<rect x="3" y="3" width="58" height="58" rx="18" fill="${base}"/>`
    + `<rect x="9" y="9" width="46" height="46" rx="14" fill="${surface}" stroke="${ink}" stroke-width="2.5"/>`
    + `<path d="${t.stem}" stroke="${TULIP_COLORS.stem}" stroke-width="4" stroke-linecap="round"/>`
    + `<path d="${t.leaves}" fill="${TULIP_COLORS.leafLeft}" stroke="${ink}" stroke-width="1.2"/>`
    + `<path d="${t.bloom}" fill="${TULIP_COLORS.bloom}" stroke="${ink}" stroke-width="2" stroke-linejoin="round"/>`
    + `<path d="${t.letter}" fill="none" stroke="${TULIP_COLORS.letter}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>`
    + `<circle cx="32" cy="32" r="24" fill="none" stroke="${ring}" stroke-width="4" stroke-dasharray="${t.ring}" stroke-dashoffset="${dashOffset}" transform="rotate(-90 32 32)"/>`
    + `</svg>`;
}

/**
 * PWA icon: the favicon tile on a square canvas. "maskable" shrinks the tile into the
 * 80 % safe zone over a full-bleed cream square, so launchers can crop any shape.
 */
export function appIconSvg(purpose: "any" | "maskable") {
  const tile = faviconSvg().replace(/^<svg[^>]*>|<\/svg>$/g, "");
  if (purpose === "any") return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">${tile}</svg>`;
  // At 0.76 the outer rounded square's farthest corner sits 25.4 units from the centre,
  // inside the 0.4 × 64 = 25.6 safe radius; the inked tile is at 20.4.
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="${FAVICON_DEFAULTS.base}"/>`
    + `<g transform="translate(7.68 7.68) scale(0.76)">${tile}</g></svg>`;
}
