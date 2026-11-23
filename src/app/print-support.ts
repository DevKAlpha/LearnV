import printStylesheet from "@/styles/print.css?url";

/**
 * Printing (Phase 9.6): the print sheet is a media="print" link, so it never blocks the first
 * paint, and every closed <details> opens while the page prints (then closes again), so printed
 * lessons, checklists and drafts are complete.
 */
export function installPrintSupport(doc: Document = document, win: Window = window): void {
  if (!doc.querySelector('link[data-learnv-print]')) {
    const link = doc.createElement("link");
    link.rel = "stylesheet";
    link.media = "print";
    link.href = printStylesheet;
    link.dataset.learnvPrint = "";
    doc.head.append(link);
  }
  win.addEventListener("beforeprint", () => {
    for (const details of doc.querySelectorAll<HTMLDetailsElement>("details:not([open])")) {
      details.open = true;
      details.dataset.printOpened = "";
    }
  });
  win.addEventListener("afterprint", () => {
    for (const details of doc.querySelectorAll<HTMLDetailsElement>("details[data-print-opened]")) {
      details.open = false;
      delete details.dataset.printOpened;
    }
  });
}
