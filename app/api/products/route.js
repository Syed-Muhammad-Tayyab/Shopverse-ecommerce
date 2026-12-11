// Developed by Syed Muhammad Tayyab
import { all } from '@/lib/db';
import { json } from '@/lib/auth';
import { withRatings, filterProducts } from '@/lib/catalog';
export const dynamic = 'force-dynamic';

export async function GET(req) {
  const q = Object.fromEntries(new URL(req.url).searchParams);
  const products = await withRatings(await all('products'));
  const list = filterProducts(products, q);
  const facetsBase = filterProducts(products, { ...q, brand: '' });
  const brands = [...new Set(facetsBase.map((p) => p.brand))].sort();
  const subs = [...new Set(facetsBase.map((p) => p.subcategory))].sort();
  const limit = Number(q.limit) || 0;
  const page = Math.max(1, Number(q.page) || 1);
  const items = limit ? list.slice((page - 1) * limit, page * limit) : list;
  return json({ items, total: list.length, brands, subs });
}
