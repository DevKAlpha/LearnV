import { useSyncExternalStore, type ReactElement } from "react";
import "@/styles/route-backdrop.css";

/** The width from which the book leaves margins for the backdrop (route-backdrop.css). */
export const BACKDROP_QUERY = "(min-width: 900px)";

/**
 * Whether the backdrop has room to show (2026-12-29). Below 900px it is hidden by the stylesheet
 * anyway, so it is not mounted there: phones no longer build and keep its ~240 hidden SVG nodes.
 */
export function useBackdropRoom(): boolean {
  return useSyncExternalStore(
    (change) => {
      if (typeof window.matchMedia !== "function") return () => {};
      const media = window.matchMedia(BACKDROP_QUERY);
      media.addEventListener("change", change);
      return () => media.removeEventListener("change", change);
    },
    () => typeof window.matchMedia === "function" && window.matchMedia(BACKDROP_QUERY).matches,
    () => false,
  );
}

/*
 * The page backdrop, «Correo de la ruta» (2026-12-25): the margins around the book read as the desk
 * of a journey from Spain to Korea. Stamps of the three languages (한, N, Aa) with their postmarks,
 * a dotted route that leaves Spain on the left, passes behind the book and lands in Korea on the
 * right, a norigae hanging at the arrival and airmail edges. Flat vector geometry in the palette:
 * lines in a faint ink (currentColor, --backdrop-ink) and fills tinted from each colour
 * (route-backdrop.css). Decorative only, so it is hidden from assistive technology; it loads with
 * the idle extras, after the first paint, and shows only where the book leaves margins (≥900px).
 */

const GLYPHS = {
  han: "M14 6H24M6 14H32M19 33a7 7 0 1 0 0-14a7 7 0 1 0 0 14M42 2V38M42 20H50M12 42V56H50",
  // A plain N, centred in the 60-unit glyph box (2026-12-28; it was an Ñ).
  n: "M14 54V8L44 54V8",
  aa: "M4 56L18 14L32 56M9 42H27M46 55a9 9 0 1 0 0-18a9 9 0 1 0 0 18M55 37V56",
} as const;

type Tint = "pink" | "yellow" | "orange" | "green" | "hot-pink" | "cobalt" | "english" | "spain";
const tint = (colour: Tint) => `backdrop-tint backdrop-tint--${colour}`;

/** A perforated stamp: the holes are cut by a mask, the letter is drawn in ink inside a frame. */
function Stamp({ id, glyph, colour, width = 104, height = 128, scale = 1 }: { id: string; glyph: keyof typeof GLYPHS; colour: Tint; width?: number; height?: number; scale?: number }) {
  // The perforation is one path of round holes (2026-12-29; it was 46 circles per stamp): the same
  // shapes with a fraction of the nodes.
  const hole = (cx: number, cy: number) => `M${cx - 3.6} ${cy}a3.6 3.6 0 1 0 7.2 0a3.6 3.6 0 1 0-7.2 0`;
  let holes = "";
  for (let x = 0; x <= width; x += 10) holes += hole(x, 0) + hole(x, height);
  for (let y = 10; y < height; y += 10) holes += hole(0, y) + hole(width, y);
  const left = (width - 60 * scale) / 2;
  const top = (height - 60 * scale) / 2 - 4;
  return (
    <svg className={`backdrop-stamp backdrop-stamp--${glyph}`} viewBox={`0 0 ${width} ${height}`}>
      <mask id={id}><rect width={width} height={height} fill="#fff" /><path d={holes} fill="#000" /></mask>
      <rect className={tint(colour)} width={width} height={height} mask={`url(#${id})`} />
      <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
        <rect x={9} y={9} width={width - 18} height={height - 18} strokeWidth={1.6} />
        <path d={GLYPHS[glyph]} transform={`translate(${left} ${top}) scale(${scale})`} strokeWidth={3.2 / scale} />
        <path d={`M14 ${height - 18}H${width / 2 - 6}`} strokeWidth={1.6} />
      </g>
    </svg>
  );
}

/** A round postmark with its wavy cancellation lines running off to the right. */
function Postmark({ side }: { side: "spain" | "korea" }) {
  return (
    <svg className={`backdrop-postmark backdrop-postmark--${side}`} viewBox="-44 -44 200 88" fill="none" stroke="currentColor" strokeLinecap="round">
      <circle r={40} strokeWidth={2.4} />
      <circle r={31} strokeWidth={1.2} strokeDasharray="2 4" />
      <path d="M-14 -4H14M-10 6H10" strokeWidth={2} />
      <path d="M0 -20l2.6 6.4L9 -11l-6.4 2.6L0 -2l-2.6-6.4L-9-11l6.4-2.6Z" fill="currentColor" stroke="none" />
      {[0, 1, 2, 3].map((line) => <path key={line} d={`M48 ${-15 + line * 10}q10-7 20 0t20 0t20 0t20 0t20 0`} strokeWidth={1.8} />)}
    </svg>
  );
}

