import "@/styles/companion.css";
import type { CompanionPose } from "@/domain/models/companion";

/**
 * The tulip-bookmark companion (Phase 10.6) and its message. The drawing is decorative: the
 * message carries the meaning. Each pose is its own small SVG, keyed so a new pose pops in once.
 */
export function Companion({ pose, message, size = "md" }: { pose: CompanionPose; message: string; size?: "sm" | "md" }) {
  return (
    <div className={`companion companion--${size}`} data-companion={pose}>
      <img key={pose} src={`${import.meta.env.BASE_URL}illustrations/companion/${pose}.svg`} width={120} height={160} alt="" aria-hidden="true" decoding="async" />
      <p className="companion__bubble">{message}</p>
    </div>
  );
}
