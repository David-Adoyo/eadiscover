// PNG icons from the logo mark (run after make_logo.py): apple-icon, PWA icons and the maskable icon.
import sharp from 'sharp';
import { readFileSync } from 'node:fs';

const mark = readFileSync('public/brand/mark-on-dark.svg', 'utf8').replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '').replace('<title></title>', '');
const tile = (size, pad, rx) => {
  const s = (100 - 2 * pad) / 100;
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="${size}" height="${size}"><rect width="100" height="100" rx="${rx}" fill="#0B0F0E"/><g transform="translate(${pad} ${pad - 3}) scale(${s})">${mark}</g></svg>`);
};
const out = [
  ['app/apple-icon.png', 180, 6, 0],          // iOS rounds the corners itself
  ['public/icons/icon-192.png', 192, 6, 0],
  ['public/icons/icon-512.png', 512, 6, 0],
  ['public/icons/maskable-512.png', 512, 16, 0], // keep the mark inside the 80% safe zone
];
for (const [file, size, pad, rx] of out) {
  await sharp(tile(size, pad, rx), { density: 300 }).resize(size, size).png({ compressionLevel: 9 }).toFile(file);
  console.log('wrote', file);
}
