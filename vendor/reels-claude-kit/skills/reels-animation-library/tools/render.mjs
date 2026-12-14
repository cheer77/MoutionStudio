// Deterministic renderer: seeks the paused GSAP timeline frame by frame and encodes an MP4.
// Usage: node render.mjs <scene-dir> <out.mp4> [fps=30] [scale=1] [from] [to]
// Needs Playwright (+ Chromium), GSAP and ffmpeg. Packages are looked up in REELS_TOOLS
// (default ~/ReelsStudio/tools, see 01-SETUP), then next to this script, then globally.
import { createRequire } from 'module';
import { spawn } from 'child_process';
import path from 'path';
import fs from 'fs';
import os from 'os';
import { fileURLToPath } from 'url';

const here = path.dirname(fileURLToPath(import.meta.url));
const toolsDir = process.env.REELS_TOOLS || path.join(os.homedir(), 'ReelsStudio', 'tools');
const bases = [path.join(toolsDir, 'package.json'), path.join(here, 'package.json'), import.meta.url];

function load(id) {
  for (const b of bases) { try { return createRequire(b)(id); } catch (_) {} }
  throw new Error(`Cannot find "${id}". Run: cd ${toolsDir} && npm install playwright gsap && npx playwright install chromium`);
}
function resolve(id) {
  for (const b of bases) { try { return createRequire(b).resolve(id); } catch (_) {} }
  return null;
}

const [, , sceneDir, out, fpsArg = '30', scaleArg = '1', fromArg, toArg] = process.argv;
if (!sceneDir || !out) { console.log('usage: node render.mjs <scene-dir> <out.mp4> [fps] [scale] [from] [to]'); process.exit(1); }
const fps = +fpsArg, scale = +scaleArg;
const gsapPath = process.env.GSAP_PATH || resolve('gsap/dist/gsap.min.js');
if (!gsapPath || !fs.existsSync(gsapPath)) throw new Error(`GSAP not found. Run: cd ${toolsDir} && npm install gsap`);
const GSAP = fs.readFileSync(gsapPath);
const { chromium } = load('playwright');
const file = path.resolve(sceneDir, 'index.html');
fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: scale });
// Scenes load GSAP from a CDN; serve the local copy so renders work offline and never change version.
await page.route(/gsap(\.min)?\.js/, r => r.fulfill({ body: GSAP, contentType: 'application/javascript' }));
await page.addInitScript(() => { window.__timelines = window.__timelines || {}; });
page.on('pageerror', e => console.log('PAGEERROR', path.basename(sceneDir), e.message));
await page.goto('file://' + file);
await page.evaluate(async () => { await document.fonts.ready; });

const dur = await page.evaluate(() => +document.querySelector('[data-composition-id="main"]').dataset.duration);
const from = fromArg ? +fromArg : 0, to = toArg ? +toArg : dur;
const n = Math.round((to - from) * fps);

const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-',
  '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '16', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out],
  { stdio: ['pipe', 'inherit', 'inherit'] });
for (let i = 0; i < n; i++) {
  const t = from + i / fps;
  await page.evaluate(t => { window.__timelines.main.seek(t, false); }, t);
  const buf = await page.screenshot({ type: 'jpeg', quality: 94, clip: { x: 0, y: 0, width: 1080, height: 1920 } });
  if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
}
ff.stdin.end();
await new Promise(r => ff.on('close', r));
await browser.close();
console.log(`rendered ${n} frames (${(n / fps).toFixed(2)}s) -> ${out}`);
