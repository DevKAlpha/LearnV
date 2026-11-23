/**
 * Placeholder for content that is still loading: a faint paper card with text lines that holds
 * the space (no jump when the content arrives) while screen readers hear the label once.
 */
export function LoadingSkeleton({ label, lines = 3 }: { label: string; lines?: number }) {
  return (
    <div className="loading-skeleton" role="status">
      <span className="loading-skeleton__label">{label}</span>
      {Array.from({ length: lines }, (_, index) => <i key={index} aria-hidden="true" />)}
    </div>
  );
}
