import pw from '/opt/node22/lib/node_modules/playwright/index.js';
import fs from 'node:fs';
const T = [
  { id: 'reel-travellers-youtube', img: 'keTsavo', pos: '68% 55%', k: 'Five places · local partners', h: 'East Africa, <em>one plan.</em>', pill: 'eastafricadiscover.com' },
  { id: 'reel-celebrations-youtube', img: 'xpDhow', pos: '62% 50%', k: 'Honeymoons · proposals', h: 'Every party <em>begins with a plan.</em>', pill: 'eastafricadiscover.com' },
  { id: 'reel-partners-youtube', img: 'safari', pos: '70% 50%', k: 'For operators &amp; lodges', h: 'Your safaris, <em>seen by the world.</em>', pill: 'Become a verified partner' },
];
const b = await pw.chromium.launch();
const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
await p.goto('file://' + process.cwd() + '/thumb.html');
fs.mkdirSync('thumbs', { recursive: true });
for (const t of T) {
  await p.evaluate((t) => window.draw(t), t);
  await p.evaluate(async () => { await document.fonts.ready; await new Promise((r) => { const i = new Image(); i.onload = i.onerror = r; i.src = getComputedStyle(document.querySelector('.ph')).backgroundImage.slice(5, -2); }); window.fit(); });
  await p.screenshot({ path: `thumbs/${t.id}-thumbnail.jpg`, type: 'jpeg', quality: 90 });
  console.log(t.id, fs.statSync(`thumbs/${t.id}-thumbnail.jpg`).size);
}
await b.close();
