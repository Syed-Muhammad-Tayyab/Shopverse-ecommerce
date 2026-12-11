'use client';
// Developed by Syed Muhammad Tayyab
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { LayoutDashboard, Package, ShoppingCart, Users, MessageSquare, Tags, Award, Image as ImageIcon, TicketPercent, Star, Settings, LogOut, Menu, X, ExternalLink, ShoppingBag } from 'lucide-react';
import { useStore } from '@/components/store/StoreProvider';
import { Avatar } from '@/components/store/Chrome';
import { api } from '@/lib/format';

const LINKS = [
  ['/admin', 'Dashboard', LayoutDashboard],
  ['/admin/orders', 'Orders', ShoppingCart, 'pending'],
  ['/admin/products', 'Products', Package],
  ['/admin/categories', 'Categories', Tags],
  ['/admin/brands', 'Brands', Award],
  ['/admin/banners', 'Hero banners', ImageIcon],
  ['/admin/coupons', 'Coupons', TicketPercent],
  ['/admin/customers', 'Customers', Users],
  ['/admin/reviews', 'Reviews', Star],
  ['/admin/messages', 'Messages', MessageSquare, 'unread'],
  ['/admin/settings', 'Settings', Settings],
];

export default function AdminShell({ children }) {
  const { user, setUser, hydrated } = useStore();
  const [checked, setChecked] = useState(false);
  const [open, setOpen] = useState(false);
  const [badges, setBadges] = useState({});
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    api('/api/auth/me').then(({ user: u }) => {
      if (!u || u.role !== 'admin') router.replace('/admin/login');
      else { setUser(u); setChecked(true); }
    }).catch(() => router.replace('/admin/login'));
  }, []);
  useEffect(() => {
    if (!checked) return;
    api('/api/admin/stats?days=7').then((s) => setBadges({ unread: s.kpis.unread, pending: s.kpis.pending })).catch(() => {});
    setOpen(false);
  }, [pathname, checked]);

  if (!checked || !hydrated) return <div className="grid min-h-screen place-items-center bg-canvas"><motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: 'linear' }} className="size-10 rounded-full border-4 border-brand border-t-transparent" /></div>;

  const logout = async () => { await api('/api/auth/logout', { method: 'POST' }); setUser(null); router.push('/admin/login'); };
  const Side = (
    <div className="flex h-full flex-col">
      <Link href="/admin" className="flex items-center gap-2 px-2">
        <span className="grid size-10 place-items-center rounded-2xl bg-brand text-white"><ShoppingBag className="size-5" strokeWidth={2.5} /></span>
        <div><div className="text-lg font-extrabold leading-none text-white">Shop<span className="text-brand-200">Verse</span></div><div className="text-[10px] uppercase tracking-widest text-white/50">Admin panel</div></div>
      </Link>
      <nav className="mt-8 flex-1 space-y-1 overflow-y-auto">
        {LINKS.map(([href, label, Icon, badge]) => {
          const active = href === '/admin' ? pathname === '/admin' : pathname.startsWith(href);
          return (
            <Link key={href} href={href} className={`relative flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-semibold transition ${active ? 'text-white' : 'text-white/60 hover:bg-white/5 hover:text-white'}`}>
              {active && <motion.span layoutId="adminnav" className="absolute inset-0 rounded-2xl bg-brand shadow-soft" transition={{ type: 'spring', stiffness: 400, damping: 34 }} />}
              <Icon className="relative size-[18px]" /><span className="relative">{label}</span>
              {badge && badges[badge] > 0 && <span className="relative ml-auto rounded-full bg-rose-500 px-2 py-0.5 text-[10px] font-bold text-white">{badges[badge]}</span>}
            </Link>
          );
        })}
      </nav>
      <div className="mt-4 space-y-1 border-t border-white/10 pt-4">
        <Link href="/" target="_blank" className="flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-semibold text-white/60 hover:text-white"><ExternalLink className="size-[18px]" />View store</Link>
        <button onClick={logout} className="flex w-full items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-semibold text-white/60 hover:text-rose-300"><LogOut className="size-[18px]" />Sign out</button>
        <p className="px-3.5 pt-3 text-[10px] text-white/40">Developed by Syed Muhammad Tayyab</p>
      </div>
    </div>
  );

  const current = LINKS.find(([h]) => (h === '/admin' ? pathname === '/admin' : pathname.startsWith(h)));
  return (
    <div className="min-h-screen bg-canvas">
      <aside className="fixed inset-y-0 left-0 hidden w-64 bg-navy p-5 lg:block">{Side}</aside>
      <AnimatePresence>
        {open && (
          <>
            <motion.div className="fixed inset-0 z-40 bg-navy/50 backdrop-blur-sm lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} />
            <motion.aside className="fixed inset-y-0 left-0 z-50 w-72 bg-navy p-5 lg:hidden" initial={{ x: '-100%' }} animate={{ x: 0 }} exit={{ x: '-100%' }} transition={{ type: 'spring', damping: 28, stiffness: 260 }}>
              <button onClick={() => setOpen(false)} className="absolute right-4 top-5 grid size-9 place-items-center rounded-full bg-white/10 text-white"><X className="size-4" /></button>{Side}
            </motion.aside>
          </>
        )}
      </AnimatePresence>
      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 border-b border-line bg-white/80 backdrop-blur-xl">
          <div className="flex items-center gap-3 px-4 py-3 lg:px-8">
            <button onClick={() => setOpen(true)} className="grid size-10 place-items-center rounded-full bg-canvas lg:hidden"><Menu className="size-5" /></button>
            <div className="min-w-0 flex-1">
              <div className="text-[11px] font-semibold text-muted">Developed by Syed Muhammad Tayyab</div>
              <div className="truncate text-lg font-extrabold">{current?.[1] || 'Admin'}</div>
            </div>
            <Link href="/admin/messages" className="relative grid size-10 place-items-center rounded-full bg-canvas"><MessageSquare className="size-5" />{badges.unread > 0 && <span className="absolute -right-0.5 -top-0.5 grid size-5 place-items-center rounded-full bg-rose-500 text-[10px] font-bold text-white ring-2 ring-white">{badges.unread}</span>}</Link>
            <div className="hidden text-right sm:block"><div className="text-sm font-bold">{user?.name}</div><div className="text-xs text-muted">{user?.email}</div></div>
            <Avatar name={user?.name} size="size-10" />
          </div>
        </header>
        <motion.main key={pathname} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }} className="p-4 lg:p-8">{children}</motion.main>
      </div>
    </div>
  );
}
