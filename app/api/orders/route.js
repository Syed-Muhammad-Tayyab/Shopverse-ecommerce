// Developed by Syed Muhammad Tayyab
import { all, get, insert, update, getSettings } from '@/lib/db';
import { json, fail, currentUser } from '@/lib/auth';
import { couponDiscount } from '@/lib/catalog';
export const dynamic = 'force-dynamic';

export async function GET() {
  const user = await currentUser();
  if (!user) return fail('Sign in to see your orders', 401);
  const orders = (await all('orders')).filter((o) => o.userId === user.id).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  return json(orders);
}

export async function POST(req) {
  const body = await req.json();
  const { items = [], customer = {}, payment = 'Cash on Delivery', couponCode = '', notes = '' } = body;
  if (!items.length) return fail('Your cart is empty');
  for (const f of ['name', 'email', 'phone', 'address', 'city']) if (!String(customer[f] || '').trim()) return fail(`Please fill in your ${f}`);
  if (!/^\S+@\S+\.\S+$/.test(customer.email)) return fail('Please enter a valid email');

  const settings = await getSettings();
  const lines = [];
  for (const it of items) {
    const p = await get('products', it.productId);
    if (!p || p.active === false) return fail('A product in your cart is no longer available');
    const qty = Math.max(1, Math.min(10, Number(it.qty) || 1));
    if (p.stock < qty) return fail(`Only ${p.stock} left of ${p.name}`);
    lines.push({ productId: p.id, name: p.name, brand: p.brand, image: p.image, category: p.category, price: p.price, qty, size: it.size || '', color: it.color || '' });
  }
  const subtotal = +lines.reduce((s, l) => s + l.price * l.qty, 0).toFixed(2);
  let discount = 0;
  if (couponCode) {
    const coupon = (await all('coupons')).find((c) => c.code.toUpperCase() === String(couponCode).toUpperCase());
    const res = couponDiscount(coupon, subtotal);
    if (!res.ok) return fail(res.error);
    discount = res.discount;
  }
  const shipping = subtotal - discount >= Number(settings.freeShippingOver) ? 0 : Number(settings.shippingFee) || 0;
  const tax = +(((subtotal - discount) * (Number(settings.taxRate) || 0)) / 100).toFixed(2);
  const total = +(subtotal - discount + shipping + tax).toFixed(2);

  const user = await currentUser();
  const count = (await all('orders')).length;
  const order = await insert('orders', {
    id: 'SV' + (10240 + count + Math.floor(Math.random() * 90)) + Date.now().toString(36).slice(-3).toUpperCase(),
    userId: user?.id || null,
    customer: { name: customer.name.trim(), email: customer.email.trim(), phone: customer.phone.trim(), address: customer.address.trim(), city: customer.city.trim() },
    items: lines, subtotal, discount, couponCode: couponCode ? couponCode.toUpperCase() : '', shipping, tax, total,
    payment: ['Cash on Delivery', 'Bank Transfer'].includes(payment) ? payment : 'Cash on Delivery',
    notes: String(notes).slice(0, 500),
    status: 'Pending',
  });
  for (const l of lines) {
    const p = await get('products', l.productId);
    await update('products', p.id, { stock: Math.max(0, p.stock - l.qty), sold: (p.sold || 0) + l.qty });
  }
  return json(order, 201);
}
