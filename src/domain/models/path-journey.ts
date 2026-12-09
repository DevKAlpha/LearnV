/**
 * The learning route (Story 65). Pure: how the route is shown, kept apart from `language-path.ts`
 * because that module is part of the startup chunk and this one only serves the lazy route page.
 */

/** Full shows every activity of the skill; trimmed shows the steps around the next activity. */
export type PathView = "full" | "trimmed";

/** Device preference, one for every route: the learner trims or opens the route themselves. */
export type PathViewPreference = { trimmed: boolean };

export const DEFAULT_PATH_VIEW: PathViewPreference = { trimmed: false };

export function normalizePathView(raw: unknown): PathViewPreference {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return DEFAULT_PATH_VIEW;
  return (raw as { trimmed?: unknown }).trimmed === true ? { trimmed: true } : DEFAULT_PATH_VIEW;
}
