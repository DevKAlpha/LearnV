import { describe, expect, it } from "vitest";
import { DEFAULT_PATH_VIEW, normalizePathView } from "./path-journey";

describe("learning route view preference (story 65)", () => {
  it("defaults to the full route", () => {
    expect(DEFAULT_PATH_VIEW).toEqual({ trimmed: false });
  });
  it("keeps only an explicit trimmed choice", () => {
    expect(normalizePathView({ trimmed: true })).toEqual({ trimmed: true });
    expect(normalizePathView({ trimmed: false })).toEqual({ trimmed: false });
  });
  it.each([null, undefined, "trimmed", 1, [], [true], { trimmed: "yes" }, { trimmed: 1 }, { other: true }])("falls back to the full route for %j", (raw) => {
    expect(normalizePathView(raw)).toEqual(DEFAULT_PATH_VIEW);
  });
});
