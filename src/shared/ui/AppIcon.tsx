import { Fragment, type SVGProps } from "react";
import { TULIP } from "@/shared/ui/brand-tulip";

// Every icon is drawn on the same 24-unit grid with a 1.9 stroke, square caps and mitred joins.
// Shapes are stored as path data (circles and rects converted), not JSX branches: the icons
// render as before and this startup module stays small.
const circle = (cx: number, cy: number, r: number) => `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
const rect = (x: number, y: number, w: number, h: number, r = 0) => r
  ? `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${2 * r - w}a${r} ${r} 0 0 1 ${-r} ${-r}v${2 * r - h}a${r} ${r} 0 0 1 ${r} ${-r}Z`
  : `M${x} ${y}h${w}v${h}h${-w}Z`;

/** Stroke paths, split exactly where the original drawings used separate elements (overlapping strokes blend per element). */
const ICONS = {
  home: ["M3 11 12 4l9 7", "M5.5 10v10h13V10M10 20v-6h4v6"],
  scholarship: [circle(12, 12, 8), circle(12, 12, 3.5), "M12 2v3M12 19v3M2 12h3M19 12h3"],
  study: ["M3 5.5h5.5c2 0 3.5 1.3 3.5 3.1V21c0-1.8-1.5-3.1-3.5-3.1H3z", "M21 5.5h-5.5c-2 0-3.5 1.3-3.5 3.1V21c0-1.8 1.5-3.1 3.5-3.1H21z"],
  checklist: ["M7 3h10v4H7zM5 5H3v16h18V5h-2", "m7 13 3 3 7-7"],
  profile: [circle(12, 8, 4), "M4.5 21c.7-4.2 3.2-6.5 7.5-6.5s6.8 2.3 7.5 6.5"],
  sun: [circle(12, 12, 4), "M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2.2 2.2M16.8 16.8 19 19M19 5l-2.2 2.2M7.2 16.8 5 19"],
  moon: ["M19.5 15.5A8.5 8.5 0 0 1 8.5 4.5 8.5 8.5 0 1 0 19.5 15.5Z"],
  writing: ["m5 16-1 4 4-1L19 8l-3-3Z", "m13.5 7.5 3 3M4 20h16"],
  listening: ["M4 10v4h4l5 4V6L8 10z", "M16 9c1.3 1.6 1.3 4.4 0 6M19 6c3 3.2 3 8.8 0 12"],
  speaking: [rect(8, 3, 8, 12, 4), "M5 11a7 7 0 0 0 14 0M12 18v3M8 21h8"],
  document: ["M5 3h10l4 4v14H5zM15 3v5h4", "M8 12h8M8 16h8"],
  book: ["M4 4h6a2 2 0 0 1 2 2v14a2 2 0 0 0-2-2H4z", "M20 4h-6a2 2 0 0 0-2 2v14a2 2 0 0 1 2-2h6z"],
  test: ["M5 3h14v18H5zM8 8h5M8 12h3", "m13 16 2 2 4-5"],
  video: [rect(3, 5, 18, 14, 2)],
  sparkle: ["M12 2c.5 5.5 2.5 7.5 8 8-5.5.5-7.5 2.5-8 8-.5-5.5-2.5-7.5-8-8 5.5-.5 7.5-2.5 8-8Z", "M19 16v6M16 19h6"],
  chat: ["M4 4h16v12H9l-5 4z", "M8 9h8M8 12h5"],
  send: ["m3 11 18-8-7 18-3-7z", "m11 14 4-5"],
  refresh: ["M20 8V3l-2 2.1A8 8 0 1 0 20 15", "M15 3h5v5"],
  lock: [rect(5, 10, 14, 11, 2), "M8 10V7a4 4 0 0 1 8 0v3M12 14v3"],
  "arrow-right": ["M4 12h15M13 6l6 6-6 6"],
  "arrow-left": ["M20 12H5M11 6l-6 6 6 6"],
  "arrow-down": ["M12 4v15M6 13l6 6 6-6"],
  external: ["M5.5 18.5 18.5 5.5M8 5.5h10.5V16"],
  "trend-down": ["M5.5 5.5l13 13M18.5 8v10.5H8"],
  check: ["m4.5 12.5 5 5 10-11"],
  close: ["M6 6l12 12M18 6 6 18"],
  star: ["m12 3 2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8l-5.4 2.9 1.1-6.1-4.5-4.2 6.1-.8Z"],
  flame: ["M12 21c-4 0-7-2.8-7-6.6 0-3.1 2-5.4 4-7.4.3 2 1.3 3.2 2.6 3.9C12 7.5 13 5 15 3c.6 3.4 4 5.8 4 10.9C19 18.1 16 21 12 21Z"],
  play: ["M7 4.5v15L19 12Z"],
  stop: [rect(6, 6, 12, 12)],
  clock: [circle(12, 12, 8.5), "M12 7.5V12l3 2"],
  "calendar-check": ["M4 6h16v15H4ZM4 10h16M8 3v5M16 3v5", "m8 15 3 3 5-5"],
  award: ["m12 3 3 6 6 1-4.5 4.5 1 6.5-5.5-3-5.5 3 1-6.5L3 10l6-1Z", "m9 12 2 2 4-4"],
  "book-open": ["M3 5c4-1 7 0 9 2 2-2 5-3 9-2v14c-4-1-7 0-9 2-2-2-5-3-9-2ZM12 7v14M6 10l3 1M15 11l3-1"],
  stopwatch: [circle(12, 13, 8), "M12 9v5l3 2M9 2h6M12 2v3M18 5l2 2"],
  chart: ["M4 20V12h4v8M10 20V8h4v12M16 20V4h4v16M3 20h18", "m4 7 5-4 4 2 5-3"],
  help: [circle(12, 12, 9), "M9.4 9.6a2.6 2.6 0 1 1 3.8 2.3c-.8.4-1.2 1-1.2 1.8v.4", "M12 17.4h0"],
} satisfies Record<string, string[]>;

/** Solid shapes painted under the strokes: play and stop fill their outline, video its triangle. */
const SOLID: Partial<Record<keyof typeof ICONS, string>> = { video: "m10 9 5 3-5 3z", play: ICONS.play[0], stop: ICONS.stop[0] };

/** Names available in LearnV's resolution-independent SVG icon system. */
export type AppIconName = keyof typeof ICONS;

/*
 * Two-tone drawings for the menu and the header buttons (2026-12-22), in the journal cursor's
 * style: the same grid and stroke, round ends, and layers that duo-icons.css colours. At rest they
 * are plain ink; on hover, keyboard focus and the active section they fill in with the theme's
 * bright colour, ink edge and light halo, and their named parts (door, dart, page...) move once.
 * Layers: f fill, p paper, a accent, k ink (drawn on a halo), l accent line, h halo only,
 * pk paper with an ink edge, ak accent with an ink edge, t the brand tulip.
 */
type DuoKind = "f" | "p" | "a" | "k" | "l" | "h" | "pk" | "ak" | "t";
type DuoLayer = readonly [DuoKind, string];
/** A named part (animated by its class, i-<part>) or "" for the still body. */
type DuoPart = readonly [part: string, ...layers: DuoLayer[]];
const DUO_CLASS: Record<DuoKind, string> = { f: "i-f", p: "i-p", a: "i-a", k: "i-k", l: "i-l", h: "i-h", pk: "i-p i-k", ak: "i-a i-k", t: "i-a" };
const CHECK = "m7.6 13.4 3 3 5.8-6.4";
const BODY = "M4.5 21c.7-4.2 3.2-6.5 7.5-6.5s6.8 2.3 7.5 6.5";
const DUO: Partial<Record<AppIconName, readonly DuoPart[]>> = {
  home: [
    ["", ["f", "M5.5 9.7 12 4.6l6.5 5.1V20h-13Z"], ["k", "M15.6 6.4V3.6h2.3v4.6"], ["k", "M3 11 12 4l9 7M5.5 9.8V20h13V9.8"]],
    ["door", ["ak", "M10 20v-4.4a2 2 0 0 1 4 0V20Z"]],
    ["smoke", ["l", "M16.8 1.2h0"]],
  ],
  scholarship: [
    ["board", ["f", circle(12, 12, 8.2)], ["k", circle(12, 12, 8.2)], ["p", circle(12, 12, 4.4)], ["k", circle(12, 12, 4.4)], ["a", circle(12, 12, 1.7)]],
    ["dart", ["k", "M12.4 11.6 19 5"], ["l", "M17 2.6v3.4h3.4"]],
  ],
  study: [
    ["", ["f", ICONS.study.join("")], ["k", ICONS.study[0]], ["k", ICONS.study[1]], ["l", "M5.6 9.6h3.2M5.6 12.8h3.2M15.2 9.6h3.2"]],
    ["page", ["pk", "M12 8.6c0-1.8 1.5-3.1 3.5-3.1H21v12.4h-5.5c-2 0-3.5 1.3-3.5 3.1Z"]],
  ],
  checklist: [
    ["", ["f", "M4 5h16v16H4Z"], ["k", "M7.5 5H4v16h16V5h-3.5"]],
    ["clip", ["ak", "M8 3h8v4H8Z"]],
    ["check", ["h", CHECK], ["l", CHECK]],
  ],
  profile: [
    ["", ["f", `${BODY}Z`], ["k", BODY]],
    ["head", ["f", circle(12, 8, 4)], ["k", circle(12, 8, 4)]],
    ["badge", ["pk", circle(18.6, 17.6, 3.7)], ["t", TULIP.bloom]],
  ],
  moon: [
    ["moon", ["f", ICONS.moon[0]], ["k", ICONS.moon[0]]],
    ["star", ["a", "M17.5 3.2l.7 1.6 1.6.7-1.6.7-.7 1.6-.7-1.6-1.6-.7 1.6-.7Z"]],
  ],
  sun: [
    ["rays", ["k", "M12 1.8v2.6M12 19.6v2.6M1.8 12h2.6M19.6 12h2.6M4.8 4.8l1.8 1.8M17.4 17.4l1.8 1.8M19.2 4.8l-1.8 1.8M6.6 17.4l-1.8 1.8"]],
    ["", ["f", circle(12, 12, 4.4)], ["k", circle(12, 12, 4.4)]],
  ],
  help: [
    ["", ["f", circle(12, 12, 9)], ["k", circle(12, 12, 9)]],
    ["mark", ["k", "M9.4 9.6a2.6 2.6 0 1 1 3.8 2.3c-.8.4-1.2 1-1.2 1.8v.4"], ["a", circle(12, 17.4, 1.25)]],
  ],
};

/** A part's halos first, under everything it draws, then its layers in order. */
const duoLayers = (layers: readonly DuoLayer[]) => [
  ...layers.flatMap(([kind, d], index) => kind === "k" ? [<path key={`h${index}`} className="i-h" d={d} />] : []),
  ...layers.map(([kind, d], index) => kind === "t"
    ? <path key={index} className="i-a" d={d} transform="translate(15.5 15.05) scale(.088)" />
    : <path key={index} className={DUO_CLASS[kind]} d={d} />),
];

type AppIconProps = SVGProps<SVGSVGElement> & {
  name: AppIconName;
  /** The two-tone drawing, where the icon has one (menu and header buttons). */
  duo?: boolean;
};

export function AppIcon({ name, className, duo = false, ...props }: AppIconProps) {
  const solid = SOLID[name];
  const parts = duo ? DUO[name] : undefined;
  return (
    <svg
      className={`app-icon${parts ? ` app-icon--duo app-icon--${name}` : ""}${className ? ` ${className}` : ""}`}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap={parts ? "round" : "square"}
      strokeLinejoin={parts ? "round" : "miter"}
      shapeRendering="geometricPrecision"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      {parts ? parts.map(([part, ...layers], index) => part
        ? <g key={part} className={`i-${part}`}>{duoLayers(layers)}</g>
        : <Fragment key={index}>{duoLayers(layers)}</Fragment>)
        : <>
          {solid && <path d={solid} fill="currentColor" stroke="none" />}
          {ICONS[name].map((d) => <path key={d} d={d} />)}
        </>}
    </svg>
  );
}
