import http from 'node:http';
import fsp from 'node:fs/promises';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import puppeteer from 'puppeteer';

const execFileAsync = promisify(execFile);

const REPO_ROOT = 'e:\\agentic_video';
const PROJ_DIR = path.join(REPO_ROOT, 'projects', 'sepatu-ayah-masih-yang-itu');
const SNAPS_DIR = path.join(PROJ_DIR, 'snaps');
const FFMPEG = path.join(REPO_ROOT, '.venv', 'Scripts', 'ffmpeg.exe');
const FPS = 30;
const modeModelSheet = process.argv.includes('--model-sheet');
const snapOnly = process.argv.includes('--snap');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.mp3': 'audio/mpeg',
  '.png': 'image/png',
};

const server = http.createServer(async (req, res) => {
  const reqPath = decodeURIComponent((req.url || '/').split('?')[0]);
  if (reqPath === '/favicon.ico') { res.writeHead(204); res.end(); return; }
  const abs = path.normalize(path.join(REPO_ROOT, reqPath));
  if (!abs.toLowerCase().startsWith(REPO_ROOT.toLowerCase())) { res.writeHead(403); res.end(); return; }
  try {
    const data = await fsp.readFile(abs);
    res.writeHead(200, { 'Content-Type': MIME[path.extname(abs).toLowerCase()] || 'application/octet-stream' });
    res.end(data);
  } catch (err) {
    console.error('HTTP 404:', reqPath, abs, err.message);
    res.writeHead(404); res.end('Not found');
  }
});

await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const port = server.address().port;

const browser = await puppeteer.launch({
  headless: 'new',
  args: ['--no-sandbox', '--disable-setuid-sandbox', '--enable-gpu', '--use-gl=angle', '--enable-webgl', '--ignore-gpu-blocklist'],
});

try {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('requestfailed', (req) => console.error('REQ FAILED:', req.url(), req.failure()?.errorText));

  if (modeModelSheet) {
    await page.setViewport({ width: 1680, height: 1900, deviceScaleFactor: 1 });
    await page.goto(`http://127.0.0.1:${port}/projects/sepatu-ayah-masih-yang-itu/model_sheet.html`, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForFunction('window.MODEL_SHEET_READY === true', { timeout: 30000 });
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: path.join(PROJ_DIR, 'model_sheet_visual.png'), fullPage: true });
    console.log('RENDERED model_sheet_visual.png');
  } else {
    await page.setViewport({ width: 1080, height: 1920, deviceScaleFactor: 1 });
    await page.goto(`http://127.0.0.1:${port}/projects/sepatu-ayah-masih-yang-itu/index.html?clean=1`, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForFunction('window.OPENER && window.OPENER.ready', { timeout: 60000 });
    await page.evaluate(() => document.fonts.ready);

    const { W, H, DURATION, SNAP_TIMES } = await page.evaluate(() => ({
      W: window.OPENER.W,
      H: window.OPENER.H,
      DURATION: window.OPENER.DURATION,
      SNAP_TIMES: window.OPENER.SNAP_TIMES || [],
    }));

    if (snapOnly) {
      await fsp.rm(SNAPS_DIR, { recursive: true, force: true });
      await fsp.mkdir(SNAPS_DIR, { recursive: true });
      const meta = [];
      for (const item of SNAP_TIMES) {
        const res = await page.evaluate(async (tm) => {
          window.OPENER.seek(tm);
          await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
          return window.OPENER.getQCProbe ? window.OPENER.getQCProbe() : {};
        }, item.t);
        const pngPath = path.join(SNAPS_DIR, `${item.name}.png`);
        await page.screenshot({ path: pngPath, clip: { x: 0, y: 0, width: W, height: H } });
        meta.push({ ...item, probe: res });
      }
      await fsp.writeFile(path.join(SNAPS_DIR, 'qc_probes.json'), JSON.stringify(meta, null, 2), 'utf-8');
      console.log(`SNAPPED ${SNAP_TIMES.length} frames + qc_probes.json`);
    } else {
      const frameDir = path.join(PROJ_DIR, 'tmp_frames');
      await fsp.rm(frameDir, { recursive: true, force: true });
      await fsp.mkdir(frameDir, { recursive: true });
      const total = Math.ceil(DURATION * FPS);
      console.log(`Rendering ${total} frames (${W}x${H} @ ${FPS}fps, ${DURATION}s)...`);
      for (let i = 0; i < total; i++) {
        const t = i / FPS;
        await page.evaluate(async (tm) => {
          window.OPENER.seek(tm);
          await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
        }, t);
        await page.screenshot({
          path: path.join(frameDir, `f${String(i).padStart(5, '0')}.png`),
          clip: { x: 0, y: 0, width: W, height: H },
          optimizeForSpeed: true,
        });
        if (i % 150 === 0) console.log(`Frame ${i}/${total} (${t.toFixed(1)}s)`);
      }
      const outMp4 = path.join(PROJ_DIR, 'sepatu-ayah-masih-yang-itu.mp4');
      await execFileAsync(FFMPEG, [
        '-y', '-framerate', String(FPS),
        '-i', path.join(frameDir, 'f%05d.png'),
        '-i', path.join(PROJ_DIR, 'final-mix.mp3'),
        '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '16', '-preset', 'fast',
        '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart',
        outMp4,
      ], { maxBuffer: 1024 * 1024 * 16 });
      await fsp.rm(frameDir, { recursive: true, force: true });
      console.log(`RENDERED ${outMp4} (${total}f, ${DURATION}s)`);
    }
  }
  if (errors.length) {
    console.error('ERRORS:', errors);
    process.exitCode = 1;
  }
} finally {
  await browser.close();
  server.close();
}
