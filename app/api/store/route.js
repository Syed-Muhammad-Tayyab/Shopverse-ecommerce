// Developed by Syed Muhammad Tayyab
import { all, getSettings } from '@/lib/db';
import { json } from '@/lib/auth';
export const dynamic = 'force-dynamic';

export async function GET() {
  const [settings, categories, brands, banners, products] = await Promise.all([getSettings(), all('categories'), all('brands'), all('banners'), all('products')]);
  const counts = {};
  for (const p of products) if (p.active !== false) counts[p.category] = (counts[p.category] || 0) + 1;
  return json({
    settings,
    categories: categories.filter((c) => c.active !== false).sort((a, b) => (a.order || 0) - (b.order || 0)).map((c) => ({ ...c, count: counts[c.slug] || 0 })),
    brands: brands.sort((a, b) => a.name.localeCompare(b.name)),
    banners: banners.filter((b) => b.active !== false).sort((a, b) => (a.order || 0) - (b.order || 0)),
  });
}
