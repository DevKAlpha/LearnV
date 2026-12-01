import { describe, expect, it } from "vitest";
import { gzipSync } from "node:zlib";
import { inspectStartup } from "./startup-budget.mjs";

const entry = { file: "assets/index.js", isEntry: true, imports: ["shared"], dynamicImports: ["practice"] };
const manifest = { "index.html": entry, shared: { file: "assets/shared.js" }, practice: { file: "assets/practice.js" } };
const js = { "assets/index.js": "export const home = true;", "assets/shared.js": "export const shared = true;" };
function reader(sources = {}) {
  return (file) => {
    if (file.endsWith(".map")) return JSON.stringify({ sources: sources[file] ?? ["../src/home.tsx"] });
    if (!js[file]) throw new Error(`Unexpected read: ${file}`);
    return js[file];
  };
}

describe("startup performance gate", () => {
  it("counts every static import but never reads a lazy question bank", () => {
    const report = inspectStartup(manifest, reader());
    expect(report.files).toEqual(["assets/index.js", "assets/shared.js"]);
    expect(report.bytes).toBe(Object.values(js).reduce((sum, contents) => sum + Buffer.byteLength(contents), 0));
    expect(report.gzip).toBe(Object.values(js).reduce((sum, contents) => sum + gzipSync(contents, { level: 9 }).length, 0));
  });
  it.each(["assets/index.js.map", "assets/shared.js.map"])("rejects a bank in %s", (file) => {
    for (const bank of ["practice-tests", "foundation-practice-tests", "extension-practice-tests", "advanced-practice-tests"])
      for (const prefix of ["", "../src/infrastructure/data/"])
        expect(() => inspectStartup(manifest, reader({ [file]: [`${prefix}${bank}.ts`] }))).toThrow("Question banks leaked");
  });
  it("checks transitive dependencies and Windows-style source paths", () => {
    const graph = { ...manifest, shared: { file: "assets/shared.js", imports: ["deep"] }, deep: { file: "assets/deep.js" } };
    const load = (file) => file === "assets/deep.js" ? "const bank = [];" : file === "assets/deep.js.map"
      ? JSON.stringify({ sources: ["..\\src\\infrastructure\\data\\advanced-practice-tests.ts"] }) : reader()(file);
    expect(() => inspectStartup(graph, load)).toThrow("Question banks leaked");
  });
  it("rejects the development build of React Router", () => {
    const dev = "../node_modules/.pnpm/react-router@7/node_modules/react-router/dist/development/chunk-A.mjs";
    expect(() => inspectStartup(manifest, reader({ "assets/shared.js.map": [dev] }))).toThrow("Development build of React Router");
    expect(() => inspectStartup(manifest, reader({ "assets/shared.js.map": [dev.replace("development", "production")] }))).not.toThrow();
  });
  it("deduplicates shared imports and cycles", () => {
    const graph = { ...manifest, shared: { file: "assets/shared.js", imports: ["index.html", "shared"] } };
    expect(inspectStartup(graph, reader()).files).toHaveLength(2);
  });
  it("fails closed on a missing dependency or source map", () => {
    expect(() => inspectStartup({ "index.html": entry }, reader())).toThrow("Missing static");
    expect(() => inspectStartup(manifest, () => "not-json")).toThrow();
    expect(() => inspectStartup(manifest, (file) => file.endsWith(".map") ? "{}" : "js")).toThrow("Missing source list");
  });
  it("counts the bundler's helper chunks, which have no source map, and nothing else without one", () => {
    const helpers = ["assets/rolldown-runtime-Ab_1.js", "assets/preload-helper-Cd2.js"];
    const graph = { ...manifest, "index.html": { ...entry, imports: ["shared", "runtime", "preload"] }, runtime: { file: helpers[0] }, preload: { file: helpers[1] } };
    const read = (file) => {
      if (helpers.includes(file)) return "var e=Object.create;";
      if (helpers.some((helper) => file === `${helper}.map`)) throw new Error("no map");
      return reader()(file);
    };
    expect(inspectStartup(graph, read).files).toEqual(["assets/index.js", "assets/shared.js", ...helpers]);
    expect(() => inspectStartup({ ...graph, runtime: { file: "assets/other.js" } }, read)).toThrow();
  });
  it("requires exactly one entry", () => {
    expect(() => inspectStartup({}, reader())).toThrow("exactly one");
    expect(() => inspectStartup({ a: entry, b: entry }, reader())).toThrow("exactly one");
  });
  it("enforces both combined byte and compressed transfer budgets, including their boundaries", () => {
    const report = inspectStartup(manifest, reader());
    expect(() => inspectStartup(manifest, reader(), { bytes: report.bytes - 1, gzip: Infinity })).toThrow("budget exceeded");
    expect(() => inspectStartup(manifest, reader(), { bytes: Infinity, gzip: report.gzip - 1 })).toThrow("budget exceeded");
    expect(inspectStartup(manifest, reader(), report)).toEqual(report);
  });
});

describe("startup CSS gate", async () => {
  const { inspectStartupCss } = await import("./startup-budget.mjs");
  const graph = { "index.html": { file: "a.js", isEntry: true, css: ["a.css"], imports: ["s"] }, s: { file: "s.js", css: ["s.css", "a.css"] }, lazy: { file: "l.js", css: ["l.css"] } };
  const css = { "a.css": "body{color:red}", "s.css": ".x{margin:0}" };
  it("counts each entry stylesheet once and ignores lazy CSS", () => {
    const report = inspectStartupCss(graph, (file) => css[file]);
    expect(report.files.sort()).toEqual(["a.css", "s.css"]);
  });
  it("fails when the render-blocking CSS grows past the limit", () => {
    expect(() => inspectStartupCss(graph, (file) => css[file], { bytes: 10, gzip: 10 })).toThrow("Startup CSS budget exceeded");
  });
});
