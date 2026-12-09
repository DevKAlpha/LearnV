import type { CompanionPose } from "@/domain/models/companion";

/**
 * Story 65: the tulip bookmark waits beside the next activity. Decorative (the step's own label says
 * "Next"), eager because it is tiny, and kept apart from `Companion`, which brings a speech bubble.
 */
export function PathCompanion({ pose, side }: { pose: CompanionPose; side: "left" | "right" }) {
  return <span className="test-path-companion" data-side={side} data-pose={pose} aria-hidden="true">
    <img key={pose} src={`${import.meta.env.BASE_URL}illustrations/companion/${pose}.svg`} width="120" height="160" alt="" decoding="async" draggable="false" />
  </span>;
}
