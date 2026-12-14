// Снимок карточки бренда в PNG 1080×1920.
// Usage: node shot.mjs [brand-dir=~/ReelsStudio/brand] [out=brand-dir/brand-card.png] [name] [handle] [topic]
import { createRequire } from 'module';
import path from 'path';
import os from 'os';

const dir = path.resolve(process.argv[2] || path.join(os.homedir(), 'ReelsStudio', 'brand'));
const out = path.resolve(process.argv[3] || path.join(dir, 'brand-card.png'));
const [name, handle, topic] = process.argv.slice(4);
const tools = process.env.REELS_TOOLS || path.join(os.homedir(), 'ReelsStudio', 'tools');
let pw;
for (const b of [path.join(tools, 'package.json'), import.meta.url]) { try { pw = createRequire(b)('playwright'); break; } catch (_) {} }
if (!pw) throw new Error(`Playwright not found. Run: cd ${tools} && npm install playwright && npx playwright install chromium`);

const q = new URLSearchParams(Object.entries({ name, handle, topic }).filter(([, v]) => v)).toString();
const browser = await pw.chromium.launch();
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
await page.goto('file://' + path.join(dir, 'preview.html') + (q ? '?' + q : ''));
await page.evaluate(async () => { await document.fonts.ready; });
await page.screenshot({ path: out, clip: { x: 0, y: 0, width: 1080, height: 1920 } });
await browser.close();
console.log(out);
