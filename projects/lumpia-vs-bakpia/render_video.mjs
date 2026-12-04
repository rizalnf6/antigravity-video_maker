import puppeteer from 'puppeteer';
import { pathToFileURL } from 'node:url';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

const projectDir = path.resolve('e:/agentic_video/projects/lumpia-vs-bakpia');
const outDir = path.join(projectDir, 'renders', 'frames');
const URL = pathToFileURL(path.join(projectDir, 'index.html')).href + '?clean=1';
const FPS = Number(process.env.FPS || 30);

await mkdir(outDir, { recursive: true });

const browser = await puppeteer.launch({
  headless: 'new',
  args: ['--enable-gpu', '--use-gl=angle', '--enable-webgl', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'],
});
const page = await browser.newPage();
page.on('pageerror', e => { console.error('PAGEERROR:', e.message); process.exit(1); });
await page.goto(URL, { waitUntil: 'networkidle0' });
await page.waitForFunction('window.OPENER && window.OPENER.ready', { timeout: 60000 });

const { W, H, DURATION } = await page.evaluate(() => ({
  W: window.OPENER.W || 1080,
  H: window.OPENER.H || 1920,
  DURATION: window.OPENER.DURATION || 30
}));
await page.setViewport({ width: W, height: H, deviceScaleFactor: 1 });
await page.evaluate(() => document.fonts.ready);

const total = Math.ceil(DURATION * FPS);
console.log(`Rendering ${total} frames (${W}x${H} @ ${FPS}fps) -> ${outDir}`);

for (let i = 0; i < total; i++) {
  const t = i / FPS;
  await page.evaluate(async (time) => {
    window.OPENER.seek(time);
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    window.OPENER.seek(time);
  }, t);

  await page.screenshot({
    path: path.join(outDir, `f${String(i).padStart(5, '0')}.png`),
    clip: { x: 0, y: 0, width: W, height: H },
    optimizeForSpeed: true,
  });
  if (i % FPS === 0) process.stdout.write(`\rFrame ${i}/${total} (${t.toFixed(1)}s)`);
}

console.log(`\nDone: ${total} frames rendered.`);
await browser.close();
