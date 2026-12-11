'use client';
// Developed by Syed Muhammad Tayyab
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { LogOut, Package, UserCog, KeyRound, LayoutDashboard, ChevronRight } from 'lucide-react';
import { useStore } from '@/components/store/StoreProvider';
import { Avatar } from '@/components/store/Chrome';
import { money, api } from '@/lib/format';

export default function AccountPage() {
  const { user } = useStore();
  return user ? <Dashboard /> : <AuthForms />;
}

function AuthForms() {
  const { setUser, toast } = useStore();
  const [mode, setMode] = useState('login');
  const [f, setF] = useState({ name: '', email: '', password: '' });
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault(); setBusy(true);
    try { const u = await api(`/api/auth/${mode}`, { method: 'POST', body: f }); setUser(u); toast(mode === 'login' ? `Welcome back, ${u.name.split(' ')[0]}!` : 'Account created — welcome!'); }
    catch (err) { toast(err.message, 'error'); } finally { setBusy(false); }
  };
  return (
    <div className="mx-auto grid max-w-5xl gap-6 px-4 py-8 lg:grid-cols-2 lg:py-16">
      <div className="relative hidden overflow-hidden rounded-[36px] bg-navy p-10 text-white lg:block">
        <div className="absolute -right-20 -top-20 size-72 rounded-full bg-brand/50 blur-3xl" />
        <div className="relative">
          <div className="text-sm font-semibold uppercase tracking-widest text-brand-200">ShopVerse club</div>
          <h2 className="mt-3 text-4xl font-extrabold leading-tight">Every brand.<br />One cart.</h2>
          <ul className="mt-8 space-y-3 text-white/80">{['Track every order in one place', 'Save favourites to your wishlist', 'Faster checkout with saved details', 'Write reviews for products you love'].map((t) => <li key={t} className="flex items-center gap-2"><ChevronRight className="size-4 text-brand-200" />{t}</li>)}</ul>
        </div>
      </div>
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="card p-6 lg:p-10">
        <div className="flex rounded-full bg-canvas p-1">
          {['login', 'register'].map((m) => (
            <button key={m} onClick={() => setMode(m)} className={`relative flex-1 rounded-full py-2.5 text-sm font-bold ${mode === m ? 'text-white' : 'text-muted'}`}>
              {mode === m && <motion.span layoutId="authtab" className="absolute inset-0 rounded-full bg-brand" />}<span className="relative">{m === 'login' ? 'Sign in' : 'Create account'}</span>
            </button>
          ))}
        </div>
        <form onSubmit={submit} className="mt-6 space-y-4">
          <AnimatePresence initial={false}>
            {mode === 'register' && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                <label className="label">Full name</label><input required value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} className="input" />
              </motion.div>
            )}
          </AnimatePresence>
          <div><label className="label">Email</label><input required type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} className="input" /></div>
          <div><label className="label">Password</label><input required type="password" minLength={6} value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} className="input" /></div>
          <button disabled={busy} className="btn-primary w-full !py-3.5">{busy ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}</button>
        </form>
        <p className="mt-6 text-center text-xs text-muted">Store owner? <Link href="/admin/login" className="font-semibold text-brand">Admin login</Link></p>
      </motion.div>
    </div>
  );
}

