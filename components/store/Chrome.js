'use client';
// Developed by Syed Muhammad Tayyab
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Home, Store, Package, User, Heart, Search, ShoppingBag, ChevronDown, Phone, Truck, ShieldCheck, RotateCcw, Headphones, Mail, MapPin, ArrowRight, Menu, X, LayoutDashboard } from 'lucide-react';
import { useStore } from './StoreProvider';
import { initials, api } from '@/lib/format';

export function Logo({ light = false, size = 'md' }) {
  return (
    <Link href="/" className="flex items-center gap-2">
      <motion.span whileHover={{ rotate: -8, scale: 1.05 }} className={`grid place-items-center rounded-2xl bg-brand text-white shadow-soft ${size === 'sm' ? 'size-8' : 'size-10'}`}>
        <ShoppingBag className={size === 'sm' ? 'size-4' : 'size-5'} strokeWidth={2.5} />
      </motion.span>
      <span className={`font-extrabold tracking-tight ${size === 'sm' ? 'text-lg' : 'text-xl'} ${light ? 'text-white' : 'text-ink'}`}>Shop<span className="text-brand">Verse</span></span>
    </Link>
  );
}

export function Avatar({ name, size = 'size-11' }) {
  return (
    <span className={`relative grid ${size} shrink-0 place-items-center overflow-hidden rounded-full bg-gradient-to-br from-brand via-[#3b6cff] to-[#7a5af8] text-sm font-bold text-white ring-4 ring-white shadow-soft`}>
      {name ? initials(name) : <User className="size-5" />}
    </span>
  );
}

function DevStrip() {
  const { settings } = useStore();
  return (
    <div className="bg-navy text-[11px] text-white/80">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-2 lg:px-8">
        <span className="font-semibold text-white">Developed by <span className="text-brand-200">Syed Muhammad Tayyab</span></span>
        <span className="hidden truncate md:block">{settings?.announcement}</span>
        <span className="hidden items-center gap-4 lg:flex">
          <Link href="/track" className="hover:text-white">Track order</Link>
          <span className="flex items-center gap-1"><Phone className="size-3" />{settings?.phone}</span>
        </span>
      </div>
    </div>
  );
}

const NAV = [
  { href: '/', label: 'Home' },
  { href: '/shop', label: 'Shop' },
  { href: '/categories', label: 'Categories', mega: true },
  { href: '/shop?flag=sale', label: 'Deals' },
  { href: '/shop?flag=new', label: 'New In' },
  { href: '/contact', label: 'Contact' },
];

