/* SUTRA admin console — realtime dashboard, product management, bulk ops, orders. */

import {
  S, on, money, productById, stockOf, LOW_STOCK, isAdmin, currentUser, login, logout,
  updateProduct, bulkUpdate, setOrderStatus, statusLabel, analytics,
} from './store.js';
import { CATEGORIES, COLORWAYS, px } from './data.js';
import { $, $$, esc, toast, render, relTime } from './ui.js';

const relT = (ts) => relTime(ts);

/* ---------------- login ---------------- */
export function adminLoginView() {
  return `
  <div class="wrap auth">
    <div class="auth__card auth__card--admin">
      <p class="eyebrow eyebrow--admin">SUTRA Console</p>
      <h1 class="page-title">Admin sign-in</h1>
      <p class="page-sub">Real-time inventory, orders and storefront editing.</p>
      <form id="adminAuthForm" novalidate>
        <div class="field"><label for="adEmail">Email</label><input id="adEmail" type="email" autocomplete="email" placeholder="admin@sutra.demo"><p class="ferr" data-err="email"></p></div>
        <div class="field"><label for="adPass">Password</label><input id="adPass" type="password" autocomplete="current-password" placeholder="••••••••"><p class="ferr" data-err="password"></p></div>
        <button class="btn btn--primary btn--block" type="submit">Open console</button>
        <p class="ferr center" data-err="form"></p>
      </form>
      <div class="auth__demo">
        <p class="micro muted">This demo ships with an admin account</p>
        <div class="auth__demo-btns">
          <button class="btn btn--sm btn--primary" data-admin="demo-admin">Sign in as demo admin</button>
          <a class="btn btn--sm btn--ghost" href="#/">Back to storefront</a>
        </div>
        <p class="micro mono muted">admin@sutra.demo · sutra-admin</p>
      </div>
    </div>
  </div>`;
}

function bindAdminLogin() {
  const f = $('#adminAuthForm');
  if (!f) return;
  f.onsubmit = async (e) => {
    e.preventDefault();
    const email = $('#adEmail').value.trim().toLowerCase();
    const pass = $('#adPass').value;
    const res = await login(email, pass);
    if (res.ok && res.user.isAdmin) { toast('Console open — live sync active'); render(); }
    else if (res.ok) { logout(); toast('That account is not an admin'); }
    else {
      const el = f.querySelector(`[data-err="${/email/i.test(res.error) ? 'email' : /password/i.test(res.error) ? 'password' : 'form'}"]`);
      if (el) el.textContent = res.error; else toast(res.error);
    }
  };
}

/* ---------------- layout ---------------- */
const NAV = [
  { id: 'overview', label: 'Overview', icon: '<path d="M3 13h8V3H3ZM13 21h8V11h-8ZM3 21h8v-5H3ZM13 8h8V3h-8Z"/>' },
  { id: 'products', label: 'Products', icon: '<path d="m7.5 4.3 9 5.2M21 16V8a2 2 0 0 0-1-1.7l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.7l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5M12 22V12"/>' },
  { id: 'orders', label: 'Orders', icon: '<path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1"/>' },
];

