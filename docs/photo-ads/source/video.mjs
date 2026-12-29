// Render animated Story (1080×1920) videos of the photo ads. Usage: node video.mjs [preview|video] [only-number]
import pw from '/opt/node22/lib/node_modules/playwright/index.js';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
const ads = JSON.parse(fs.readFileSync('ads.json', 'utf8'));
const ends = JSON.parse(fs.readFileSync('ends.json', 'utf8'));
const mode = process.argv[2] ?? 'preview', only = process.argv[3];
const WIDE = process.env.WIDE === '1';
const VW = WIDE ? 1920 : 1080, VH = WIDE ? 1080 : 1920, VD = WIDE ? 'vid-wide' : 'vid';
const FPS = 30, D = 7, ED = 3.2;
const b = await pw.chromium.launch();
const p = await (await b.newContext({ viewport: { width: VW, height: VH }, deviceScaleFactor: 1 })).newPage();
await p.goto('file://' + process.cwd() + '/ad.html');
await p.evaluate(() => document.documentElement.classList.add('story'));
if (WIDE) await p.evaluate(() => { document.documentElement.classList.remove('story'); document.documentElement.classList.add('wide'); });
fs.mkdirSync(VD, { recursive: true });
const ready = () => p.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.querySelectorAll('.ph,.tile')].map((el) => new Promise((r) => { const i = new Image(); i.onload = i.onerror = r; i.src = getComputedStyle(el).backgroundImage.slice(5, -2); }))); await Promise.all([...document.querySelectorAll('img')].map((i) => i.decode().catch(() => {}))); window.fit?.(); window.prep?.(); });
async function shoot(name, dur, dir) {
  if (mode === 'preview') {
    for (const t of [0, 0.9, 1.8, 3.2, dur - 0.05]) { await p.evaluate(([t, d, r]) => window.frame(t, d, r), [t, dur, dir]); await p.screenshot({ path: `${VD}/${name}-t${t.toFixed(1)}.jpg`, type: 'jpeg', quality: 75 }); }
    return;
  }
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-r', String(FPS), `${VD}/${name}.mp4`]);
  for (let f = 0; f < Math.round(dur * FPS); f++) {
    await p.evaluate(([t, d, r]) => window.frame(t, d, r), [f / FPS, dur, dir]);
    const buf = await p.screenshot({ type: 'jpeg', quality: 92 });
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
  }
  ff.stdin.end(); await new Promise((r) => ff.on('close', r));
}
for (const [i, a] of ads.entries()) {
  const n = String(i + 1).padStart(2, '0');
  if (only && only !== n) continue;
  await p.evaluate((a) => window.render(a), a); await ready();
  const t0 = Date.now(); await shoot(`${n}-${a.slug}`, D, i % 2 ? -1 : 1); console.log(n, a.slug, ((Date.now() - t0) / 1000).toFixed(0) + 's');
}
if (!only || only === 'end') for (const e of ends) { await p.evaluate((a) => window.renderEnd(a), e); await ready(); await shoot(`end-${e.id}`, ED, 1); console.log('end', e.id); }
await b.close();
