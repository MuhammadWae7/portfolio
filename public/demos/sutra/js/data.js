/* SUTRA — seed data. Catalog imagery: Pexels CDN (free-license photos), verified live. */

export const CATEGORIES = [
  { id: 'outerwear',   label: 'Outerwear' },
  { id: 'knitwear',    label: 'Knitwear' },
  { id: 'shirts',      label: 'Shirts' },
  { id: 'bottoms',     label: 'Bottoms' },
  { id: 'accessories', label: 'Accessories' },
];

export const COLORWAYS = {
  ember: { label: 'Ember', hex: '#C5620B' },
  rust:  { label: 'Rust',  hex: '#6A2B09' },
  ink:   { label: 'Ink',   hex: '#23211E' },
  cream: { label: 'Cream', hex: '#EFE6D2' },
  sand:  { label: 'Sand',  hex: '#D9C7A3' },
  slate: { label: 'Slate', hex: '#6F7781' },
  moss:  { label: 'Moss',  hex: '#6B6B45' },
};

export const SIZES_APPAREL = ['S', 'M', 'L', 'XL', 'XXL'];
export const SIZES_ONE = ['ONE'];

const P = (id, sku, name, cat, price, compareAt, color, sizes, img, badge, desc, details, fit) =>
  ({ id, sku, name, cat, price, compareAt, color, sizes, img, badge, desc, details, fit, live: true, updated: Date.now() });

