/**
 * The cursor's animated layer (story 64): a soft halo over interactive elements and a spark on
 * click, drawn beside the real CSS cursor and never instead of it. It is decorative only:
 * aria-hidden, never focusable, `pointer-events: none`, so every click reaches its target.
 * It sleeps without a mouse: a frame is requested only while the pointer moves, and it hides
 * on keyboard use, over text fields and frames, and while the tab is hidden.
 */
export const INTERACTIVE = "a[href], button, [role='button'], [role='tab'], [role='radio'], [role='checkbox'], [role='switch'], summary, label, select, .cursor-pointer";
/** Fields where the caret position matters: the system text cursor stays alone there. */
export const TEXT_FIELD = "input:not([type='button'], [type='submit'], [type='reset'], [type='checkbox'], [type='radio'], [type='range'], [type='color'], [type='file'], [type='image']), textarea, [contenteditable='true'], [contenteditable='']";

export function createCursorLayer(doc: Document = document, win: Window = window): { destroy: () => void } {
  const layer = doc.createElement("div");
  layer.className = "cursor-layer";
  layer.setAttribute("aria-hidden", "true");
  layer.dataset.visible = "false";
  layer.dataset.halo = "false";
  const halo = doc.createElement("span");
  halo.className = "cursor-layer__halo";
  layer.append(halo);
  doc.body.append(layer);

  let x = 0;
  let y = 0;
  let frame = 0;
  const hide = () => { layer.dataset.visible = "false"; layer.dataset.halo = "false"; };
  const draw = () => {
    frame = 0;
    layer.style.transform = `translate3d(${x}px, ${y}px, 0)`;
  };

  const move = (event: PointerEvent) => {
    if (event.pointerType !== "mouse") { hide(); return; }
    x = event.clientX;
    y = event.clientY;
    const target = event.target instanceof Element ? event.target : null;
    if (!target || target.closest(TEXT_FIELD) || target.tagName === "IFRAME") { hide(); return; }
    layer.dataset.visible = "true";
    layer.dataset.halo = String(Boolean(target.closest(INTERACTIVE)) && !target.closest(":disabled, [aria-disabled='true']"));
    if (!frame) frame = win.requestAnimationFrame(draw);
  };
  const spark = (event: PointerEvent) => {
    if (event.pointerType !== "mouse" || layer.dataset.visible !== "true") return;
    const dot = doc.createElement("span");
    dot.className = "cursor-spark";
    dot.setAttribute("aria-hidden", "true");
    dot.style.left = `${event.clientX}px`;
    dot.style.top = `${event.clientY}px`;
    doc.body.append(dot);
    win.setTimeout(() => dot.remove(), 450);
  };
  const leave = (event: MouseEvent) => { if (!event.relatedTarget || (event.relatedTarget as Element).tagName === "IFRAME") hide(); };
  const visibility = () => { if (doc.visibilityState === "hidden") hide(); };

  doc.addEventListener("pointermove", move, { passive: true });
  doc.addEventListener("pointerdown", spark, { passive: true });
  doc.addEventListener("keydown", hide);
  doc.addEventListener("mouseout", leave);
  doc.addEventListener("visibilitychange", visibility);

  return {
    destroy() {
      if (frame) win.cancelAnimationFrame(frame);
      doc.removeEventListener("pointermove", move);
      doc.removeEventListener("pointerdown", spark);
      doc.removeEventListener("keydown", hide);
      doc.removeEventListener("mouseout", leave);
      doc.removeEventListener("visibilitychange", visibility);
      layer.remove();
      for (const dot of doc.querySelectorAll(".cursor-spark")) dot.remove();
    },
  };
}
