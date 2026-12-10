import type { TestLanguage } from "@/domain/models/language-test";

/**
 * Story 66: one original scene per language beside the route's title (English: clock tower, tea and a
 * phone box; Korean: hanok, lanterns, Namsan and a moon jar). Decorative, in its own grid cell so it
 * never sits behind text, and eager because it is above the fold.
 */
export function PathHeaderArt({ language }: { language: TestLanguage }) {
  return <img className="test-path-header-art" src={`${import.meta.env.BASE_URL}illustrations/path-header/${language}.svg`} width="320" height="200" decoding="async" alt="" aria-hidden="true" draggable="false" />;
}
