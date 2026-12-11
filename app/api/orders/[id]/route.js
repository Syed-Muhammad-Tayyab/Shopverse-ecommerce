// Developed by Syed Muhammad Tayyab
import { get } from '@/lib/db';
import { json, fail } from '@/lib/auth';
export const dynamic = 'force-dynamic';

export async function GET(_req, { params }) {
  const { id } = await params;
  const order = await get('orders', id.toUpperCase());
  if (!order) return fail('Order not found', 404);
  return json(order);
}
