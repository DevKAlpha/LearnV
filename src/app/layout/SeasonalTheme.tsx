import { useEffect } from "react";
import { useActiveFestival } from "@/application/controllers/useActiveFestival";

/**
 * Marks Korean festival days: `data-season` on the root and the seasonal styles, loaded only on
 * those days. The festival itself shows as a silk ribbon in the chapter folio (StoryFolio).
 */
export function SeasonalTheme() {
  const season = useActiveFestival();

  useEffect(() => {
    if (!season) return;
    const root = document.documentElement;
    root.dataset.season = season;
    void import("@/styles/season.css").catch(() => undefined);
    return () => { delete root.dataset.season; };
  }, [season]);

  return null;
}