function Dashboard() {
  const { user, setUser, logout, toast, currency } = useStore();
  const [tab, setTab] = useState('orders');
  const [orders, setOrders] = useState(null);
  const [p, setP] = useState({ name: user.name || '', phone: user.phone || '', address: user.address || '', city: user.city || '' });
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '' });
  useEffect(() => { api('/api/orders').then(setOrders).catch(() => setOrders([])); }, []);
  const save = async (body, msg) => { try { const u = await api('/api/auth/profile', { method: 'PUT', body }); setUser(u); toast(msg); } catch (e) { toast(e.message, 'error'); } };

  return (
    <div className="mx-auto max-w-5xl px-4 pb-10 pt-4 lg:pt-10">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="relative overflow-hidden rounded-[32px] hero-grad p-6 lg:p-8">
        <div className="flex items-center gap-4">
          <Avatar name={user.name} size="size-16" />
          <div className="min-w-0 flex-1"><div className="text-sm text-navy/60">Signed in as</div><div className="truncate text-2xl font-extrabold text-brand">{user.name}</div><div className="truncate text-sm text-navy/60">{user.email}</div></div>
          <button onClick={logout} className="btn-ghost hidden !py-2 sm:inline-flex"><LogOut className="size-4" />Sign out</button>
        </div>
        {user.role === 'admin' && <Link href="/admin" className="btn-dark mt-4"><LayoutDashboard className="size-4" />Open admin dashboard</Link>}
      </motion.div>
      <div className="no-scrollbar mt-5 flex gap-2 overflow-x-auto">
        {[['orders', 'My orders', Package], ['profile', 'Profile', UserCog], ['password', 'Password', KeyRound]].map(([k, l, I]) => (
          <button key={k} onClick={() => setTab(k)} className={`relative flex shrink-0 items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold ${tab === k ? 'text-white' : 'bg-white text-ink ring-1 ring-line'}`}>
            {tab === k && <motion.span layoutId="acctab" className="absolute inset-0 rounded-full bg-brand" />}<I className="relative size-4" /><span className="relative">{l}</span>
          </button>
        ))}
        <button onClick={logout} className="flex shrink-0 items-center gap-2 rounded-full bg-white px-4 py-2.5 text-sm font-semibold text-rose-500 ring-1 ring-line sm:hidden"><LogOut className="size-4" />Sign out</button>
      </div>
      <div className="mt-5">
        {tab === 'orders' && (
          !orders ? <div className="h-40 animate-pulse rounded-3xl bg-tile" /> : orders.length === 0 ? (
            <div className="card p-10 text-center"><Package className="mx-auto size-10 text-brand" /><div className="mt-2 font-bold">No orders yet</div><Link href="/shop" className="btn-primary mt-4">Start shopping</Link></div>
          ) : (
            <div className="space-y-3">
              {orders.map((o, i) => (
                <motion.div key={o.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
                  <Link href={`/order/${o.id}`} className="card flex items-center gap-4 p-4 hover:ring-2 hover:ring-brand/30">
                    <div className="flex -space-x-3">{o.items.slice(0, 3).map((it, k) => <img key={k} src={it.image} alt="" className="size-12 rounded-xl object-cover ring-2 ring-white" />)}</div>
                    <div className="min-w-0 flex-1"><div className="font-bold">#{o.id}</div><div className="text-xs text-muted">{new Date(o.createdAt).toLocaleDateString()} · {o.items.length} item(s)</div></div>
                    <div className="text-right"><div className="font-extrabold text-brand">{money(o.total, currency)}</div><span className="text-xs font-semibold text-muted">{o.status}</span></div>
                  </Link>
                </motion.div>
              ))}
            </div>
          )
        )}
        {tab === 'profile' && (
          <form onSubmit={(e) => { e.preventDefault(); save(p, 'Profile saved'); }} className="card grid gap-4 p-6 sm:grid-cols-2">
            {[['name', 'Full name'], ['phone', 'Phone'], ['city', 'City'], ['address', 'Address']].map(([k, l]) => <div key={k}><label className="label">{l}</label><input value={p[k]} onChange={(e) => setP({ ...p, [k]: e.target.value })} className="input" /></div>)}
            <button className="btn-primary sm:col-span-2">Save profile</button>
          </form>
        )}
        {tab === 'password' && (
          <form onSubmit={(e) => { e.preventDefault(); save(pw, 'Password updated'); setPw({ currentPassword: '', newPassword: '' }); }} className="card grid max-w-md gap-4 p-6">
            <div><label className="label">Current password</label><input type="password" required value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} className="input" /></div>
            <div><label className="label">New password</label><input type="password" required minLength={6} value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} className="input" /></div>
            <button className="btn-primary">Update password</button>
          </form>
        )}
      </div>
    </div>
  );
}
