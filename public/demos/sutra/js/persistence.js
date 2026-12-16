/* Validate browser-owned data before any view or mutation consumes it. */
import { CATEGORIES, SEED_CATALOG } from './data.js';

const record = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const integer = (value, min, max) => Number.isSafeInteger(value) && value >= min && value <= max;
const date = value => integer(value, 0, 8.64e15);
const text = (value, max = 500) => typeof value === 'string' && value.length <= max;
const email = value => text(value, 254) && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
const id = value => text(value, 100) && /^[a-zA-Z0-9_-]+$/.test(value);
const category = value => CATEGORIES.some(item => item.id === value);
const seedById = new Map(SEED_CATALOG.map(product => [product.id, product]));
const statuses = new Set(['placed', 'packed', 'shipped', 'delivered']);

function address(value) {
  if (!record(value)) return null;
  return Object.fromEntries(['line1', 'city', 'zip', 'country'].map(key => [key,
    text(value[key], 300) ? value[key] : '',
  ]));
}

function unique(records, keys = ['id']) {
  const seen = keys.map(() => new Set());
  return records.filter(item => {
    if (keys.some((key, i) => seen[i].has(item[key]))) return false;
    keys.forEach((key, i) => seen[i].add(item[key]));
    return true;
  });
}

export function sanitizeRecords(key, value) {
  if (!Array.isArray(value)) return null;
  if (key === 'catalog') {
    const saved = new Map(value.filter(item => record(item) && seedById.has(item.id)).map(item => [item.id, item]));
    // Only price, category, visibility and stock can be edited in this demo.
    // Keep identifiers, markup-facing fields and size names from the catalog.
    return SEED_CATALOG.map(seed => {
      const product = structuredClone(seed);
      const item = saved.get(seed.id);
      if (!item) return product;
      if (integer(item.price, 1, 9999)) product.price = item.price;
      if (category(item.cat)) product.cat = item.cat;
      if (typeof item.live === 'boolean') product.live = item.live;
      if (date(item.updated)) product.updated = item.updated;
      if (record(item.sizes)) for (const size of Object.keys(product.sizes)) {
        if (integer(item.sizes[size], 0, 999)) product.sizes[size] = item.sizes[size];
      }
      return product;
    });
  }
  if (key === 'users') return unique(value.filter(user => record(user) && id(user.id) &&
    text(user.name, 200) && user.name.trim().length >= 2 && email(user.email) &&
    text(user.salt, 128) && typeof user.hash === 'string' && /^(?:[a-f0-9]{64}|x[a-f0-9]{1,8})$/.test(user.hash) && date(user.created))
    .map(user => ({
      id: user.id, name: user.name.trim(), email: user.email.trim().toLowerCase(),
      salt: user.salt, hash: user.hash, addr: address(user.addr), created: user.created,
      isAdmin: user.id === 'u-admin' && user.email === 'admin@sutra.demo' && user.isAdmin === true,
    })), ['id', 'email']);
  if (key === 'orders') return unique(value.filter(order => {
    if (!record(order) || !text(order.id, 20) || !/^STR-\d+$/.test(order.id) ||
        !integer(Number(order.id.slice(4)), 1, 999999999) || !date(order.ts) ||
        !email(order.email) || !text(order.name, 200) || !order.name.trim() ||
        !statuses.has(order.status) || !Array.isArray(order.items) || !order.items.length) return false;
    if (!order.items.every(item => record(item) && seedById.has(item.pid) &&
      typeof item.size === 'string' && Object.hasOwn(seedById.get(item.pid).sizes, item.size) &&
      integer(item.qty, 1, 999) && integer(item.price, 1, 9999))) return false;
    const shipping = order.shipping ?? 0;
    return integer(shipping, 0, 9999) && Number.isSafeInteger(order.total) &&
      order.total === order.items.reduce((sum, item) => sum + item.price * item.qty, shipping);
  }).map(order => ({
    id: order.id, ts: order.ts, email: order.email.trim().toLowerCase(), name: order.name.trim(),
    userId: id(order.userId) ? order.userId : null,
    items: order.items.map(({pid, size, qty, price}) => ({pid, size, qty, price})),
    shipping: order.shipping ?? 0, total: order.total, status: order.status,
    addr: address(order.addr), demo: order.demo === true,
  })));
  if (key === 'activity') return unique(value.filter(item => record(item) && id(item.id) && date(item.ts) &&
    ['auth', 'order', 'stock', 'status', 'edit', 'bulk'].includes(item.kind) && text(item.text, 2000))
    .map(({id, ts, kind, text}) => ({id, ts, kind, text}))).slice(0, 80);
  return value;
}
