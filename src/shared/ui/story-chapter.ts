import { isLearningQa } from "@/application/qa/qa-learning-scope";

/**
 * The chapter a route belongs to in the storybook: the number on the folio's seal at the top of
 * the page and at its foot. Null where the storybook steps back (exercises, the written simulator).
 */
export function storyChapter(pathname: string): number | null {
  if (pathname.startsWith("/tests/") || pathname === "/study/written-simulator") return null;
  if (pathname === "/") return 1;
  if (pathname === "/gks") return 2;
  if (pathname.startsWith("/study")) return isLearningQa ? 2 : 3;
  return pathname === "/checklist" ? 4 : 5;
}

/** A chapter number as the storybook prints it: two digits. */
export const storyNumber = (chapter: number) => String(chapter).padStart(2, "0");
