// Developed by Syed Muhammad Tayyab
import bcrypt from 'bcryptjs';
import { get, update } from '@/lib/db';
import { json, fail, currentUser, publicUser } from '@/lib/auth';

export async function PUT(req) {
  const me = await currentUser();
  if (!me) return fail('Please sign in', 401);
  const { name, phone, address, city, currentPassword, newPassword } = await req.json();
  const patch = {};
  if (name !== undefined) patch.name = String(name).trim().slice(0, 80);
  if (phone !== undefined) patch.phone = String(phone).trim().slice(0, 30);
  if (address !== undefined) patch.address = String(address).trim().slice(0, 200);
  if (city !== undefined) patch.city = String(city).trim().slice(0, 60);
  if (newPassword) {
    const full = await get('users', me.id);
    if (!bcrypt.compareSync(currentPassword || '', full.password)) return fail('Current password is incorrect');
    if (newPassword.length < 6) return fail('New password must be at least 6 characters');
    patch.password = bcrypt.hashSync(newPassword, 10);
  }
  return json(publicUser(await update('users', me.id, patch)));
}
