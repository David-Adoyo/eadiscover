import test from 'node:test';
import assert from 'node:assert/strict';
import { sniffType } from '../lib/sniff.ts';

const bytes = (...v: (number | string)[]) => new Uint8Array(v.flatMap((x) => (typeof x === 'string' ? [...x].map((c) => c.charCodeAt(0)) : [x])));
test('recognises real file signatures', () => {
  assert.equal(sniffType(bytes('%PDF-1.7')), 'application/pdf');
  assert.equal(sniffType(bytes(0xff, 0xd8, 0xff, 0xe0)), 'image/jpeg');
  assert.equal(sniffType(bytes(0x89, 'PNG', 0x0d, 0x0a, 0x1a, 0x0a)), 'image/png');
  assert.equal(sniffType(bytes('RIFF', 0, 0, 0, 0, 'WEBP')), 'image/webp');
  assert.equal(sniffType(bytes(0, 0, 0, 0x18, 'ftyp', 'heic')), 'image/heic');
});
test('refuses disguised files', () => {
  assert.equal(sniffType(bytes('<html><script>')), null);
  assert.equal(sniffType(bytes('MZ', 0x90, 0)), null); // Windows executable
  assert.equal(sniffType(bytes('PK', 3, 4)), null);     // zip / docx
});
