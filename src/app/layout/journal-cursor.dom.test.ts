// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { startJournalCursor } from "./journal-cursor";

type Listener = () => void;

/** A window whose media queries the test controls: `fine` for a mouse, `reduced` for reduced motion. */
function fakeWindow(state: { fine: boolean; reduced: boolean }) {
  const listeners = new Set<Listener>();
  const matches = (query: string) => (query.includes("pointer: fine") ? state.fine : query.includes("reduced-motion") ? state.reduced : false);
  const win = {
    matchMedia: (query: string) => ({
      get matches() { return matches(query); },
      addEventListener: (_: string, listener: Listener) => listeners.add(listener),
      removeEventListener: (_: string, listener: Listener) => listeners.delete(listener),
    }),
  } as unknown as Window;
  return { win, change: () => { for (const listener of [...listeners]) listener(); }, listeners };
}

afterEach(() => { document.body.innerHTML = ""; delete document.documentElement.dataset.cursor; });

describe("starting the journal cursor on arrival (story 64)", () => {
  it("turns it on with a mouse, without waiting for idle, and leaves no trace when stopped", async () => {
    const { win, listeners } = fakeWindow({ fine: true, reduced: false });
    const stop = startJournalCursor(win);
    await vi.waitFor(() => expect(document.documentElement.dataset.cursor).toBe("on"));
    expect(document.querySelector(".cursor-layer")).not.toBeNull();
    stop();
    expect(document.documentElement.dataset.cursor).toBeUndefined();
    expect(listeners.size).toBe(0);
  });

  it("keeps it still under reduced motion and follows the media when they change", async () => {
    const state = { fine: false, reduced: true };
    const { win, change } = fakeWindow(state);
    const stop = startJournalCursor(win);
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(document.documentElement.dataset.cursor).toBeUndefined();
    // A mouse is plugged in: the cursor starts, still.
    state.fine = true;
    change();
    await vi.waitFor(() => expect(document.documentElement.dataset.cursor).toBe("on"));
    expect(document.querySelector(".cursor-layer")).toBeNull();
    // Reduced motion turned off: the animated layer joins.
    state.reduced = false;
    change();
    await vi.waitFor(() => expect(document.querySelector(".cursor-layer")).not.toBeNull());
    stop();
    expect(document.documentElement.dataset.cursor).toBeUndefined();
  });
});