export const SEED_CATALOG = [
  P('p01', 'STR-OUT-001', 'Ember Field Jacket', 'outerwear', 189, null, 'ember',
    { S: 5, M: 9, L: 7, XL: 4 }, 34708342, 'new',
    'A hard-wearing field jacket in waxed cotton with a corduroy collar and four bellows pockets. The kind of coat that earns its scuffs.',
    ['Waxed cotton shell, water-repellent', 'Corduroy collar and cuff linings', 'Four bellows pockets, brass zip', 'Regular length — sits at hip'],
    'Regular — true to size over a midlayer.'),
  P('p02', 'STR-OUT-002', 'Northbank Wool Overcoat', 'outerwear', 329, null, 'ink',
    { S: 3, M: 6, L: 5, XL: 2 }, 2016607, null,
    'A single-breasted overcoat in a wool-rich melton that cuts the wind on the walk to work. Clean shoulder, no fuss.',
    ['80% wool / 20% recycled poly melton', 'Full satin lining, interior pocket', 'Notched lapel, three-button front', 'Mid-thigh length'],
    'Relaxed — size down for a sharper line.'),
  P('p03', 'STR-OUT-003', 'Vega Leather Jacket', 'outerwear', 449, 520, 'ink',
    { S: 2, M: 4, L: 3, XL: 0, XXL: 0 }, 1192335, null,
    'A hooded lamb-leather jacket with an asymmetric zip. Breaks in fast, ages better than the rest of your wardrobe.',
    ['Lamb leather shell', 'Quilted satin lining, snap collar', 'Asymmetric zip', 'Zip cuffs and hem'],
    'Slim — room for a tee, not a sweater.'),
  P('p04', 'STR-KNT-005', 'Drifter Crew Sweat', 'knitwear', 98, null, 'moss',
    { S: 6, M: 8, L: 8, XL: 5 }, 21050242, null,
    'A heavyweight loopback sweat in forest green with a brushed inside. Cut boxy, wears easy, outlives fast fashion by years.',
    ['Loopback cotton, 420 gsm', 'Brushed interior', 'Ribbed collar, cuffs and hem', 'Boxy cut, dropped shoulder'],
    'Boxy — take your usual size for the intended drape.'),
  P('p05', 'STR-KNT-001', 'Ridgeline Merino Sweater', 'knitwear', 118, null, 'ink',
    { S: 7, M: 12, L: 9, XL: 4 }, 9056728, 'new',
    'A midweight merino crew that regulates on the trail and looks right at the table. Zero itch, full range.',
    ['100% extra-fine merino, 16.5 micron', 'Fully fashioned knit seams', 'Ribbed collar, cuffs and hem', 'Machine washable, cold'],
    'Regular — layer over a tee or shirt.'),
  P('p06', 'STR-KNT-002', 'Fjord Cable Knit', 'knitwear', 134, 165, 'cream',
    { S: 4, M: 6, L: 5, XL: 2 }, 11402060, null,
    'A chunky fisherman cable in undyed cream wool. Heavy, honest, and warm enough to skip the coat on dry days.',
    ['Undyed lambswool, 5 gauge', 'Honeycomb and cable panels', 'Saddle shoulder', 'Hand wash or dry clean'],
    'Relaxed — roomy by design.'),
  P('p07', 'STR-KNT-003', 'Ruston Half-Zip', 'knitwear', 102, null, 'rust',
    { S: 5, M: 7, L: 6, XL: 3, XXL: 2 }, 5966898, 'new',
    'A soft-brushed half-zip in burnt rust. The one you will reach for every single weekend until April.',
    ['Brushed cotton blend', 'Two-way zip with chin guard', 'Kangaroo hand pockets', 'Flatlock seams'],
    'Regular — true to size.'),
  P('p08', 'STR-KNT-004', 'Loomstate Cardigan', 'knitwear', 126, null, 'cream',
    { S: 3, M: 5, L: 4, XL: 2 }, 34685800, null,
    'A relaxed cardigan in open-knit cotton with contrast black placket buttons. Wear it as a shirt on warm days, a layer on cold ones.',
    ['Open-knit organic cotton', 'Corozo button placket', 'Patch pockets', 'Dropped shoulder'],
    'Oversized — size down for a closer fit.'),
  P('p09', 'STR-SHT-001', 'Linen Day Shirt', 'shirts', 88, null, 'cream',
    { S: 8, M: 14, L: 10, XL: 6 }, 5145182, null,
    'An airy European-linen shirt for the last warm weeks and the first cold ones layered under knitwear. Garment-washed for softness.',
    ['100% European flax linen', 'Garment-washed finish', 'Camp collar, one chest pocket', 'Corozo buttons'],
    'Relaxed — true to size.'),
  P('p10', 'STR-SHT-002', 'Harbor Tee', 'shirts', 58, null, 'cream',
    { S: 6, M: 9, L: 7, XL: 3 }, 19461513, null,
    'A heavyweight organic-cotton tee with a structured collar that keeps its shape past a hundred washes. Cut long in the body.',
    ['Organic cotton jersey, 240 gsm', 'Ribbed collar with taped neck', 'Side-seam construction', 'Pre-shrunk'],
    'Regular — true to size.'),
  P('p11', 'STR-SHT-003', 'Whitfield Oxford', 'shirts', 79, null, 'slate',
    { S: 5, M: 8, L: 6, XL: 0, XXL: 0 }, 1043474, null,
    'The everyday oxford: unlined collar, subtle texture, a shirt you buy once and replace never.',
    ['Woven oxford cotton', 'Unlined button-down collar', 'Box pleat and locker loop', 'Single chest pocket'],
    'Regular — true to size.'),
  P('p12', 'STR-SHT-004', 'Studio Blazer', 'shirts', 259, null, 'rust',
    { S: 2, M: 4, L: 3, XL: 2 }, 34712824, null,
    'An unstructured blazer in brushed rust cotton that reads sharp with trousers and easy with denim. Travel-friendly, wrinkle-forgiving.',
    ['Brushed cotton-twill shell', 'Unstructured, half-lined', 'Patch pockets, two-button front', 'Natural shoulder'],
    'Tailored — true to size over a shirt.'),
  P('p13', 'STR-BTM-001', 'Ridge Cargo Pant', 'bottoms', 112, null, 'sand',
    { S: 4, M: 7, L: 5, XL: 3 }, 8408671, null,
    'A tapered cargo in washed ripstop with six usable pockets. Not the 2003 kind — a cleaner leg, a smarter pocket.',
    ['Washed cotton ripstop', 'Six-pocket layout', 'Elastic hem drawcords', 'Tapered, mid-rise'],
    'Tapered — true to size.'),
  P('p14', 'STR-BTM-002', 'Tidewater Denim', 'bottoms', 128, null, 'slate',
    { S: 3, M: 6, L: 4, XL: 2 }, 16069736, null,
    'A mid-wash straight denim with a comfortable stretch. The pair you reach for when selvedge feels like too much effort.',
    ['12 oz denim with 2% stretch', 'Five-pocket, zip fly', 'Straight leg, mid-rise', 'Stone-washed finish'],
    'Straight — true to size.'),
  P('p15', 'STR-BTM-003', 'Off-Day Jogger', 'bottoms', 84, 98, 'slate',
    { S: 6, M: 10, L: 8, XL: 5 }, 7869516, null,
    'A heavyweight fleece jogger that looks intentional outside the house. Tapered cuff, deep pockets, no logos.',
    ['Loopback cotton fleece, 380 gsm', 'Elastic waist with flat drawcord', 'Tapered leg, ribbed cuffs', 'Two side pockets, one back'],
    'Regular — true to size.'),
  P('p16', 'STR-ACC-001', 'Emberfield Cap', 'accessories', 38, null, 'ink',
    { ONE: 14 }, 6343593, 'new',
    'A six-panel cap in brushed cotton twill with a low profile and brass slide buckle. Quietly does its job.',
    ['Brushed cotton twill', 'Low-profile six panel', 'Brass slide buckle', 'Unstructured crown'],
    'One size — adjustable 55–60 cm.'),
  P('p17', 'STR-ACC-002', 'Meridian Field Watch', 'accessories', 215, null, 'ink',
    { ONE: 6 }, 2442893, null,
    'A 38 mm field watch with a matte black dial, sapphire crystal, and a strap you can beat up. Reads clearly at a glance, in any light.',
    ['38 mm brushed steel case', 'Sapphire crystal, 100 m WR', 'Automatic, 42 h reserve', 'Leather and NATO straps included'],
    '38 mm case — fits 14–20 cm wrists.'),
];

