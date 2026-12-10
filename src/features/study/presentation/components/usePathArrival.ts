import { useEffect, type RefObject } from "react";
import type { PathArrival } from "@/domain/models/path-journey";

/** About when the hop, the walked road and the sparks have finished. */
export const PATH_ARRIVAL_MS = 2600;
const ARC = 28;
const TILT = -6;

/** Layout position of an element inside the map, ignoring transforms (a step may still be settling). */
function offsetWithin(element: HTMLElement, root: HTMLElement) {
  let x = element.offsetWidth / 2;
  let y = element.offsetHeight / 2;
  for (let node: HTMLElement | null = element; node && node !== root; node = node.offsetParent as HTMLElement | null) {
    x += node.offsetLeft;
    y += node.offsetTop;
    if (!root.contains(node.offsetParent)) break;
  }
  return { x, y };
}

/**
 * Story 65: after a pass, brings the new activity into view and, when celebrations are allowed,
 * hops the companion there from the rings it left behind (Web Animations, transform only). The hop
 * is cancelled on unmount; its `finished` promise is never used, so a cancel cannot reject loudly.
 */
export function usePathArrival(mapRef: RefObject<HTMLElement | null>, arrival: PathArrival | null, stageIds: readonly string[], celebrate: boolean, onDone: () => void) {
  useEffect(() => {
    if (!arrival) return;
    let animation: Animation | undefined;
    // After the route change has restored the top of the page.
    const frame = requestAnimationFrame(() => {
      const map = mapRef.current;
      const target = map?.querySelector<HTMLElement>(`#path-${stageIds[arrival.focus]}`);
      if (!map || !target) return;
      // The activity itself, not its whole row, so the step left behind stays in view above it.
      (target.querySelector<HTMLElement>(".test-map-node") ?? target).scrollIntoView({ block: "center", behavior: "auto" });
      const companion = target.querySelector<HTMLElement>(".test-path-companion");
      if (!celebrate || !companion || typeof companion.animate !== "function") return;
      const ringOf = (index: number) => map.querySelector<HTMLElement>(`#path-${stageIds[index]} .test-node-ring`);
      const end = ringOf(arrival.to);
      if (!end) return;
      const home = offsetWithin(end, map);
      const points = Array.from({ length: arrival.travel }, (_, offset) => ringOf(arrival.from + offset))
        .filter((ring): ring is HTMLElement => Boolean(ring))
        .map((ring) => { const at = offsetWithin(ring, map); return { x: at.x - home.x, y: at.y - home.y }; });
      points.push({ x: 0, y: 0 });
      const start = points.length > 1 ? points[0]! : { x: 0, y: 0 };
      const keyframes: Keyframe[] = [{ transform: `translate(${start.x}px, ${start.y}px)`, easing: "ease-out" }];
      const hops = points.length > 1 ? points.slice(1) : [{ x: 0, y: 0 }];
      let previous = start;
      for (const point of hops) {
        keyframes.push({ transform: `translate(${(previous.x + point.x) / 2}px, ${(previous.y + point.y) / 2 - ARC}px) rotate(${TILT}deg)`, easing: "ease-in" });
        keyframes.push({ transform: point.x === 0 && point.y === 0 ? "none" : `translate(${point.x}px, ${point.y}px)`, easing: "ease-out" });
        previous = point;
      }
      animation = companion.animate(keyframes, { duration: Math.min(700 + 250 * arrival.travel, 1450), delay: 250, fill: "backwards" });
    });
    const done = window.setTimeout(onDone, PATH_ARRIVAL_MS);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(done);
      animation?.cancel();
    };
    // The journey is planned once per mount; later renders must not replay it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [arrival]);
}
