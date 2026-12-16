import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SEED_CATALOG, seedOrders } from '../public/demos/sutra/js/data.js';
import { sanitizeRecords } from '../public/demos/sutra/js/persistence.js';

test('catalog recovery preserves valid edits and restores invalid fields from the seed', () => {
  const saved = structuredClone(SEED_CATALOG);
  Object.assign(saved[0], { price: 42, live: false, cat: 'shirts', name: '<script>bad()</script>' });
  saved[0].sizes.M = 3;
  saved[0].sizes.L = -1;
  saved[0].sizes['<img src=x onerror=bad()>'] = 9;
  saved[1].price = null;
  const clean = sanitizeRecords('catalog', [null, {}, ...saved]);
  assert.equal(clean.length, SEED_CATALOG.length);
  assert.equal(clean[0].price, 42);
  assert.equal(clean[0].live, false);
  assert.equal(clean[0].cat, 'shirts');
  assert.equal(clean[0].sizes.M, 3);
  assert.equal(clean[0].sizes.L, SEED_CATALOG[0].sizes.L);
  assert.equal(clean[0].name, SEED_CATALOG[0].name);
  assert.deepEqual(Object.keys(clean[0].sizes), Object.keys(SEED_CATALOG[0].sizes));
  assert.equal(clean[1].price, SEED_CATALOG[1].price);
  assert.deepEqual(sanitizeRecords('catalog', []), SEED_CATALOG);
});

test('order recovery retains valid history and rejects malformed totals, dates and lines', () => {
  const orders = seedOrders();
  const clean = sanitizeRecords('orders', orders);
  assert.equal(clean.length, orders.length);
  assert.equal(clean[0].total, orders[0].total);
  for (const patch of [{ total: -1 }, { ts: 1e20 }, { id: '<img src=x>' }, { items: [null] }, { items: [{}] }]) {
    assert.deepEqual(sanitizeRecords('orders', [{ ...orders[0], ...patch }]), []);
  }
  assert.equal(sanitizeRecords('orders', [orders[0], orders[0]]).length, 1);
});

test('user recovery rejects malformed accounts and duplicate IDs or emails', () => {
  const user = { id: 'u-test', name: 'Test Shopper', email: 'TEST@example.org', salt: 'sample', hash: 'a'.repeat(64), created: Date.now(), isAdmin: true };
  const clean = sanitizeRecords('users', [null, {}, user, { ...user, id: 'u-other', email: 'test@example.org' }]);
  assert.equal(clean.length, 1);
  assert.equal(clean[0].email, 'test@example.org');
  assert.equal(clean[0].isAdmin, false);
  assert.equal(clean[0].addr, null);
});

test('activity recovery rejects invalid dates and caps the visible history', () => {
  const valid = { id: 'a1', ts: Date.now(), kind: 'order', text: 'New order' };
  assert.deepEqual(sanitizeRecords('activity', [null, {}, { ...valid, ts: 1e20 }, valid]), [valid]);
  assert.equal(sanitizeRecords('activity', Array.from({length: 100}, (_, i) => ({ ...valid, id: 'a' + i }))).length, 80);
});
