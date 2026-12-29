/**
 * Aims a floating tool's opening animation at the button that opened it, so the dialog grows out of
 * that button (tool-open.css reads `--launch-origin` as its transform origin). offsetLeft/offsetTop
 * ignore transforms, so the measure holds with the first keyframe already applied; the dialog's offset
 * parent is its fixed layer, which never moves. A hidden launcher (the tools folded on a phone, or a
 * tool opened from another screen) leaves the CSS default instead of aiming at the corner.
 */
export function aimAtLauncher(dialog: HTMLElement | null, launcher: HTMLElement | null) {
  if (!dialog) return;
  const button = launcher?.getBoundingClientRect();
  if (!button || (button.width === 0 && button.height === 0)) {
    dialog.style.removeProperty("--launch-origin");
    return;
  }
  const layer = dialog.offsetParent?.getBoundingClientRect() ?? { left: 0, top: 0 };
  const x = button.left + button.width / 2 - layer.left - dialog.offsetLeft;
  const y = button.top + button.height / 2 - layer.top - dialog.offsetTop;
  dialog.style.setProperty("--launch-origin", `${Math.round(x)}px ${Math.round(y)}px`);
}
