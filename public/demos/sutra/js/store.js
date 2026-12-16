/* SUTRA store — single source of truth: browser storage with live cross-tab updates. */

import { CATEGORIES, SEED_CATALOG, seedOrders } from './data.js';
import { sanitizeRecords } from './persistence.js';

const K = {
  catalog: 'sutra_catalog_v1',
  orders: 'sutra_orders_v1',
  users: 'sutra_users_v1',
  session: 'sutra_session_v1',
  cart: 'sutra_cart_v1',
  activity: 'sutra_activity_v1',
};

/* ---------------- reactive-lite pub/sub ---------------- */
const subs = new Map();
export function on(evt, fn) {
  if (!subs.has(evt)) subs.set(evt, new Set());
  subs.get(evt).add(fn);
  return () => subs.get(evt)?.delete(fn);
}
function emit(evt, data) {
  subs.get(evt)?.forEach((fn) => {
    try { fn(data); } catch (e) { console.error('[sutra] listener', evt, e); }
  });
}

/* ---------------- state ---------------- */
export const S = {
  ready: false,
  route: { name: 'home', params: {}, query: {} },
  catalog: [],
  orders: [],
  users: [],
  activity: [],
  session: { userId: null, admin: false },
  cart: [], // [{pid, size, qty}]
};

/* ---------------- hashing (demo-grade; server-side auth required in production) ---------------- */
async function hashPass(salt, pass) {
  const text = `${salt}·${pass}`;
  if (globalThis.crypto?.subtle) {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
  }
  let h = 5381; // insecure fallback for non-secure contexts, demo only
  for (const c of text) h = ((h * 33) ^ c.charCodeAt(0)) >>> 0;
  return 'x' + h.toString(16);
}

/* ---------------- persistence ---------------- */
function read(key, fallback) {
  try {
    const storage = key === 'session' ? sessionStorage : localStorage;
    const value = JSON.parse(storage.getItem(K[key]));
    if (key === 'session') return typeof value?.userId === 'string' ? value : fallback;
    return sanitizeRecords(key, value) ?? fallback;
  } catch {
    return fallback;
  }
}

function write(key) {
  try {
    const storage = key === 'session' ? sessionStorage : localStorage;
    storage.setItem(K[key], JSON.stringify(S[key]));
  } catch {
    // The demo remains usable in memory when storage is unavailable.
  }
}

// Native storage events already reach the other tabs, never the writer.
// Reading the latest value also coalesces back-to-back updates.
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    const keys = Object.keys(K).filter(key => key !== 'session' && (event.key === null || K[key] === event.key));
    for (const key of keys) {
      const fallback = key === 'catalog' ? structuredClone(SEED_CATALOG) : [];
      const value = key === 'cart' ? sanitizeCart(read(key, [])) : read(key, fallback);
      if (JSON.stringify(value) === JSON.stringify(S[key])) continue;
      S[key] = value;
      emit(key);
    }
  });
}

function commit(key) {
  write(key);
  emit(key);
}

/* ---------------- activity log ---------------- */
let actSeq = 0;
export function logActivity(kind, text, meta = {}) {
  S.activity.unshift({ id: `a${Date.now()}-${++actSeq}`, ts: Date.now(), kind, text, meta });
  if (S.activity.length > 80) S.activity.length = 80;
  commit('activity');
}

/* ---------------- catalog ---------------- */
export const productById = (id) => S.catalog.find((p) => p.id === id);
export const liveCatalog = () => S.catalog.filter((p) => p.live);
export const stockOf = (p) => Object.values(p.sizes).reduce((a, b) => a + b, 0);
export const LOW_STOCK = 8;
export const money = (n) => '$' + Math.round(n).toLocaleString('en-US');

