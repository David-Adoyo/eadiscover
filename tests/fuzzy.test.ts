import { test } from 'node:test';
import assert from 'node:assert/strict';
import { search, editDistance, norm, type SearchItem } from '../lib/fuzzy.ts';

const items: SearchItem[] = [
  { kind: 'Place', label: 'Serengeti', sub: 'Tanzania', href: '/s' },
  { kind: 'Place', label: 'Maasai Mara', sub: 'Kenya', href: '/m' },
  { kind: 'Place', label: 'Bwindi Impenetrable', sub: 'Uganda', href: '/b', keywords: 'mountain gorillas trekking' },
  { kind: 'Country', label: 'Zanzibar', sub: 'Zanzibar, Tanzania', href: '/z' },
  { kind: 'Place', label: 'Nyungwe', sub: 'Rwanda', href: '/n' },
];

test('ignores case, accents and punctuation', () => {
  assert.equal(norm('  Maasaï  Mara! '), 'maasai mara');
});
test('counts a swap as one edit', () => {
  assert.equal(editDistance('sernegeti', 'serengeti'), 1);
});
test('finds by prefix', () => {
  assert.equal(search(items, 'ser')[0]!.href, '/s');
});
test('forgives typos', () => {
  assert.equal(search(items, 'serengetti')[0]!.href, '/s');
  assert.equal(search(items, 'masai mara')[0]!.href, '/m');
  assert.equal(search(items, 'zanzibr')[0]!.href, '/z');
});
test('matches keywords when the name does not', () => {
  assert.equal(search(items, 'gorillas')[0]!.href, '/b');
});
test('every word must match somewhere', () => {
  assert.equal(search(items, 'mara uganda').length, 0);
});
test('returns nothing for an empty query', () => {
  assert.equal(search(items, '   ').length, 0);
});
