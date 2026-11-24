import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { useI18n } from "@/application/i18n/I18nContext";
import { AppIcon } from "@/shared/ui/AppIcon";

/**
 * Board, library and interview launchers. On small or short screens (see learning-floating-tools.css)
 * they fold behind one toggle so they never cover a heading or the main action; elsewhere the toggle
 * is hidden and the launchers keep their usual stack.
 */
export function FloatingTools({ children }: { children: ReactNode }) {
  const { copy } = useI18n();
  const text = { tools: copy.common.tools, open: copy.common.showTools, close: copy.common.hideTools };
  const [open, setOpen] = useState(false);
  const id = useId();
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      // A dialog opened from a tool handles its own Escape first.
      if (event.key === "Escape" && !document.querySelector("[role=dialog][aria-modal=true]")) setOpen(false);
    };
    const onPointer = (event: PointerEvent) => {
      if (document.querySelector("[role=dialog][aria-modal=true]")) return;
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  return (
    // A labelled landmark, so every part of the page sits in one (axe "region", Phase 9.7).
    <aside ref={root} className="learning-floating-tools" aria-label={text.tools} data-open={open ? "true" : undefined}>
      <div className="floating-tools-items" id={id} role="group">{children}</div>
      <button type="button" className="floating-tools-toggle" aria-expanded={open} aria-controls={id} aria-label={open ? text.close : text.open} title={open ? text.close : text.open} onClick={() => setOpen((value) => !value)}>
        <AppIcon name={open ? "close" : "sparkle"} />
      </button>
    </aside>
  );
}
