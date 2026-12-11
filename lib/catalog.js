// Developed by Syed Muhammad Tayyab
import { all } from './db';

export async function withRatings(products) {
  const reviews = (await all('reviews')).filter((r) => r.approved !== false);
  const map = {};
  for (const r of reviews) {
    map[r.productId] = map[r.productId] || { sum: 0, n: 0 };
    map[r.productId].sum += Number(r.rating) || 0;
    map[r.productId].n += 1;
  }
  return products.map((p) => ({ ...p, rating: map[p.id] ? +(map[p.id].sum / map[p.id].n).toFixed(1) : 0, reviewsCount: map[p.id]?.n || 0 }));
}

export function couponDiscount(coupon, subtotal) {
  if (!coupon || !coupon.active) return { ok: false, error: 'This coupon is not valid' };
  if (subtotal < (Number(coupon.minOrder) || 0)) return { ok: false, error: `Minimum order for this coupon is ${coupon.minOrder}` };
  const discount = coupon.type === 'percent' ? (subtotal * Number(coupon.value)) / 100 : Number(coupon.value);
  return { ok: true, discount: Math.min(subtotal, +discount.toFixed(2)) };
}

export function filterProducts(items, q) {
  let list = items.filter((p) => p.active !== false);
  const s = (q.q || '').trim().toLowerCase();
  if (s) list = list.filter((p) => `${p.name} ${p.brand} ${p.category} ${p.subcategory}`.toLowerCase().includes(s));
  if (q.category) list = list.filter((p) => p.category === q.category);
  if (q.sub) list = list.filter((p) => p.subcategory === q.sub);
  if (q.brand) { const b = q.brand.split(','); list = list.filter((p) => b.includes(p.brand)); }
  if (q.min) list = list.filter((p) => p.price >= Number(q.min));
  if (q.max) list = list.filter((p) => p.price <= Number(q.max));
  if (q.flag === 'featured') list = list.filter((p) => p.featured);
  if (q.flag === 'popular') list = list.filter((p) => p.popular);
  if (q.flag === 'new') list = list.filter((p) => p.isNew);
  if (q.flag === 'sale') list = list.filter((p) => p.oldPrice && p.oldPrice > p.price);
  const sorters = {
    popular: (a, b) => (b.sold || 0) - (a.sold || 0) || Number(b.popular) - Number(a.popular),
    new: (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
    'price-asc': (a, b) => a.price - b.price,
    'price-desc': (a, b) => b.price - a.price,
    rating: (a, b) => (b.rating || 0) - (a.rating || 0),
  };
  if (sorters[q.sort]) list.sort(sorters[q.sort]);
  return list;
}