export function SiteHeader() {
  const { categories, cartCount, wishlist, user } = useStore();
  const pathname = usePathname();
  const router = useRouter();
  const [q, setQ] = useState('');
  const [mega, setMega] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [drawer, setDrawer] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 10);
    on(); window.addEventListener('scroll', on); return () => window.removeEventListener('scroll', on);
  }, []);
  useEffect(() => { setDrawer(false); setMega(false); }, [pathname]);
  const isHome = pathname === '/';

  return (
    <>
      <DevStrip />
      <header className={`sticky top-0 z-40 transition-all ${scrolled ? 'bg-white/85 shadow-[0_8px_30px_-20px_rgba(11,22,56,.4)] backdrop-blur-xl' : 'bg-canvas/70 backdrop-blur'} ${isHome ? 'hidden lg:block' : ''}`}>
        {/* desktop */}
        <div className="mx-auto hidden max-w-7xl items-center gap-6 px-8 py-3.5 lg:flex">
          <Logo />
          <nav className="relative flex items-center gap-1" onMouseLeave={() => setMega(false)}>
            {NAV.map((n) => {
              const active = n.href === '/' ? pathname === '/' : pathname.startsWith(n.href.split('?')[0]) && n.href !== '/shop?flag=sale' && n.href !== '/shop?flag=new';
              return (
                <div key={n.label} className="relative" onMouseEnter={() => setMega(!!n.mega)}>
                  <Link href={n.href} className={`relative flex items-center gap-1 rounded-full px-3.5 py-2 text-sm font-semibold transition ${active ? 'text-brand' : 'text-ink/80 hover:text-brand'}`}>
                    {active && <motion.span layoutId="navpill" className="absolute inset-0 -z-10 rounded-full bg-brand-50" />}
                    {n.label}{n.mega && <ChevronDown className="size-3.5" />}
                  </Link>
                </div>
              );
            })}
            <AnimatePresence>
              {mega && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} transition={{ duration: 0.2 }}
                  className="absolute left-0 top-full z-50 w-[820px] pt-3" onMouseEnter={() => setMega(true)}>
                  <div className="grid grid-cols-3 gap-2 rounded-3xl border border-line bg-white p-5 shadow-2xl">
                    {categories.map((c) => (
                      <Link key={c.slug} href={`/shop?category=${c.slug}`} className="group flex items-center gap-3 rounded-2xl p-2.5 hover:bg-brand-50">
                        <img src={c.image} alt="" className="size-14 rounded-2xl object-cover transition group-hover:scale-105" />
                        <div>
                          <div className="font-bold text-ink group-hover:text-brand">{c.name}</div>
                          <div className="text-xs text-muted">{c.count} products</div>
                        </div>
                      </Link>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </nav>
          <form onSubmit={(e) => { e.preventDefault(); router.push(`/shop?q=${encodeURIComponent(q)}`); }} className="ml-auto flex flex-1 max-w-sm items-center gap-2 rounded-full border border-line bg-white px-4 py-2.5 shadow-card focus-within:border-brand">
            <Search className="size-4 text-brand" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products...." className="w-full bg-transparent text-sm outline-none placeholder:text-muted" />
          </form>
          <div className="flex items-center gap-2">
            <IconLink href="/wishlist" count={wishlist.length}><Heart className="size-5" /></IconLink>
            <IconLink href="/cart" count={cartCount} dark><ShoppingBag className="size-5" /></IconLink>
            {user?.role === 'admin' && <IconLink href="/admin"><LayoutDashboard className="size-5" /></IconLink>}
            <Link href="/account" className="ml-1"><Avatar name={user?.name} size="size-10" /></Link>
          </div>
        </div>
        {/* mobile compact (non-home pages) */}
        <div className="flex items-center justify-between gap-3 px-4 py-3 lg:hidden">
          <button onClick={() => setDrawer(true)} className="grid size-10 place-items-center rounded-full bg-white shadow-card" aria-label="Menu"><Menu className="size-5" /></button>
          <Logo size="sm" />
          <IconLink href="/cart" count={cartCount} dark><ShoppingBag className="size-5" /></IconLink>
        </div>
      </header>
      <MobileDrawer open={drawer} onClose={() => setDrawer(false)} />
    </>
  );
}

export function MobileDrawer({ open, onClose }) {
  const { categories, user } = useStore();
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div className="fixed inset-0 z-50 bg-navy/40 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.aside initial={{ x: '-100%' }} animate={{ x: 0 }} exit={{ x: '-100%' }} transition={{ type: 'spring', damping: 28, stiffness: 260 }}
            className="fixed inset-y-0 left-0 z-50 flex w-[82%] max-w-xs flex-col overflow-y-auto bg-white p-5">
            <div className="flex items-center justify-between"><Logo size="sm" /><button onClick={onClose} className="grid size-9 place-items-center rounded-full bg-canvas"><X className="size-4" /></button></div>
            <div className="mt-5 flex items-center gap-3 rounded-2xl bg-canvas p-3">
              <Avatar name={user?.name} size="size-10" />
              <div className="text-sm"><div className="font-bold">{user?.name || 'Guest'}</div><Link href="/account" onClick={onClose} className="text-xs font-semibold text-brand">{user ? 'My account' : 'Sign in / Register'}</Link></div>
            </div>
            <nav className="mt-4 space-y-1">
              {NAV.filter((n) => !n.mega).map((n) => <Link key={n.label} href={n.href} onClick={onClose} className="block rounded-xl px-3 py-2.5 font-semibold hover:bg-brand-50 hover:text-brand">{n.label}</Link>)}
              <Link href="/wishlist" onClick={onClose} className="block rounded-xl px-3 py-2.5 font-semibold hover:bg-brand-50">Wishlist</Link>
              <Link href="/track" onClick={onClose} className="block rounded-xl px-3 py-2.5 font-semibold hover:bg-brand-50">Track order</Link>
              {user?.role === 'admin' && <Link href="/admin" onClick={onClose} className="block rounded-xl px-3 py-2.5 font-semibold text-brand hover:bg-brand-50">Admin dashboard</Link>}
            </nav>
            <div className="mt-4 text-xs font-bold uppercase tracking-wider text-muted">Categories</div>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {categories.map((c) => (
                <Link key={c.slug} href={`/shop?category=${c.slug}`} onClick={onClose} className="flex items-center gap-2 rounded-xl bg-canvas p-2 text-xs font-semibold">
                  <img src={c.image} alt="" className="size-8 rounded-lg object-cover" />{c.short || c.name}
                </Link>
              ))}
            </div>
            <p className="mt-auto pt-6 text-center text-[11px] text-muted">Developed by Syed Muhammad Tayyab</p>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

function IconLink({ href, count, dark, children }) {
  return (
    <Link href={href} className={`relative grid size-10 place-items-center rounded-full transition ${dark ? 'bg-navy text-white hover:bg-brand' : 'bg-white text-ink shadow-card hover:text-brand'}`}>
      {children}
      <AnimatePresence>
        {count > 0 && (
          <motion.span key={count} initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} className="absolute -right-1 -top-1 grid min-w-5 place-items-center rounded-full bg-brand px-1 text-[10px] font-bold text-white ring-2 ring-white">{count}</motion.span>
        )}
      </AnimatePresence>
    </Link>
  );
}

const TABS = [
  { href: '/', label: 'Home', Icon: Home },
  { href: '/shop', label: 'Shop', Icon: Store },
  { href: '/cart', label: 'Cart', Icon: Package },
  { href: '/account', label: 'Profile', Icon: User },
];

export function BottomNav() {
  const pathname = usePathname();
  const { cartCount } = useStore();
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 px-4 pb-[max(env(safe-area-inset-bottom),14px)] lg:hidden">
      <nav className="mx-auto flex max-w-md items-center justify-between rounded-full bg-navy p-2 shadow-[0_18px_40px_-12px_rgba(11,22,56,.6)]">
        {TABS.map(({ href, label, Icon }) => {
          const active = href === '/' ? pathname === '/' : pathname.startsWith(href);
          return (
            <Link key={href} href={href} className="relative flex h-12 flex-1 items-center justify-center">
              {active && <motion.span layoutId="tabpill" transition={{ type: 'spring', stiffness: 380, damping: 30 }} className="absolute inset-y-0 left-1 right-1 rounded-full bg-brand" />}
              <span className="relative flex items-center gap-2 text-white">
                <Icon className="size-5" strokeWidth={active ? 2.5 : 2} />
                {active && <motion.span initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} className="text-sm font-semibold">{label}</motion.span>}
                {href === '/cart' && cartCount > 0 && !active && <span className="absolute -right-2.5 -top-1.5 grid min-w-4 place-items-center rounded-full bg-brand px-1 text-[9px] font-bold">{cartCount}</span>}
              </span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

export function Features() {
  const f = [
    { Icon: Truck, t: 'Fast delivery', d: 'Nationwide shipping in 2–5 days' },
    { Icon: ShieldCheck, t: '100% authentic', d: 'Genuine brands, quality checked' },
    { Icon: RotateCcw, t: 'Easy returns', d: '7-day hassle-free returns' },
    { Icon: Headphones, t: 'Real support', d: 'We reply to every message' },
  ];
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
      {f.map(({ Icon, t, d }, i) => (
        <motion.div key={t} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08 }}
          className="card flex items-center gap-3 p-4">
          <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-brand-50 text-brand"><Icon className="size-5" /></span>
          <div><div className="text-sm font-bold">{t}</div><div className="text-xs text-muted">{d}</div></div>
        </motion.div>
      ))}
    </div>
  );
}

export function Footer() {
  const { categories, settings, toast } = useStore();
  const [email, setEmail] = useState('');
  const sub = async (e) => {
    e.preventDefault();
    try { await api('/api/subscribe', { method: 'POST', body: { email } }); setEmail(''); toast('Subscribed — welcome to the club!'); } catch (err) { toast(err.message, 'error'); }
  };
  return (
    <footer className="mt-16 rounded-t-[40px] bg-navy pb-32 pt-14 text-white/70 lg:pb-10">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 lg:grid-cols-[1.3fr_1fr_1fr_1.4fr] lg:px-8">
        <div>
          <Logo light />
          <p className="mt-4 max-w-xs text-sm">{settings?.tagline} Shoes, sports gear, tech, fashion and watches from the brands you love.</p>
          <div className="mt-5 space-y-2 text-sm">
            <div className="flex items-center gap-2"><Mail className="size-4 text-brand-200" />{settings?.email}</div>
            <div className="flex items-center gap-2"><Phone className="size-4 text-brand-200" />{settings?.phone}</div>
            <div className="flex items-center gap-2"><MapPin className="size-4 text-brand-200" />{settings?.address}</div>
          </div>
        </div>
        <div>
          <div className="mb-4 font-bold text-white">Shop</div>
          <ul className="space-y-2 text-sm">{categories.slice(0, 9).map((c) => <li key={c.slug}><Link href={`/shop?category=${c.slug}`} className="hover:text-white">{c.name}</Link></li>)}</ul>
        </div>
        <div>
          <div className="mb-4 font-bold text-white">Help</div>
          <ul className="space-y-2 text-sm">
            <li><Link href="/account" className="hover:text-white">My account</Link></li>
            <li><Link href="/track" className="hover:text-white">Track your order</Link></li>
            <li><Link href="/wishlist" className="hover:text-white">Wishlist</Link></li>
            <li><Link href="/contact" className="hover:text-white">Contact us</Link></li>
            <li><Link href="/credits" className="hover:text-white">Photo credits</Link></li>
          </ul>
        </div>
        <div>
          <div className="mb-4 font-bold text-white">Join the newsletter</div>
          <p className="text-sm">Drops, restocks and members-only deals. No spam.</p>
          <form onSubmit={sub} className="mt-4 flex items-center gap-2 rounded-full bg-white/10 p-1.5 pl-4 ring-1 ring-white/10 focus-within:ring-brand">
            <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" required placeholder="you@email.com" className="w-full bg-transparent text-sm text-white outline-none placeholder:text-white/40" />
            <button className="btn-primary !px-4 !py-2 text-sm">Join <ArrowRight className="size-4" /></button>
          </form>
        </div>
      </div>
      <div className="mx-auto mt-12 flex max-w-7xl flex-col items-center justify-between gap-2 border-t border-white/10 px-6 pt-6 text-xs sm:flex-row lg:px-8">
        <span>© {new Date().getFullYear()} {settings?.storeName || 'ShopVerse'}. All rights reserved.</span>
        <span className="font-semibold text-white">Developed by <span className="text-brand-200">Syed Muhammad Tayyab</span></span>
      </div>
    </footer>
  );
}

export function SectionTitle({ title, href, linkText = 'See all', sub }) {
  return (
    <div className="mb-4 flex items-end justify-between gap-4">
      <div>
        <h2 className="text-lg font-extrabold tracking-tight lg:text-3xl">{title}</h2>
        {sub && <p className="mt-1 hidden text-sm text-muted lg:block">{sub}</p>}
      </div>
      {href && <Link href={href} className="shrink-0 text-sm font-semibold text-brand underline underline-offset-4 lg:no-underline lg:hover:underline">{linkText}</Link>}
    </div>
  );
}
