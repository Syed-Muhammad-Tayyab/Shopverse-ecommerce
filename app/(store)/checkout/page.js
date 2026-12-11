'use client';
// Developed by Syed Muhammad Tayyab
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Banknote, Landmark, Lock, ArrowLeft } from 'lucide-react';
import { useStore } from '@/components/store/StoreProvider';
import { money, api } from '@/lib/format';

export default function CheckoutPage() {
  const router = useRouter();
  const { cart, cartSubtotal, currency, settings, user, clearCart, toast, hydrated } = useStore();
  const [f, setF] = useState({ name: '', email: '', phone: '', address: '', city: '', notes: '' });
  const [payment, setPayment] = useState('Cash on Delivery');
  const [coupon, setCoupon] = useState(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => { try { setCoupon(JSON.parse(localStorage.getItem('sv_coupon'))); } catch {} }, []);
  useEffect(() => { if (user) setF((x) => ({ ...x, name: x.name || user.name || '', email: x.email || user.email || '', phone: x.phone || user.phone || '', address: x.address || user.address || '', city: x.city || user.city || '' })); }, [user]);
  useEffect(() => { if (hydrated && cart.length === 0 && !busy) router.replace('/cart'); }, [hydrated, cart.length, busy, router]);

  const discount = coupon?.discount && cartSubtotal ? Math.min(coupon.discount, cartSubtotal) : 0;
  const shipping = cartSubtotal - discount >= Number(settings.freeShippingOver) ? 0 : Number(settings.shippingFee || 0);
  const tax = ((cartSubtotal - discount) * Number(settings.taxRate || 0)) / 100;
  const total = cartSubtotal - discount + shipping + tax;
  const upd = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const place = async (e) => {
    e.preventDefault(); setBusy(true);
    try {
      const order = await api('/api/orders', { method: 'POST', body: { items: cart.map((c) => ({ productId: c.productId, qty: c.qty, size: c.size, color: c.color })), customer: f, payment, couponCode: coupon?.code || '', notes: f.notes } });
      try { localStorage.removeItem('sv_coupon'); localStorage.setItem('sv_last_order', order.id); } catch {}
      clearCart();
      router.push(`/order/${order.id}?new=1`);
    } catch (err) { toast(err.message, 'error'); setBusy(false); }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 pb-10 pt-4 lg:px-8 lg:pt-10">
      <Link href="/cart" className="inline-flex items-center gap-1 text-sm font-semibold text-muted hover:text-brand"><ArrowLeft className="size-4" /> Back to cart</Link>
      <h1 className="mt-2 text-2xl font-extrabold tracking-tight lg:text-4xl">Checkout</h1>
      <form onSubmit={place} className="mt-6 grid gap-6 lg:grid-cols-[1fr_380px]">
        <div className="space-y-5">
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="card p-5 lg:p-6">
            <div className="text-lg font-bold">Delivery details</div>
            {!user && <p className="mt-1 text-xs text-muted">Have an account? <Link href="/account" className="font-semibold text-brand">Sign in</Link> to track orders easily.</p>}
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div><label className="label">Full name</label><input required value={f.name} onChange={upd('name')} className="input" /></div>
              <div><label className="label">Email</label><input required type="email" value={f.email} onChange={upd('email')} className="input" /></div>
              <div><label className="label">Phone</label><input required value={f.phone} onChange={upd('phone')} className="input" placeholder="+92 3xx xxxxxxx" /></div>
              <div><label className="label">City</label><input required value={f.city} onChange={upd('city')} className="input" /></div>
              <div className="sm:col-span-2"><label className="label">Street address</label><input required value={f.address} onChange={upd('address')} className="input" placeholder="House, street, area" /></div>
              <div className="sm:col-span-2"><label className="label">Order notes (optional)</label><textarea value={f.notes} onChange={upd('notes')} rows={2} className="input" /></div>
            </div>
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }} className="card p-5 lg:p-6">
            <div className="text-lg font-bold">Payment method</div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {[['Cash on Delivery', Banknote, 'Pay in cash when your parcel arrives'], ['Bank Transfer', Landmark, 'Transfer after ordering — details below']].map(([v, I, d]) => (
                <label key={v} className={`flex cursor-pointer items-start gap-3 rounded-2xl p-4 ring-2 transition ${payment === v ? 'bg-brand-50 ring-brand' : 'bg-canvas ring-transparent'}`}>
                  <input type="radio" name="pay" className="sr-only" checked={payment === v} onChange={() => setPayment(v)} />
                  <I className={`size-6 ${payment === v ? 'text-brand' : 'text-muted'}`} />
                  <div><div className="font-bold">{v}</div><div className="text-xs text-muted">{d}</div></div>
                </label>
              ))}
            </div>
            {payment === 'Bank Transfer' && <p className="mt-3 rounded-2xl bg-canvas p-3 text-xs text-muted">{settings.bankDetails} — please use your order number as the payment reference.</p>}
          </motion.div>
        </div>
        <div className="card h-fit p-5 lg:sticky lg:top-24">
          <div className="text-lg font-bold">Order summary</div>
          <div className="mt-4 max-h-72 space-y-3 overflow-y-auto pr-1">
            {cart.map((it) => (
              <div key={it.key} className="flex items-center gap-3">
                <div className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-tile"><img src={it.image} alt="" className="size-full object-cover" /><span className="absolute right-0.5 top-0.5 grid size-5 place-items-center rounded-full bg-navy text-[10px] font-bold text-white">{it.qty}</span></div>
                <div className="min-w-0 flex-1"><div className="truncate text-sm font-semibold">{it.name}</div><div className="text-xs text-muted">{[it.size, it.color].filter(Boolean).join(' · ')}</div></div>
                <div className="text-sm font-bold">{money(it.price * it.qty, currency)}</div>
              </div>
            ))}
          </div>
          <dl className="mt-5 space-y-2 border-t border-line pt-4 text-sm">
            <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd>{money(cartSubtotal, currency)}</dd></div>
            {discount > 0 && <div className="flex justify-between text-emerald-600"><dt>Coupon {coupon.code}</dt><dd>−{money(discount, currency)}</dd></div>}
            <div className="flex justify-between"><dt className="text-muted">Shipping</dt><dd>{shipping ? money(shipping, currency) : 'Free'}</dd></div>
            {tax > 0 && <div className="flex justify-between"><dt className="text-muted">Tax</dt><dd>{money(tax, currency)}</dd></div>}
            <div className="flex justify-between pt-2 text-lg"><dt className="font-bold">Total</dt><dd className="font-extrabold text-brand">{money(total, currency)}</dd></div>
          </dl>
          <button disabled={busy} className="btn-primary mt-5 w-full !py-3.5"><Lock className="size-4" />{busy ? 'Placing order…' : `Place order · ${money(total, currency)}`}</button>
        </div>
      </form>
    </div>
  );
}
