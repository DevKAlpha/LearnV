import { describe, expect, it } from "vitest";
import { cacheVersion, selectFromManifest, selectPrecache, serviceWorkerSource } from "./build-sw.mjs";

describe("service worker build", () => {
  it("precaches the shell, every chunk, the manifest and the icons, but not fonts or art", () => {
    const files = ["index.html", "404.html", "sw.js", "manifest.webmanifest", "favicon.svg", "icons/icon-192.png", "assets/index-a1.js", "assets/ReviewPage-b2.js", "assets/app-c3.css", "assets/noto-kr-0.woff2", "illustrations/storybook/seoul.svg", "data/gks-radar.json"];
    expect(selectPrecache(files)).toEqual(["assets/ReviewPage-b2.js", "assets/app-c3.css", "assets/index-a1.js", "favicon.svg", "icons/icon-192.png", "index.html", "manifest.webmanifest"]);
  });

  it("precaches the entry and the core screens with their imports, not optional screens", () => {
    const manifest = {
      "index.html": { file: "assets/index-a1.js", isEntry: true, css: ["assets/index-a1.css"], imports: ["_shared"], dynamicImports: ["src/ReviewPage.tsx", "src/WrittenSimulatorPage.tsx", "src/en.ts"] },
      _shared: { file: "assets/shared-b2.js" },
      "src/ReviewPage.tsx": { file: "assets/ReviewPage-c3.js", name: "ReviewPage", imports: ["_deck"], dynamicImports: ["src/AccountSyncPanel.tsx"] },
      _deck: { file: "assets/review-deck-d4.js", css: ["assets/deck-d4.css"] },
      "src/WrittenSimulatorPage.tsx": { file: "assets/WrittenSimulatorPage-e5.js", name: "WrittenSimulatorPage" },
      "src/en.ts": { file: "assets/en-f6.js", name: "en" },
      "src/AccountSyncPanel.tsx": { file: "assets/AccountSyncPanel-g7.js", name: "AccountSyncPanel" },
    };
    expect(selectFromManifest(manifest)).toEqual(["assets/ReviewPage-c3.js", "assets/deck-d4.css", "assets/index-a1.css", "assets/index-a1.js", "assets/review-deck-d4.js", "assets/shared-b2.js"]);
  });

  it("precaches every per-stage exercise bank a core screen can load, for offline practice", () => {
    const manifest = {
      "index.html": { file: "assets/index-a1.js", isEntry: true, dynamicImports: ["src/CycleSessionPage.tsx"] },
      "src/CycleSessionPage.tsx": { file: "assets/CycleSessionPage-b2.js", name: "CycleSessionPage", dynamicImports: ["src/infrastructure/data/exercises/en/reading-01.ts", "src/infrastructure/data/exercises/ko/grammar-12.ts", "src/MissionPage.tsx"] },
      "src/infrastructure/data/exercises/en/reading-01.ts": { file: "assets/reading-01-c3.js", name: "reading-01", imports: ["_build"] },
      "src/infrastructure/data/exercises/ko/grammar-12.ts": { file: "assets/grammar-12-d4.js", name: "grammar-12", imports: ["_build"] },
      _build: { file: "assets/build-e5.js" },
      "src/MissionPage.tsx": { file: "assets/MissionPage-f6.js", name: "MissionPage" },
    };
    expect(selectFromManifest(manifest)).toEqual(["assets/CycleSessionPage-b2.js", "assets/build-e5.js", "assets/grammar-12-d4.js", "assets/index-a1.js", "assets/reading-01-c3.js"]);
  });

  it("changes the cache version when any precached file changes", () => {
    const a = cacheVersion([{ path: "index.html", content: Buffer.from("v1") }]);
    expect(cacheVersion([{ path: "index.html", content: Buffer.from("v1") }])).toBe(a);
    expect(cacheVersion([{ path: "index.html", content: Buffer.from("v2") }])).not.toBe(a);
  });

  it("writes a worker that only handles same-scope GET requests", () => {
    const source = serviceWorkerSource({ version: "abc", precache: ["index.html"] });
    expect(source).toContain('const VERSION = "abc";');
    expect(source).toContain('const PRECACHE = ["index.html"];');
    expect(source).toContain('if (request.method !== "GET") return;');
    // Story 67: byte ranges (media elements) go to the network; only whole responses are cached.
    expect(source).toContain('if (request.headers.has("range")) return;');
    expect(source).toContain("response.status === 200");
    expect(source).toContain("url.pathname.startsWith(scope.pathname)");
    expect(source).toContain('url.pathname.startsWith(scope.pathname + "qa/")');
    expect(source).toContain('url.pathname.startsWith("/api/")');
    expect(() => new Function(source)).not.toThrow();
  });

  it("opens the screen a notification names, only inside the app's scope (story 80)", async () => {
    const source = serviceWorkerSource({ version: "abc", precache: ["index.html"] });
    const handlers = {};
    const opened = [];
    const navigated = [];
    let windows = [];
    const self = {
      registration: { scope: "https://example.org/LearnV/" },
      addEventListener: (type, handler) => { handlers[type] = handler; },
      clients: {
        matchAll: async () => windows,
        openWindow: async (href) => { opened.push(href); return null; },
      },
    };
    new Function("self", "caches", "fetch", source)(self, {}, () => Promise.reject(new Error("offline")));
    const click = async (data) => {
      let pending;
      handlers.notificationclick({ notification: { data, close() {} }, waitUntil: (promise) => { pending = promise; } });
      await pending;
    };

    await click({ path: "gks#certification-notices" });
    await click({ path: "https://evil.example/" });
    await click({ path: "//evil.example/" });
    await click({ path: "../outside" });
    await click(undefined);
    expect(opened).toEqual([
      "https://example.org/LearnV/gks#certification-notices",
      "https://example.org/LearnV/",
      "https://example.org/LearnV/",
      "https://example.org/LearnV/",
      "https://example.org/LearnV/",
    ]);

    const open = { url: "https://example.org/LearnV/path", focus: async () => open, navigate: async (href) => { navigated.push(href); return open; } };
    windows = [open];
    await click({ path: "gks" });
    await click(undefined);
    expect(navigated).toEqual(["https://example.org/LearnV/gks"]);
  });
});
