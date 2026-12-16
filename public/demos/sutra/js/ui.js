/* SUTRA storefront — views, components, interactions. */

import {
  S, on, navigate, parseRoute, money, productById, liveCatalog, stockOf, LOW_STOCK,
  addToCart, setCartQty, removeFromCart, restoreCartItem, cartCount, cartDetails, cartTotals,
  FREE_SHIP_AT, currentUser, isAdmin, register, login, logout, saveProfile,
  placeOrder, statusLabel, updateProduct,
} from './store.js';
import { CATEGORIES, COLORWAYS, HERO_IMG, EDITORIAL_IMG, px } from './data.js';
import { renderAdmin, adminLoginView } from './admin.js';

/* ---------------- utils ---------------- */
export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const relTime = (ts) => {
  const m = Math.round((Date.now() - ts) / 60000);
  if (m < 1) return 'just now';
  if (m < 60) return `${m}m ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.round(h / 24)}d ago`;
};

window.__imgFallback = (img) => {
  if (img.dataset.fb) return;
  img.dataset.fb = '1';
  const name = img.dataset.name || 'SUTRA';
  const tint = img.dataset.tint || '#C5620B';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 750"><rect width="600" height="750" fill="#EFE6D2"/><path d="M0 520 600 340v410H0Z" fill="${tint}" opacity="0.9"/><path d="M0 0h600v120L0 300Z" fill="#040404" opacity="0.9"/><text x="48" y="640" font-family="Arial Black,Arial" font-size="64" font-weight="900" fill="#040404">${esc(name.slice(0, 14))}</text><text x="48" y="700" font-family="Arial" font-size="26" fill="#3d2b1a">SUTRA — image offline</text></svg>`;
  img.src = 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
};

const img = (photoId, { w = 800, cls = '', alt = '', name = 'SUTRA', tint = '#C5620B', eager = false } = {}) =>
  `<img src="${px(photoId, w)}" ${cls ? `class="${cls}"` : ''} alt="${esc(alt)}" width="${w}" height="${Math.round(w * 1.25)}"
    loading="${eager ? 'eager' : 'lazy'}" decoding="async" fetchpriority="${eager ? 'high' : 'auto'}"
    data-name="${esc(name)}" data-tint="${tint}" onerror="window.__imgFallback(this)">`;

/* ---------------- toasts ---------------- */
export function toast(text, { action = null, onAction = null, ms = 4200 } = {}) {
  const root = $('#toastRoot');
  const el = document.createElement('div');
  el.className = 'toast';
  el.innerHTML = `<p>${esc(text)}</p>${action ? `<button class="toast__act" type="button">${esc(action)}</button>` : ''}<button class="toast__x" type="button" aria-label="Dismiss"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg></button>`;
  const kill = () => { el.classList.add('out'); setTimeout(() => el.remove(), 220); };
  el.querySelector('.toast__x').onclick = kill;
  if (action) el.querySelector('.toast__act').addEventListener('click', () => { onAction?.(); kill(); }, { once: true });
  root.append(el);
  requestAnimationFrame(() => el.classList.add('in'));
  setTimeout(kill, ms);
}

/* ---------------- shared bits ---------------- */
const onSale = (p) => p.compareAt > p.price;
const salePct = (p) => Math.round((1 - p.price / p.compareAt) * 100);