/** The striped edge of an airmail envelope, in the palette's red and cobalt. */
function Airmail({ side }: { side: "spain" | "korea" }) {
  return (
    <svg className={`backdrop-airmail backdrop-airmail--${side}`} viewBox="0 0 374 18">
      {Array.from({ length: 14 }, (_, index) => <path key={index} className={tint(index % 2 ? "cobalt" : "hot-pink")} d={`M${index * 26 + 10} 0h16l-10 18h-16Z`} />)}
    </svg>
  );
}

const pin = (x: number, y: number, colour: Tint) => (
  <g transform={`translate(${x} ${y})`} strokeWidth={2} strokeLinejoin="round">
    <path className={tint(colour)} d="M0 16L-10 1C-15-7-9-19 0-19S15-7 10 1Z" stroke="currentColor" />
    <circle cy={-7} r={4.5} fill="none" stroke="currentColor" />
  </g>
);

/** Departure: a pin in Spain and a dotted route that climbs towards the book and runs behind it. */
function RouteFromSpain() {
  return (
    <svg className="backdrop-route backdrop-route--spain" viewBox="0 0 220 420" fill="none">
      <path d="M40 392C10 300 22 222 92 182S182 112 222 58" stroke="currentColor" strokeWidth={2.4} strokeDasharray="0 9" strokeLinecap="round" />
      <g transform="translate(168 104) rotate(-34)" stroke="currentColor" strokeWidth={2} strokeLinejoin="round"><path d="M-16 0L18-12L4 14L0 3Z" /><path d="M0 3L18-12" /></g>
      {pin(40, 396, "orange")}
    </svg>
  );
}

/** Arrival: the route comes out from behind the book and lands on a pin in Korea. */
function RouteToKorea() {
  return (
    <svg className="backdrop-route backdrop-route--korea" viewBox="0 0 200 170" fill="none">
      <path d="M0 150C60 150 110 112 150 54" stroke="currentColor" strokeWidth={2.4} strokeDasharray="0 9" strokeLinecap="round" />
      {pin(156, 36, "cobalt")}
    </svg>
  );
}

/** A norigae (노리개): cord, knot (매듭), jade bead and tassel, hanging at the arrival. */
function Norigae() {
  return (
    <svg className="backdrop-norigae" viewBox="-30 0 60 324" fill="none" stroke="currentColor" strokeWidth={2}>
      <path d="M0 0V112M0 156V166" />
      <g transform="translate(0 134) rotate(45)"><rect className={tint("pink")} x={-15} y={-15} width={30} height={30} /><path d="M-15 0H15M0-15V15M-15-7H15M-15 7H15" strokeWidth={1.2} /></g>
      <circle className={tint("green")} cy={180} r={12} />
      <rect x={-9} y={196} width={18} height={12} rx={3} />
      {[-4, -3, -2, -1, 0, 1, 2, 3, 4].map((thread) => <path key={thread} className="backdrop-thread" d={`M${thread * 1.6} 214Q${thread * 3} 260 ${thread * 5.2} 318`} strokeWidth={2.2} strokeLinecap="round" />)}
      <path d="M-8 222H8" strokeWidth={2.4} strokeLinecap="round" />
    </svg>
  );
}

export function RouteBackdrop(): ReactElement {
  return (
    <div className="route-backdrop" aria-hidden="true" data-testid="route-backdrop">
      <div className="route-backdrop__side route-backdrop__side--spain">
        <Airmail side="spain" />
        <RouteFromSpain />
        <Stamp id="backdrop-stamp-han" glyph="han" colour="pink" />
        <Postmark side="spain" />
        <Stamp id="backdrop-stamp-n" glyph="n" colour="spain" width={92} height={112} scale={0.9} />
      </div>
      <div className="route-backdrop__side route-backdrop__side--korea">
        <Norigae />
        <RouteToKorea />
        <Stamp id="backdrop-stamp-aa" glyph="aa" colour="english" />
        <Postmark side="korea" />
        <Airmail side="korea" />
      </div>
    </div>
  );
}
