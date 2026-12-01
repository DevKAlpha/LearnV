/** Types for pages-paths.mjs (imported by vite.config.ts and the Pages assembly scripts). */
export type PagesBaseOptions = {
  /** True when running in GitHub Actions. */
  actions?: boolean | string;
  repository?: string;
  owner?: string;
  scope?: "full" | "learning-qa" | (string & {});
  /** Explicit VITE_BASE_PATH (an absolute directory path such as "/LearnV/"). */
  override?: string;
};

export function pagesBase(options?: PagesBaseOptions): string;
export function qaRedirectScript(base: string): string;
