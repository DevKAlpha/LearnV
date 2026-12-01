// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from "vitest";
import { installPrintSupport } from "./print-support";

beforeEach(() => { document.head.innerHTML = ""; document.body.innerHTML = ""; });

describe("print support", () => {
  it("adds one print-only stylesheet", () => {
    installPrintSupport();
    installPrintSupport();
    const links = document.querySelectorAll<HTMLLinkElement>("link[data-learnv-print]");
    expect(links).toHaveLength(1);
    expect(links[0]!.media).toBe("print");
    expect(links[0]!.rel).toBe("stylesheet");
  });

  it("opens closed sections while printing and restores them afterwards", () => {
    document.body.innerHTML = `<details id="closed"><summary>A</summary><p>a</p></details><details id="open" open><summary>B</summary><p>b</p></details>`;
    installPrintSupport();
    window.dispatchEvent(new Event("beforeprint"));
    expect((document.getElementById("closed") as HTMLDetailsElement).open).toBe(true);
    window.dispatchEvent(new Event("afterprint"));
    expect((document.getElementById("closed") as HTMLDetailsElement).open).toBe(false);
    expect((document.getElementById("open") as HTMLDetailsElement).open).toBe(true);
  });
});
