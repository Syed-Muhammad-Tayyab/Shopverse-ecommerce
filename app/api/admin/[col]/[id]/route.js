// Developed by Syed Muhammad Tayyab
import bcrypt from 'bcryptjs';
import { get, update, remove } from '@/lib/db';
import { json, fail, requireAdmin, publicUser } from '@/lib/auth';

const COLS = ['products', 'categories', 'brands', 'banners', 'coupons', 'users', 'orders', 'messages', 'reviews', 'subscribers'];

export async function PUT(req, { params }) {
  const { error } = await requireAdmin(); if (error) return error;
  const { col, id } = await params;
  if (!COLS.includes(col)) return fail('Unknown collection', 404);
  const body = await req.json();
  if (col === 'users') { if (body.password) body.password = bcrypt.hashSync(body.password, 10); else delete body.password; }
  if (col === 'products' && body.images) { body.images = body.images.filter(Boolean); body.image = body.image || body.images[0]; }
  if (col === 'coupons' && body.code) body.code = body.code.toUpperCase();
  const item = await update(col, id, body);
  if (!item) return fail('Not found', 404);
  return json(col === 'users' ? publicUser(item) : item);
}

export async function DELETE(_req, { params }) {
  const { error, user } = await requireAdmin(); if (error) return error;
  const { col, id } = await params;
  if (!COLS.includes(col)) return fail('Unknown collection', 404);
  if (col === 'users' && id === user.id) return fail('You cannot delete your own admin account');
  if (!(await get(col, id))) return fail('Not found', 404);
  await remove(col, id);
  return json({ ok: true });
}