/* ---------------- cart ---------------- */
// Persisted carts can arrive from an older catalog, another tab or a hand-edited
// storage value. Keep only lines the storefront can actually render and price.
export function sanitizeCart(value) {
  if (!Array.isArray(value)) return [];
  const clean = [];
  for (const item of value) {
    const pid = item?.pid;
    const size = item?.size;
    const qty = Number(item?.qty);
    const product = productById(pid);
    if (!product || typeof size !== 'string' || !Object.hasOwn(product.sizes, size)) continue;
    if (!Number.isInteger(qty) || qty < 1) continue;
    const existing = clean.find((line) => line.pid === pid && line.size === size);
    if (existing) existing.qty = Math.min(999, existing.qty + qty);
    else clean.push({ pid, size, qty: Math.min(999, qty) });
  }
  return clean;
}
export function cartCount() {
  return S.cart.reduce((a, it) => a + (Number.isInteger(it.qty) ? it.qty : 0), 0);
}
export function cartDetails() {
  return S.cart
    .map((it) => {
      const product = productById(it.pid);
      if (!product) return null;
      return { ...it, product, line: product.price * it.qty };
    })
    .filter(Boolean);
}
export const FREE_SHIP_AT = 150;
export function cartTotals(details = cartDetails()) {
  const subtotal = details.reduce((sum, item) => sum + item.line, 0);
  const shipping = subtotal > 0 && subtotal < FREE_SHIP_AT ? 12 : 0;
  return { subtotal, shipping, total: subtotal + shipping };
}

export function addToCart(pid, size, qty = 1) {
  const p = productById(pid);
  if (!p?.live) return { ok: false, error: 'Product is unavailable' };
  if (typeof size !== 'string' || !Object.hasOwn(p.sizes, size)) return { ok: false, error: 'Choose a size' };
  if (!Number.isInteger(qty) || qty < 1) return { ok: false, error: 'Invalid quantity' };
  const stock = p.sizes[size] ?? 0;
  const existing = S.cart.find((it) => it.pid === pid && it.size === size);
  const newQty = (existing?.qty || 0) + qty;
  if (newQty > stock) return { ok: false, error: stock === 0 ? 'That size is sold out' : `Only ${stock} left in that size` };
  if (existing) existing.qty = newQty;
  else S.cart.push({ pid, size, qty });
  commit('cart');
  return { ok: true };
}
export function setCartQty(pid, size, qty) {
  const it = S.cart.find((i) => i.pid === pid && i.size === size);
  const product = productById(pid);
  if (!it || !product || !Object.hasOwn(product.sizes, size) || !Number.isInteger(qty)) return;
  const stock = product.sizes[size] ?? 0;
  it.qty = Math.max(1, Math.min(qty, Math.max(stock, 1)));
  commit('cart');
}
export function removeFromCart(pid, size) {
  const idx = S.cart.findIndex((i) => i.pid === pid && i.size === size);
  if (idx > -1) {
    const [removed] = S.cart.splice(idx, 1);
    commit('cart');
    return removed;
  }
  return null;
}
export function restoreCartItem(item) { return addToCart(item.pid, item.size, item.qty); }
export function clearCart() { S.cart = []; commit('cart'); }

/* ---------------- auth ---------------- */
export const currentUser = () => S.users.find((u) => u.id === S.session.userId) || null;
export const isAdmin = () => currentUser()?.isAdmin === true;
const emailOk = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e);

export async function register({ name, email, password, addr = null } = {}) {
  email = typeof email === 'string' ? email.trim().toLowerCase() : '';
  if (typeof name !== 'string' || name.trim().length < 2 || name.trim().length > 200) return { ok: false, error: 'Enter a name from 2 to 200 characters' };
  if (!emailOk(email) || email.length > 254) return { ok: false, error: 'Enter a valid email address' };
  if (typeof password !== 'string' || password.length < 8 || password.length > 128) return { ok: false, error: 'Password needs 8–128 characters' };
  if (S.users.some((u) => u.email === email)) return { ok: false, error: 'An account with this email already exists — sign in instead' };
  const salt = globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2);
  const hash = await hashPass(salt, password);
  // Hashing yields to other submissions; recheck before committing the account.
  if (S.users.some((u) => u.email === email)) return { ok: false, error: 'An account with this email already exists — sign in instead' };
  const user = { id: 'u-' + (globalThis.crypto?.randomUUID?.() ?? Date.now().toString(36) + '-' + Math.random().toString(36).slice(2)), name: name.trim(), email, salt, hash, addr, isAdmin: false, created: Date.now() };
  S.users.push(user);
  S.session = { userId: user.id, admin: false };
  commit('users'); commit('session');
  logActivity('auth', `${user.name} created an account`);
  return { ok: true, user };
}

