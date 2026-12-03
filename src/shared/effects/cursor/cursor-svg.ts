import { TULIP } from "@/shared/ui/brand-tulip";

/**
 * The journal cursor (story 64), drawn from the brand's shapes: an arrow edged in ink; over links,
 * a pointing hand like the system's link cursor with the LearnV tulip in a badge at its side;
 * grabbing an open bloom and holding a closed bud. Every shape sits on a light halo outside its ink
 * edge, so it stands out on light and dark surfaces alike; the fill is the theme's bright colour.
 * Pure strings, 32 × 32 px, each with its hotspot and the system cursor it falls back to.
 */
export const CURSOR_STATES = ["default", "pointer", "grab", "grabbing", "wait", "not-allowed"] as const;
export type CursorState = (typeof CURSOR_STATES)[number];
/** fill: the bright body; ink: the edge; accent: details and the tulip; halo: the light outer ring. */
export type CursorPalette = { fill: string; ink: string; accent: string; halo: string };

export const CURSOR_HOTSPOTS: Record<CursorState, readonly [number, number]> = {
  default: [4, 3], pointer: [9, 2], wait: [4, 3], grab: [16, 16], grabbing: [16, 16], "not-allowed": [16, 16],
};
const FALLBACK: Record<CursorState, string> = {
  default: "auto", pointer: "pointer", grab: "grab", grabbing: "grabbing", wait: "wait", "not-allowed": "not-allowed",
};

/** Palette fallback, also used when a token does not read as a plain colour. */
export const DEFAULT_CURSOR_PALETTE: CursorPalette = { fill: "#ffd35e", ink: "#33241f", accent: "#e98631", halo: "#fffdf8" };
const COLOUR = /^(?:#[\da-f]{3,8}|rgba?\(\s*[\d.]+\s*,\s*[\d.]+\s*,\s*[\d.]+\s*(?:,\s*[\d.]+\s*)?\))$/iu;

/** Only plain colours reach the SVG: nothing a token could hold can break out of the attribute. */
export function safePalette(palette: Partial<CursorPalette>): CursorPalette {
  const pick = (key: keyof CursorPalette) => {
    const value = palette[key]?.trim() ?? "";
    return COLOUR.test(value) ? value : DEFAULT_CURSOR_PALETTE[key];
  };
  return { fill: pick("fill"), ink: pick("ink"), accent: pick("accent"), halo: pick("halo") };
}

const ARROW = "M4 3v21l6-5.5 4 9 4-1.7-4-8.8h8Z";
/** A pointing hand: index finger up (its tip is the hotspot), three folded fingers, thumb out left. */
const HAND = "M7 14.5V5a2.5 2.5 0 0 1 5 0v7.5a2 2 0 0 1 4 0v1a1.9 1.9 0 0 1 3.8 0v1a1.8 1.8 0 0 1 3.6 0V21c0 3.6-2.4 6-6 6H13c-2.4 0-3.6-1-5-3l-4-5.4c-.8-1.2-.4-2.6.8-3 1-.4 1.8 0 2.2.8Z";
/** A shape twice: a wide light halo first, then the body with its ink edge on top. */
const haloed = (d: string, fill: string, palette: CursorPalette) =>
  `<path d="${d}" fill="none" stroke="${palette.halo}" stroke-width="5" stroke-linejoin="round"/><path d="${d}" fill="${fill}" stroke="${palette.ink}" stroke-width="2" stroke-linejoin="round"/>`;
/** The brand bloom (72 × 82 viewBox, bloom about 52 wide from x 10, y 6) scaled to `width` at (x, y). */
const bloom = (width: number, x: number, y: number, palette: CursorPalette) => {
  const scale = width / 52;
  return `<path d="${TULIP.bloom}" transform="translate(${(x - 10 * scale).toFixed(2)} ${(y - 6 * scale).toFixed(2)}) scale(${scale.toFixed(3)})" fill="${palette.accent}" stroke="${palette.ink}" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linejoin="round"/>`;
};
const arrow = (palette: CursorPalette) =>
  `${haloed(ARROW, palette.fill, palette)}<path d="M6.6 8.5v10" stroke="${palette.accent}" stroke-width="1.8" stroke-linecap="round"/>`;
/** The hand, its finger creases, and the tulip in a round badge at its lower right. */
const hand = (palette: CursorPalette) =>
  `${haloed(HAND, palette.fill, palette)}<path d="M12 12.5v3M16 13.5v2.5M19.8 14.5v2" stroke="${palette.ink}" stroke-width="1.4" stroke-linecap="round"/>`
  + `<circle cx="25" cy="25" r="6.1" fill="${palette.halo}" stroke="${palette.ink}" stroke-width="1.6"/>${bloom(10.2, 19.9, 20.4, palette)}`;

export function cursorSvg(state: CursorState, input: Partial<CursorPalette> = {}): string {
  const palette = safePalette(input);
  const body = {
    default: arrow(palette),
    pointer: hand(palette),
    wait: `${arrow(palette)}<circle cx="23" cy="23" r="5.5" fill="${palette.fill}" stroke="${palette.halo}" stroke-width="5"/><circle cx="23" cy="23" r="5.5" fill="${palette.fill}" stroke="${palette.ink}" stroke-width="2"/><path d="M23 17.5a5.5 5.5 0 0 1 5.5 5.5" fill="none" stroke="${palette.accent}" stroke-width="2.4" stroke-linecap="round"/>`,
    grab: `<circle cx="16" cy="16" r="13" fill="${palette.halo}" opacity=".9"/>${bloom(24, 4, 5, palette)}`,
    grabbing: haloed("M16 6.5c-6 2.2-7.4 10-0 19 7.4-9 6-16.8 0-19Z", palette.accent, palette) + `<path d="M16 11v10" stroke="${palette.fill}" stroke-width="1.6" stroke-linecap="round"/>`,
    "not-allowed": `<circle cx="16" cy="16" r="10" fill="${palette.fill}" stroke="${palette.halo}" stroke-width="5"/><circle cx="16" cy="16" r="10" fill="${palette.fill}" stroke="${palette.ink}" stroke-width="2.4"/><path d="m9.5 9.5 13 13" stroke="${palette.accent}" stroke-width="3" stroke-linecap="round"/>`,
  }[state];
  return `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">${body}</svg>`;
}

/** A complete `cursor` value: the SVG, its hotspot and the system cursor as fallback. */
export function cursorValue(state: CursorState, palette: Partial<CursorPalette> = {}): string {
  const [x, y] = CURSOR_HOTSPOTS[state];
  return `url("data:image/svg+xml,${encodeURIComponent(cursorSvg(state, palette))}") ${x} ${y}, ${FALLBACK[state]}`;
}

/** The custom properties cursor.css reads, one per state. */
export function cursorVariables(palette: Partial<CursorPalette> = {}): Record<`--cursor-${CursorState}`, string> {
  return Object.fromEntries(CURSOR_STATES.map((state) => [`--cursor-${state}`, cursorValue(state, palette)])) as Record<`--cursor-${CursorState}`, string>;
}
