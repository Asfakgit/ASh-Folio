// Renders every mockup screen in index.html to public/mockups/<id>.png (390x844 @2x).
// Usage: node tools/mockups/render.mjs   (needs Google Chrome installed)
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const outDir = resolve(here, '../../public/mockups');
const page = pathToFileURL(resolve(here, 'index.html')).href;
const phone = { w: 390, h: 844, scale: 2 };
const desk = { w: 1440, h: 900, scale: 1 };
const screens = [
  ...['af-overview', 'af-reports', 'af-chatlist', 'af-chat', 'af-features', 'af-settings', 'af-audit'].map((id) => ({ id, ...phone })),
  ...['boxy-dashboard', 'boxy-pos', 'boxy-receipt', 'boxy-recipe'].map((id) => ({ id, ...phone })),
  ...['at-text', 'at-pdf', 'at-split', 'at-image', 'at-features', 'at-dark'].map((id) => ({ id, ...phone })),
  ...['boxy-d-pos', 'boxy-d-orders', 'boxy-d-stock'].map((id) => ({ id, ...desk })),
];
mkdirSync(outDir, { recursive: true });

const port = 9700 + Math.floor(Math.random() * 200);
const chrome = spawn(process.env.CHROME || 'google-chrome', [
  '--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', '--allow-file-access-from-files',
  `--user-data-dir=${resolve(here, '.chrome-profile')}`, `--remote-debugging-port=${port}`, 'about:blank',
], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let target;
for (let i = 0; i < 50 && !target; i++) {
  await sleep(200);
  try { target = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === 'page'); } catch {}
}
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let id = 0;
const waiting = new Map();
ws.onmessage = (m) => { const d = JSON.parse(m.data); waiting.get(d.id)?.(d); waiting.delete(d.id); };
const send = (method, params = {}) => new Promise((r) => { const i = ++id; waiting.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });

await send('Page.enable');
// Optional: node render.mjs at-text at-pdf  (render only these ids)
const only = process.argv.slice(2);
for (const { id: s, w, h, scale } of screens) {
  if (only.length && !only.includes(s)) continue;
  await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: scale, mobile: w < 600 });
  await send('Page.navigate', { url: `${page}?s=${s}` });
  await sleep(1500);
  await send('Runtime.evaluate', { expression: 'document.fonts.ready', awaitPromise: true });
  const shot = await send('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: 0, width: w, height: h, scale: 1 } });
  writeFileSync(resolve(outDir, `${s}.png`), Buffer.from(shot.result.data, 'base64'));
  console.log('rendered', s);
}
ws.close();
chrome.kill();