export async function login(email, password) {
  email = typeof email === 'string' ? email.trim().toLowerCase() : '';
  if (typeof password !== 'string') return { ok: false, error: 'Enter your password' };
  const user = S.users.find((u) => u.email === email);
  if (!user) return { ok: false, error: 'No account found for this email' };
  if (user.hash !== (await hashPass(user.salt, password))) return { ok: false, error: 'Incorrect password' };
  S.session = { userId: user.id, admin: !!user.isAdmin };
  commit('session');
  logActivity('auth', `${user.name} signed in`);
  return { ok: true, user };
}

export function logout() {
  const u = currentUser();
  S.session = { userId: null, admin: false };
  commit('session');
  if (u) logActivity('auth', `${u.name} signed out`);
}

export function saveProfile(patch = {}) {
  const u = currentUser();
  if (!u) return { ok: false, error: 'Sign in to save your details' };
  const name = String(patch.name ?? u.name).trim();
  if (name.length < 2 || name.length > 200) return { ok: false, error: 'Enter a name from 2 to 200 characters' };
  if (patch.addr && Object.values(patch.addr).some(value => typeof value !== 'string' || value.length > 300)) {
    return { ok: false, error: 'Address fields must be text up to 300 characters' };
  }
  u.name = name;
  if (patch.addr) u.addr = { ...(u.addr || {}), ...patch.addr };
  commit('users');
  return { ok: true };
}

/* ---------------- orders ---------------- */
const ORDER_STATUS = ['placed', 'packed', 'shipped', 'delivered'];
export const statusLabel = { placed: 'Placed', packed: 'Packed', shipped: 'Shipped', delivered: 'Delivered' };

export function placeOrder({ email, name, addr } = {}) {
  const details = cartDetails();
  if (!details.length) return { ok: false, error: 'Your cart is empty' };
  email = typeof email === 'string' ? email.trim().toLowerCase() : '';
  name = typeof name === 'string' ? name.trim() : '';
  addr = {
    ...addr,
    line1: String(addr?.line1 || '').trim(),
    city: String(addr?.city || '').trim(),
    zip: String(addr?.zip || '').trim(),
    country: String(addr?.country || '').trim(),
  };
  if (!emailOk(email) || email.length > 254) return { ok: false, error: 'Enter a valid email for the receipt' };
  if (name.length < 2 || name.length > 200 || !addr.line1 || !addr.city || !addr.zip ||
      Object.values(addr).some(value => typeof value !== 'string' || value.length > 300)) {
    return { ok: false, error: 'Complete the shipping details (name up to 200 and address fields up to 300 characters)' };
  }

  if (details.length !== S.cart.length) return { ok: false, error: 'Your bag has changed. Review it before ordering.' };
  const lines = new Set();
  for (const d of details) {
    if (!Number.isInteger(d.qty) || d.qty < 1 || !Object.hasOwn(d.product.sizes, d.size)) {
      return { ok: false, error: 'Your bag has changed. Review it before ordering.' };
    }
    const key = `${d.pid}:${d.size}`;
    if (lines.has(key)) return { ok: false, error: 'Your bag has changed. Review it before ordering.' };
    lines.add(key);
    if (!d.product.live) return { ok: false, error: `${d.product.name} is unavailable. Remove it from your bag.` };
    const stock = d.product.sizes[d.size] ?? 0;
    if (d.qty > stock) return { ok: false, error: `${d.product.name} (${d.size}) has only ${stock} left — update your cart` };
  }
  const user = currentUser();
  const items = details.map((d) => ({ pid: d.pid, size: d.size, qty: d.qty, price: d.product.price }));
  const { shipping, total } = cartTotals(details);
  const order = {
    id: 'STR-' + (S.orders.reduce((max, o) => Math.max(max, Number(o.id.slice(4)) || 0), 2200) + 1),
    ts: Date.now(), email, name, userId: user?.id ?? null,
    items, shipping, total, status: 'placed',
    addr, demo: false,
  };
  S.orders.push(order);

  // real-time inventory: decrement stock for every purchased size
  const touched = [];
  for (const it of items) {
    const p = productById(it.pid);
    if (p) { p.sizes[it.size] = Math.max(0, (p.sizes[it.size] ?? 0) - it.qty); p.updated = Date.now(); touched.push(p.name); }
  }
  S.cart = [];
  if (user && user.email === email && user.addr == null) { user.addr = addr; }
  commit('orders'); commit('catalog'); commit('cart');
  if (user && user.email === email) commit('users');
  logActivity('order', `New order ${order.id} — ${money(total)} · ${items.reduce((a, i) => a + i.qty, 0)} items`, { orderId: order.id });
  logActivity('stock', `Inventory updated: ${touched.join(', ')}`);
  return { ok: true, order };
}

