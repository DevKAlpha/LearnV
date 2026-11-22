// Regenerates the static brand files from the single tulip source (src/shared/ui/brand-tulip.ts):
// public/favicon.svg and the PWA / Apple touch PNGs, rasterised with Playwright's Chromium.
// Run after changing the tulip: `node scripts/brand-icons.mjs` (Node 24 strips the .ts types).
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";
import { appIconSvg, faviconSvg } from "../src/shared/ui/brand-tulip.ts";

const pub = new URL("../public/", import.meta.url);

writeFileSync(new URL("favicon.svg", pub), `${faviconSvg()}\n`);

const targets = [
  { file: "icons/icon-192.png", size: 192, purpose: "any" },
  { file: "icons/icon-512.png", size: 512, purpose: "any" },
  // Launchers crop maskable icons to any shape; iOS rounds the touch icon itself and paints
  // transparent corners black, so both get the full-bleed canvas.
  { file: "icons/maskable-512.png", size: 512, purpose: "maskable" },
  { file: "icons/apple-touch-icon.png", size: 180, purpose: "maskable" },
];

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ deviceScaleFactor: 1 });
  for (const { file, size, purpose } of targets) {
    await page.setViewportSize({ width: size, height: size });
    const svg = appIconSvg(purpose).replace("<svg ", `<svg width="${size}" height="${size}" `);
    await page.setContent(`<!doctype html><style>html,body{margin:0;background:transparent}svg{display:block}</style>${svg}`);
    await page.locator("svg").screenshot({ path: fileURLToPath(new URL(file, pub)), omitBackground: purpose === "any" });
    console.log(`${file} ${size}×${size} (${purpose})`);
  }
} finally {
  await browser.close();
}
