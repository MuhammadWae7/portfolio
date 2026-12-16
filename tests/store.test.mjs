import { beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { SEED_CATALOG } from '../public/demos/sutra/js/data.js';
import { sanitizeRecords } from '../public/demos/sutra/js/persistence.js';
import {
  S, addToCart, bulkUpdate, cartCount, cartTotals, currentUser, placeOrder, productById,
  removeFromCart, restoreCartItem, sanitizeCart, saveProfile, updateProduct, init, register, isAdmin,
} from '../public/demos/sutra/js/store.js';

const customer = {
  name: 'Demo Shopper', email: 'shopper@example.org',
  addr: { line1: '12 Example Street', city: 'Berlin', zip: '10115' },
};

beforeEach(() => {
  S.catalog = structuredClone(SEED_CATALOG);
  S.orders = [];
  S.cart = [];
  S.activity = [];
  S.users = [];
  S.session = { userId: null, admin: false };
});

test('the displayed price, shipping and receipt agree at the free shipping threshold', () => {
  for (const [price, expected] of [[149, 161], [150, 150], [151, 151]]) {
    updateProduct('p16', { price });
    addToCart('p16', 'ONE');
    assert.equal(cartTotals().total, expected);
    assert.equal(placeOrder(customer).order.total, expected);
    assert.equal(S.cart.length, 0);
  }
  assert.equal(productById('p16').sizes.ONE, SEED_CATALOG.find(p => p.id === 'p16').sizes.ONE - 3);
});

test('undo merges matching items and respects stock changed since removal', () => {
  addToCart('p01', 'M', 2);
  const removed = removeFromCart('p01', 'M');
  addToCart('p01', 'M');
  updateProduct('p01', { sizes: { M: 2 } });
  assert.equal(restoreCartItem(removed).ok, false);
  updateProduct('p01', { sizes: { M: 3 } });
  assert.equal(restoreCartItem(removed).ok, true);
  assert.deepEqual(S.cart, [{ pid: 'p01', size: 'M', qty: 3 }]);
});

test('unavailable lines prevent the entire order without consuming other stock', () => {
  addToCart('p01', 'M');
  addToCart('p02', 'L', 2);
  const stock = productById('p01').sizes.M;
  for (const patch of [{ live: false }, { live: true, sizes: { L: 1 } }]) {
    updateProduct('p02', patch);
    assert.equal(placeOrder(customer).ok, false);
    assert.equal(S.orders.length, 0);
    assert.equal(S.cart.length, 2);
    assert.equal(productById('p01').sizes.M, stock);
  }
});

test('invalid edits leave prices and all sizes intact', () => {
  const original = structuredClone(S.catalog);
  assert.equal(updateProduct('p01', { price: 32, sizes: { M: 10, L: -1 } }).ok, false);
  assert.equal(updateProduct('p01', { cat: 'not-a-category' }).ok, false);
  assert.equal(bulkUpdate(['p01', 'p02'], { kind: 'stock', delta: 1.5 }).ok, false);
  assert.equal(bulkUpdate(['p01', 'p02'], { kind: 'price', pct: 5000 }).ok, false);
  assert.equal(bulkUpdate(['p01'], { kind: 'not-a-kind' }).ok, false);
  assert.equal(bulkUpdate(['p01'], { kind: 'cat', cat: 'not-a-category' }).ok, false);
  assert.deepEqual(S.catalog, original);
});

test('persisted cart lines are validated, merged and made numeric', () => {
  const dirty = [
    { pid: 'p01', size: 'M', qty: 2 },
    { pid: 'p01', size: 'M', qty: '3' },
    { pid: 'p01', size: 'XXL', qty: 1 },
    { pid: 'p01', size: '__proto__', qty: 1 },
    { pid: 'missing', size: 'M', qty: 1 },
    { pid: 'p02', size: 'L', qty: 0 },
    { pid: 'p03', size: 'L', qty: 1.5 },
    null,
  ];
  assert.deepEqual(sanitizeCart(dirty), [{ pid: 'p01', size: 'M', qty: 5 }]);
  assert.deepEqual(sanitizeCart('not-a-cart'), []);
  S.cart = [{ pid: 'p01', size: 'M', qty: 'x' }];
  assert.equal(cartCount(), 0);
});

test('a tampered cart quantity is rejected without consuming stock', () => {
  addToCart('p01', 'M');
  S.cart[0].qty = 'x';
  const stock = productById('p01').sizes.M;
  assert.equal(placeOrder(customer).ok, false);
  assert.equal(S.orders.length, 0);
  assert.equal(productById('p01').sizes.M, stock);
});

test('signed-in shoppers keep an order even when the receipt email differs', () => {
  S.users = [{ id: 'u-test', name: 'Test Shopper', email: 'account@example.org', addr: null }];
  S.session = { userId: 'u-test', admin: false };
  addToCart('p16', 'ONE');
  const result = placeOrder({ ...customer, email: 'receipt@example.org' });
  assert.equal(result.ok, true);
  assert.equal(result.order.userId, 'u-test');
  assert.equal(result.order.email, 'receipt@example.org');
  assert.equal(S.orders.length, 1);
});

test('profile edits reject blank names and keep saved details', () => {
  S.users = [{ id: 'u-test', name: 'Test Shopper', email: 'account@example.org', addr: { line1: '1 A St', city: 'Cairo', zip: '11511' } }];
  S.session = { userId: 'u-test', admin: false };
  assert.equal(saveProfile({ name: ' ' }).ok, false);
  assert.equal(currentUser().name, 'Test Shopper');
  assert.equal(saveProfile({ name: 'Updated Name', addr: { city: 'Alexandria' } }).ok, true);
  assert.equal(currentUser().name, 'Updated Name');
  assert.equal(currentUser().addr.city, 'Alexandria');
  assert.equal(currentUser().addr.line1, '1 A St');
});

test('bulk changes apply once per product even when IDs repeat', () => {
  assert.equal(bulkUpdate(['p16', 'p16'], { kind: 'price', pct: 100 }).ok, true);
  assert.equal(productById('p16').price, 76);
});

test('duplicate cart lines cannot collectively exceed available stock', () => {
  const stock = productById('p16').sizes.ONE;
  S.cart = [{ pid: 'p16', size: 'ONE', qty: stock }, { pid: 'p16', size: 'ONE', qty: stock }];
  assert.equal(placeOrder(customer).ok, false);
  assert.equal(S.orders.length, 0);
  assert.equal(productById('p16').sizes.ONE, stock);
});

test('concurrent registration creates only one account for an email', async () => {
  const details = { name: 'Test Shopper', email: 'test@example.org', password: 'sample-pass' };
  const results = await Promise.all([register(details), register(details)]);
  assert.equal(results.filter(result => result.ok).length, 1);
  assert.equal(S.users.filter(user => user.email === details.email).length, 1);
});

test('new order numbers do not collide with gaps in saved history', () => {
  S.orders = [{ id: 'STR-2202', demo: false }];
  addToCart('p16', 'ONE');
  assert.equal(placeOrder(customer).order.id, 'STR-2203');
});

test('accepted accounts survive a storage round trip and oversized names are rejected', async () => {
  const details = { name: 'N'.repeat(200), email: 'test@example.org', password: 'sample-pass' };
  assert.equal((await register({ ...details, name: 'N'.repeat(201) })).ok, false);
  const result = await register(details);
  assert.equal(result.ok, true);
  const restored = sanitizeRecords('users', JSON.parse(JSON.stringify(S.users)));
  assert.equal(restored.length, 1);
  assert.equal(restored[0].id, result.user.id);
  assert.equal(restored[0].name, details.name);
});

test('admin access follows the current user record', () => {
  S.users = [{ id: 'u-test', isAdmin: true }];
  S.session = { userId: 'u-test', admin: true };
  assert.equal(isAdmin(), true);
  S.users[0].isAdmin = false;
  assert.equal(isAdmin(), false);
  S.users = [];
  assert.equal(isAdmin(), false);
});

test('malformed persisted records recover without breaking initialization', async (t) => {
  const data = new Map(['catalog', 'orders', 'users', 'activity'].map(key => [`sutra_${key}_v1`, '[null,{}]']));
  const storage = { getItem: key => data.get(key) ?? null, setItem: (key, value) => data.set(key, value) };
  const local = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  const session = Object.getOwnPropertyDescriptor(globalThis, 'sessionStorage');
  Object.defineProperty(globalThis, 'localStorage', { value: storage, configurable: true });
  Object.defineProperty(globalThis, 'sessionStorage', { value: storage, configurable: true });
  t.after(() => {
    if (local) Object.defineProperty(globalThis, 'localStorage', local); else delete globalThis.localStorage;
    if (session) Object.defineProperty(globalThis, 'sessionStorage', session); else delete globalThis.sessionStorage;
  });
  await init();
  assert.equal(S.catalog.length, SEED_CATALOG.length);
  assert.equal(S.users.length, 2);
  assert.deepEqual(S.orders, []);
  assert.deepEqual(S.activity, []);
  assert.ok(S.ready);

  // A damaged reserved account must be repaired without duplicating its ID.
  data.set('sutra_users_v1', JSON.stringify(S.users.map(user => ({ ...user, isAdmin: false }))));
  await init();
  assert.equal(S.users.filter(user => user.id === 'u-admin').length, 1);
  assert.equal(S.users.find(user => user.id === 'u-admin').isAdmin, true);
});
