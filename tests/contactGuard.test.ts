import { test } from 'node:test';
import assert from 'node:assert/strict';
import { findContacts, redactContacts } from '../lib/contactGuard.ts';

const kinds = (t: string) => findContacts(t).map((h) => h.kind);

test('blocks phone numbers in common shapes', () => {
  for (const t of ['Call 0712345678', '+254 712 345 678', '0712-345-678', '(0712) 345.678', 'zero seven one two three four five six seven eight', 'oh seven double one two three four five six seven', '07one2three4567 8', 'saba moja mbili tatu nne tano sita saba nane', '+44 7700 900123', '0 7 1 2 3 4 5 6 7 8'])
    assert.ok(kinds(t).includes('phone'), t);
});
test('blocks emails, links, handles, apps and off-platform asks', () => {
  assert.deepEqual(kinds('write to jo.smith@example.co.ke'), ['email']);
  assert.ok(kinds('jo smith at gmail dot com').includes('email'));
  assert.ok(kinds('jo [at] mysafari [dot] com').includes('email'));
  assert.ok(kinds('see www.mysafari.co.ke/tours').includes('link'));
  assert.ok(kinds('mysafari.com has more').includes('link'));
  assert.ok(kinds('https://wa.me/254712').length > 0);
  assert.ok(kinds('follow @mara_guides').includes('handle'));
  for (const t of ['message me on WhatsApp', 'find us on Insta', 'pay via M-Pesa till number', 'we can book directly and save the fee', 'let’s talk outside the platform', 'what is your number?', 'nipigie kesho'])
    assert.ok(findContacts(t).length > 0, t);
});
test('lets ordinary travel messages through', () => {
  for (const t of [
    'We are 2 adults and 3 children, arriving 2027-08-14 and leaving 2027-08-21.',
    'Our budget is about US$15,000-20,000 for the whole trip.',
    'Dates: 14/08/2027 to 21/08/2027, flexible by one or two days.',
    'Could you call me Dave? Booking EAD-7K2Q9X. The number of guests may grow to 6.',
    'Is the 2026 2027 season busier? We loved eastafricadiscover.com',
    'One of us is vegetarian; we land at 14:30 on flight KQ101.',
  ]) assert.deepEqual(findContacts(t), [], t);
});
test('redacts in place', () => {
  assert.equal(redactContacts('Ring 0712 345 678 tonight'), 'Ring [contact details removed] tonight');
});
