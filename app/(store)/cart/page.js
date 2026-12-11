'use client';
// Developed by Syed Muhammad Tayyab
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Minus, Plus, Trash2, ShoppingBag, Tag, ArrowRight, Truck } from 'lucide-react';
import { useStore } from '@/components/store/StoreProvider';
import { money, api } from '@/lib/format';

export default function CartPage() {
  const { cart, setQty, removeFromCart, cartSubtotal, currency, settings, toast, hydrated } = useStore();
  const [code, setCode] = useState('');
  const [coupon, setCoupon] = useState(null);
  useEffect(() => { try { const c = JSON.parse(localStorage.getItem('sv_coupon')); if (c) { setCoupon(c); setCode(c.code); } } catch {} }, []);
  useEffect(() => { if (coupon && cartSubtotal) api('/api/coupons/validate', { method: 'POST', body: { code: coupon.code, subtotal: cartSubtotal } }).then(setCoupon).catch(() => { setCoupon(null); try { localStorage.removeItem('sv_coupon'); } catch {} }); }, [cartSubtotal]);

  const apply = async (e) => {
    e.preventDefault();
    try { const c = await api('/api/coupons/validate', { method: 'POST', body: { code, subtotal: cartSubtotal } }); setCoupon(c); localStorage.setItem('sv_coupon', JSON.stringify(c)); toast(`Coupon ${c.code} applied`); }
    catch (err) { toast(err.message, 'error'); }
  };
  const discount = coupon?.discount || 0;
  const free = Number(settings.freeShippingOver || 0);
  const shipping = cartSubtotal - discount >= free ? 0 : Number(settings.shippingFee || 0);
  const total = cartSubtotal - discount + shipping;
  const progress = Math.min(100, ((cartSubtotal - discount) / (free || 1)) * 100);

  if (hydrated && cart.length === 0) return (
    <div className="mx-auto max-w-lg px-4 py-16 text-center">
      <motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="mx-auto grid size-28 place-items-center rounded-[36px] bg-brand-50 text-brand"><ShoppingBag className="size-12" /></motion.div>
      <h1 className="mt-6 text-2xl font-extrabold">Your cart is empty</h1>
      <p className="mt-2 text-muted">Looks like you haven’t added anything yet.</p>
      <Link href="/shop" className="btn-primary mt-6">Start shopping <ArrowRight className="size-4" /></Link>
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 pb-10 pt-4 lg:px-8 lg:pt-10">
      <h1 className="text-2xl font-extrabold tracking-tight lg:text-4xl">My cart <span className="text-muted">({cart.length})</span></h1>
      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_380px]">
        <div className="space-y-3">
          <AnimatePresence initial={false}>
            {cart.map((it) => (
              <motion.div key={it.key} layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -60 }} className="card flex gap-3 p-3 lg:gap-5 lg:p-4">
                <Link href={`/product/${it.productId}`} className="size-24 shrink-0 overflow-hidden rounded-2xl bg-tile lg:size-28"><img src={it.image} alt="" className="size-full object-cover" /></Link>
                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="text-[10px] font-semibold uppercase tracking-wide text-muted">{it.brand}</div>
                  <Link href={`/product/${it.productId}`} className="truncate font-bold hover:text-brand">{it.name}</Link>
                  <div className="mt-0.5 text-xs text-muted">{[it.size && `Size ${it.size}`, it.color].filter(Boolean).join(' · ')}</div>
                  <div className="mt-auto flex items-center justify-between pt-2">
                    <span className="text-lg font-extrabold text-brand">{money(it.price * it.qty, currency)}</span>
                    <div className="flex items-center gap-2">
                      <div className="flex items-center rounded-full bg-canvas p-0.5">
                        <button onClick={() => setQty(it.key, it.qty - 1)} className="grid size-8 place-items-center rounded-full hover:bg-white"><Minus className="size-3.5" /></button>
                        <span className="w-6 text-center text-sm font-bold">{it.qty}</span>
                        <button onClick={() => setQty(it.key, it.qty + 1)} className="grid size-8 place-items-center rounded-full bg-brand text-white"><Plus className="size-3.5" /></button>
                      </div>
                      <button onClick={() => removeFromCart(it.key)} className="grid size-8 place-items-center rounded-full text-rose-500 hover:bg-rose-50"><Trash2 className="size-4" /></button>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
        <div className="card h-fit p-5 lg:sticky lg:top-24">
          <div className="rounded-2xl bg-brand-50 p-3 text-xs font-semibold text-brand">
            <div className="flex items-center gap-2"><Truck className="size-4" />{shipping === 0 ? 'You unlocked free shipping!' : `Add ${money(free - (cartSubtotal - discount), currency)} more for free shipping`}</div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-white"><motion.div className="h-full rounded-full bg-brand" initial={{ width: 0 }} animate={{ width: `${progress}%` }} /></div>
          </div>
          <form onSubmit={apply} className="mt-4 flex gap-2">
            <div className="flex flex-1 items-center gap-2 rounded-full border border-line px-3"><Tag className="size-4 text-muted" /><input value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="Coupon code" className="w-full bg-transparent py-2.5 text-sm outline-none" /></div>
            <button className="btn-dark !px-4 text-sm">Apply</button>
          </form>
          <dl className="mt-5 space-y-2.5 text-sm">
            <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd className="font-semibold">{money(cartSubtotal, currency)}</dd></div>
            {discount > 0 && <div className="flex justify-between text-emerald-600"><dt>Discount ({coupon.code})</dt><dd className="font-semibold">−{money(discount, currency)}</dd></div>}
            <div className="flex justify-between"><dt className="text-muted">Shipping</dt><dd className="font-semibold">{shipping ? money(shipping, currency) : 'Free'}</dd></div>
            <div className="flex justify-between border-t border-line pt-3 text-lg"><dt className="font-bold">Total</dt><dd className="font-extrabold text-brand">{money(total, currency)}</dd></div>
          </dl>
          <Link href="/checkout" className="btn-primary mt-5 w-full !py-3.5">Checkout <ArrowRight className="size-4" /></Link>
          <Link href="/shop" className="mt-3 block text-center text-sm font-semibold text-muted hover:text-brand">Continue shopping</Link>
        </div>
      </div>
    </div>
  );
}
