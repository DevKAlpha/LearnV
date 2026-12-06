import { AppIcon, type AppIconName } from "./AppIcon";

/** Original, decorative vectors. Flat fills stay crisp without filters or image requests. */
export function JourneyCoverArt() {
  return <svg className="journey-cover-art" viewBox="0 0 112 86" fill="none" aria-hidden="true" focusable="false">
    <circle cx="79" cy="27" r="22" className="journey-art__sun" />
    <circle cx="79" cy="27" r="27" fill="none" stroke="currentColor" strokeWidth="1" opacity=".18" />
    <path className="journey-art__line" strokeDasharray="2 4" d="M10 48c-9-18 18-29 31-14s25-6 18-15" />
    <path className="journey-art__back" d="m18 31 29-5 7 46-29 5Z" />
    <path className="journey-art__paper" d="M25 36c13-3 23-1 34 5 11-6 21-8 34-5v35c-13-3-23-1-34 5-11-6-21-8-34-5Z" />
    <path d="m55 39 4 2v35l-4-2Zm4 2 4-2v35l-4 2Z" fill="currentColor" opacity=".12" />
    <path className="journey-art__line" d="M59 41v35M32 44l17 3M32 51l17 3M32 58l12 2M68 57l17-4M68 64l17-4M18 81h80" />
    <path className="journey-art__line" d="M76 49V29" />
    <path className="journey-art__leaf" d="M76 44c-7 0-10-4-10-8 7 0 10 4 10 8ZM76 40c8 0 11-4 11-8-7 0-11 4-11 8Z" />
    <path className="journey-art__petal" d="M76 32c-9-2-10-9-9-15l5 4 4-9 4 9 5-4c1 7-1 13-9 15Z" />
    <path className="journey-art__line" d="M72 21c0 4 2 8 4 11 2-3 4-7 4-11" />
    <path className="journey-art__gold" d="m100 13 1.5 4.5L106 19l-4.5 1.5L100 25l-1.5-4.5L94 19l4.5-1.5Z" />
  </svg>;
}

const STAT_ICONS = { streak: "calendar-check", best: "award", sessions: "book-open", time: "stopwatch", skills: "chart" } as const satisfies Record<string, AppIconName>;

/** Journey stats use the shared AppIcon geometry inside a small framed tile. */
export function JourneyStatArt({ kind }: { kind: keyof typeof STAT_ICONS }) {
  return <AppIcon name={STAT_ICONS[kind]} className="journey-stat-art" />;
}
