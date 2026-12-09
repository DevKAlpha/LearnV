// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { scopedStorageKey } from "@/infrastructure/config/app-scope";
import { readPathSnapshot, writePathSnapshot } from "./path-journey-session";

const KEY = scopedStorageKey("learnv-path-seen-v1");

beforeEach(() => sessionStorage.clear());
afterEach(() => vi.restoreAllMocks());

describe("route snapshots for the companion's journey (story 65)", () => {
  it("remembers one snapshot per route in this tab", () => {
    writePathSnapshot("en:foundation:reading", "ppol");
    writePathSnapshot("ko:advanced:grammar", "oll");
    expect(readPathSnapshot("en:foundation:reading")).toBe("ppol");
    expect(readPathSnapshot("ko:advanced:grammar")).toBe("oll");
    expect(readPathSnapshot("en:foundation:writing")).toBeNull();
    expect(localStorage.length).toBe(0);
  });

  it("keeps an earlier snapshot when asked to write only a missing one", () => {
    writePathSnapshot("en:foundation:reading", "pol");
    writePathSnapshot("en:foundation:reading", "ppo", { onlyIfMissing: true });
    expect(readPathSnapshot("en:foundation:reading")).toBe("pol");
    writePathSnapshot("en:foundation:reading", "ppo");
    expect(readPathSnapshot("en:foundation:reading")).toBe("ppo");
  });

  it("ignores malformed values and storage failures", () => {
    writePathSnapshot("en:foundation:reading", "pxq");
    writePathSnapshot("bad journey", "pol");
    expect(sessionStorage.length).toBe(0);
    sessionStorage.setItem(KEY, "{not json");
    expect(readPathSnapshot("en:foundation:reading")).toBeNull();
    sessionStorage.setItem(KEY, JSON.stringify({ "en:foundation:reading": "pxq", "en:foundation:grammar": "po", "<script>": "p" }));
    expect(readPathSnapshot("en:foundation:reading")).toBeNull();
    expect(readPathSnapshot("en:foundation:grammar")).toBe("po");
    expect(readPathSnapshot("<script>")).toBeNull();
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => { throw new Error("blocked"); });
    expect(readPathSnapshot("en:foundation:reading")).toBeNull();
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("full"); });
    expect(() => writePathSnapshot("en:foundation:reading", "pol")).not.toThrow();
  });
});
