import http from 'node:http';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import puppeteer from 'puppeteer';

const execFileAsync = promisify(execFile);

const REPO_ROOT = 'e:\\agentic_video';
const SERIES_ROOT = path.join(REPO_ROOT, 'series', 'chinese-indonesian-100');
const RENDERS_DIR = path.join(SERIES_ROOT, 'renders');
const SNAPS_DIR = path.join(SERIES_ROOT, 'snaps');
const FFMPEG = path.join(REPO_ROOT, '.venv', 'Scripts', 'ffmpeg.exe');
const FPS = 30;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.mp3': 'audio/mpeg',
  '.png': 'image/png',
};

function startServer() {
  const server = http.createServer(async (req, res) => {
    try {
      const reqPath = decodeURIComponent((req.url || '/').split('?')[0]);
      if (reqPath === '/favicon.ico') { res.writeHead(204); res.end(); return; }
      const abs = path.normalize(path.join(REPO_ROOT, reqPath));
      if (!abs.startsWith(REPO_ROOT)) {
        res.writeHead(403);
        res.end('Forbidden');
        return;
      }
      const data = await fsp.readFile(abs);
      const ext = path.extname(abs).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      res.end(data);
    } catch {
      res.writeHead(404);
      res.end('Not found');
    }
  });
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve(server)));
}

const args = process.argv.slice(2);
const snapOnly = args.includes('--snap');
const nums = args.filter((a) => /^\d+$/.test(a)).map(Number);

const manifest = JSON.parse(await fsp.readFile(path.join(SERIES_ROOT, 'episodes_manifest.json'), 'utf8'));
const targetEps = snapOnly
  ? manifest.filter((m) => (nums.length ? nums.includes(m.id) : [1, 2, 5, 10, 15, 18, 21, 22].includes(m.id)))
  : manifest.filter((m) => {
      if (nums.length === 2) return m.id >= nums[0] && m.id <= nums[1];
      if (nums.length === 1) return m.id === nums[0];
      return true;
    });

await fsp.mkdir(RENDERS_DIR, { recursive: true });
if (snapOnly) await fsp.mkdir(SNAPS_DIR, { recursive: true });

const server = await startServer();
const port = server.address().port;

const browser = await puppeteer.launch({
  headless: 'new',
  args: ['--enable-gpu', '--use-gl=angle', '--enable-webgl', '--ignore-gpu-blocklist'],
});

const consoleErrors = [];
try {
  const page = await browser.newPage();
  await page.setViewport({ width: 1080, height: 1920, deviceScaleFactor: 1 });
  page.on('pageerror', (e) => consoleErrors.push(`pageerror: ${e.message}`));
  page.on('console', (m) => {
    if (m.type() === 'error') consoleErrors.push(`console.error: ${m.text()}`);
  });

  for (const ep of targetEps) {
    const epTag = `ep${String(ep.id).padStart(2, '0')}`;
    const url = `http://127.0.0.1:${port}/series/chinese-indonesian-100/episodes/${epTag}/index.html?clean=1`;
    let navErr;
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        await page.goto(url, { waitUntil: 'load', timeout: 60000 });
        navErr = null;
        break;
      } catch (e) {
        navErr = e;
        await new Promise((r) => setTimeout(r, 600));
      }
    }
    if (navErr) throw navErr;
    await page.waitForFunction('window.OPENER && window.OPENER.ready', { timeout: 60000 });
    await page.evaluate(() => document.fonts.ready);
    await page.evaluate(() => { window.OPENER.tl.pause(0); });

    const { W, H, DURATION } = await page.evaluate(() => ({
      W: window.OPENER.W,
      H: window.OPENER.H,
      DURATION: window.OPENER.DURATION,
    }));

    if (snapOnly) {
      const times = [1.1, Number((ep.splits[0] + 1.4).toFixed(2)), Number((ep.splits[1] + 1.4).toFixed(2))];
      for (let sIdx = 0; sIdx < times.length; sIdx++) {
        const t = Math.min(DURATION - 0.1, times[sIdx]);
        await page.evaluate(async (time) => {
          window.OPENER.seek(time);
          await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
        }, t);
        const outPng = path.join(SNAPS_DIR, `${epTag}_shot${sIdx + 1}.png`);
        await page.screenshot({ path: outPng, clip: { x: 0, y: 0, width: W, height: H } });
      }
      console.log(`SNAPPED ${epTag}_${ep.slug}`);
      continue;
    }

    const outMp4 = path.join(RENDERS_DIR, `${epTag}_${ep.slug}.mp4`);
    const frameDir = path.join(SERIES_ROOT, 'tmp_frames', epTag);
    await fsp.rm(frameDir, { recursive: true, force: true });
    await fsp.mkdir(frameDir, { recursive: true });

    const total = Math.ceil(DURATION * FPS);
    const t0 = Date.now();
    for (let i = 0; i < total; i++) {
      const t = i / FPS;
      await page.evaluate(async (time) => {
        window.OPENER.seek(time);
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      }, t);
      await page.screenshot({
        path: path.join(frameDir, `f${String(i).padStart(5, '0')}.png`),
        clip: { x: 0, y: 0, width: W, height: H },
        optimizeForSpeed: true,
      });
    }

    const mixPath = path.join(SERIES_ROOT, 'episodes', epTag, 'final-mix.mp3');
    await execFileAsync(FFMPEG, [
      '-y',
      '-framerate', String(FPS),
      '-i', path.join(frameDir, 'f%05d.png'),
      '-i', mixPath,
      '-c:v', 'libx264',
      '-pix_fmt', 'yuv420p',
      '-crf', '17',
      '-preset', 'fast',
      '-c:a', 'aac',
      '-b:a', '192k',
      '-shortest',
      '-movflags', '+faststart',
      outMp4,
    ], { maxBuffer: 1024 * 1024 * 8 });

    await fsp.rm(frameDir, { recursive: true, force: true });
    const dt = ((Date.now() - t0) / 1000).toFixed(1);
    console.log(`RENDERED ${epTag}_${ep.slug}.mp4 (${total}f, ${DURATION.toFixed(2)}s) in ${dt}s`);
  }
} finally {
  await browser.close();
  server.close();
}

if (consoleErrors.length) {
  console.error('BROWSER ERRORS DETECTED:', consoleErrors.slice(0, 10));
  process.exitCode = 1;
}