export function setOrderStatus(id, status) {
  const o = S.orders.find((x) => x.id === id);
  if (!o || !ORDER_STATUS.includes(status)) return;
  o.status = status;
  commit('orders');
  logActivity('status', `Order ${id} → ${statusLabel[status]}`, { orderId: id });
}

/* ---------------- admin: catalog mutations ---------------- */
export function updateProduct(id, patch = {}, note) {
  const p = productById(id);
  if (!p) return { ok: false, error: 'Not found' };
  if (patch.cat != null && !CATEGORIES.some((category) => category.id === patch.cat)) {
    return { ok: false, error: 'Unknown category' };
  }
  const before = { price: p.price, stock: { ...p.sizes }, live: p.live, cat: p.cat };
  const price = Number(patch.price ?? p.price);
  if (!Number.isInteger(price) || price < 1 || price > 9999) {
    return { ok: false, error: 'Enter a whole dollar price from $1 to $9,999' };
  }
  const sizes = { ...p.sizes };
  if (patch.sizes) {
    for (const [size, v] of Object.entries(patch.sizes)) {
      const n = Number(v);
      if (v === '' || !Number.isInteger(n) || n < 0 || n > 999) return { ok: false, error: 'Stock must be 0–999' };
      if (!Object.hasOwn(p.sizes, size)) return { ok: false, error: `Unknown size ${size}` };
      sizes[size] = n;
    }
  }
  p.sizes = sizes;
  p.price = price;
  if (patch.live != null) p.live = !!patch.live;
  if (patch.cat != null) p.cat = patch.cat;
  p.updated = Date.now();
  commit('catalog');

  if (note) logActivity('edit', note(p, before));
  return { ok: true };
}

export function bulkUpdate(ids = [], op = {}) {
  if (!['price', 'stock', 'live', 'cat'].includes(op?.kind)) return { ok: false, error: 'Unknown bulk action' };
  if (op.kind === 'cat' && !CATEGORIES.some((category) => category.id === op.cat)) {
    return { ok: false, error: 'Unknown category' };
  }
  const targets = [...new Set(ids)].map(productById).filter(Boolean);
  if (!targets.length) return { ok: false, error: 'Nothing selected' };
  if (op.kind === 'stock' && !Number.isInteger(op.delta)) return { ok: false, error: 'Enter a whole number of units' };
  if (op.kind === 'price' && !Number.isFinite(op.pct)) return { ok: false, error: 'Enter a price percentage' };
  if (op.kind === 'price' && targets.some(p => Math.round(p.price * (1 + op.pct / 100)) > 9999)) {
    return { ok: false, error: 'A price would exceed $9,999' };
  }
  for (const p of targets) {
    if (op.kind === 'price') {
      const v = Math.max(1, Math.round(p.price * (1 + op.pct / 100)));
      p.price = v;
    } else if (op.kind === 'stock') {
      for (const s of Object.keys(p.sizes)) p.sizes[s] = Math.max(0, Math.min(999, p.sizes[s] + op.delta));
    } else if (op.kind === 'live') {
      p.live = !!op.value;
    } else if (op.kind === 'cat') {
      p.cat = op.cat;
    }
    p.updated = Date.now();
  }
  commit('catalog');
  const label = { price: `price ${op.pct > 0 ? '+' : ''}${op.pct}%`, stock: `stock ${op.delta > 0 ? '+' : ''}${op.delta}`, live: op.value ? 'published' : 'hidden', cat: `moved to ${op.cat}` }[op.kind];
  const note = `Bulk ${label} on ${targets.length} product${targets.length > 1 ? 's' : ''}`;
  logActivity('bulk', note, { ids });
  return { ok: true, note };
}

