// Developed by Syed Muhammad Tayyab
import bcrypt from 'bcryptjs';
import { getSettings, saveSettings, get, update, removeWhere, resetDatabase, dbMode } from '@/lib/db';
import { json, fail, requireAdmin } from '@/lib/auth';
export const dynamic = 'force-dynamic';

export async function GET() {
  const { error } = await requireAdmin(); if (error) return error;
  return json({ settings: await getSettings(), dbMode: dbMode() });
}

export async function PUT(req) {
  const { error, user } = await requireAdmin(); if (error) return error;
  const body = await req.json();
  if (body.action === 'password') {
    const full = await get('users', user.id);
    if (!bcrypt.compareSync(body.currentPassword || '', full.password)) return fail('Current password is incorrect');
    if (!body.newPassword || body.newPassword.length < 6) return fail('New password must be at least 6 characters');
    await update('users', user.id, { password: bcrypt.hashSync(body.newPassword, 10), ...(body.email ? { email: body.email.toLowerCase() } : {}) });
    return json({ ok: true });
  }
  if (body.action === 'clearDemo') {
    let n = 0;
    for (const c of ['orders', 'users', 'messages', 'visits']) n += await removeWhere(c, (d) => d.demo);
    return json({ ok: true, removed: n });
  }
  if (body.action === 'reset') { await resetDatabase(); return json({ ok: true }); }
  const { action, ...patch } = body;
  for (const k of ['shippingFee', 'freeShippingOver', 'taxRate']) if (k in patch) patch[k] = Number(patch[k]) || 0;
  return json({ settings: await saveSettings(patch) });
}
