import test from 'node:test';
import assert from 'node:assert/strict';
import { parseDetails, describeDetails } from '../lib/listingDetails.ts';

const form = (o: Record<string, string>) => (k: string) => o[k] ?? '';

test('keeps known fields for the type and drops the rest', () => {
  const d = parseDetails(form({ d_service: 'airport', d_vehicle: 'Land Cruiser', d_rooms: 'should be dropped', d_languages: 'English, Swahili, English', d_min_age: '12', d_group_style: 'private' }), 'transport');
  assert.deepEqual(d, { service: 'airport', vehicle: 'Land Cruiser', languages: ['English', 'Swahili'], group_style: 'private', min_age: 12 });
});

test('rejects bad choices and numbers', () => {
  assert.deepEqual(parseDetails(form({ d_service: 'rocket', d_min_age: '-3', d_group_style: 'x' }), 'transport'), {});
});

test('describes values in readable form', () => {
  const rows = describeDetails({ stay_kind: 'camp', min_age: 8, languages: ['English', 'French'] }, 'stay');
  assert.deepEqual(rows, [{ label: 'Kind of stay', value: 'Tented camp' }, { label: 'Languages offered', value: 'English, French' }, { label: 'Minimum age', value: '8+' }]);
});
