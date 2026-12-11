'use client';
// Developed by Syed Muhammad Tayyab
import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Search, X, Trash2, Mail, Phone, MapPin, Printer } from 'lucide-react';
import { useStore } from '@/components/store/StoreProvider';
import { money, timeAgo, api } from '@/lib/format';

const STATUSES = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];
const COLORS = { Pending: '#F79009', Processing: '#7A5AF8', Shipped: '#2E90FA', Delivered: '#12B76A', Cancelled: '#F04438' };

export default function OrdersAdmin() {
  const { currency, toast } = useStore();
  const [orders, setOrders] = useState(null);
  const [q, setQ] = useState('');
  const [st, setSt] = useState('');
  const [sel, setSel] = useState(null);
  const load = () => api('/api/admin/orders').then((d) => setOrders(d.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))));
  useEffect(() => { load(); }, []);
  const shown = useMemo(() => (orders || []).filter((o) => (!st || o.status === st) && (!q || `${o.id} ${o.customer.name} ${o.customer.email} ${o.customer.city}`.toLowerCase().includes(q.toLowerCase()))), [orders, q, st]);
  const counts = useMemo(() => Object.fromEntries(STATUSES.map((s) => [s, (orders || []).filter((o) => o.status === s).length])), [orders]);

  const setStatus = async (o, status) => {
    setOrders((xs) => xs.map((x) => (x.id === o.id ? { ...x, status } : x)));
    if (sel?.id === o.id) setSel({ ...sel, status });
    try { await api(`/api/admin/orders/${o.id}`, { method: 'PUT', body: { status } }); toast(`Order #${o.id} → ${status}`); } catch (e) { toast(e.message, 'error'); load(); }
  };
  const del = async (o) => { if (!confirm(`Delete order #${o.id}?`)) return; await api(`/api/admin/orders/${o.id}`, { method: 'DELETE' }); setSel(null); load(); toast('Order deleted', 'info'); };

  return (
    <div>
      <h1 className="text-2xl font-extrabold tracking-tight">Orders</h1>
      <p className="text-sm text-muted">Update fulfilment status — customers see it instantly on their tracking page.</p>
      <div className="no-scrollbar mt-5 flex gap-2 overflow-x-auto">
        {['', ...STATUSES].map((s) => (
          <button key={s || 'all'} onClick={() => setSt(s)} className={`flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold ring-1 transition ${st === s ? 'bg-navy text-white ring-navy' : 'bg-white ring-line'}`}>
            {s && <span className="size-2 rounded-full" style={{ background: COLORS[s] }} />}{s || 'All'}<span className="text-xs opacity-60">{s ? counts[s] : orders?.length}</span>
          </button>
        ))}
      </div>
      <div className="mt-3 flex items-center gap-2 rounded-full border border-line bg-white px-4 py-2.5"><Search className="size-4 text-muted" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search order #, customer, email, city…" className="w-full bg-transparent text-sm outline-none" /></div>
      <div className="mt-4 overflow-hidden rounded-3xl border border-line bg-white shadow-card">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-sm">
            <thead className="bg-canvas text-left text-xs uppercase tracking-wider text-muted"><tr><th className="px-4 py-3">Order</th><th className="px-4 py-3">Customer</th><th className="px-4 py-3">Items</th><th className="px-4 py-3">Payment</th><th className="px-4 py-3">Total</th><th className="px-4 py-3">Status</th></tr></thead>
            <tbody>
              {!orders && <tr><td colSpan={6} className="p-4"><div className="h-40 animate-pulse rounded-2xl bg-tile" /></td></tr>}
              {shown.map((o) => (
                <tr key={o.id} onClick={() => setSel(o)} className="cursor-pointer border-t border-line hover:bg-canvas/60">
                  <td className="px-4 py-3"><div className="font-bold">#{o.id}</div><div className="text-xs text-muted">{timeAgo(o.createdAt)}</div></td>
                  <td className="px-4 py-3"><div className="font-semibold">{o.customer.name}</div><div className="text-xs text-muted">{o.customer.city}</div></td>
                  <td className="px-4 py-3"><div className="flex -space-x-2">{o.items.slice(0, 4).map((it, k) => <img key={k} src={it.image} alt="" className="size-9 rounded-lg object-cover ring-2 ring-white" />)}</div></td>
                  <td className="px-4 py-3 text-muted">{o.payment}</td>
                  <td className="px-4 py-3 font-bold">{money(o.total, currency)}</td>
                  <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                    <select value={o.status} onChange={(e) => setStatus(o, e.target.value)} className="rounded-full border-0 px-3 py-1.5 text-xs font-bold outline-none" style={{ background: `${COLORS[o.status]}1a`, color: COLORS[o.status] }}>
                      {STATUSES.map((s) => <option key={s}>{s}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
              {orders && !shown.length && <tr><td colSpan={6} className="p-10 text-center text-muted">No orders found</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      <AnimatePresence>
        {sel && (
          <>
            <motion.div className="fixed inset-0 z-40 bg-navy/40 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSel(null)} />
            <motion.aside initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', damping: 30, stiffness: 280 }} className="fixed inset-y-0 right-0 z-50 w-full max-w-md overflow-y-auto bg-white p-6">
              <div className="flex items-center justify-between"><div><div className="text-xs text-muted">{new Date(sel.createdAt).toLocaleString()}</div><div className="text-2xl font-extrabold">#{sel.id}</div></div><button onClick={() => setSel(null)} className="grid size-9 place-items-center rounded-full bg-canvas"><X className="size-4" /></button></div>
              <div className="mt-4 flex flex-wrap gap-2">{STATUSES.map((s) => <button key={s} onClick={() => setStatus(sel, s)} className="rounded-full px-3 py-1.5 text-xs font-bold ring-1" style={sel.status === s ? { background: COLORS[s], color: '#fff', borderColor: COLORS[s] } : { color: COLORS[s] }}>{s}</button>)}</div>
              <div className="mt-6 rounded-2xl bg-canvas p-4 text-sm">
                <div className="font-bold">{sel.customer.name}</div>
                <a href={`mailto:${sel.customer.email}`} className="mt-1 flex items-center gap-2 text-brand"><Mail className="size-4" />{sel.customer.email}</a>
                <div className="mt-1 flex items-center gap-2 text-muted"><Phone className="size-4" />{sel.customer.phone}</div>
                <div className="mt-1 flex items-center gap-2 text-muted"><MapPin className="size-4" />{sel.customer.address}, {sel.customer.city}</div>
                {sel.notes && <div className="mt-2 rounded-xl bg-white p-2 text-xs">Note: {sel.notes}</div>}
              </div>
              <div className="mt-4 space-y-2">{sel.items.map((it, k) => <div key={k} className="flex items-center gap-3"><img src={it.image} alt="" className="size-12 rounded-xl object-cover" /><div className="min-w-0 flex-1"><div className="truncate text-sm font-semibold">{it.name}</div><div className="text-xs text-muted">{it.brand} · ×{it.qty}{it.size ? ` · ${it.size}` : ''}{it.color ? ` · ${it.color}` : ''}</div></div><div className="text-sm font-bold">{money(it.price * it.qty, currency)}</div></div>)}</div>
              <dl className="mt-5 space-y-1.5 border-t border-line pt-4 text-sm">
                <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd>{money(sel.subtotal, currency)}</dd></div>
                {sel.discount > 0 && <div className="flex justify-between"><dt className="text-muted">Discount {sel.couponCode}</dt><dd>−{money(sel.discount, currency)}</dd></div>}
                <div className="flex justify-between"><dt className="text-muted">Shipping</dt><dd>{money(sel.shipping, currency)}</dd></div>
                <div className="flex justify-between text-lg font-extrabold"><dt>Total</dt><dd className="text-brand">{money(sel.total, currency)}</dd></div>
                <div className="flex justify-between"><dt className="text-muted">Payment</dt><dd>{sel.payment}</dd></div>
              </dl>
              <div className="mt-6 flex gap-2"><button onClick={() => window.print()} className="btn-ghost flex-1"><Printer className="size-4" />Print</button><button onClick={() => del(sel)} className="btn flex-1 bg-rose-50 px-5 py-2.5 text-rose-600"><Trash2 className="size-4" />Delete</button></div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
