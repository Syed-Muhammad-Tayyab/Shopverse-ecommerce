// Developed by Syed Muhammad Tayyab
import bcrypt from 'bcryptjs';
import { all, insert } from '@/lib/db';
import { json, fail, requireAdmin, publicUser } from '@/lib/auth';
export const dynamic = 'force-dynamic';

const ADMIN_COLLECTIONS = ['products', 'categories', 'brands', 'banners', 'coupons', 'users', 'orders', 'messages', 'reviews', 'subscribers'];

export async function GET(_req, { params }) {
  const { error } = await requireAdmin(); if (error) return error;
  const { col } = await params;
  if (!ADMIN_COLLECTIONS.includes(col)) return fail('Unknown collection', 404);
  let items = await all(col);
  if (col === 'users') items = items.map(publicUser);
  items.sort((a, b) => (a.order ?? 0) - (b.order ?? 0) || new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
  return json(items);
}

export async function POST(req, { params }) {
  const { error } = await requireAdmin(); if (error) return error;
  const { col } = await params;
  if (!ADMIN_COLLECTIONS.includes(col)) return fail('Unknown collection', 404);
  const body = await req.json();
  if (col === 'users') {
    if (!body.email || !body.password) return fail('Email and password are required');
    if ((await all('users')).some((u) => u.email.toLowerCase() === body.email.toLowerCase())) return fail('Email already in use');
    body.password = bcrypt.hashSync(body.password, 10);
    body.email = body.email.toLowerCase();
  }
  if (col === 'categories' && body.slug) body.id = body.slug;
  if (col === 'products') {
    body.images = (body.images && body.images.length ? body.images : [body.image]).filter(Boolean);
    body.image = body.image || body.images[0] || '';
    body.slug = body.slug || String(body.brand + '-' + body.name).toLowerCase().replace(/[^a-z0-9]+/g, '-');
    body.sold = 0;
  }
  if (col === 'coupons' && body.code) body.code = body.code.toUpperCase();
  const item = await insert(col, body);
  return json(col === 'users' ? publicUser(item) : item, 201);
}
