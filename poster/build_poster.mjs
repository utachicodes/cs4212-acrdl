// Renders poster.html to a vector PDF (48 x 36 in) and a small preview PNG.
// Needs playwright-core and a local Chrome:  node build_poster.mjs
import { chromium } from "playwright-core";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";

const html = pathToFileURL(resolve("poster.html")).href;
const chrome = process.env.CHROME ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const browser = await chromium.launch({ executablePath: chrome, headless: true });
const page = await browser.newPage({ viewport: { width: 4608, height: 3456 }, deviceScaleFactor: 0.4 });
await page.goto(html, { waitUntil: "networkidle" });
const overflow = await page.evaluate(() => {
  const out = [];
  document.querySelectorAll(".col").forEach((c, i) => out.push(["col" + (i + 1), c.scrollHeight - c.clientHeight]));
  const p = document.querySelector(".poster");
  out.push(["poster", p.scrollHeight - p.clientHeight]);
  return out;
});
console.log("overflow px:", JSON.stringify(overflow));
await page.screenshot({ path: process.argv[2] ?? "preview.png" });
await page.pdf({ path: "poster.pdf", width: "48in", height: "36in", printBackground: true, pageRanges: "1" });
await browser.close();
