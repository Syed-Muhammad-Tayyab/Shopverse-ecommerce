'use client';
// Developed by Syed Muhammad Tayyab
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { motion, animate } from 'framer-motion';
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis, Line, ComposedChart } from 'recharts';
import { DollarSign, ShoppingCart, Users, Package, MessageSquare, Eye, TrendingUp, TrendingDown, AlertTriangle, ArrowRight, Database } from 'lucide-react';
import { useStore } from '@/components/store/StoreProvider';
import { money, moneyShort, timeAgo, api } from '@/lib/format';

const STATUS_COLORS = { Pending: '#F79009', Processing: '#7A5AF8', Shipped: '#2E90FA', Delivered: '#12B76A', Cancelled: '#F04438' };

function Counter({ value, format = (v) => Math.round(v).toLocaleString() }) {
  const [v, setV] = useState(0);
  useEffect(() => { const c = animate(0, value, { duration: 1.1, ease: 'easeOut', onUpdate: setV }); return () => c.stop(); }, [value]);
  return <>{format(v)}</>;
}

export default function Dashboard() {
  const { currency } = useStore();
  const [days, setDays] = useState(30);
  const [s, setS] = useState(null);
  useEffect(() => { setS(null); api(`/api/admin/stats?days=${days}`).then(setS).catch(() => {}); }, [days]);

  const cards = s && [
    { label: 'Revenue', value: s.kpis.revenue, fmt: (v) => moneyShort(v, currency), change: s.kpis.revenueChange, Icon: DollarSign, tone: 'bg-brand text-white', sub: `AOV ${money(s.kpis.aov, currency)}` },
    { label: 'Orders', value: s.kpis.orders, change: s.kpis.ordersChange, Icon: ShoppingCart, tone: 'bg-[#7a5af8] text-white', sub: `${s.kpis.pending} pending` },
    { label: 'Store visits', value: s.kpis.visits, Icon: Eye, tone: 'bg-[#06aed4] text-white', sub: `${s.kpis.conversion}% conversion` },
    { label: 'Customers', value: s.kpis.customers, Icon: Users, tone: 'bg-[#12b76a] text-white', sub: `+${s.kpis.newCustomers} new · ${s.kpis.subscribers} subscribers` },
    { label: 'Products', value: s.kpis.products, Icon: Package, tone: 'bg-navy text-white', sub: `${s.kpis.lowStock} low on stock` },
    { label: 'Messages', value: s.kpis.messages, Icon: MessageSquare, tone: 'bg-[#f79009] text-white', sub: `${s.kpis.unread} unread`, href: '/admin/messages' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight lg:text-3xl">Analytics overview</h1>
          <p className="text-sm text-muted">Lifetime revenue {s ? money(s.kpis.lifetimeRevenue, currency) : '…'} · Database: <span className="inline-flex items-center gap-1 font-semibold text-ink"><Database className="size-3.5" />{s?.dbMode || '…'}</span></p>
        </div>
        <div className="flex rounded-full bg-white p-1 ring-1 ring-line">
          {[7, 30, 90].map((d) => (
            <button key={d} onClick={() => setDays(d)} className={`relative rounded-full px-4 py-2 text-sm font-semibold ${days === d ? 'text-white' : 'text-muted'}`}>
              {days === d && <motion.span layoutId="range" className="absolute inset-0 rounded-full bg-brand" />}<span className="relative">{d} days</span>
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6 lg:gap-4">
        {!s ? Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-36 animate-pulse rounded-3xl bg-white" />) : cards.map((c, i) => {
          const Body = (
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }} whileHover={{ y: -4 }} className="card h-full p-4">
              <div className="flex items-center justify-between">
                <span className={`grid size-10 place-items-center rounded-2xl ${c.tone}`}><c.Icon className="size-5" /></span>
                {c.change != null && <span className={`flex items-center gap-0.5 text-xs font-bold ${c.change >= 0 ? 'text-emerald-600' : 'text-rose-500'}`}>{c.change >= 0 ? <TrendingUp className="size-3.5" /> : <TrendingDown className="size-3.5" />}{Math.abs(c.change)}%</span>}
              </div>
              <div className="mt-3 text-xs font-semibold text-muted">{c.label}</div>
              <div className="text-2xl font-extrabold tracking-tight"><Counter value={c.value} format={c.fmt} /></div>
              <div className="mt-1 truncate text-[11px] text-muted">{c.sub}</div>
            </motion.div>
          );
          return c.href ? <Link key={c.label} href={c.href}>{Body}</Link> : <div key={c.label}>{Body}</div>;
        })}
      </div>

      <div className="grid gap-4 xl:grid-cols-[2fr_1fr]">
        <Panel title="Revenue & orders" sub={`Last ${days} days`}>
          <div className="h-72">
            {s && (
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={s.series} margin={{ left: 4, right: 4, top: 10 }}>
                  <defs><linearGradient id="rev" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#1557ff" stopOpacity={0.35} /><stop offset="100%" stopColor="#1557ff" stopOpacity={0} /></linearGradient></defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e4eaf6" vertical={false} />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#6b7591' }} axisLine={false} tickLine={false} interval="preserveStartEnd" />
                  <YAxis yAxisId="l" width={64} tick={{ fontSize: 11, fill: '#6b7591' }} axisLine={false} tickLine={false} tickFormatter={(v) => moneyShort(v, currency)} />
                  <YAxis yAxisId="r" orientation="right" hide />
                  <Tooltip contentStyle={{ borderRadius: 16, border: '1px solid #e4eaf6' }} formatter={(v, n) => (n === 'revenue' ? money(v, currency) : v)} />
                  <Area yAxisId="l" type="monotone" dataKey="revenue" stroke="#1557ff" strokeWidth={3} fill="url(#rev)" />
                  <Bar yAxisId="r" dataKey="orders" fill="#0b1638" radius={[6, 6, 0, 0]} barSize={8} opacity={0.8} />
                </ComposedChart>
              </ResponsiveContainer>
            )}
          </div>
        </Panel>
        <Panel title="Order status" sub="All time">
          <div className="h-56">
            {s && (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={s.status} dataKey="value" nameKey="name" innerRadius={55} outerRadius={85} paddingAngle={3} cornerRadius={6}>
                    {s.status.map((x) => <Cell key={x.name} fill={STATUS_COLORS[x.name] || '#94a3b8'} />)}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: 16, border: '1px solid #e4eaf6' }} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
          <div className="mt-2 grid grid-cols-2 gap-2 text-xs">
            {s?.status.map((x) => <div key={x.name} className="flex items-center gap-2"><span className="size-2.5 rounded-full" style={{ background: STATUS_COLORS[x.name] }} /><span className="text-muted">{x.name}</span><span className="ml-auto font-bold">{x.value}</span></div>)}
          </div>
        </Panel>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <Panel title="Sales by category" sub={`Last ${days} days`}>
          <div className="h-64">
            {s && (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={s.categories} layout="vertical" margin={{ left: 10, right: 10 }}>
                  <XAxis type="number" hide />
                  <YAxis type="category" dataKey="name" tick={{ fontSize: 11, fill: '#0b1638' }} axisLine={false} tickLine={false} width={70} />
                  <Tooltip cursor={{ fill: '#eef3ff' }} contentStyle={{ borderRadius: 16, border: '1px solid #e4eaf6' }} formatter={(v) => money(v, currency)} />
                  <Bar dataKey="revenue" radius={[0, 10, 10, 0]} barSize={14}>{s.categories.map((_, i) => <Cell key={i} fill={i === 0 ? '#1557ff' : i < 3 ? '#5b85ff' : '#b7caff'} />)}</Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </Panel>
        <Panel title="Store visits" sub="Unique sessions per day">
          <div className="h-64">
            {s && (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={s.series} margin={{ left: -20, right: 4, top: 10 }}>
                  <defs><linearGradient id="vis" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#06aed4" stopOpacity={0.35} /><stop offset="100%" stopColor="#06aed4" stopOpacity={0} /></linearGradient></defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e4eaf6" vertical={false} />
                  <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#6b7591' }} axisLine={false} tickLine={false} interval="preserveStartEnd" />
                  <YAxis tick={{ fontSize: 10, fill: '#6b7591' }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ borderRadius: 16, border: '1px solid #e4eaf6' }} />
                  <Area type="monotone" dataKey="visits" stroke="#06aed4" strokeWidth={2.5} fill="url(#vis)" />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </Panel>
        <Panel title="Top products" sub="By revenue" action={<Link href="/admin/products" className="text-xs font-semibold text-brand">All</Link>}>
          <div className="space-y-3">
            {s?.topProducts.map((p, i) => (
              <div key={p.name} className="flex items-center gap-3">
                <span className="w-4 text-xs font-bold text-muted">{i + 1}</span>
                <img src={p.image} alt="" className="size-10 rounded-xl object-cover" />
                <div className="min-w-0 flex-1"><div className="truncate text-sm font-semibold">{p.name}</div><div className="text-xs text-muted">{p.brand} · {p.qty} sold</div></div>
                <div className="text-sm font-bold">{moneyShort(p.revenue, currency)}</div>
              </div>
            ))}
            {s && !s.topProducts.length && <p className="text-sm text-muted">No sales in this period yet.</p>}
          </div>
        </Panel>
      </div>

      <div className="grid gap-4 xl:grid-cols-[2fr_1fr]">
        <Panel title="Recent orders" action={<Link href="/admin/orders" className="flex items-center gap-1 text-xs font-semibold text-brand">Manage <ArrowRight className="size-3.5" /></Link>}>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-sm">
              <thead className="text-left text-xs uppercase tracking-wider text-muted"><tr><th className="pb-2">Order</th><th className="pb-2">Customer</th><th className="pb-2">Date</th><th className="pb-2">Status</th><th className="pb-2 text-right">Total</th></tr></thead>
              <tbody>
                {s?.recentOrders.map((o) => (
                  <tr key={o.id} className="border-t border-line">
                    <td className="py-2.5 font-bold">#{o.id}</td>
                    <td className="py-2.5">{o.customer.name}</td>
                    <td className="py-2.5 text-muted">{timeAgo(o.createdAt)}</td>
                    <td className="py-2.5"><span className="chip" style={{ background: `${STATUS_COLORS[o.status]}1a`, color: STATUS_COLORS[o.status] }}>{o.status}</span></td>
                    <td className="py-2.5 text-right font-bold">{money(o.total, currency)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
        <div className="space-y-4">
          <Panel title="Latest messages" action={<Link href="/admin/messages" className="text-xs font-semibold text-brand">Inbox</Link>}>
            <div className="space-y-2">
              {s?.recentMessages.map((m) => (
                <Link key={m.id} href="/admin/messages" className="flex gap-3 rounded-2xl p-2 hover:bg-canvas">
                  <span className={`mt-1.5 size-2 shrink-0 rounded-full ${m.read ? 'bg-line' : 'bg-brand'}`} />
                  <div className="min-w-0"><div className="flex gap-2 text-sm"><span className="truncate font-bold">{m.name}</span><span className="ml-auto shrink-0 text-[11px] text-muted">{timeAgo(m.createdAt)}</span></div><div className="truncate text-xs text-muted">{m.subject} — {m.message}</div></div>
                </Link>
              ))}
              {s && !s.recentMessages.length && <p className="text-sm text-muted">No messages yet.</p>}
            </div>
          </Panel>
          {s?.lowStock.length > 0 && (
            <Panel title="Low stock" action={<AlertTriangle className="size-4 text-amber-500" />}>
              <div className="space-y-2">{s.lowStock.map((p) => <div key={p.id} className="flex items-center gap-3 text-sm"><img src={p.image} alt="" className="size-9 rounded-lg object-cover" /><span className="flex-1 truncate">{p.name}</span><span className="chip bg-rose-50 text-rose-600">{p.stock} left</span></div>)}</div>
            </Panel>
          )}
        </div>
      </div>
    </div>
  );
}

function Panel({ title, sub, action, children }) {
  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="card p-5">
      <div className="mb-4 flex items-center justify-between"><div><div className="font-bold">{title}</div>{sub && <div className="text-xs text-muted">{sub}</div>}</div>{action}</div>
      {children}
    </motion.div>
  );
}
