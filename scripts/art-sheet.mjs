// Illustration contact sheet (2026-12-26, Illustration Grammar in DESIGN.md): renders every SVG in
// public/illustrations into one PNG, each on the light and the dark page colour, with its size.
// With --ref <git-ref> each file is drawn beside its version at that ref, with the byte change and
// the share of pixels that changed, so a phase of the art pass can be reviewed before and after.
// Usage: node scripts/art-sheet.mjs [--ref main] [--only storybook,companion] [--out art-sheet.png]
import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { chromium } from "@playwright/test";
/* global document, Image -- the two page.evaluate callbacks below run in the browser */

const arg = (name) => { const index = process.argv.indexOf(name); return index > 0 ? process.argv[index + 1] : undefined; };
const ref = arg("--ref");
const only = arg("--only")?.split(",");
const out = arg("--out") ?? "art-sheet.png";
const root = new URL("../public/illustrations/", import.meta.url);
// The page colours of both themes (--cream in light-theme.css and in the dark block of app.css).
const GROUNDS = { light: "#fffaf1", dark: "#140b19" };

const atRef = (path) => {
  try { return execFileSync("git", ["show", `${ref}:public/illustrations/${path}`], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }); }
  catch { return null; }
};
const uri = (svg) => `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
const escape = (text) => text.replace(/[&<>"]/g, (char) => `&#${char.charCodeAt(0)};`);

const items = [];
for (const folder of readdirSync(root, { withFileTypes: true }).filter((entry) => entry.isDirectory()).map((entry) => entry.name).sort()) {
  if (only && !only.includes(folder)) continue;
  for (const name of readdirSync(new URL(`${folder}/`, root)).filter((file) => file.endsWith(".svg")).sort()) {
    const now = readFileSync(new URL(`${folder}/${name}`, root), "utf8");
    items.push({ folder, name, now, then: ref ? atRef(`${folder}/${name}`) : null });
  }
}

const cell = (svg, ground) => `<div class="art" style="background:${GROUNDS[ground]}"><img src="${uri(svg)}"></div>`;
const html = `<!doctype html><meta charset="utf-8"><style>
body{margin:0;padding:16px;background:#e8e0d6;font:600 13px system-ui,sans-serif;color:#2b2129;width:${ref ? 1880 : 1600}px}
h2{margin:18px 0 8px;font-size:18px}.grid{display:flex;flex-wrap:wrap;gap:12px}
.item{background:#fff;border:1px solid #cfc4b8;border-radius:10px;padding:8px}.row{display:flex;gap:6px}
.art{display:grid;place-items:center;width:200px;height:140px;border-radius:6px}.art img{max-width:186px;max-height:126px}
.pair{display:flex;gap:10px}.pair>div>b{display:block;margin-bottom:3px;font-size:11px;color:#7a6a72}
.meta{margin-top:5px}.changed{color:#a2381f}
</style>${[...new Set(items.map((item) => item.folder))].map((folder) => `<h2>${folder}</h2><div class="grid">${items.filter((item) => item.folder === folder).map((item, index) => `
<div class="item" data-id="${folder}-${index}">${ref ? `<div class="pair"><div><b>${escape(ref)}</b><div class="row">${item.then ? cell(item.then, "light") + cell(item.then, "dark") : "<em>new file</em>"}</div></div><div><b>now</b><div class="row">${cell(item.now, "light")}${cell(item.now, "dark")}</div></div></div>` : `<div class="row">${cell(item.now, "light")}${cell(item.now, "dark")}</div>`}
<div class="meta">${escape(item.name)} · ${(item.now.length / 1024).toFixed(1)} KB${item.then ? ` (${item.now.length - item.then.length >= 0 ? "+" : ""}${item.now.length - item.then.length} B)` : ""}<span class="diff"></span></div></div>`).join("")}</div>`).join("")}`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: ref ? 1912 : 1632, height: 900 }, deviceScaleFactor: 1 });
await page.setContent(html, { waitUntil: "load" });
if (ref) {
  // Share of pixels that changed between the two versions, drawn at the same size on the light ground.
  const changes = await page.evaluate(async (pairs) => {
    const draw = (src) => new Promise((resolve) => { const image = new Image(); image.onload = () => { const canvas = document.createElement("canvas"); canvas.width = 400; canvas.height = 280; const context = canvas.getContext("2d"); context.fillStyle = "#fffaf1"; context.fillRect(0, 0, 400, 280); const scale = Math.min(400 / image.width, 280 / image.height); context.drawImage(image, 0, 0, image.width * scale, image.height * scale); resolve(context.getImageData(0, 0, 400, 280).data); }; image.onerror = () => resolve(null); image.src = src; });
    const result = [];
    for (const [then, now] of pairs) {
      if (!then) { result.push(null); continue; }
      const [a, b] = await Promise.all([draw(then), draw(now)]);
      let changed = 0;
      for (let index = 0; index < a.length; index += 4) if (Math.abs(a[index] - b[index]) + Math.abs(a[index + 1] - b[index + 1]) + Math.abs(a[index + 2] - b[index + 2]) > 24) changed += 1;
      result.push(changed / (a.length / 4));
    }
    return result;
  }, items.map((item) => [item.then ? uri(item.then) : null, uri(item.now)]));
  await page.evaluate((values) => {
    document.querySelectorAll(".item").forEach((element, index) => {
      const value = values[index];
      const label = element.querySelector(".diff");
      if (value === null) return;
      label.textContent = ` · ${(value * 100).toFixed(1)} % px`;
      if (value > 0.005) label.className = "diff changed";
    });
  }, changes);
  for (const [index, item] of items.entries()) if (changes[index] === null || changes[index] > 0.005) console.log(`changed  ${item.folder}/${item.name}  ${changes[index] === null ? "new" : `${(changes[index] * 100).toFixed(1)} % px`}`);
}
await page.screenshot({ path: out, fullPage: true });
await browser.close();
console.log(`${items.length} illustrations -> ${resolve(out)}`);
