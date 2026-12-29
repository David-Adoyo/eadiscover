import test from 'node:test';
import assert from 'node:assert/strict';
import { can, effectiveStaffRole } from '../lib/staff.ts';

test('before roles exist, admins keep everything and editors stay content editors', () => {
  assert.equal(effectiveStaffRole('admin', null), 'super');
  assert.equal(effectiveStaffRole('editor', null), 'content');
  assert.equal(can('admin', null, 'users'), true);
  assert.equal(can('editor', null, 'refunds'), false);
});

test('travellers and partners are never staff, whatever staff_role says', () => {
  assert.equal(can('traveller', 'super', 'overview'), false);
  assert.equal(can('partner', 'finance', 'finance'), false);
});

test('each role gets only its own areas', () => {
  assert.equal(can('editor', 'verification', 'evidence'), true);
  assert.equal(can('editor', 'verification', 'refunds'), false);
  assert.equal(can('editor', 'finance', 'refunds'), true);
  assert.equal(can('editor', 'finance', 'evidence'), false);
  assert.equal(can('editor', 'support', 'inbox'), true);
  assert.equal(can('editor', 'support', 'commission'), false);
  assert.equal(can('admin', 'operations', 'users'), false);
});
