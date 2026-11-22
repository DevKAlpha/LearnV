import { useId, type SVGProps } from "react";
import { TULIP, TULIP_COLORS } from "./brand-tulip";

type BrandMarkProps = SVGProps<SVGSVGElement> & {
  showLetter?: boolean;
};

/** Reusable vector logo; gradients receive unique ids per rendered instance. */
export function BrandMark({ className, showLetter = true, ...props }: BrandMarkProps) {
  const gradientId = useId().replace(/:/g, "");
  const highlightId = `${gradientId}-highlight`;

  return (
    <svg
      className={`brand-tulip${className ? ` ${className}` : ""}`}
      viewBox={TULIP.viewBox}
      fill="none"
      aria-hidden="true"
      focusable="false"
      shapeRendering="geometricPrecision"
      {...props}
    >
      <defs>
        <linearGradient id={gradientId} x1="18" y1="9" x2="54" y2="55" gradientUnits="userSpaceOnUse">
          <stop stopColor="var(--tulip-petal-light, #efd8f7)" />
          <stop offset="0.42" stopColor="var(--tulip-petal-mid, #c88be0)" />
          <stop offset="1" stopColor="var(--tulip-petal-deep, #8342a5)" />
        </linearGradient>
        <linearGradient id={highlightId} x1="20" y1="18" x2="46" y2="49" gradientUnits="userSpaceOnUse">
          <stop stopColor="#fff" stopOpacity="0.92" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={TULIP.stem} stroke={TULIP_COLORS.stem} strokeWidth="5" strokeLinecap="round" />
      <path d={TULIP.leafLeft} fill={TULIP_COLORS.leafLeft} stroke={TULIP_COLORS.leafInk} strokeWidth="2" />
      <path d={TULIP.leafRight} fill={TULIP_COLORS.leafRight} stroke={TULIP_COLORS.leafInk} strokeWidth="2" />
      <path d={TULIP.bloom} fill={`url(#${gradientId})`} stroke={TULIP_COLORS.ink} strokeWidth="2.6" strokeLinejoin="round" />
      <path d={TULIP.inner} fill={TULIP_COLORS.inner} fillOpacity="0.58" stroke={TULIP_COLORS.ink} strokeWidth="1.8" />
      <path d={TULIP.highlight} stroke={`url(#${highlightId})`} strokeWidth="4" strokeLinecap="round" />
      {showLetter && <path d={TULIP.letter} stroke={TULIP_COLORS.letter} strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />}
    </svg>
  );
}