/* ---------------- analytics (computed, includes seeded demo history) ---------------- */
export function analytics() {
  const days = [...Array(14)].map((_, i) => {
    const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - (13 - i));
    return d;
  });
  const buckets = days.map((d) => ({ d, label: `${d.getMonth() + 1}/${d.getDate()}`, revenue: 0, orders: 0, units: 0 }));
  for (const o of S.orders) {
    const d = new Date(o.ts); d.setHours(0, 0, 0, 0);
    const b = buckets.find((x) => x.d.getTime() === d.getTime());
    if (!b) continue;
    b.revenue += o.total; b.orders += 1; b.units += o.items.reduce((a, i) => a + i.qty, 0);
  }
  const byCat = {};
  for (const o of S.orders) for (const it of o.items) {
    const p = productById(it.pid); if (!p) continue;
    byCat[p.cat] = byCat[p.cat] || { revenue: 0, units: 0 };
    byCat[p.cat].revenue += it.price * it.qty; byCat[p.cat].units += it.qty;
  }
  const lowStock = liveCatalog().filter((p) => stockOf(p) <= LOW_STOCK).sort((a, b) => stockOf(a) - stockOf(b));
  const top = [...S.orders.flatMap((o) => o.items.map((it) => ({ pid: it.pid, qty: it.qty, rev: it.qty * it.price })))]
    .reduce((acc, it) => { acc[it.pid] = acc[it.pid] || { pid: it.pid, qty: 0, rev: 0 }; acc[it.pid].qty += it.qty; acc[it.pid].rev += it.rev; return acc; }, {});
  const topProducts = Object.values(top).sort((a, b) => b.rev - a.rev).slice(0, 5)
    .map((t) => ({ ...t, product: productById(t.pid) })).filter((t) => t.product);
  return {
    buckets,
    byCat,
    lowStock,
    topProducts,
    revenue14: buckets.reduce((a, b) => a + b.revenue, 0),
    orders14: buckets.reduce((a, b) => a + b.orders, 0),
    units14: buckets.reduce((a, b) => a + b.units, 0),
  };
}

/* ---------------- init ---------------- */
export async function init() {
  S.catalog = read('catalog', null);
  if (!S.catalog?.length) { S.catalog = structuredClone(SEED_CATALOG); write('catalog'); }
  S.orders = read('orders', null);
  if (!S.orders) { S.orders = seedOrders(); write('orders'); }

  S.activity = read('activity', []);
  const storedCart = read('cart', []);
  S.cart = sanitizeCart(storedCart);
  if (JSON.stringify(S.cart) !== JSON.stringify(storedCart)) write('cart');
  S.session = read('session', { userId: null, admin: false });

  const users = read('users', []);
  const originalUsers = JSON.stringify(users);
  const removeReserved = (id, email) => {
    for (let i = users.length - 1; i >= 0; i--) {
      if (users[i].id === id || users[i].email === email) users.splice(i, 1);
    }
  };
  if (!users.some((u) => u.id === 'u-admin' && u.email === 'admin@sutra.demo' && u.isAdmin)) {
    removeReserved('u-admin', 'admin@sutra.demo');
    const salt = 'admin-salt';
    users.push({ id: 'u-admin', name: 'Store Admin', email: 'admin@sutra.demo', salt, hash: await hashPass(salt, 'sutra-admin'), isAdmin: true, addr: null, created: Date.now() });
  }
  if (!users.some((u) => u.id === 'u-demo' && u.email === 'demo@sutra.demo' && !u.isAdmin)) {
    removeReserved('u-demo', 'demo@sutra.demo');
    const salt = 'demo-salt';
    users.push({ id: 'u-demo', name: 'Demo Customer', email: 'demo@sutra.demo', salt, hash: await hashPass(salt, 'demo-pass'), isAdmin: false, addr: { line1: '14 Foundry Lane', city: 'Portland', zip: '97209', country: 'United States' }, created: Date.now() });
  }
  S.users = users;
  if (JSON.stringify(users) !== originalUsers) write('users');

  // Validate the session against the user records, including the admin flag,
  // so a stale or edited session can never keep elevated access.
  const sessionUser = S.users.find((u) => u.id === S.session.userId);
  S.session = sessionUser
    ? { userId: sessionUser.id, admin: sessionUser.isAdmin === true }
    : { userId: null, admin: false };
  S.ready = true;
  emit('ready');
}

/* ---------------- router ---------------- */
export function navigate(hash) { location.hash = hash; }
export function parseRoute() {
  const raw = location.hash.replace(/^#\/?/, '');
  const [pathPart, queryPart] = raw.split('?', 2);
  const segs = pathPart.split('/').filter(Boolean);
  const query = Object.fromEntries(new URLSearchParams(queryPart));
  const name = segs[0] || 'home';
  S.route = { name, params: segs, query };
  emit('route', S.route);
  emit('change');
  return S.route;
}
