// Developed by Syed Muhammad Tayyab
import bcrypt from 'bcryptjs';
import { all, insert } from '@/lib/db';
import { json, fail, createSession, publicUser } from '@/lib/auth';

export async function POST(req) {
  const { name = '', email = '', password = '' } = await req.json();
  if (name.trim().length < 2) return fail('Please enter your name');
  if (!/^\S+@\S+\.\S+$/.test(email)) return fail('Please enter a valid email');
  if (password.length < 6) return fail('Password must be at least 6 characters');
  if ((await all('users')).some((u) => u.email.toLowerCase() === email.trim().toLowerCase())) return fail('An account with this email already exists');
  const user = await insert('users', { name: name.trim(), email: email.trim().toLowerCase(), password: bcrypt.hashSync(password, 10), role: 'customer' });
  await createSession(user);
  return json(publicUser(user), 201);
}