export function renderAdmin(r) {
  if (!isAdmin()) { setTimeout(bindAdminLogin, 0); return adminLoginView(); }
  const sub = r.params[1] || 'overview';
  const user = currentUser();
  const body = sub === 'products' ? viewProducts() : sub === 'orders' ? viewOrders() : viewOverview();
  return `
  <div class="admin">
    <aside class="admin__rail">
      <a class="logo logo--light admin__logo" href="#/">SUTRA</a>
      <p class="admin__railsub">Console</p>
      <nav class="admin__nav" aria-label="Admin">
        ${NAV.map((n) => `<a href="#/admin/${n.id}" class="${sub === n.id ? 'is-cur' : ''}"${sub === n.id ? ' aria-current="page"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true">${n.icon}</svg>${n.label}</a>`).join('')}
      </nav>
      <div class="admin__railfoot">
        <a href="#/" class="admin__storefront"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>View storefront</a>
        <div class="admin__who"><span class="avatar" aria-hidden="true">${esc((user?.name || 'A')[0])}</span><div><b>${esc(user?.name || 'Admin')}</b><span class="live-pill"><i></i>Live sync</span></div></div>
        <button class="btn btn--sm btn--ghost btn--block" data-admin="logout">Sign out</button>
      </div>
    </aside>
    <div class="admin__main">${body}</div>
  </div>`;
}

const adminHead = (title, sub, extra = '') => `
  <header class="admin__head">
    <div><h1 class="admin__title" tabindex="-1">${title}</h1>${sub ? `<p class="admin__sub">${sub}</p>` : ''}</div>
    <div class="admin__head-actions">${extra}</div>
  </header>`;

/* ---------------- overview ---------------- */
function viewOverview() {
  const a = analytics();
  const maxRev = Math.max(...a.buckets.map((b) => b.revenue), 1);
  const catMax = Math.max(...Object.values(a.byCat).map((c) => c.revenue), 1);
  const feed = S.activity.slice(0, 14);
  return `
  ${adminHead('Overview', 'Last 14 days · updates land live as shoppers order and you edit', '<span class="live-pill live-pill--on"><i></i>Realtime</span>')}
  <div class="kpis">
    ${[
      { l: 'Revenue', v: money(a.revenue14), s: `${a.orders14} orders` },
      { l: 'Orders', v: a.orders14, s: '14-day total' },
      { l: 'Units sold', v: a.units14, s: 'all channels' },
      { l: 'Low stock', v: a.lowStock.length, s: `≤ ${LOW_STOCK} units`, warn: a.lowStock.length > 0 },
    ].map((k) => `<div class="kpi ${k.warn ? 'kpi--warn' : ''}"><span>${k.l}</span><b class="mono">${k.v}</b><i>${k.s}</i></div>`).join('')}
  </div>

  <div class="admin__grid">
    <section class="panel" aria-labelledby="revH">
      <div class="panel__head"><h2 id="revH">Revenue — 14 days</h2><span class="micro muted">hover a bar</span></div>
      <div class="chart" role="img" aria-label="Daily revenue bar chart for the last 14 days">
        ${a.buckets.map((b) => `
        <div class="chart__col" style="--h:${Math.max(3, Math.round((b.revenue / maxRev) * 100))}%" title="${b.label} — ${money(b.revenue)} · ${b.orders} orders">
          <span class="chart__bar"></span>
          <span class="chart__lab">${b.label.split('/')[1] % 2 === 0 ? b.label : ''}</span>
        </div>`).join('')}
      </div>
      <p class="micro muted">Includes seeded demo history — live orders append instantly.</p>
    </section>

    <section class="panel" aria-labelledby="catH">
      <div class="panel__head"><h2 id="catH">Revenue by category</h2></div>
      <div class="hbars">
        ${CATEGORIES.map((c) => {
          const v = a.byCat[c.id]?.revenue || 0;
          return `<div class="hbar"><span class="hbar__l">${c.label}</span><div class="hbar__track"><span style="width:${Math.round((v / catMax) * 100)}%"></span></div><span class="hbar__v mono">${money(v)}</span></div>`;
        }).join('')}
      </div>
      <div class="panel__head" style="margin-top:18px"><h2 id="topH">Top sellers</h2></div>
      <ol class="toplist">
        ${a.topProducts.map((t, i) => `<li><span class="toplist__n mono">${i + 1}</span><span class="toplist__name">${esc(t.product.name)}</span><span class="mono muted">${t.qty} u</span><b class="mono">${money(t.rev)}</b></li>`).join('')}
      </ol>
    </section>

    <section class="panel" aria-labelledby="feedH">
      <div class="panel__head"><h2 id="feedH">Live activity</h2><span class="live-pill live-pill--on"><i></i>streaming</span></div>
      ${feed.length ? `<ul class="feed">${feed.map((f) => `
        <li class="feed__item feed__item--${esc(f.kind)}">
          <span class="feed__dot" aria-hidden="true"></span>
          <div><p>${esc(f.text)}</p><time class="micro muted" datetime="${new Date(f.ts).toISOString()}">${relT(f.ts)}</time></div>
        </li>`).join('')}</ul>` : '<p class="muted">Quiet so far. Place an order in another tab, or edit a product — events stream here instantly.</p>'}
    </section>

    <section class="panel" aria-labelledby="lowH">
      <div class="panel__head"><h2 id="lowH">Low stock</h2><span class="micro muted">tap +10 to restock live</span></div>
      ${a.lowStock.length ? `<ul class="lowlist">
        ${a.lowStock.slice(0, 8).map((p) => `
        <li>
          <div class="lowlist__id"><b>${esc(p.name)}</b><span class="micro mono muted">${p.sku}</span></div>
          <span class="pill pill--low mono">${stockOf(p)} left</span>
          <button class="btn btn--sm" data-admin="restock" data-pid="${p.id}">+10 all sizes</button>
        </li>`).join('')}
      </ul>` : '<p class="muted">Everything is comfortably stocked.</p>'}
    </section>
  </div>`;
}

/* ---------------- products ---------------- */
let sel = new Set();
let q = '';
let catF = 'all';

function viewProducts() {
  const list = visibleList()
    .sort((a, b) => a.sku.localeCompare(b.sku));
  return `
  ${adminHead('Products', 'Edit price or stock inline — changes broadcast to every open storefront tab instantly',
    `<label class="searchbox"><span class="vh">Search products</span><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m21 21-4-4"/></svg><input id="admQ" placeholder="Search name, SKU, colour" value="${esc(q)}"></label>
     <label class="vh" for="admCat">Filter category</label>
     <select id="admCat"><option value="all">All categories</option>${CATEGORIES.map((c) => `<option value="${c.id}" ${catF === c.id ? 'selected' : ''}>${c.label}</option>`).join('')}</select>`)}
  <div class="atable-wrap">
  <table class="atable">
    <thead>
      <tr>
        <th class="atable__ck"><input type="checkbox" data-admin="sel-all" ${list.length && list.every((p) => sel.has(p.id)) ? 'checked' : ''} aria-label="Select all products"></th>
        <th>Product</th><th>Category</th><th class="atable__num">Price</th><th>Stock by size</th><th>Total</th><th>Status</th><th>Updated</th>
      </tr>
    </thead>
    <tbody>
      ${list.map((p) => `
      <tr data-row="${p.id}" class="${sel.has(p.id) ? 'is-sel' : ''}">
        <td class="atable__ck"><input type="checkbox" data-admin="sel" data-pid="${p.id}" ${sel.has(p.id) ? 'checked' : ''} aria-label="Select ${esc(p.name)}"></td>
        <td class="atable__prod">
          <img src="${px(p.img, 120)}" alt="" width="44" height="55" loading="lazy" onerror="window.__imgFallback(this)" data-name="${esc(p.name)}">
          <div><b>${esc(p.name)}</b><span class="micro mono muted">${p.sku} · <i class="swatch swatch--xs" style="--sw:${COLORWAYS[p.color]?.hex || '#C5620B'}"></i> ${COLORWAYS[p.color]?.label || p.color}</span></div>
        </td>
        <td><span class="cat-tag">${CATEGORIES.find((c) => c.id === p.cat)?.label || p.cat}</span></td>
        <td class="atable__num"><label class="vh" for="pr_${p.id}">Price of ${esc(p.name)}</label><input class="cell-in cell-in--price mono" id="pr_${p.id}" type="number" min="1" max="9999" value="${p.price}" data-admin-input="price" data-pid="${p.id}"></td>
        <td class="atable__sizes">${Object.entries(p.sizes).map(([s, n]) => `
          <span class="sizestepper"><b>${s}</b><label class="vh" for="st_${p.id}_${s}">Stock ${s}</label><input class="cell-in mono" id="st_${p.id}_${s}" type="number" min="0" max="999" value="${n}" data-admin-input="stock" data-pid="${p.id}" data-size="${s}"></span>`).join('')}
        </td>
        <td class="mono ${stockOf(p) <= LOW_STOCK ? 'is-low' : ''}">${stockOf(p)}</td>
        <td><button class="status status--${p.live ? 'live' : 'off'}" data-admin="toggle-live" data-pid="${p.id}" aria-pressed="${p.live}">${p.live ? 'Live' : 'Hidden'}</button></td>
        <td class="micro muted">${relT(p.updated)}</td>
      </tr>`).join('')}
    </tbody>
  </table>
  ${list.length === 0 ? '<div class="empty sm"><h2>No matches</h2><p>Try a different search or category.</p></div>' : ''}
  </div>
  <div class="bulkbar ${sel.size ? 'is-on' : ''}" role="group" aria-label="Bulk actions" ${sel.size ? '' : 'inert'}>
    <b class="mono">${sel.size} selected</b>
    <div class="bulkbar__group">
      <span>Price</span>
      <label class="vh" for="bulkPct">Percent change</label>
      <input id="bulkPct" type="number" placeholder="±%" style="width:72px">
      <button class="btn btn--sm" data-admin="bulk-price">Apply %</button>
      <button class="btn btn--sm btn--ghost" data-admin="bulk-price" data-pct="-10">−10%</button>
      <button class="btn btn--sm btn--ghost" data-admin="bulk-price" data-pct="10">+10%</button>
    </div>
    <div class="bulkbar__group">
      <span>Stock</span>
      <label class="vh" for="bulkQty">Units change</label>
      <input id="bulkQty" type="number" placeholder="±N" style="width:72px">
      <button class="btn btn--sm" data-admin="bulk-stock">Apply units</button>
      <button class="btn btn--sm btn--ghost" data-admin="bulk-stock" data-qty="-5">−5</button>
      <button class="btn btn--sm btn--ghost" data-admin="bulk-stock" data-qty="5">+5</button>
    </div>
    <div class="bulkbar__group">
      <button class="btn btn--sm btn--ghost" data-admin="bulk-visibility" data-v="0">Hide</button>
      <button class="btn btn--sm btn--ghost" data-admin="bulk-visibility" data-v="1">Publish</button>
      <label class="vh" for="bulkCat">Move to category</label>
      <select id="bulkCat"><option value="">Move to…</option>${CATEGORIES.map((c) => `<option value="${c.id}">${c.label}</option>`).join('')}</select>
    </div>
    <button class="btn btn--sm btn--ghost" data-admin="sel-none">Clear</button>
  </div>`;
}

/* ---------------- orders ---------------- */
function viewOrders() {
  const list = [...S.orders].sort((a, b) => b.ts - a.ts).slice(0, 60);
  return `
  ${adminHead('Orders', 'Status changes broadcast to the customer’s order history in real time')}
  <div class="atable-wrap">
  <table class="atable atable--orders">
    <thead><tr><th>Order</th><th>Date</th><th>Customer</th><th>Items</th><th class="atable__num">Total</th><th>Status</th></tr></thead>
    <tbody>
      ${list.map((o) => `
      <tr>
        <td><details class="odet"><summary class="mono">${o.id}${o.demo ? ' <i class="micro muted">demo</i>' : ''}</summary>
          <div class="odet__body">${o.items.map((it) => { const p = productById(it.pid); return `<div class="odet__line"><span>${esc(p?.name || it.pid)}</span><span class="muted">size ${it.size} × ${it.qty}</span><span class="mono">${money(it.price * it.qty)}</span></div>`; }).join('')}
          ${o.addr ? `<p class="micro muted">Ship to: ${esc(o.name)}, ${esc(o.addr.line1)}, ${esc(o.addr.city)} ${esc(o.addr.zip)}, ${esc(o.addr.country)}</p>` : ''}
          </div></details></td>
        <td class="micro">${new Date(o.ts).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}<br><span class="muted">${relT(o.ts)}</span></td>
        <td>${esc(o.name)}<br><span class="micro muted">${esc(o.email)}</span></td>
        <td class="mono">${o.items.reduce((s, i) => s + i.qty, 0)}</td>
        <td class="atable__num mono">${money(o.total)}</td>
        <td>
          <label class="vh" for="ost_${o.id}">Status of ${o.id}</label>
          <select id="ost_${o.id}" class="statussel statussel--${o.status}" data-admin-input="order-status" data-oid="${o.id}">
            ${['placed', 'packed', 'shipped', 'delivered'].map((s) => `<option value="${s}" ${o.status === s ? 'selected' : ''}>${statusLabel[s]}</option>`).join('')}
          </select>
        </td>
      </tr>`).join('')}
    </tbody>
  </table>
  </div>
  <p class="micro muted">Showing latest ${list.length} of ${S.orders.length} (demo history included).</p>`;
}

/* ---------------- admin events ---------------- */
document.addEventListener('click', (e) => {
  const t = e.target.closest('[data-admin]');
  if (!t) return;
  const act = t.dataset.admin;
  if (act === 'logout') { logout(); toast('Signed out of console'); render(); return; }
  if (act === 'demo-admin') { (async () => { const r = await login('admin@sutra.demo', 'sutra-admin'); if (r.ok) { toast('Console open — live sync active'); render(); } })(); return; }
  if (act === 'restock') {
    const p = productById(t.dataset.pid);
    if (!p) return;
    const sizes = {}; for (const s of Object.keys(p.sizes)) sizes[s] = p.sizes[s] + 10;
    const res = updateProduct(p.id, { sizes }, (pr) => `Restocked “${pr.name}” +10 per size`);
    if (res.ok) toast(`${p.name} restocked — storefront updated live`);
    return;
  }
  if (act === 'toggle-live') {
    const p = productById(t.dataset.pid);
    if (p) { updateProduct(p.id, { live: !p.live }, (pr) => `${pr.live ? 'Published' : 'Hid'} “${pr.name}”`); }
    return;
  }
  if (act === 'sel') { const id = t.dataset.pid; t.checked ? sel.add(id) : sel.delete(id); refreshProducts(); return; }
  if (act === 'sel-all') {
    const list = visibleList();
    if (t.checked) list.forEach((p) => sel.add(p.id)); else list.forEach((p) => sel.delete(p.id));
    refreshProducts(); return;
  }
  if (act === 'sel-none') { sel.clear(); refreshProducts(); return; }
  if (act === 'bulk-price') {
    const pct = t.dataset.pct != null ? +t.dataset.pct : +$('#bulkPct')?.value;
    if (!Number.isFinite(pct) || pct === 0 || pct < -95 || pct > 500) { toast('Enter a price % between −95 and 500'); return; }
    const res = bulkUpdate([...sel], { kind: 'price', pct });
    if (res.ok) { toast(res.note); sel.clear(); refreshProducts(); } else toast(res.error);
    return;
  }
  if (act === 'bulk-stock') {
    const delta = t.dataset.qty != null ? +t.dataset.qty : +$('#bulkQty')?.value;
    if (!Number.isFinite(delta) || delta === 0 || delta < -999 || delta > 999) { toast('Enter a stock adjustment between −999 and 999'); return; }
    const res = bulkUpdate([...sel], { kind: 'stock', delta });
    if (res.ok) { toast(res.note); sel.clear(); refreshProducts(); } else toast(res.error);
    return;
  }
  if (act === 'bulk-visibility') {
    const res = bulkUpdate([...sel], { kind: 'live', value: t.dataset.v === '1' });
    if (res.ok) { toast(res.note); sel.clear(); refreshProducts(); } else toast(res.error);
    return;
  }
});

document.addEventListener('input', (e) => {
  const t = e.target;
  if (t.id === 'admQ') { q = t.value; debounceProducts(); return; }
  if (t.id === 'admCat') { catF = t.value; refreshProducts(); return; }
});

document.addEventListener('change', (e) => {
  const t = e.target;
  const act = t.dataset.adminInput;
  if (act === 'price') {
    const p = productById(t.dataset.pid);
    const res = updateProduct(t.dataset.pid, { price: t.value }, (pr, before) => `Price of “${pr.name}” ${money(before.price)} → ${money(pr.price)}`);
    if (!res.ok) { toast(res.error); if (p) t.value = p.price; }
    return;
  }
  if (act === 'stock') {
    const p = productById(t.dataset.pid);
    const res = updateProduct(t.dataset.pid, { sizes: { [t.dataset.size]: t.value } }, (pr, before) => `Stock “${pr.name}” ${t.dataset.size}: ${before.stock[t.dataset.size]} → ${pr.sizes[t.dataset.size]}`);
    if (!res.ok) { toast(res.error); if (p) t.value = p.sizes[t.dataset.size]; }
    return;
  }
  if (act === 'order-status') {
    setOrderStatus(t.dataset.oid, t.value);
    toast(`${t.dataset.oid} → ${statusLabel[t.value]} — customer view updated`);
    return;
  }
  if (t.id === 'bulkCat' && t.value) {
    const res = bulkUpdate([...sel], { kind: 'cat', cat: t.value });
    if (res.ok) { toast(res.note); sel.clear(); t.value = ''; refreshProducts(); } else toast(res.error);
    return;
  }
});

const visibleList = () => S.catalog
  .filter((p) => (catF === 'all' || p.cat === catF) && (p.name + ' ' + p.sku + ' ' + p.color).toLowerCase().includes(q.toLowerCase()));

let qTimer = null;
function debounceProducts() {
  clearTimeout(qTimer);
  qTimer = setTimeout(refreshProducts, 180);
}

// Keep search focus and table scroll while filtering or receiving stock updates.
function refreshProducts() {
  if (S.route.name !== 'admin' || S.route.params[1] !== 'products') return;
  const main = $('.admin__main');
  if (!main) return;
  const table = $('.atable-wrap', main);
  const active = document.activeElement;
  if (active?.matches?.('.atable input[type=number]')) {
    active.addEventListener('blur', () => setTimeout(refreshProducts, 0), { once: true });
    return;
  }
  const fresh = document.createElement('div');
  fresh.innerHTML = viewProducts();
  const left = table.scrollLeft;
  const restoreFocus = main.contains(active);
  const data = { ...active.dataset };
  const activeId = active.id;
  table.replaceChildren(...$('.atable-wrap', fresh).childNodes);
  $('.bulkbar', main).replaceWith($('.bulkbar', fresh));
  table.scrollLeft = left;
  if (restoreFocus && !active.isConnected) {
    const replacement = activeId ? document.getElementById(activeId) : $$('[data-admin]', main)
      .find(control => Object.entries(data).every(([key, value]) => control.dataset[key] === value));
    // A completed bulk action hides its own controls. Return to product search.
    const target = replacement && !replacement.closest('[inert]') ? replacement : $('#admQ');
    target?.focus({ preventScroll: true });
  }
}

function refreshConsole(changed) {
  if (S.route.name !== 'admin') return;
  const main = $('.admin__main');
  if (!main) return;
  const sub = S.route.params[1] || 'overview';
  if (sub === 'products') {
    if (changed === 'catalog') refreshProducts();
  } else if (sub === 'orders') {
    if (changed !== 'orders') return;
    const table = $('.atable-wrap', main);
    const left = table.scrollLeft;
    const activeId = document.activeElement?.id;
    const opened = $$('.odet[open]', main).map(d => d.querySelector('summary').textContent);
    main.innerHTML = viewOrders();
    $('.atable-wrap', main).scrollLeft = left;
    for (const d of $$('.odet', main)) d.open = opened.includes(d.querySelector('summary').textContent);
    if (activeId) document.getElementById(activeId)?.focus({ preventScroll: true });
  } else {
    const active = document.activeElement;
    const focused = main.contains(active);
    const pid = active?.dataset?.pid;
    main.innerHTML = viewOverview();
    if (focused) {
      const replacement = $$('[data-admin="restock"]', main).find(button => button.dataset.pid === pid);
      (replacement || $('h1', main))?.focus({ preventScroll: true });
    }
  }
}

for (const event of ['catalog', 'orders', 'activity']) on(event, () => refreshConsole(event));
