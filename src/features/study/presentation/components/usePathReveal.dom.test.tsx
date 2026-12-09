// @vitest-environment jsdom
import { cleanup, render } from "@testing-library/react";
import { useRef } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { RICH_MOTION_QUERY } from "@/shared/ui/motion-preferences";
import { usePathReveal } from "./usePathReveal";

type Callback = (entries: Partial<IntersectionObserverEntry>[]) => void;
let observers: { callback: Callback; observed: Set<Element>; disconnected: boolean }[] = [];
let listeners: ((event: { matches: boolean }) => void)[] = [];

function stubMotion(matches: boolean) {
  listeners = [];
  window.matchMedia = vi.fn((query: string) => ({
    matches: query === RICH_MOTION_QUERY ? matches : false,
    addEventListener: (_: string, listener: (event: { matches: boolean }) => void) => listeners.push(listener),
    removeEventListener: (_: string, listener: (event: { matches: boolean }) => void) => { listeners = listeners.filter((item) => item !== listener); },
  })) as unknown as typeof window.matchMedia;
}

class FakeObserver {
  record: (typeof observers)[number];
  constructor(callback: Callback) {
    this.record = { callback, observed: new Set(), disconnected: false };
    observers.push(this.record);
  }
  observe(target: Element) { this.record.observed.add(target); }
  unobserve(target: Element) { this.record.observed.delete(target); }
  disconnect() { this.record.disconnected = true; this.record.observed.clear(); }
}

function Route({ ids }: { ids: string[] }) {
  const ref = useRef<HTMLOListElement>(null);
  usePathReveal(ref, ids.join(" "));
  return <ol className="test-map" ref={ref}>{ids.map((id) => <li key={id} id={id}>{id}</li>)}</ol>;
}
const map = () => document.querySelector<HTMLElement>(".test-map")!;
const step = (id: string) => document.getElementById(id)!;
const enter = (...ids: string[]) => observers.at(-1)!.callback(ids.map((id, index) => ({ target: step(id), isIntersecting: true, boundingClientRect: { top: 400 - index * 100 } as DOMRectReadOnly })));

beforeEach(() => {
  observers = [];
  vi.stubGlobal("IntersectionObserver", FakeObserver);
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

describe("route reveal (story 65)", () => {
  it("leaves the route still with reduced motion: no data-motion and no observer", () => {
    stubMotion(false);
    render(<Route ids={["a", "b", "c"]} />);
    expect(map().hasAttribute("data-motion")).toBe(false);
    expect(observers).toHaveLength(0);
  });

  it("marks steps once as they enter, top first, with a capped stagger", () => {
    stubMotion(true);
    render(<Route ids={["a", "b", "c"]} />);
    expect(map().hasAttribute("data-motion")).toBe(true);
    expect(observers.at(-1)!.observed.size).toBe(3);
    enter("a", "b");
    // "b" reports a higher top, so it is first in the stagger.
    expect(step("b").style.getPropertyValue("--seen-delay")).toBe("0ms");
    expect(step("a").style.getPropertyValue("--seen-delay")).toBe("70ms");
    expect(step("a").hasAttribute("data-seen") && step("b").hasAttribute("data-seen")).toBe(true);
    expect(step("c").hasAttribute("data-seen")).toBe(false);
    expect([...observers.at(-1)!.observed].map((item) => item.id)).toEqual(["c"]);
  });

  it("observes only new steps after a re-render and keeps seen ones still", () => {
    stubMotion(true);
    const { rerender } = render(<Route ids={["a", "b"]} />);
    enter("a");
    rerender(<Route ids={["a", "b", "c"]} />);
    expect(map().hasAttribute("data-motion")).toBe(true);
    expect(step("a").hasAttribute("data-seen")).toBe(true);
    expect([...observers.at(-1)!.observed].map((item) => item.id).sort()).toEqual(["b", "c"]);
  });

  it("shows the whole route when motion is turned off or the page is printed", () => {
    stubMotion(true);
    render(<Route ids={["a", "b"]} />);
    listeners.forEach((listener) => listener({ matches: false }));
    expect(map().hasAttribute("data-motion")).toBe(false);
    expect(observers.at(-1)!.disconnected).toBe(true);
    cleanup();
    stubMotion(true);
    render(<Route ids={["a", "b"]} />);
    window.dispatchEvent(new Event("beforeprint"));
    expect(map().hasAttribute("data-motion")).toBe(false);
  });
});
