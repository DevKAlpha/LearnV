import { loadEnv } from "vite";
import { configDefaults, defineConfig } from "vitest/config";
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { createRequire } from "node:module";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath, URL } from "node:url";
import { pagesBase } from "./scripts/pages-paths.mjs";
import { loaderTulipSvg } from "./src/shared/ui/brand-tulip.ts";

/** react-router's production ESM entry, found next to the development one that `exports` resolves. */
function reactRouterProduction() {
  const fromRouterDom = createRequire(createRequire(import.meta.url).resolve("react-router-dom"));
  const development = fromRouterDom.resolve("react-router");
  const production = development.replace(/([\\/])development[\\/]index\.m?js$/, "$1production$1index.mjs");
  if (production === development || !existsSync(production)) throw new Error(`react-router production build not found next to ${development}`);
  return production;
}

export default defineConfig(({ mode, command }) => {
  const env = loadEnv(mode, process.cwd(), "VITE_");
  let branch = process.env.GITHUB_HEAD_REF || process.env.GITHUB_REF_NAME;
  if (!branch) {
    try { branch = execFileSync("git", ["branch", "--show-current"], { encoding: "utf8" }).trim(); }
    catch { /* An exported source archive defaults to the full app. */ }
  }
  const scope = process.env.VITE_APP_SCOPE || env.VITE_APP_SCOPE || (mode === "full" ? "full" : mode === "qa" || branch === "qa" ? "learning-qa" : "full");
  if (scope !== "full" && scope !== "learning-qa") throw new Error(`Invalid VITE_APP_SCOPE: ${scope}`);
  const base = pagesBase({ actions: process.env.GITHUB_ACTIONS, repository: process.env.GITHUB_REPOSITORY, owner: process.env.GITHUB_REPOSITORY_OWNER, scope, override: process.env.VITE_BASE_PATH || env.VITE_BASE_PATH });
  // `pnpm api:dev` listens here; dev and preview servers forward /api like Nginx does.
  const syncApi = process.env.VITE_SYNC_API || env.VITE_SYNC_API;
  const apiProxy = syncApi ? { "/api": { target: process.env.API_PROXY_TARGET || "http://localhost:3001", changeOrigin: false } } : undefined;
  let revision = "local";
  try { revision = execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim(); } catch { /* Source archive. */ }
  return {
    define: { "import.meta.env.VITE_APP_SCOPE": JSON.stringify(scope), "import.meta.env.VITE_BUILD_SHA": JSON.stringify(revision) },
    plugins: [react(), tailwindcss(), {
      // The boot loader draws the same tulip as BrandMark: one source in src/shared/ui/brand-tulip.ts.
      name: "learnv-brand-tulip",
      transformIndexHtml(html) {
        const marker = /<!-- learnv:tulip[^>]*-->/;
        if (!marker.test(html)) throw new Error("index.html lost the <!-- learnv:tulip --> loader marker");
        return html.replace(marker, loaderTulipSvg());
      },
    }, {
      // Fonts start with the HTML instead of after the JS:
      // - Manrope's Latin subset paints almost every first screen, so it is preloaded;
      // - Noto Sans KR's stylesheet (lazy, see src/app/korean-font.ts) is linked at once when the
      //   page is Korean (Korean interface or a Korean practice route), before the app boots.
      name: "learnv-early-fonts",
      apply: "build",
      transformIndexHtml(_html, context) {
        const bundle = context.bundle ?? {};
        const latin = Object.keys(bundle).find((file) => /manrope-latin-wght-normal-[\w-]+\.woff2$/.test(file));
        // A dynamically imported stylesheet becomes its own CSS asset; find it by its source file.
        const korean = Object.entries(bundle).find(([, output]) => output.type === "asset"
          && output.originalFileNames.some((name) => name.includes("noto-sans-kr") && name.endsWith("wght.css")))?.[0];
        // Same routes as isKoreanRoute() in src/app/korean-font.ts.
        const routes = String.raw`/\/(?:tests\/ko|study\/korean|study\/hangul)(?:\/|$)/`;
        return [
          ...(latin ? [{ tag: "link", attrs: { rel: "preload", href: `${base}${latin}`, as: "font", type: "font/woff2", crossorigin: "" }, injectTo: "head" as const }] : []),
          ...(korean ? [{ tag: "script", children: `(()=>{if(document.documentElement.lang==="ko"||${routes}.test(location.pathname)){const l=document.createElement("link");l.rel="stylesheet";l.href=${JSON.stringify(`${base}${korean}`)};document.head.appendChild(l)}})()`, injectTo: "body" as const }] : []),
        ];
      },
    }, {
      name: "learnv-deployment-identity",
      transformIndexHtml(html) {
        return { html: scope === "learning-qa" ? html.replace("<title>LearnV", "<title>QA · LearnV") : html, tags: [
          { tag: "meta", attrs: { name: "learnv-scope", content: scope }, injectTo: "head" },
          { tag: "meta", attrs: { name: "learnv-base", content: base }, injectTo: "head" },
          { tag: "meta", attrs: { name: "learnv-revision", content: revision }, injectTo: "head" },
        ] };
      },
    }],
    base,
    server: { proxy: apiProxy },
    preview: { proxy: apiProxy },
    test: { exclude: [...configDefaults.exclude, ".qa-source/**", "dist-qa-pages-validation/**", "e2e/**"] },
    resolve: {
      alias: [
        { find: "@", replacement: fileURLToPath(new URL("./src", import.meta.url)) },
        // React Router 7 publishes dist/production (dev warnings compiled out) but its `exports`
        // only point at dist/development. Production builds take the production files.
        ...(command === "build" ? [{ find: /^react-router$/, replacement: reactRouterProduction() }] : []),
      ],
    },
    build: {
      manifest: true,
      target: "es2022",
      cssCodeSplit: true,
      // Hidden maps feed the startup budget check, then scripts/strip-sourcemaps.mjs removes them.
      sourcemap: "hidden",
      rolldownOptions: {
        output: {
          codeSplitting: {
            groups: [{
              // Small startup modules that lazy screens also import. Left alone, Rolldown gives each
              // set of importers its own static chunk (eleven requests of 0.1–7 KB before the first
              // paint); together they are one.
              name: "startup-shared",
              test: /[\\/]src[\\/](?:infrastructure[\\/](?:config[\\/]app-scope|events[\\/]learnv-events|storage[\\/]local-store|data[\\/](?:practice-test-metadata|learning-error-log|placement-store))|domain[\\/]models[\\/](?:learning-journey|language-test|language-path|placement)|application[\\/]controllers[\\/](?:learningJourneyEvents|useLocalStore))\.ts$/,
            }],
          },
        },
      },
    },
  };
});
