// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { aimAtLauncher } from "./launch-origin";

const rect = (left: number, top: number, width: number, height: number) =>
  ({ left, top, width, height, right: left + width, bottom: top + height, x: left, y: top, toJSON: () => ({}) }) as DOMRect;

/** A fixed layer at (layerLeft, layerTop) holding a dialog laid out at (offsetLeft, offsetTop) inside it. */
function mount(layerLeft: number, layerTop: number, offsetLeft: number, offsetTop: number) {
  const layer = document.createElement("div");
  const dialog = document.createElement("section");
  layer.append(dialog);
  document.body.append(layer);
  layer.getBoundingClientRect = () => rect(layerLeft, layerTop, 1280, 800);
  Object.defineProperty(dialog, "offsetParent", { configurable: true, get: () => layer });
  Object.defineProperty(dialog, "offsetLeft", { configurable: true, get: () => offsetLeft });
  Object.defineProperty(dialog, "offsetTop", { configurable: true, get: () => offsetTop });
  return dialog;
}

function launcher(box: DOMRect) {
  const button = document.createElement("button");
  button.getBoundingClientRect = () => box;
  return button;
}

afterEach(() => { document.body.replaceChildren(); });

describe("aimAtLauncher", () => {
  it("points the opening at the launcher's centre, in the dialog's own box", () => {
    const dialog = mount(0, 0, 90, 30);
    aimAtLauncher(dialog, launcher(rect(1210, 600, 48, 48)));
    // Centre (1234, 624) minus the dialog's place (90, 30): the origin can sit outside the box.
    expect(dialog.style.getPropertyValue("--launch-origin")).toBe("1144px 594px");
  });

  it("counts the layer's own place on screen", () => {
    const dialog = mount(10, 20, 0, 0);
    aimAtLauncher(dialog, launcher(rect(100, 100, 40, 40)));
    expect(dialog.style.getPropertyValue("--launch-origin")).toBe("110px 100px");
  });

  it("falls back to the CSS default when the launcher is hidden or missing", () => {
    const dialog = mount(0, 0, 0, 0);
    dialog.style.setProperty("--launch-origin", "5px 5px");
    aimAtLauncher(dialog, launcher(rect(0, 0, 0, 0)));
    expect(dialog.style.getPropertyValue("--launch-origin")).toBe("");
    dialog.style.setProperty("--launch-origin", "5px 5px");
    aimAtLauncher(dialog, null);
    expect(dialog.style.getPropertyValue("--launch-origin")).toBe("");
  });

  it("does nothing without a dialog", () => {
    expect(() => aimAtLauncher(null, launcher(rect(0, 0, 10, 10)))).not.toThrow();
  });
});
