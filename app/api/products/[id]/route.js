// Developed by Syed Muhammad Tayyab
import { all } from '@/lib/db';
import { json, fail } from '@/lib/auth';
import { withRatings } from '@/lib/catalog';
export const dynamic = 'force-dynamic';

export async function GET(_req, { params }) {
  const { id } = await params;
  const products = await withRatings(await all('products'));
  const product = products.find((p) => p.id === id || p.slug === id);
  if (!product || product.active === false) return fail('Product not found', 404);
  const reviews = (await all('reviews')).filter((r) => r.productId === product.id && r.approved !== false).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  const related = products.filter((p) => p.category === product.category && p.id !== product.id && p.active !== false).slice(0, 8);
  return json({ product, reviews, related });
}
