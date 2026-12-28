import pw from '/opt/node22/lib/node_modules/playwright/index.js';
import fs from 'node:fs';
const STORY = process.argv[2] === 'story';
const ads = JSON.parse(fs.readFileSync('ads.json', 'utf8'));
fs.mkdirSync('out', { recursive: true });
const b = await pw.chromium.launch();
const p = await (await b.newContext({ viewport: { width: 1080, height: STORY ? 1920 : 1350 }, deviceScaleFactor: 1 })).newPage();
await p.goto('file://' + process.cwd() + '/ad.html');
if (STORY) await p.evaluate(() => document.documentElement.classList.add('story'));
const OUT = STORY ? 'out-story' : 'out';
fs.mkdirSync(OUT, { recursive: true });
for (const [i, a] of ads.entries()) {
  await p.evaluate((a) => window.render(a), a);
  await p.evaluate(() => document.fonts.ready);
  await p.evaluate(() => Promise.all([...document.querySelectorAll('.ph,.tile')].map((el) => new Promise((r) => { const u = getComputedStyle(el).backgroundImage.slice(5, -2); const im = new Image(); im.onload = im.onerror = r; im.src = u; }))));
  await p.evaluate(() => window.fit());
  const o = await p.evaluate(() => window.overflow());
  const n = String(i + 1).padStart(2, '0');
  await p.screenshot({ path: `${OUT}/${n}-${a.slug}${STORY ? '-story' : ''}.jpg`, type: 'jpeg', quality: 92 });
  console.log(n, a.slug, o.clash || o.outside ? 'CLASH ' + JSON.stringify(o) : 'ok');
}
await b.close();
