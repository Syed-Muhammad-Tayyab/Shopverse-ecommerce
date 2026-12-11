// Developed by Syed Muhammad Tayyab
import { all } from '@/lib/db';
import { json, fail } from '@/lib/auth';
import { couponDiscount } from '@/lib/catalog';

export async function POST(req) {
  const { code = '', subtotal = 0 } = await req.json();
  const coupon = (await all('coupons')).find((c) => c.code.toUpperCase() === code.trim().toUpperCase());
  const res = couponDiscount(coupon, Number(subtotal));
  if (!res.ok) return fail(res.error);
  return json({ code: coupon.code, discount: res.discount, type: coupon.type, value: coupon.value });
}
