/**
 * Original shared vectors: no image download, font, animation or SVG filters.
 * Illustration Grammar (DESIGN.md): every filled silhouette carries the fixed scene ink and its own
 * fills, like the storybook scenes, so it reads the same on both themes' paper; only the loose
 * lines (ground and sparkles) use currentColor, which interview-preparation.css sets to --fg.
 */
const INK = "#302535";
export function InterviewScene() {
  return <svg className="interview-scene" viewBox="0 0 360 150" fill="none" aria-hidden="true" focusable="false" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 131h324" stroke="currentColor" strokeWidth="1.5" />
    {/* A hanok: stone base, wall, posts and lintel, lattice windows, eave shadow, green tile roof with lifted eave tips, rafter ends and ridge cap. */}
    <g stroke={INK} strokeWidth="2" transform="translate(-8 0)">
      <path d="M34 120h112v11H34Z" fill="#bc968e" />
      <path d="M42 76h96v44H42Z" fill="#f2d6b8" />
      <path d="M55 84h27v28H55Zm43 0h27v28H98Z" fill="#f9e6ca" strokeWidth="1.5" />
      <path d="M64 84v28m9-28v28M55 93h27m-27 9h27m16-18v28m9-28v28m9-28v28M98 93h27m-27 9h27" strokeWidth="1" opacity=".45" />
      <path d="M44 76h6v44h-6Zm43 0h6v44h-6Zm43 0h6v44h-6ZM42 72h96v6H42Z" fill="#b97d82" strokeWidth="1.5" />
      <path d="M42 78h96v7c-34-3-62-3-96 0Z" fill={INK} stroke="none" opacity=".14" />
      <path d="M22 66q10 8 28 7h80q18 1 28-7l-12-2q-18-4-30-22H64q-12 18-30 22Z" fill="#5e7a78" />
      <path d="M48 65h84M60 57h60M68 49h44" stroke="#f6e7d3" strokeWidth="1.2" opacity=".5" />
      <path d="M40 70q50 6 100 0" stroke="#f2d6b8" strokeWidth="2.5" strokeDasharray="0 7" />
      <path d="M60 37h60l4 5H56Z" fill="#647e77" />
      <path d="M36 62q14-4 24-16" stroke="#fff" strokeWidth="1.5" opacity=".4" />
    </g>
    <path d="M128 136c20-4 84-4 104 0-20 4-84 4-104 0Z" fill={INK} opacity=".12" />
    <path d="M125 109c19-10 35-10 55-1 20-9 36-9 55 1v24c-20-9-36-9-55 0-19-9-35-9-55 0v-24Z" fill="#fff7e8" stroke={INK} strokeWidth="2" />
    <path d="M180 108v25m-44-17 31 2m26 0 30-2m-87 9 31 2m26 0 30-2" stroke={INK} strokeWidth="1.5" opacity=".6" />
    <path d="m173 107 7 1v25l-7-1.5Zm7 1 7-1v24l-7 1.5Z" fill={INK} opacity=".12" />
    <rect x="205" y="20" width="104" height="64" rx="12" fill="var(--brand-light)" stroke={INK} strokeWidth="2" />
    <path d="M215 31h18" stroke="#fff" strokeWidth="3" opacity=".6" />
    <path d="m227 82-9 19 29-18" fill="var(--brand-light)" stroke={INK} strokeWidth="2" />
    <path d="M222 40h53m-53 13h68m-68 13h39" stroke={INK} strokeWidth="2" />
    <path d="M316 125v-24" stroke="currentColor" strokeWidth="2" />
    <path d="M316 111c-14-2-19-10-17-20 11 1 18 7 17 20Zm0-1c1-14 9-21 19-20 1 12-6 19-19 20Z" fill="var(--green)" stroke={INK} strokeWidth="2" />
    <path d="M308 132c4-3 12-3 16 0-4 2-12 2-16 0Z" fill={INK} opacity=".14" />
    <path d="m167 26 4 10 11 1-9 7 3 11-9-6-9 6 3-11-9-7 11-1 4-10Z" fill="var(--yellow)" stroke={INK} strokeWidth="1.5" />
    <path d="m165 34 2-4" stroke="#fff" strokeWidth="1.5" opacity=".7" />
    <circle cx="39" cy="19" r="4" fill="var(--purple)" /><circle cx="329" cy="39" r="5" fill="var(--pink)" />
    <path d="M292 116h10m-5-5v10M190 76h10m-5-5v10" stroke="currentColor" strokeWidth="1.5" />
  </svg>;
}

export function InterviewReportArt() {
  return <svg className="interview-report-art" viewBox="0 0 96 96" fill="none" aria-hidden="true" focusable="false">
    <path d="M20 14h47l10 10v58H20V14Z" fill="var(--paper)" stroke="currentColor" strokeWidth="2" />
    <path d="M67 14v12h10M14 26h12m-12 14h12m-12 14h12m-12 14h12" stroke="currentColor" strokeWidth="2" />
    <path d="m34 37 4 4 8-9m-12 22 4 4 8-9m-12 22 4 4 8-9M53 38h13M53 55h13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="75" cy="72" r="17" fill="var(--yellow)" stroke="#302535" strokeWidth="2" />
    <path d="m67 76 8-8 8 8m-8-8v14" stroke="#302535" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="m80 9 2 5 6 1-5 4 1 6-4-3-5 3 2-6-5-4 6-1 2-5Z" fill="var(--purple)" />
  </svg>;
}