export const HERO_IMG = 2072453;      // streetwear editorial, alley
export const EDITORIAL_IMG = 1450114; // B&W formal portrait
export const px = (id, w = 800) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${w}`;

/* Deterministic demo order history (14 days) — clearly labeled demo data in the console. */
const NAMES = ['Jordan P.', 'Marcus T.', 'Ethan K.', 'Leo M.', 'Andre W.', 'Sam R.', 'Dominic F.', 'Theo B.', 'Nate C.', 'Ivan D.'];

function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function seedOrders(now = Date.now()) {
  const rnd = mulberry32(20261007);
  const orders = [];
  let n = 1000;
  for (let day = 13; day >= 0; day--) {
    const count = 2 + Math.floor(rnd() * 4); // 2–5 orders/day
    for (let k = 0; k < count; k++) {
      const items = [];
      const ic = 1 + Math.floor(rnd() * 2.4);
      for (let i = 0; i < ic; i++) {
        const p = SEED_CATALOG[Math.floor(rnd() * SEED_CATALOG.length)];
        const sizes = Object.keys(p.sizes);
        const size = sizes[Math.floor(rnd() * sizes.length)];
        if (items.some((it) => it.pid === p.id)) continue;
        items.push({ pid: p.id, size, qty: 1 + Math.floor(rnd() * 1.6), price: p.price });
      }
      if (!items.length) continue;
      const total = items.reduce((s, it) => s + it.price * it.qty, 0);
      const ts = now - day * 864e5 - Math.floor(rnd() * 8e7) - 36e5;
      const status = day > 7 ? 'delivered' : day > 3 ? 'shipped' : day > 1 ? 'packed' : 'placed';
      const isDemoCustomer = day === 5 && k === 0;
      orders.push({
        id: 'STR-' + (++n),
        ts,
        email: isDemoCustomer ? 'demo@sutra.demo' : 'guest@orders.demo',
        name: isDemoCustomer ? 'Demo Customer' : NAMES[Math.floor(rnd() * NAMES.length)],
        items, total, status,
        demo: true,
      });
    }
  }
  return orders;
}
