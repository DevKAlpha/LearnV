// @vitest-environment jsdom
import { act, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { I18nProvider } from "@/application/i18n/I18nContext";
import { FloatingTools } from "./FloatingTools";

function setup() {
  render(<I18nProvider><FloatingTools><button type="button">Biblioteca</button></FloatingTools></I18nProvider>);
  return screen.getByRole("button", { name: /herramientas/i });
}

beforeEach(() => { localStorage.clear(); localStorage.setItem("learnv-locale-v1", "es"); document.body.innerHTML = ""; });

describe("FloatingTools", () => {
  it("opens and closes the group with its toggle", () => {
    const toggle = setup();
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    expect(toggle.getAttribute("aria-controls")).toBe(screen.getByRole("group").id);
    fireEvent.click(toggle);
    expect(toggle.getAttribute("aria-expanded")).toBe("true");
    expect(document.querySelector(".learning-floating-tools")?.getAttribute("data-open")).toBe("true");
    fireEvent.click(toggle);
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
  });

  it("closes on Escape and on a tap outside, but not while a tool's dialog is open", () => {
    const toggle = setup();
    fireEvent.click(toggle);
    act(() => { document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" })); });
    expect(toggle.getAttribute("aria-expanded")).toBe("false");

    fireEvent.click(toggle);
    const dialog = document.createElement("div");
    dialog.setAttribute("role", "dialog");
    dialog.setAttribute("aria-modal", "true");
    document.body.append(dialog);
    act(() => { dialog.dispatchEvent(new Event("pointerdown", { bubbles: true })); });
    expect(toggle.getAttribute("aria-expanded")).toBe("true");

    dialog.remove();
    act(() => { document.body.dispatchEvent(new Event("pointerdown", { bubbles: true })); });
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
  });
});
