// Developed by Syed Muhammad Tayyab
import bcrypt from 'bcryptjs';
import { all } from '@/lib/db';
import { json, fail, createSession, publicUser } from '@/lib/auth';

export async function POST(req) {
  const { email = '', password = '' } = await req.json();
  const user = (await all('users')).find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
  if (!user || !bcrypt.compareSync(password, user.password)) return fail('Incorrect email or password', 401);
  if (user.blocked) return fail('This account has been disabled', 403);
  await createSession(user);
  return json(publicUser(user));
}
