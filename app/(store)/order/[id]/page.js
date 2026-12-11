'use client';
// Developed by Syed Muhammad Tayyab
import Link from 'next/link';
import { Suspense, use, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { CheckCircle2, Package, Truck, Home, ClipboardCheck, XCircle } from 'lucide-react';
import { useStore } from '@/components/store/StoreProvider';
import { money, api } from '@/lib/format';

const STEPS = [['Pending', ClipboardCheck], ['Processing', Package], ['Shipped', Truck], ['Delivered', Home]];

export default function OrderPage({ params }) {
  const { id } = use(params);
  return <Suspense><Order id={id} /></Suspense>;
}

function Order({ id }) {
  const isNew = useSearchParams().get('new') === '1';
  const { currency } = useStore();
  const [o, setO] = useState(null);
  const [err, setErr] = useState('');
  useEffect(() => { api(`/api/orders/${id}`).then(setO).catch((e) => setErr(e.message)); }, [id]);
  if (err) return <div className="mx-auto max-w-md p-10 text-center"><div className="text-xl font-bold">{err}</div><Link href="/track" className="btn-primary mt-4">Try another number</Link></div>;
  if (!o) return <div className="mx-auto h-96 max-w-3xl animate-pulse p-8"><div className="h-full rounded-3xl bg-tile" /></div>;
  const idx = STEPS.findIndex(([s]) => s === o.status);

  return (
    <div className="mx-auto max-w-3xl px-4 pb-10 pt-6 lg:pt-12">
      {isNew && (
        <div className="relative mb-6 overflow-hidden rounded-[32px] hero-grad p-8 text-center">
          {Array.from({ length: 18 }).map((_, k) => (
            <motion.span key={k} className="absolute size-2 rounded-full" style={{ left: `${(k * 53) % 100}%`, top: '-10px', background: ['#1557ff', '#7a5af8', '#12b76a', '#f79009'][k % 4] }}
              animate={{ y: [0, 260], rotate: [0, 360], opacity: [1, 0] }} transition={{ duration: 2.2, delay: k * 0.08, repeat: 1 }} />
          ))}
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 14 }} className="mx-auto grid size-20 place-items-center rounded-full bg-brand text-white shadow-soft"><CheckCircle2 className="size-10" /></motion.div>
          <h1 className="mt-4 text-2xl font-extrabold text-navy lg:text-3xl">Thank you, {o.customer.name.split(' ')[0]}!</h1>
          <p className="mt-1 text-navy/70">Your order has been placed. Save your order number to track it anytime.</p>
        </div>
      )}
      <div className="card p-5 lg:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div><div className="text-xs font-semibold uppercase tracking-wider text-muted">Order number</div><div className="text-2xl font-extrabold">#{o.id}</div></div>
          <span className={`chip ${o.status === 'Cancelled' ? 'bg-rose-50 text-rose-600' : 'bg-brand-50 text-brand'}`}>{o.status}</span>
        </div>
        {o.status === 'Cancelled' ? (
          <div className="mt-6 flex items-center gap-2 rounded-2xl bg-rose-50 p-4 text-sm text-rose-600"><XCircle className="size-5" />This order was cancelled. Contact us if you have questions.</div>
        ) : (
          <div className="mt-8 grid grid-cols-4">
            {STEPS.map(([s, I], k) => (
              <div key={s} className="relative flex flex-col items-center text-center">
                {k > 0 && <div className="absolute right-1/2 top-5 h-1 w-full -translate-y-1/2 bg-line"><motion.div className="h-full bg-brand" initial={{ width: 0 }} animate={{ width: k <= idx ? '100%' : 0 }} transition={{ delay: k * 0.25 }} /></div>}
                <motion.div initial={{ scale: 0.6 }} animate={{ scale: 1 }} transition={{ delay: k * 0.25 }} className={`relative grid size-10 place-items-center rounded-full ${k <= idx ? 'bg-brand text-white' : 'bg-canvas text-muted'}`}><I className="size-5" /></motion.div>
                <div className={`mt-2 text-xs font-semibold ${k <= idx ? 'text-ink' : 'text-muted'}`}>{s}</div>
              </div>
            ))}
          </div>
        )}
        <div className="mt-8 space-y-3">
          {o.items.map((it, k) => (
            <div key={k} className="flex items-center gap-3 rounded-2xl bg-canvas p-2.5">
              <img src={it.image} alt="" className="size-14 rounded-xl object-cover" />
              <div className="min-w-0 flex-1"><div className="truncate font-semibold">{it.name}</div><div className="text-xs text-muted">{it.brand} · Qty {it.qty}{it.size ? ` · ${it.size}` : ''}</div></div>
              <div className="font-bold">{money(it.price * it.qty, currency)}</div>
            </div>
          ))}
        </div>
        <div className="mt-6 grid gap-6 sm:grid-cols-2">
          <div className="text-sm"><div className="mb-1 font-bold">Delivering to</div><div className="text-muted">{o.customer.name}<br />{o.customer.address}, {o.customer.city}<br />{o.customer.phone}</div><div className="mt-3 font-bold">Payment</div><div className="text-muted">{o.payment}</div></div>
          <dl className="space-y-1.5 text-sm">
            <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd>{money(o.subtotal, currency)}</dd></div>
            {o.discount > 0 && <div className="flex justify-between text-emerald-600"><dt>Discount</dt><dd>−{money(o.discount, currency)}</dd></div>}
            <div className="flex justify-between"><dt className="text-muted">Shipping</dt><dd>{o.shipping ? money(o.shipping, currency) : 'Free'}</dd></div>
            <div className="flex justify-between border-t border-line pt-2 text-lg"><dt className="font-bold">Total</dt><dd className="font-extrabold text-brand">{money(o.total, currency)}</dd></div>
          </dl>
        </div>
      </div>
      <div className="mt-6 flex justify-center gap-3"><Link href="/shop" className="btn-primary">Keep shopping</Link><Link href="/account" className="btn-ghost">My orders</Link></div>
    </div>
  );
}
