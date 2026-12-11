// Developed by Syed Muhammad Tayyab
import { all, insert } from '@/lib/db';
import { json, fail } from '@/lib/auth';

export async function POST(req) {
  const { email = '' } = await req.json();
  if (!/^\S+@\S+\.\S+$/.test(email)) return fail('Please enter a valid email');
  const exists = (await all('subscribers')).some((s) => s.email.toLowerCase() === email.toLowerCase());
  if (!exists) await insert('subscribers', { email: email.trim().toLowerCase() });
  return json({ ok: true });
}
