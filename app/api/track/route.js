// Developed by Syed Muhammad Tayyab
import { get, insert, update } from '@/lib/db';
import { json } from '@/lib/auth';

export async function POST() {
  const date = new Date().toISOString().slice(0, 10);
  const v = await get('visits', date);
  if (v) await update('visits', date, { count: (v.count || 0) + 1 });
  else await insert('visits', { id: date, date, count: 1 });
  return json({ ok: true });
}