function productCard(p, { eager = false, rail = false } = {}) {
  const stock = stockOf(p);
  const low = stock > 0 && stock <= LOW_STOCK;
  const cw = COLORWAYS[p.color] || COLORWAYS.ember;
  const badges = [
    p.badge === 'new' ? '<span class="badge badge--new">New</span>' : '',
    onSale(p) ? `<span class="badge badge--sale">−${salePct(p)}%</span>` : '',
    low ? `<span class="badge badge--low">Low stock</span>` : '',
    stock === 0 ? '<span class="badge badge--out">Sold out</span>' : '',
  ].join('');
  const sizes = Object.entries(p.sizes).filter(([, n]) => n > 0).map(([s]) => `<button class="qa__size" data-action="quick-add" data-pid="${p.id}" data-size="${s}">${s}</button>`).join('');
  return `
  <article class="pcard reveal ${rail ? 'pcard--rail' : ''}" data-pid="${p.id}">
    <div class="pcard__media-wrap">
      <a class="pcard__media" href="#/product/${p.id}">
        ${img(p.img, { w: 640, alt: `${p.name} — ${cw.label}`, name: p.name, tint: cw.hex, eager })}
        ${badges ? `<div class="pcard__badges">${badges}</div>` : ''}
      </a>
      <div class="pcard__qa" data-qa>
        ${stock > 0 ? `
          <button class="qa__btn" data-action="qa-toggle" aria-expanded="false" aria-label="Quick add ${esc(p.name)} to bag">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg> Quick add
          </button>
          <div class="qa__pop" hidden><span class="qa__tip">Pick a size</span><div class="qa__sizes">${sizes}</div></div>` : ''}
      </div>
      ${isAdmin() ? `<button class="pcard__admin" data-action="sf-edit" data-pid="${p.id}" aria-label="Edit ${esc(p.name)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17 3a2.8 2.8 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg></button>` : ''}
    </div>
    <div class="pcard__body">
      <div class="pcard__row">
        <a class="pcard__name" href="#/product/${p.id}">${esc(p.name)}</a>
        <span class="pcard__cat">${CATEGORIES.find((c) => c.id === p.cat)?.label || ''}</span>
      </div>
      <div class="pcard__row">
        <span class="price ${onSale(p) ? 'price--sale' : ''}">${money(p.price)}${onSale(p) ? `<s>${money(p.compareAt)}</s>` : ''}</span>
        <span class="swatch" style="--sw:${cw.hex}" title="${cw.label}"></span>
      </div>
    </div>
  </article>`;
}

function sizeChips(p, selected, ctx) {
  return Object.entries(p.sizes).map(([s, n]) => {
    const out = n === 0;
    const low = !out && n <= 3;
    return `<button class="chip chip--size ${selected === s ? 'is-on' : ''} ${out ? 'is-out' : ''}" aria-pressed="${selected === s}" data-action="${ctx}-size" data-size="${s}" ${out ? 'disabled aria-label="' + s + ' — sold out"' : `aria-label="Size ${s}${low ? ', only ' + n + ' left' : ''}"`}>
      ${s}${out ? '' : low ? `<i>${n} left</i>` : ''}
    </button>`;
  }).join('');
}

/* ---------------- home ---------------- */
function viewHome() {
  const fresh = liveCatalog().filter((p) => p.badge === 'new' || onSale(p)).slice(0, 8);
  const sale = liveCatalog().filter(onSale);
  const cats = CATEGORIES.map((c) => {
    const items = liveCatalog().filter((p) => p.cat === c.id);
    return { ...c, count: items.length, img: items[0]?.img, tint: COLORWAYS[items[0]?.color]?.hex || '#C5620B' };
  }).filter(category => category.count > 0);
  return `
  <section class="hero wrap">
    <div class="hero__copy">
      <p class="eyebrow">Fall / Winter — Drop 03</p>
      <h1 class="hero__title">Built for<br>cold mornings.</h1>
      <p class="hero__sub">Outerwear, knitwear and everyday staples cut in small runs. When a size sells out, it is gone until the next drop.</p>
      <div class="hero__cta">
        <a class="btn btn--primary btn--lg" href="#/shop">Shop the drop
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>
        <a class="btn btn--ghost btn--lg" href="#/shop?cat=outerwear">Outerwear first</a>
      </div>
      <dl class="hero__facts">
        <div><dt>Free shipping</dt><dd>orders over $150</dd></div>
        <div><dt>Returns</dt><dd>30 days, no drama</dd></div>
        <div><dt>Runs</dt><dd>small-batch only</dd></div>
      </dl>
    </div>
    <figure class="hero__media">
      <span class="sticker" aria-hidden="true">Drop 03<br><b>live now</b></span>
      ${img(HERO_IMG, { w: 1000, cls: '', alt: 'Model in layered streetwear standing in an urban alley', name: 'Drop 03', tint: '#C5620B', eager: true })}
    </figure>
  </section>

  <section class="wrap cats" aria-labelledby="catsH">
    <div class="sec-head"><h2 id="catsH" class="sec-title">Shop by category</h2><a class="sec-link" href="#/shop">All styles →</a></div>
    <div class="cats__grid">
      ${cats.map((c, i) => `
        <a class="cat-tile reveal cat-tile--${i === 0 ? 'wide' : 'std'}" href="#/shop?cat=${c.id}" style="--tint:${c.tint}">
          ${img(c.img, { w: i === 0 ? 800 : 480, alt: `${c.label} category`, name: c.label, tint: c.tint })}
          <span class="cat-tile__label"><b>${c.label}</b><i>${c.count} styles</i></span>
        </a>`).join('')}
    </div>
  </section>

  <section class="rail-sec" aria-labelledby="freshH">
    <div class="wrap rail-head">
      <div class="sec-head"><h2 id="freshH" class="sec-title">Fresh in</h2><a class="sec-link" href="#/shop">View all →</a></div>
      <div class="rail-nav">
        <button class="icon-btn" data-action="rail-prev" aria-label="Scroll back"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 6-6 6 6 6"/></svg></button>
        <button class="icon-btn" data-action="rail-next" aria-label="Scroll forward"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg></button>
      </div>
    </div>
    <div class="rail wrap" id="freshRail">${fresh.map((p) => productCard(p, { rail: true })).join('')}</div>
  </section>

  <section class="edito wrap" aria-labelledby="editoH">
    <figure class="edito__media reveal">${img(EDITORIAL_IMG, { w: 900, alt: 'Tailored menswear portrait in black and white', name: 'SUTRA craft', tint: '#040404' })}</figure>
    <div class="edito__copy reveal">
      <p class="eyebrow">The SUTRA standard</p>
      <h2 id="editoH" class="sec-title">Cut once.<br>Worn for years.</h2>
      <p>Every piece in the drop is specced the same way: fabrics that age well, hardware you can repair, and fits tested on real bodies through a full winter.</p>
      <ul class="edito__list">
        <li>Small runs — most sizes sell out before restock</li>
        <li>Repairable hardware and replaceable buttons</li>
        <li>Fit notes on every product, no guessing</li>
      </ul>
      <a class="btn btn--ghost" href="#/shop">Browse everything</a>
    </div>
  </section>

  ${sale.length ? `
  <section class="sale-sec" aria-labelledby="saleH">
    <div class="wrap">
      <div class="sec-head"><h2 id="saleH" class="sec-title">Last call</h2><a class="sec-link" href="#/shop?sale=1">All sale →</a></div>
      <div class="grid grid--4">${sale.map((p) => productCard(p)).join('')}</div>
    </div>
  </section>` : ''}

  <section class="news wrap reveal">
    <div class="news__card">
      <div>
        <h2 class="sec-title">First in line for Drop 04</h2>
        <p>One email when a drop goes live. Nothing else, ever.</p>
      </div>
      <form id="newsForm" class="news__form" novalidate>
        <label class="vh" for="newsEmail">Email address</label>
        <input id="newsEmail" type="email" placeholder="you@example.com" required autocomplete="email">
        <button class="btn btn--primary" type="submit">Join the list</button>
      </form>
    </div>
  </section>`;
}

/* ---------------- shop ---------------- */
const shopState = { cat: null, sizes: new Set(), colors: new Set(), sale: false, instock: false, maxPrice: 500, sort: 'featured' };
const SORTS = { featured: 'Featured', newest: 'Newest', 'price-asc': 'Price: low to high', 'price-desc': 'Price: high to low', name: 'A–Z' };

function applyShopQuery() {
  const q = S.route.query;
  shopState.cat = CATEGORIES.some((c) => c.id === q.cat) ? q.cat : null;
  shopState.sale = q.sale === '1';
}

function filteredProducts() {
  let list = [...liveCatalog()];
  if (shopState.cat) list = list.filter((p) => p.cat === shopState.cat);
  if (shopState.sale) list = list.filter(onSale);
  if (shopState.sizes.size) list = list.filter((p) => [...shopState.sizes].some((s) => (p.sizes[s] ?? 0) > 0));
  if (shopState.colors.size) list = list.filter((p) => shopState.colors.has(p.color));
  if (shopState.instock) list = list.filter((p) => stockOf(p) > 0);
  if (shopState.maxPrice < 500) list = list.filter((p) => p.price <= shopState.maxPrice);
  const sorters = {
    featured: (a, b) => (b.badge === 'new') - (a.badge === 'new') || a.name.localeCompare(b.name),
    newest: (a, b) => b.updated - a.updated,
    'price-asc': (a, b) => a.price - b.price,
    'price-desc': (a, b) => b.price - a.price,
    name: (a, b) => a.name.localeCompare(b.name),
  };
  return list.sort(sorters[shopState.sort]);
}

function filterPanel() {
  return `
  <div class="fgroup">
    <h3 class="fgroup__h">Category</h3>
    <div class="fchips" role="group" aria-label="Filter by category">
      ${CATEGORIES.map((c) => `<button class="chip ${shopState.cat === c.id ? 'is-on' : ''}" data-action="f-cat" data-cat="${c.id}" aria-pressed="${shopState.cat === c.id}">${c.label}</button>`).join('')}
    </div>
  </div>
  <div class="fgroup">
    <h3 class="fgroup__h">Size</h3>
    <div class="fchips" role="group" aria-label="Filter by size">
      ${['S', 'M', 'L', 'XL', 'XXL', 'ONE'].map((s) => `<button class="chip chip--size ${shopState.sizes.has(s) ? 'is-on' : ''}" data-action="f-size" data-size="${s}" aria-pressed="${shopState.sizes.has(s)}">${s}</button>`).join('')}
    </div>
  </div>
  <div class="fgroup">
    <h3 class="fgroup__h">Colour</h3>
    <div class="fswatches" role="group" aria-label="Filter by colour">
      ${Object.entries(COLORWAYS).map(([id, c]) => `<button class="fswatch ${shopState.colors.has(id) ? 'is-on' : ''}" style="--sw:${c.hex}" data-action="f-color" data-color="${id}" aria-pressed="${shopState.colors.has(id)}" aria-label="${c.label}"></button>`).join('')}
    </div>
  </div>
  <div class="fgroup">
    <h3 class="fgroup__h">Price</h3>
    <label class="frange"><input type="range" min="40" max="500" step="10" value="${shopState.maxPrice}" data-action-input="f-price" aria-label="Maximum price">
    <span data-out-price>Up to ${shopState.maxPrice >= 500 ? '$500+' : money(shopState.maxPrice)}</span></label>
  </div>
  <div class="fgroup fgroup--toggles">
    <label class="ftoggle"><input type="checkbox" data-action-input="f-sale" ${shopState.sale ? 'checked' : ''}><span>On sale only</span></label>
    <label class="ftoggle"><input type="checkbox" data-action-input="f-instock" ${shopState.instock ? 'checked' : ''}><span>In stock only</span></label>
  </div>
  <button class="btn btn--ghost btn--block" data-action="f-clear">Clear all filters</button>`;
}

function activeFilters() {
  return [
    shopState.cat ? { k: 'cat', label: CATEGORIES.find((c) => c.id === shopState.cat).label } : null,
    shopState.sale ? { k: 'sale', label: 'On sale' } : null,
    shopState.instock ? { k: 'instock', label: 'In stock' } : null,
    ...[...shopState.sizes].map((s) => ({ k: 'size:' + s, label: 'Size ' + s })),
    ...[...shopState.colors].map((c) => ({ k: 'color:' + c, label: COLORWAYS[c].label })),
    shopState.maxPrice < 500 ? { k: 'price', label: 'Up to ' + money(shopState.maxPrice) } : null,
  ].filter(Boolean);
}

function filterPills(active) {
  return active.map((a) => `<button class="apill" data-action="f-rm" data-k="${a.k}" aria-label="Remove ${a.label}">${a.label}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg></button>`).join('');
}

function shopTitle() {
  return CATEGORIES.find(c => c.id === shopState.cat)?.label || (shopState.sale ? 'Sale' : 'Shop all');
}

function viewShop() {
  applyShopQuery();
  const products = filteredProducts();
  const active = activeFilters();
  return `
  <div class="shop-head wrap">
    <div>
      <h1 class="page-title">${shopTitle()}</h1>
      <p class="page-sub" id="resultCount" aria-live="polite">${products.length} style${products.length === 1 ? '' : 's'}</p>
    </div>
    <div class="shop-tools">
      <label class="sortbox"><span class="vh">Sort products</span>
        <select id="sortSel" data-action-input="sort">
          ${Object.entries(SORTS).map(([v, l]) => `<option value="${v}" ${shopState.sort === v ? 'selected' : ''}>${l}</option>`).join('')}
        </select>
      </label>
      <button class="btn btn--ghost filter-btn" data-action="open-filters">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h18M6 12h12M10 19h4"/></svg>Filters${active.length ? ` <b class="filter-n">${active.length}</b>` : ''}
      </button>
    </div>
  </div>
  <div class="wrap shop-body">
    <aside class="shop-filters" aria-label="Product filters">${filterPanel()}</aside>
    <div>
      <div class="apills">${filterPills(active)}</div>
      <div class="grid grid--4" id="shopGrid">${products.map((p) => productCard(p)).join('')}</div>
      ${products.length === 0 ? `<div class="empty"><h2>Nothing matches those filters</h2><p>Loosen one or two and the rack refills instantly.</p><button class="btn btn--primary" data-action="f-clear">Clear all filters</button></div>` : ''}
    </div>
  </div>`;
}

function rerenderGrid() {
  const grid = $('#shopGrid'); if (!grid) return;
  const products = filteredProducts();
  grid.innerHTML = products.map((p) => productCard(p)).join('');
  const count = $('#resultCount');
  if (count) count.textContent = `${products.length} style${products.length === 1 ? '' : 's'}`;
  const empty = grid.nextElementSibling;
  if (empty?.classList.contains('empty')) empty.remove();
  if (!products.length) grid.insertAdjacentHTML('afterend', `<div class="empty"><h2>Nothing matches those filters</h2><p>Loosen one or two and the rack refills instantly.</p><button class="btn btn--primary" data-action="f-clear">Clear all filters</button></div>`);
  observeReveals();
}

/* ---------------- product detail ---------------- */
let pdpSel = { size: null, qty: 1 };

function viewProduct(p) {
  const cw = COLORWAYS[p.color] || COLORWAYS.ember;
  const stock = stockOf(p);
  const look = liveCatalog().filter((x) => x.id !== p.id && (x.cat === p.cat || onSale(x))).slice(0, 3);
  if (!pdpSel.size || !(p.sizes[pdpSel.size] > 0)) pdpSel.size = Object.keys(p.sizes).find((s) => p.sizes[s] > 0) || null;
  return `
  <div class="wrap crumbs"><a href="#/">Home</a> / <a href="#/shop">Shop</a> / <a href="#/shop?cat=${p.cat}">${CATEGORIES.find((c) => c.id === p.cat)?.label}</a> / <span>${esc(p.name)}</span></div>
  <div class="wrap pdp">
    <figure class="pdp__media reveal">
      ${img(p.img, { w: 1000, alt: `${p.name} in ${cw.label}`, name: p.name, tint: cw.hex, eager: true })}
      ${onSale(p) ? `<span class="badge badge--sale pdp__badge">−${salePct(p)}%</span>` : ''}
    </figure>
    <div class="pdp__info">
      ${isAdmin() ? adminQuickBar(p) : ''}
      <p class="eyebrow">${CATEGORIES.find((c) => c.id === p.cat)?.label} · SKU <span class="mono">${p.sku}</span></p>
      <h1 class="pdp__title">${esc(p.name)}</h1>
      <p class="pdp__price price ${onSale(p) ? 'price--sale' : ''}">${money(p.price)}${onSale(p) ? `<s>${money(p.compareAt)}</s>` : ''}</p>
      <p class="pdp__desc">${esc(p.desc)}</p>
      <div class="fgroup">
        <h3 class="fgroup__h">Colour — ${cw.label}</h3>
        <span class="swatch swatch--lg" style="--sw:${cw.hex}"></span>
      </div>
      <div class="fgroup">
        <h3 class="fgroup__h">Size <span id="pdpStockNote" class="stock-note">${pdpSel.size ? stockNote(p, pdpSel.size) : 'Sold out everywhere'}</span></h3>
        <div class="fchips" id="pdpSizes" role="group" aria-label="Pick a size">${sizeChips(p, pdpSel.size, 'pdp')}</div>
      </div>
      <div class="pdp__buy">
        <div class="qty" role="group" aria-label="Quantity">
          <button data-action="pdp-qty" data-d="-1" aria-label="Decrease quantity"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/></svg></button>
          <span class="mono" id="pdpQty">${pdpSel.qty}</span>
          <button data-action="pdp-qty" data-d="1" aria-label="Increase quantity"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button>
        </div>
        <button class="btn btn--primary btn--xl" data-action="pdp-add" data-pid="${p.id}" ${stock === 0 || !pdpSel.size ? 'disabled' : ''}>
          ${stock === 0 ? 'Sold out' : `Add to bag — ${money(p.price * pdpSel.qty)}`}
        </button>
      </div>
      <ul class="pdp__trust">
        <li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12l4 4L19 6"/></svg>Free shipping over $150</li>
        <li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12l4 4L19 6"/></svg>30-day returns, no questions</li>
        <li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12l4 4L19 6"/></svg>Ships in 1 working day</li>
      </ul>
      <div class="acc" data-acc>
        <button class="acc__t" data-action="acc" aria-expanded="true"><span>Details</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button>
        <div class="acc__b"><ul>${p.details.map((d) => `<li>${esc(d)}</li>`).join('')}</ul></div>
        <button class="acc__t" data-action="acc" aria-expanded="false"><span>Fit &amp; sizing</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button>
        <div class="acc__b"><p>${esc(p.fit)}</p><p class="muted">Between sizes and unsure? Take your usual size — our cuts run regular unless noted.</p></div>
        <button class="acc__t" data-action="acc" aria-expanded="false"><span>Shipping &amp; returns</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button>
        <div class="acc__b"><p>Free shipping on orders over $150, otherwise $12 flat. Dispatched within one working day. Return anything unworn within 30 days for a full refund.</p></div>
      </div>
    </div>
  </div>
  ${look.length ? `
  <section class="wrap look" aria-labelledby="lookH">
    <div class="sec-head"><h2 id="lookH" class="sec-title">Complete the look</h2></div>
    <div class="grid grid--4">${look.map((x) => productCard(x)).join('')}</div>
  </section>` : ''}`;
}

const stockNote = (p, size) => {
  const n = p.sizes[size] ?? 0;
  if (n === 0) return '— sold out';
  if (n <= 3) return `— only ${n} left`;
  return `— ${n} in stock`;
};

function adminQuickBar(p) {
  return `
  <div class="adminbar">
    <span class="adminbar__tag"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2 3 14h7l-1 8 11-13h-7l1-7Z"/></svg>Admin — live edit</span>
    <label class="adminbar__f">Price <input type="number" min="1" value="${p.price}" data-action-change="sf-price" data-pid="${p.id}"></label>
    <div class="adminbar__sizes">
      ${Object.entries(p.sizes).map(([s, n]) => `<span class="adminbar__size"><b>${s}</b><input type="number" min="0" value="${n}" data-action-change="sf-stock" data-pid="${p.id}" data-size="${s}" aria-label="Stock for ${s}"></span>`).join('')}
    </div>
    <button class="btn btn--sm ${p.live ? '' : 'btn--primary'}" data-action="sf-live" data-pid="${p.id}">${p.live ? 'Hide from store' : 'Publish'}</button>
  </div>`;
}

/* ---------------- cart drawer ---------------- */
let lastFocus = null;
let activeOverlay = null;
let closingTimer;
function showOverlay(root) {
  if (!activeOverlay) {
    clearTimeout(closingTimer);
    for (const other of $$('#cartRoot, #overlayRoot')) if (other !== root) other.replaceChildren();
    if (root.id !== 'menuSheet') $('#menuSheet').hidden = true;
  }
  if (activeOverlay !== root) {
    lastFocus = document.activeElement;
  }
  activeOverlay = root;
  root.hidden = false;
  document.body.classList.add('locked');
  for (const element of document.body.children) {
    if (element !== root && element.id !== 'toastRoot') element.inert = true;
  }
  const panel = root.matches('[role=dialog]') ? root : $('[role=dialog]', root);
  panel.inert = false;
  requestAnimationFrame(() => {
    if (activeOverlay === root) panel.classList.add('open');
  });
  panel.querySelector('button')?.focus({ preventScroll: true });
}

function hideOverlay() {
  if (!activeOverlay) return;
  const root = activeOverlay;
  const panel = root.matches('[role=dialog]') ? root : $('[role=dialog]', root);
  panel.classList.remove('open');
  activeOverlay = null;
  document.body.classList.remove('locked');
  for (const element of document.body.children) element.inert = false;
  panel.inert = true;
  const opener = lastFocus?.isConnected && !lastFocus.closest('.toast') ? lastFocus : $('#siteHeader .cart-btn');
  opener?.focus({ preventScroll: true });
  lastFocus = null;
  const finish = () => {
    if (root.id === 'menuSheet') root.hidden = true;
    else root.replaceChildren();
  };
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) finish();
  else closingTimer = setTimeout(finish, 280);
}

export function openCart() {
  if (activeOverlay && activeOverlay.id !== 'cartRoot') closeOverlays();
  renderCartDrawer(true);
  showOverlay($('#cartRoot'));
}
function renderCartDrawer(open) {
  const previous = $('#cartRoot .cart-drawer__body');
  const scroll = previous?.scrollTop || 0;
  const active = document.activeElement;
  const items = cartDetails();
  const { subtotal: sub, shipping: ship, total } = cartTotals(items);
  const pct = Math.min(100, Math.round((sub / FREE_SHIP_AT) * 100));
  $('#cartRoot').innerHTML = `
  <div class="scrim" data-action="close-cart" aria-hidden="true"></div>
  <aside class="cart-drawer ${open ? '' : 'open'}" role="dialog" aria-modal="true" aria-label="Shopping bag" tabindex="-1">
    <header class="cart-drawer__head">
      <h2>Your bag <span class="mono">(${cartCount()})</span></h2>
      <button class="icon-btn" data-action="close-cart" aria-label="Close bag"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg></button>
    </header>
    ${sub > 0 && sub < FREE_SHIP_AT ? `
    <div class="shipbar"><p>Add <b>${money(FREE_SHIP_AT - sub)}</b> more for free shipping</p><div class="shipbar__track"><span style="width:${pct}%"></span></div></div>` : sub >= FREE_SHIP_AT ? `<div class="shipbar shipbar--won"><p><b>Free shipping unlocked</b> — nice.</p></div>` : ''}
    <div class="cart-drawer__body">
      ${items.length === 0 ? `<div class="empty"><h2>Your bag is empty</h2><p>The fall drop is live — go grab your size before it goes.</p><a class="btn btn--primary" href="#/shop" data-action="close-cart-link">Shop the drop</a></div>` : items.map((it) => `
      <div class="cline">
        <a href="#/product/${it.pid}" data-action="close-cart-link" class="cline__img">${img(it.product.img, { w: 160, alt: it.product.name, name: it.product.name })}</a>
        <div class="cline__main">
          <a href="#/product/${it.pid}" data-action="close-cart-link"><b>${esc(it.product.name)}</b></a>
          <span class="muted">Size ${it.size}</span>
          <div class="cline__qty qty qty--sm">
            <button data-action="cart-qty" data-pid="${it.pid}" data-size="${it.size}" data-d="-1" aria-label="Decrease quantity of ${esc(it.product.name)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/></svg></button>
            <span class="mono">${it.qty}</span>
            <button data-action="cart-qty" data-pid="${it.pid}" data-size="${it.size}" data-d="1" aria-label="Increase quantity of ${esc(it.product.name)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button>
          </div>
        </div>
        <div class="cline__end">
          <span class="price">${money(it.line)}</span>
          <button class="cline__rm" data-action="cart-rm" data-pid="${it.pid}" data-size="${it.size}" aria-label="Remove ${esc(it.product.name)} from bag"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18M8 6V4h8v2m-9 0 1 14h8l1-14"/></svg></button>
        </div>
      </div>`).join('')}
    </div>
    ${items.length ? `
    <footer class="cart-drawer__foot">
      <div class="cart-drawer__sum"><span>Subtotal</span><span class="mono">${money(sub)}</span></div>
      <div class="cart-drawer__sum muted"><span>Shipping</span><span>${ship === 0 ? 'Free' : money(ship)}</span></div>
      <div class="cart-drawer__sum cart-drawer__sum--tot"><span>Total</span><span class="mono">${money(total)}</span></div>
      <a class="btn btn--primary btn--xl btn--block" href="#/checkout" data-action="close-cart-link">Checkout — ${money(total)}</a>
      <p class="micro muted">Guest checkout available · demo orders only</p>
    </footer>` : ''}
  </aside>`;
  if (previous) {
    $('#cartRoot .cart-drawer__body').scrollTop = scroll;
    if (!active.isConnected) {
      const replacement = $$('#cartRoot button').find(b => ['action','pid','size','d'].every(k => b.dataset[k] === active.dataset[k]));
      (replacement || $('#cartRoot button')).focus({ preventScroll: true });
    }
  }
}

/* ---------------- checkout ---------------- */
function viewCheckout() {
  const user = currentUser();
  const items = cartDetails();
  if (!items.length) return `<div class="wrap"><div class="empty"><h2>Your bag is empty</h2><p>Nothing to check out yet.</p><a class="btn btn--primary" href="#/shop">Shop the drop</a></div></div>`;
  const { subtotal: sub, shipping: ship, total } = cartTotals(items);
  const a = user?.addr;
  return `
  <div class="wrap checkout">
    <div>
      <h1 class="page-title">Checkout</h1>
      <p class="page-sub">${user ? `Signed in as <b>${esc(user.email)}</b> — your details are prefilled.` : 'Checking out as a guest — no account needed.'}</p>
      <form id="checkoutForm" class="co" novalidate>
        <fieldset class="co__sec">
          <legend><span class="co__n mono">1</span> Contact</legend>
          <div class="field">
            <label for="coEmail">Email for the receipt</label>
            <input id="coEmail" name="email" type="email" autocomplete="email" required value="${esc(user?.email || '')}" placeholder="you@example.com">
            <p class="ferr" data-err="email"></p>
          </div>
          ${user?.addr ? `<button type="button" class="btn btn--sm btn--ghost" data-action="use-saved">Use saved address</button>` : ''}
        </fieldset>
        <fieldset class="co__sec">
          <legend><span class="co__n mono">2</span> Shipping</legend>
          <div class="co__grid">
            <div class="field span2"><label for="coName">Full name</label><input id="coName" name="name" autocomplete="name" required value="${esc(user?.name || '')}" placeholder="Alex Mercer"><p class="ferr" data-err="name"></p></div>
            <div class="field span2"><label for="coLine1">Address</label><input id="coLine1" name="line1" autocomplete="address-line1" required value="${esc(a?.line1 || '')}" placeholder="Street and number"><p class="ferr" data-err="line1"></p></div>
            <div class="field"><label for="coCity">City</label><input id="coCity" name="city" autocomplete="address-level2" required value="${esc(a?.city || '')}" placeholder="Portland"><p class="ferr" data-err="city"></p></div>
            <div class="field"><label for="coZip">ZIP / Postcode</label><input id="coZip" name="zip" autocomplete="postal-code" required value="${esc(a?.zip || '')}" placeholder="97209"><p class="ferr" data-err="zip"></p></div>
            <div class="field span2"><label for="coCountry">Country</label>
              <select id="coCountry" name="country" autocomplete="country-name">
                ${['United States', 'Canada', 'United Kingdom', 'Germany', 'France', 'Netherlands', 'Australia'].map((c) => `<option ${a?.country === c || (!a && c === 'United States') ? 'selected' : ''}>${c}</option>`).join('')}
              </select>
            </div>
          </div>
        </fieldset>
        <fieldset class="co__sec">
          <legend><span class="co__n mono">3</span> Payment</legend>
          <p class="demo-note" role="note"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/></svg>Demo checkout — no real charge, card details never leave this page. Try <b class="mono">4242 4242 4242 4242</b>.</p>
          <div class="co__grid">
            <div class="field span2"><label for="coCard">Card number</label><input id="coCard" name="card" inputmode="numeric" autocomplete="cc-number" placeholder="4242 4242 4242 4242" maxlength="19"><p class="ferr" data-err="card"></p></div>
            <div class="field"><label for="coExp">Expiry</label><input id="coExp" name="exp" inputmode="numeric" autocomplete="cc-exp" placeholder="MM/YY" maxlength="5"><p class="ferr" data-err="exp"></p></div>
            <div class="field"><label for="coCvc">CVC</label><input id="coCvc" name="cvc" inputmode="numeric" autocomplete="cc-csc" placeholder="123" maxlength="4"><p class="ferr" data-err="cvc"></p></div>
          </div>
        </fieldset>
        <button class="btn btn--primary btn--xl btn--block" type="submit" id="payBtn">Place demo order — ${money(total)}</button>
        <p class="micro muted center">Use sample details. Orders are saved in this browser only.</p>
      </form>
    </div>
    <aside class="co__sum" aria-label="Order summary">
      <h2>Order summary</h2>
      ${items.map((it) => `
      <div class="sline">
        <div class="sline__img">${img(it.product.img, { w: 120, alt: it.product.name, name: it.product.name })}<span class="sline__qty mono">${it.qty}</span></div>
        <div><b>${esc(it.product.name)}</b><span class="muted">Size ${it.size}</span></div>
        <span class="mono">${money(it.line)}</span>
      </div>`).join('')}
      <div class="co__tot"><span>Subtotal</span><span class="mono">${money(sub)}</span></div>
      <div class="co__tot"><span>Shipping</span><span class="mono">${ship === 0 ? 'Free' : money(ship)}</span></div>
      <div class="co__tot co__tot--big"><span>Total</span><span class="mono">${money(total)}</span></div>
      <a href="#/shop" class="co__edit">Keep shopping</a>
    </aside>
  </div>`;
}

const luhn = (num) => {
  const s = num.replace(/\D/g, '');
  if (s.length < 13 || s.length > 19) return false;
  let sum = 0, dbl = false;
  for (let i = s.length - 1; i >= 0; i--) {
    let d = +s[i];
    if (dbl) { d *= 2; if (d > 9) d -= 9; }
    sum += d; dbl = !dbl;
  }
  return sum % 10 === 0;
};

async function submitCheckout(e) {
  e.preventDefault();
  const form = e.target;
  const f = Object.fromEntries(new FormData(form).entries());
  const setErr = (key, message) => {
    const error = form.querySelector(`[data-err="${key}"]`);
    const input = form.elements.namedItem(key);
    error.textContent = message;
    if (message) {
      error.id = input.id + 'Error';
      input.setAttribute('aria-invalid', 'true');
      input.setAttribute('aria-describedby', error.id);
    } else {
      input.removeAttribute('aria-invalid');
      input.removeAttribute('aria-describedby');
    }
  };
  ['email', 'name', 'line1', 'city', 'zip', 'card', 'exp', 'cvc'].forEach((k) => setErr(k, ''));
  let bad = null;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email || '')) { setErr('email', 'Enter a valid email'); bad = bad || 'email'; }
  if (!f.name || f.name.trim().length < 2) { setErr('name', 'Enter your full name'); bad = bad || 'name'; }
  if (!f.line1 || f.line1.trim().length < 3) { setErr('line1', 'Enter your street address'); bad = bad || 'line1'; }
  if (!f.city?.trim()) { setErr('city', 'Enter your city'); bad = bad || 'city'; }
  if (!/^[a-z0-9 -]{3,10}$/i.test(f.zip?.trim() || '')) { setErr('zip', 'Enter a valid postcode'); bad = bad || 'zip'; }
  if (!luhn(f.card || '')) { setErr('card', 'Enter a valid card number (try 4242…)'); bad = bad || 'card'; }
  const expOk = (f.exp || '').match(/^(0[1-9]|1[0-2])\/(\d{2})$/);
  if (!expOk) { setErr('exp', 'Use MM/YY'); bad = bad || 'exp'; }
  else {
    const end = new Date(2000 + +expOk[2], +expOk[1], 1);
    if (end < new Date()) { setErr('exp', 'Card has expired'); bad = bad || 'exp'; }
  }
  if (!/^\d{3,4}$/.test(f.cvc || '')) { setErr('cvc', '3–4 digits'); bad = bad || 'cvc'; }
  if (bad) { form.querySelector(`[name="${bad}"]`)?.focus(); return; }

  const btn = $('#payBtn');
  if (btn.disabled) return;
  const label = btn.textContent;
  btn.disabled = true;
  btn.textContent = 'Processing…';
  await new Promise((r) => setTimeout(r, 900));
  if (!form.isConnected || S.route.name !== 'checkout') return;
  const res = placeOrder({ email: f.email, name: f.name, addr: { line1: f.line1, city: f.city, zip: f.zip, country: f.country } });
  btn.disabled = false;
  btn.textContent = label;
  if (!res.ok) { toast(res.error, { ms: 5200 }); return; }
  navigate('#/order/' + res.order.id);
  toast(`Order ${res.order.id} confirmed — ${money(res.order.total)}`);
}

/* ---------------- order confirmation ---------------- */
function viewOrder(id) {
  const o = S.orders.find((x) => x.id === id);
  if (!o) return notFound();
  const user = currentUser();
  const mine = user && (o.userId ? o.userId === user.id : user.email === o.email);
  const steps = ['placed', 'packed', 'shipped', 'delivered'];
  const stepIdx = steps.indexOf(o.status);
  return `
  <div class="wrap confirm">
    <div class="confirm__hero">
      <span class="confirm__check"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12.5 9.5 18 20 6.5"/></svg></span>
      <h1 class="page-title">Order confirmed</h1>
      <p class="mono confirm__id">${o.id}</p>
      <p>Thanks, ${esc(o.name.split(' ')[0])}. This demo order for <b>${esc(o.email)}</b> is saved in your browser. No email was sent.</p>
    </div>
    <div class="confirm__grid">
      <div>
        <ol class="steps" aria-label="Order status">
          ${steps.map((s, i) => `<li class="${i <= stepIdx ? 'is-done' : ''}"><b>${statusLabel[s]}</b><span>${i === 0 ? relTime(o.ts) : i <= stepIdx ? 'done' : 'pending'}</span></li>`).join('')}
        </ol>
        <h2 class="sec-title sm">Items</h2>
        ${o.items.map((it) => {
          const p = productById(it.pid);
          return `<div class="sline">${p ? `<div class="sline__img">${img(p.img, { w: 120, alt: p.name, name: p.name })}</div>` : ''}
            <div><b>${esc(p?.name || it.pid)}</b><span class="muted">Size ${it.size} × ${it.qty}</span></div>
            <span class="mono">${money(it.price * it.qty)}</span></div>`;
        }).join('')}
        ${o.shipping ? `<div class="co__tot"><span>Shipping</span><span class="mono">${money(o.shipping)}</span></div>` : ''}
        <div class="co__tot co__tot--big"><span>Order total</span><span class="mono">${money(o.total)}</span></div>
        <div class="addr-card"><h3 class="fgroup__h">Shipping to</h3><p>${esc(o.name)}<br>${esc(o.addr?.line1 || '')}<br>${esc(o.addr?.city || '')} ${esc(o.addr?.zip || '')}, ${esc(o.addr?.country || '')}</p></div>
      </div>
      <aside class="confirm__side">
        ${mine ? `
        <div class="side-card"><h3 class="fgroup__h">Tracking</h3><p>This order is linked to your account — watch its status live from <a href="#/account">order history</a>.</p></div>` : `
        <div class="side-card">
          <h3 class="fgroup__h">Track this order</h3>
          <p>Create an account with this email and the order lands in your history automatically.</p>
          <form id="afterRegister" novalidate>
            <div class="field"><label for="arName">Name</label><input id="arName" value="${esc(o.name)}" required></div>
            <div class="field"><label for="arPass">Password</label><input id="arPass" type="password" minlength="8" placeholder="8+ characters" required autocomplete="new-password"><p class="ferr" id="arErr"></p></div>
            <button class="btn btn--primary btn--block" type="submit">Create account</button>
          </form>
        </div>`}
        <div class="side-card side-card--ink">
          <h3 class="fgroup__h">While you wait</h3>
          <p>Winter is coming. Layer up before the next cold snap.</p>
          <a class="btn btn--ghost btn--block" href="#/shop?cat=knitwear">Shop knitwear</a>
        </div>
      </aside>
    </div>
  </div>`;
}

/* ---------------- account ---------------- */
let acctTab = 'login';

function viewAccount() {
  const user = currentUser();
  if (isAdmin() && !user) return adminLoginView();
  if (!user) {
    return `
    <div class="wrap auth">
      <div class="auth__card">
        <h1 class="page-title">${acctTab === 'login' ? 'Sign in' : 'Create account'}</h1>
        <p class="page-sub">Track orders, save your details, check out in seconds.</p>
        <div class="tabs" role="group" aria-label="Account access">
          <button aria-pressed="${acctTab === 'login'}" class="${acctTab === 'login' ? 'is-on' : ''}" data-action="acct-tab" data-tab="login">Sign in</button>
          <button aria-pressed="${acctTab === 'register'}" class="${acctTab === 'register' ? 'is-on' : ''}" data-action="acct-tab" data-tab="register">Create account</button>
        </div>
        <form id="authForm" novalidate>
          ${acctTab === 'register' ? `<div class="field"><label for="auName">Name</label><input id="auName" name="name" autocomplete="name" placeholder="Alex Mercer"><p class="ferr" data-err="name"></p></div>` : ''}
          <div class="field"><label for="auEmail">Email</label><input id="auEmail" name="email" type="email" autocomplete="email" placeholder="you@example.com"><p class="ferr" data-err="email"></p></div>
          <div class="field"><label for="auPass">Password</label><input id="auPass" name="password" type="password" autocomplete="${acctTab === 'login' ? 'current-password' : 'new-password'}" placeholder="${acctTab === 'login' ? 'Your password' : '8+ characters'}"><p class="ferr" data-err="password"></p></div>
          <button class="btn btn--primary btn--block" type="submit">${acctTab === 'login' ? 'Sign in' : 'Create account'}</button>
          <p class="ferr center" data-err="form"></p>
        </form>
        <div class="auth__demo">
          <p class="micro muted">Demo accounts</p>
          <div class="auth__demo-btns">
            <button class="btn btn--sm btn--ghost" data-action="demo-customer">Customer demo</button>
            <a class="btn btn--sm btn--ghost" href="#/admin">Admin console</a>
          </div>
        </div>
      </div>
    </div>`;
  }
  const myOrders = S.orders
    .filter((o) => (o.userId ? o.userId === user.id : o.email === user.email))
    .sort((a, b) => b.ts - a.ts);
  const a = user.addr;
  return `
  <div class="wrap account">
    <header class="account__head">
      <div><h1 class="page-title">Hey, ${esc(user.name.split(' ')[0])}</h1><p class="page-sub">${esc(user.email)}</p></div>
      <div class="account__head-actions">
        ${user.isAdmin ? '<a class="btn btn--ghost" href="#/admin">Admin console</a>' : ''}
        <button class="btn btn--ghost" data-action="logout">Sign out</button>
      </div>
    </header>
    <div class="account__grid">
      <section aria-labelledby="ordH">
        <h2 id="ordH" class="sec-title sm">Order history</h2>
        ${myOrders.length ? `
        <div class="olist">
          ${myOrders.map((o) => `
          <details class="oline" data-order="${o.id}">
            <summary>
              <span class="mono oline__id">${o.id}</span>
              <span class="muted">${new Date(o.ts).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} · ${o.items.reduce((s, i) => s + i.qty, 0)} items</span>
              <span class="pill pill--${o.status}">${statusLabel[o.status]}</span>
              <span class="mono">${money(o.total)}</span>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
            </summary>
            <div class="oline__body">
              ${o.items.map((it) => { const p = productById(it.pid); return `<div class="sline">${p ? `<div class="sline__img">${img(p.img, { w: 120, alt: p.name, name: p.name })}</div>` : ''}<div><b>${esc(p?.name || it.pid)}</b><span class="muted">Size ${it.size} × ${it.qty}</span></div><span class="mono">${money(it.price * it.qty)}</span></div>`; }).join('')}
              <a class="btn btn--sm btn--ghost" href="#/order/${o.id}">View order</a>
            </div>
          </details>`).join('')}
        </div>` : `<div class="empty sm"><h2>No orders yet</h2><p>When you order, everything lands here with live status.</p><a class="btn btn--primary" href="#/shop">Start shopping</a></div>`}
      </section>
      <section aria-labelledby="profH">
        <h2 id="profH" class="sec-title sm">Saved details</h2>
        <form id="profileForm" class="side-card" novalidate>
          <div class="field"><label for="pfName">Name</label><input id="pfName" name="name" value="${esc(user.name)}" required></div>
          <div class="co__grid">
            <div class="field span2"><label for="pfLine1">Address</label><input id="pfLine1" name="line1" value="${esc(a?.line1 || '')}"></div>
            <div class="field"><label for="pfCity">City</label><input id="pfCity" name="city" value="${esc(a?.city || '')}"></div>
            <div class="field"><label for="pfZip">ZIP</label><input id="pfZip" name="zip" value="${esc(a?.zip || '')}"></div>
            <div class="field span2"><label for="pfCountry">Country</label><input id="pfCountry" name="country" value="${esc(a?.country || '')}"></div>
          </div>
          <button class="btn btn--primary btn--block" type="submit">Save details</button>
          <p class="micro muted">Saved addresses prefill checkout in one tap.</p>
        </form>
      </section>
    </div>
  </div>`;
}

/* ---------------- 404 ---------------- */
const notFound = () => `<div class="wrap"><div class="empty"><p class="mono">404</p><h2>This page sold out</h2><p>The link you followed does not exist — the drop is still live though.</p><a class="btn btn--primary" href="#/shop">Back to the shop</a></div></div>`;

/* ---------------- reveal on scroll ---------------- */
let io = null;
export function observeReveals() {
  if (io) io.disconnect();
  if (!window.IntersectionObserver || matchMedia('(prefers-reduced-motion: reduce)').matches) { $$('.reveal').forEach((el) => el.classList.add('is-in')); return; }
  io = new IntersectionObserver((entries) => {
    for (const en of entries) if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
  $$('.reveal:not(.is-in)').forEach((el) => io.observe(el));
}

/* ---------------- router render ---------------- */
export function render() {
  const r = S.route;
  const main = $('#main');
  const isAdminRoute = r.name === 'admin';
  document.body.dataset.view = isAdminRoute ? 'admin' : 'store';
  closeOverlays();
  pdpSel = { size: null, qty: 1 };

  let html = '';
  if (isAdminRoute) html = renderAdmin(r);
  else if (r.name === 'home' || r.name === '') html = viewHome();
  else if (r.name === 'shop') html = viewShop();
  else if (r.name === 'product') { const p = productById(r.params[1]); html = p && (p.live || isAdmin()) ? viewProduct(p) : notFound(); }
  else if (r.name === 'checkout') html = viewCheckout();
  else if (r.name === 'order') html = viewOrder(r.params[1]);
  else if (r.name === 'account') html = viewAccount();
  else html = notFound();

  main.innerHTML = html;
  updateCartBadge();
  updateNavCurrent();
  window.scrollTo({ top: 0, behavior: 'instant' });
  main.focus({ preventScroll: true });
  observeReveals();
  bindForms();
}

function updateCartBadge() {
  const el = $('#cartCount');
  const n = cartCount();
  el.textContent = n;
  el.parentElement.setAttribute('aria-label', n ? `Open cart, ${n} items` : 'Open cart');
  el.parentElement.classList.toggle('has', n > 0);
}
function updateNavCurrent() {
  const r = S.route;
  $$('.main-nav a').forEach((a) => {
    const k = a.dataset.nav;
    const on = r.name === 'shop' && ((k === 'shop' && !shopState.cat && !shopState.sale) || shopState.cat === k || (k === 'sale' && shopState.sale));
    a.classList.toggle('is-cur', !!on);
    if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
  $$('.tab-bar a, .tab-bar button').forEach((a) => {
    const href = a.getAttribute('href') || '';
    const on = href === '#/' + (r.name === 'home' ? '' : r.name) || (href === '#/shop' && r.name === 'product');
    a.classList.toggle('is-cur', on);
    if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
}

/* ---------------- overlays ---------------- */
function closeOverlays() {
  clearTimeout(closingTimer);
  activeOverlay = lastFocus = qaOpenCard = null;
  $('#cartRoot').replaceChildren();
  $('#overlayRoot').replaceChildren();
  $('#menuSheet').hidden = true;
  $('#menuSheet').classList.remove('open');
  document.body.classList.remove('locked');
  for (const element of document.body.children) element.inert = false;
}

function openFilterSheet() {
  $('#overlayRoot').innerHTML = `
  <div class="scrim" data-action="close-filters"></div>
  <div class="sheet" role="dialog" aria-modal="true" aria-label="Filters">
    <header><h2>Filters</h2><button class="icon-btn" data-action="close-filters" aria-label="Close filters"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg></button></header>
    <div class="sheet__body">${filterPanel()}</div>
    <footer><button class="btn btn--primary btn--block" data-action="close-filters">Show results</button></footer>
  </div>`;
  showOverlay($('#overlayRoot'));
}

/* ---------------- storefront admin quick-edit popover ---------------- */
function storefrontEdit(pid) {
  const p = productById(pid);
  if (!p) return;
  $('#overlayRoot').innerHTML = `
  <div class="scrim" data-action="close-edit"></div>
  <div class="sheet sheet--sm" role="dialog" aria-modal="true" aria-label="Quick edit ${esc(p.name)}">
    <header><h2>Edit — ${esc(p.name)}</h2><button class="icon-btn" data-action="close-edit" aria-label="Close editor"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg></button></header>
    <div class="sheet__body">
      <div class="field"><label for="qePrice">Price ($)</label><input type="number" min="1" value="${p.price}" id="qePrice"></div>
      <div class="fgroup"><h3 class="fgroup__h">Stock by size</h3>
        <div class="qe-sizes">${Object.entries(p.sizes).map(([s, n]) => `<span class="adminbar__size"><b>${s}</b><input type="number" min="0" value="${n}" data-qesize="${s}" aria-label="Stock ${s}"></span>`).join('')}</div>
      </div>
      <label class="ftoggle"><input type="checkbox" id="qeLive" ${p.live ? 'checked' : ''}><span>Visible in store</span></label>
    </div>
    <footer><button class="btn btn--primary btn--block" data-action="save-edit" data-pid="${pid}">Save &amp; broadcast</button></footer>
  </div>`;
  showOverlay($('#overlayRoot'));
}

/* ---------------- global action dispatch ---------------- */
let qaOpenCard = null;

function closeQuickAdd(restoreFocus = false) {
  if (!qaOpenCard) return;
  const pop = qaOpenCard.querySelector('.qa__pop');
  const button = qaOpenCard.querySelector('.qa__btn');
  if (restoreFocus && pop.contains(document.activeElement)) button.focus({ preventScroll: true });
  pop.hidden = true;
  button.setAttribute('aria-expanded', 'false');
  qaOpenCard = null;
}

export function onAction(e) {
  const announcement = e.target.closest('[data-action="toggle-announcement"]');
  if (announcement) {
    const paused = !$('#announce').classList.contains('is-paused');
    announcement.setAttribute('aria-label', paused ? 'Play announcements' : 'Pause announcements');
    announcement.textContent = paused ? 'Play' : 'Pause';
    $('#announce').classList.toggle('is-paused', paused);
    return;
  }
  const btn = e.target.closest('[data-action]');
  if (!btn) return;
  const act = btn.dataset.action;
  const pid = btn.dataset.pid;

  switch (act) {
    case 'open-cart': openCart(); break;
    case 'open-menu': showOverlay($('#menuSheet')); break;
    case 'open-filters': openFilterSheet(); break;
    case 'close-cart': case 'close-cart-link': case 'close-menu':
    case 'close-filters': case 'close-edit': hideOverlay(); break;

    case 'rail-prev': case 'rail-next': {
      const rail = $('#freshRail');
      if (rail) rail.scrollBy({ left: (act === 'rail-next' ? 1 : -1) * Math.min(rail.clientWidth * 0.8, 560), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
      break;
    }

    case 'qa-toggle': {
      const card = btn.closest('.pcard');
      const pop = card.querySelector('.qa__pop');
      const open = pop.hidden;
      if (qaOpenCard && qaOpenCard !== card) closeQuickAdd();
      pop.hidden = !open;
      btn.setAttribute('aria-expanded', String(open));
      qaOpenCard = open ? card : null;
      break;
    }
    case 'quick-add': {
      const res = addToCart(pid, btn.dataset.size, 1);
      if (res.ok) { toast(`Added — size ${btn.dataset.size}`, { action: 'View bag', onAction: () => openCart() }); closeQuickAdd(true); }
      else toast(res.error);
      break;
    }

    case 'pdp-size': {
      pdpSel.size = btn.dataset.size;
      $$('#pdpSizes .chip').forEach(c => {
        const selected = c.dataset.size === pdpSel.size;
        c.classList.toggle('is-on', selected);
        c.setAttribute('aria-pressed', String(selected));
      });
      const p = productById(S.route.params[1]);
      const note = $('#pdpStockNote');
      if (p && note) {
        note.textContent = stockNote(p, pdpSel.size);
        pdpSel.qty = Math.min(pdpSel.qty, p.sizes[pdpSel.size]);
        $('#pdpQty').textContent = pdpSel.qty;
      }
      const add = $('[data-action="pdp-add"]');
      if (p && add) { add.disabled = !pdpSel.size || stockOf(p) === 0; add.textContent = stockOf(p) === 0 ? 'Sold out' : `Add to bag — ${money(p.price * pdpSel.qty)}`; }
      break;
    }
    case 'pdp-qty': {
      const p = productById(S.route.params[1]);
      pdpSel.qty = Math.max(1, Math.min(p.sizes[pdpSel.size] || 1, 9, pdpSel.qty + +btn.dataset.d));
      $('#pdpQty').textContent = pdpSel.qty;
      const add = $('[data-action="pdp-add"]');
      if (p && add && stockOf(p) > 0) add.textContent = `Add to bag — ${money(p.price * pdpSel.qty)}`;
      break;
    }
    case 'pdp-add': {
      const res = addToCart(pid, pdpSel.size, pdpSel.qty);
      if (res.ok) openCart(); else toast(res.error);
      break;
    }

    case 'cart-qty': {
      const it = S.cart.find((i) => i.pid === pid && i.size === btn.dataset.size);
      if (it) setCartQty(pid, btn.dataset.size, it.qty + +btn.dataset.d);
      break;
    }
    case 'cart-rm': {
      const removed = removeFromCart(pid, btn.dataset.size);
      if (removed) {
        toast('Removed from bag', { action: 'Undo', onAction: () => {
          const result = restoreCartItem(removed);
          if (!result.ok) toast(result.error);
        } });
      }
      break;
    }

    case 'f-cat': shopState.cat = shopState.cat === btn.dataset.cat ? null : btn.dataset.cat; refreshShop(); break;
    case 'f-size': { const s = btn.dataset.size; shopState.sizes.has(s) ? shopState.sizes.delete(s) : shopState.sizes.add(s); refreshShop(); break; }
    case 'f-color': { const c = btn.dataset.color; shopState.colors.has(c) ? shopState.colors.delete(c) : shopState.colors.add(c); refreshShop(); break; }
    case 'f-clear':
      shopState.cat = null; shopState.sizes.clear(); shopState.colors.clear();
      shopState.sale = false; shopState.instock = false; shopState.maxPrice = 500; shopState.sort = 'featured';
      refreshShop(); break;
    case 'f-rm': {
      const k = btn.dataset.k;
      if (k === 'cat') shopState.cat = null;
      else if (k === 'sale') shopState.sale = false;
      else if (k === 'instock') shopState.instock = false;
      else if (k === 'price') shopState.maxPrice = 500;
      else if (k.startsWith('size:')) shopState.sizes.delete(k.slice(5));
      else if (k.startsWith('color:')) shopState.colors.delete(k.slice(6));
      refreshShop(); break;
    }

    case 'acc': {
      const t = btn;
      const body = t.nextElementSibling;
      const open = t.getAttribute('aria-expanded') === 'true';
      t.setAttribute('aria-expanded', String(!open));
      body.style.display = open ? 'none' : '';
      break;
    }

    case 'use-saved': {
      const u = currentUser();
      if (u?.addr) {
        const set = (id, v) => { const el = $(id); if (el && v) el.value = v; };
        set('#coName', u.name); set('#coLine1', u.addr.line1); set('#coCity', u.addr.city); set('#coZip', u.addr.zip); set('#coCountry', u.addr.country);
        toast('Saved address applied');
      }
      break;
    }

    case 'acct-tab':
      acctTab = btn.dataset.tab;
      render();
      $('.tabs .is-on').focus({ preventScroll: true });
      break;
    case 'demo-customer': (async () => { const r = await login('demo@sutra.demo', 'demo-pass'); if (r.ok) { toast(`Signed in as ${r.user.name}`); render(); } })(); break;
    case 'logout': logout(); toast('Signed out'); navigate('#/'); break;

    case 'sf-edit': storefrontEdit(pid); break;
    case 'sf-live': {
      const p = productById(pid);
      if (p) { const res = updateProduct(pid, { live: !p.live }, (pr) => `${pr.live ? 'Published' : 'Hid'} “${pr.name}” from the storefront`); if (res.ok) { toast('Updated — broadcast live'); render(); } }
      break;
    }
    case 'save-edit': {
      const price = $('#qePrice').value;
      const sizes = {};
      $$('[data-qesize]').forEach((i) => { sizes[i.dataset.qesize] = i.value; });
      const live = $('#qeLive').checked;
      const res = updateProduct(pid, { price, sizes, live }, (pr) => `Updated “${pr.name}” from the storefront`);
      if (res.ok) { toast('Saved — every open tab just updated'); hideOverlay(); }
      else toast(res.error);
      break;
    }
  }
}

function refreshShop() {
  if (S.route.name !== 'shop') return;
  // Keep category links shareable without navigating or closing the mobile sheet.
  const query = new URLSearchParams();
  if (shopState.cat) query.set('cat', shopState.cat);
  if (shopState.sale) query.set('sale', '1');
  const hash = '#/shop' + (query.size ? '?' + query : '');
  if (location.hash !== hash) {
    history.replaceState(null, '', hash);
    parseRoute();
    updateNavCurrent();
  }
  $('.shop-head h1').textContent = shopTitle();
  const active = activeFilters();
  $('.apills').innerHTML = filterPills(active);
  const button = $('.filter-btn');
  button.querySelector('b')?.remove();
  if (active.length) button.insertAdjacentHTML('beforeend', `<b class="filter-n">${active.length}</b>`);
  $('#sortSel').value = shopState.sort;
  // Preserve the focused control, slider drag and scroll position.
  for (const chip of $$('[data-action="f-cat"], [data-action="f-size"], [data-action="f-color"]')) {
    const { cat, size, color } = chip.dataset;
    const selected = cat ? shopState.cat === cat : size ? shopState.sizes.has(size) : shopState.colors.has(color);
    chip.classList.toggle('is-on', selected);
    chip.setAttribute('aria-pressed', String(selected));
  }
  for (const input of $$('[data-action-input="f-price"]')) {
    input.value = shopState.maxPrice;
    input.nextElementSibling.textContent = `Up to ${shopState.maxPrice >= 500 ? '$500+' : money(shopState.maxPrice)}`;
  }
  for (const input of $$('[data-action-input="f-sale"]')) input.checked = shopState.sale;
  for (const input of $$('[data-action-input="f-instock"]')) input.checked = shopState.instock;
  rerenderGrid();
}

/* ---------------- inputs (change/input delegation) ---------------- */
export function onInput(e) {
  const t = e.target;
  const act = t.dataset.actionInput;
  if (!act) return;
  switch (act) {
    case 'f-price': shopState.maxPrice = +t.value; refreshShop(); break;
    case 'f-sale': shopState.sale = t.checked; refreshShop(); break;
    case 'f-instock': shopState.instock = t.checked; refreshShop(); break;
    case 'sort': shopState.sort = t.value; rerenderGrid(); break;
  }
}

export function onChange(e) {
  const t = e.target;
  const act = t.dataset.actionChange;
  if (!act) return;
  if (act === 'sf-price' || act === 'sf-stock') {
    // storefront admin bar on PDP — commit on change
    const pid = t.dataset.pid;
    const patch = {};
    if (act === 'sf-price') patch.price = t.value;
    else patch.sizes = { [t.dataset.size]: t.value };
    const res = updateProduct(pid, patch, (p, before) => act === 'sf-price'
      ? `Price of “${p.name}” ${money(before.price)} → ${money(p.price)} (storefront edit)`
      : `Stock of “${p.name}” ${t.dataset.size}: ${before.stock[t.dataset.size]} → ${p.sizes[t.dataset.size]} (storefront edit)`);
    if (!res.ok) {
      toast(res.error);
      const product = productById(pid);
      if (product) t.value = act === 'sf-price' ? product.price : product.sizes[t.dataset.size];
    }
    else {
      toast('Saved — every open tab just updated');
    }
  }
}

/* ---------------- forms ---------------- */
function bindForms() {
  const news = $('#newsForm');
  if (news) news.onsubmit = (e) => { e.preventDefault(); const em = $('#newsEmail').value; if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em)) { toast('Enter a valid email to join'); return; } news.reset(); toast('You’re on the drop list (demo — nothing was sent)'); };

  const co = $('#checkoutForm');
  if (co) {
    co.onsubmit = submitCheckout;
    const card = $('#coCard');
    card.addEventListener('input', () => {
      const v = card.value.replace(/\D/g, '').slice(0, 16);
      card.value = v.replace(/(.{4})/g, '$1 ').trim();
    });
    const exp = $('#coExp');
    exp.addEventListener('input', () => {
      let v = exp.value.replace(/\D/g, '').slice(0, 4);
      if (v.length >= 3) v = v.slice(0, 2) + '/' + v.slice(2);
      exp.value = v;
    });
  }

  const auth = $('#authForm');
  if (auth) auth.onsubmit = async (e) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(auth).entries());
    const formErr = auth.querySelector('[data-err="form"]'); if (formErr) formErr.textContent = '';
    const res = acctTab === 'login' ? await login(f.email, f.password) : await register(f);
    if (res.ok) { toast(acctTab === 'login' ? `Welcome back, ${res.user.name.split(' ')[0]}` : `Account created — welcome, ${res.user.name.split(' ')[0]}`); render(); }
    else {
      const errEl = auth.querySelector(`[data-err="${(res.error.match(/email/i) ? 'email' : res.error.match(/password/i) ? 'password' : res.error.match(/name/i) ? 'name' : 'form')}"]`);
      if (errEl) errEl.textContent = res.error; else toast(res.error);
    }
  };

  const after = $('#afterRegister');
  if (after) after.onsubmit = async (e) => {
    e.preventDefault();
    const oid = S.route.params[1];
    const o = S.orders.find((x) => x.id === oid);
    const res = await register({ name: $('#arName').value, email: o?.email, password: $('#arPass').value, addr: o?.addr });
    if (res.ok) { toast('Account created — order linked to your history'); render(); }
    else $('#arErr').textContent = res.error;
  };

  const pf = $('#profileForm');
  if (pf) pf.onsubmit = (e) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(pf).entries());
    const res = saveProfile({ name: f.name, addr: { line1: f.line1 || '', city: f.city || '', zip: f.zip || '', country: f.country || '' } });
    if (res.ok) {
      const heading = $('.account__head h1');
      const firstName = currentUser()?.name.split(' ')[0];
      if (heading && firstName) heading.textContent = `Hey, ${firstName}`;
      toast('Details saved — checkout just got faster');
    } else toast(res.error || 'Could not save your details');
  };
}

/* ---------------- live updates wiring ---------------- */
function updateBag() {
  updateCartBadge();
  if (activeOverlay?.id === 'cartRoot') renderCartDrawer(false);
  if (S.route.name !== 'checkout') return;
  // Keep typed details while updating totals. Replacing the form also cancels
  // an in-flight demo order if its contents change in another tab.
  const old = $('#checkoutForm');
  const fields = old ? new FormData(old) : [];
  const wasSubmitting = old?.querySelector('#payBtn').disabled;
  const active = document.activeElement.id;
  $('#main').innerHTML = viewCheckout();
  bindForms();
  const form = $('#checkoutForm');
  if (wasSubmitting && form) toast('Your bag changed. Check the total and place your order again.');
  if (!form) return;
  for (const [key, value] of fields) {
    const field = form.elements.namedItem(key);
    if (field && typeof value === 'string') field.value = value;
  }
  if (active) document.getElementById(active)?.focus({ preventScroll: true });
}

export function wireLive() {
  let identity = `${currentUser()?.id}:${isAdmin()}`;
  const updateIdentity = () => {
    const next = `${currentUser()?.id}:${isAdmin()}`;
    if (identity === next) return;
    identity = next;
    render();
  };
  on('users', updateIdentity);
  on('session', updateIdentity);
  on('cart', updateBag);
  on('catalog', () => {
    updateBag();
    if (S.route.name === 'shop') rerenderGrid();
    else if (S.route.name === 'product') {
      const p = productById(S.route.params[1]);
      if (!p || (!p.live && !isAdmin())) { $('#main').innerHTML = notFound(); return; }
      if (!p.sizes[pdpSel.size]) pdpSel.size = null;
      pdpSel.qty = Math.min(pdpSel.qty, p.sizes[pdpSel.size] || 1);
      const fresh = document.createElement('div');
      fresh.innerHTML = viewProduct(p);
      if (!$('.pdp')) {
        $('#main').replaceChildren(...fresh.childNodes);
      } else {
        for (const selector of ['.crumbs', '.pdp__media', '.pdp__price', '.eyebrow', '#pdpSizes', '#pdpStockNote', '.pdp__buy']) {
          $(selector, $('#main'))?.replaceWith($(selector, fresh));
        }
        // Keep the live-edit bar in sync with another tab without stealing focus
        // from someone who is already typing in it.
        const bar = $('.adminbar', $('#main'));
        const freshBar = $('.adminbar', fresh);
        if (bar && freshBar && !bar.contains(document.activeElement)) bar.replaceWith(freshBar);
      }
      observeReveals();
    } else if (S.route.name === 'home') {
      const fresh = document.createElement('div');
      fresh.innerHTML = viewHome();
      for (const section of ['.cats', '.rail-sec']) $(section).replaceWith($(section, fresh));
      $('.sale-sec')?.remove();
      const sale = $('.sale-sec', fresh);
      if (sale) $('.news').before(sale);
      observeReveals();
    }
  });
  on('orders', () => {
    if (S.route.name === 'order' || (S.route.name === 'account' && currentUser())) {
      if (S.route.name === 'order' && !S.orders.some(order => order.id === S.route.params[1])) {
        render();
        return;
      }
      const fresh = document.createElement('div');
      fresh.innerHTML = S.route.name === 'order' ? viewOrder(S.route.params[1]) : viewAccount();
      const selector = S.route.name === 'order' ? '.steps' : '[aria-labelledby="ordH"]';
      const replacement = $(selector, fresh);
      if (replacement) $(selector)?.replaceWith(replacement);
    }
  });
}

/* close quick-add popovers and the mobile menu on outside click */
document.addEventListener('click', (e) => {
  if (qaOpenCard && e.target instanceof Element && !e.target.closest('.pcard')) {
    closeQuickAdd();
  }
  if (activeOverlay?.id === 'menuSheet' && e.target instanceof Element && !e.target.closest('#menuSheet')) {
    hideOverlay();
  }
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeQuickAdd(true);
    hideOverlay();
    return;
  }
  if (e.key !== 'Tab' || !activeOverlay) return;
  // Keep keyboard focus inside the open aria-modal overlay.
  const panel = activeOverlay.matches('[role=dialog]') ? activeOverlay : $('[role=dialog]', activeOverlay);
  if (!panel) return;
  const focusable = $$('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])', panel)
    .filter((element) => element.getClientRects().length > 0);
  if (!focusable.length) return;
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  const current = document.activeElement;
  if (e.shiftKey && (current === first || !panel.contains(current))) {
    e.preventDefault();
    last.focus();
  } else if (!e.shiftKey && (current === last || !panel.contains(current))) {
    e.preventDefault();
    first.focus();
  }
});
