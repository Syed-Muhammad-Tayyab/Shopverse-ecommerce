'use client';
// Developed by Syed Muhammad Tayyab
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Bell, Search, SlidersHorizontal, ArrowRight, Flame, Timer, Zap, Trophy, Watch, Laptop, Shirt } from 'lucide-react';
import { useStore } from '@/components/store/StoreProvider';
import { Avatar, Features, SectionTitle, MobileDrawer } from '@/components/store/Chrome';
import Hero from '@/components/store/Hero';
import ProductCard, { ProductSkeleton } from '@/components/store/ProductCard';
import { greeting, money, discountPct, api } from '@/lib/format';
import { P } from '@/lib/images';

export default function HomePage() {
  const { user, banners, categories, brands, currency, addToCart } = useStore();
  const router = useRouter();
  const [products, setProducts] = useState(null);
  const [tab, setTab] = useState('all');
  const [q, setQ] = useState('');
  const [hello, setHello] = useState('Good morning,');
  const [drawer, setDrawer] = useState(false);

  useEffect(() => {
    setHello(greeting());
    api('/api/products?sort=popular').then((d) => setProducts(d.items)).catch(() => setProducts([]));
  }, []);

  const popular = useMemo(() => {
    if (!products) return [];
    const base = products.filter((p) => p.popular || p.featured);
    return (tab === 'all' ? base : products.filter((p) => p.category === tab)).slice(0, 10);
  }, [products, tab]);
  const deal = useMemo(() => products && [...products].filter((p) => discountPct(p) > 0 && p.price < 600).sort((a, b) => discountPct(b) - discountPct(a))[0], [products]);
  const fresh = useMemo(() => products?.filter((p) => p.isNew).slice(0, 10) || [], [products]);
  const byCat = (slug, n = 10) => products?.filter((p) => p.category === slug).slice(0, n) || [];
  const featuredBrands = brands.length ? brands : [];

  return (
    <div className="mx-auto max-w-7xl px-4 pb-6 lg:px-8 lg:pt-6">
      {/* ---------- MOBILE greeting header (After UI) ---------- */}
      <div className="pt-5 lg:hidden">
        <div className="flex items-start justify-between">
          <motion.div initial={{ opacity: 0, x: -14 }} animate={{ opacity: 1, x: 0 }}>
            <p className="text-sm text-muted">{hello}</p>
            <h1 className="text-[26px] font-extrabold leading-tight tracking-tight text-brand">{user?.name || 'Guest Shopper'}</h1>
          </motion.div>
          <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} className="flex items-center gap-2.5">
            <button onClick={() => setDrawer(true)} className="relative grid size-11 place-items-center rounded-full bg-white shadow-card" aria-label="Menu & notifications">
              <Bell className="size-5 fill-navy text-navy" />
              <span className="absolute right-3 top-2.5 size-2 rounded-full bg-rose-500 ring-2 ring-white" />
            </button>
            <Link href="/account"><Avatar name={user?.name} size="size-12" /></Link>
          </motion.div>
        </div>
        <form onSubmit={(e) => { e.preventDefault(); router.push(`/shop?q=${encodeURIComponent(q)}`); }} className="mt-4 flex items-center gap-2.5">
          <div className="flex flex-1 items-center gap-2.5 rounded-full bg-white px-4 py-3 shadow-card ring-1 ring-line focus-within:ring-brand">
            <Search className="size-[18px] text-brand" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products...." className="w-full bg-transparent text-sm outline-none placeholder:text-muted" />
          </div>
          <Link href="/shop?filters=1" className="grid size-12 shrink-0 place-items-center rounded-full bg-navy text-white shadow-card" aria-label="Filters">
            <SlidersHorizontal className="size-5" />
          </Link>
        </form>
      </div>
      <MobileDrawer open={drawer} onClose={() => setDrawer(false)} />

      {/* ---------- HERO ---------- */}
      <section className="mt-4 grid gap-5 lg:mt-0 lg:grid-cols-[1fr_330px]">
        <Hero banners={banners} />
        <div className="hidden grid-rows-2 gap-5 lg:grid">
          <PromoCard href="/shop?category=watches" title="Watch Week" text="Rolex · Omega · Seiko" img={P('watchGold', 700)} tone="from-[#0b1638] to-[#1d2f6e]" />
          <PromoCard href="/shop?category=tech" title="Desk Setup" text="Up to 25% off keyboards" img={P('keyboardRed', 700)} tone="from-[#1557ff] to-[#7a5af8]" />
        </div>
      </section>

      {/* ---------- CATEGORIES ---------- */}
      <section className="mt-6 lg:mt-12">
        <div className="hidden lg:block"><SectionTitle title="Shop by category" sub="Nine departments, hundreds of brands." href="/categories" /></div>
        <div className="no-scrollbar -mx-4 flex gap-4 overflow-x-auto px-4 pb-1 lg:mx-0 lg:grid lg:grid-cols-9 lg:gap-4 lg:overflow-visible lg:px-0">
          {(categories.length ? categories : Array.from({ length: 6 })).map((c, i) => (
            <motion.div key={c?.slug || i} initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.05 }} className="shrink-0">
              {c ? (
                <Link href={`/shop?category=${c.slug}`} className="group flex w-[68px] flex-col items-center gap-2 lg:w-auto">
                  <motion.span whileHover={{ y: -4, rotate: -3 }} className="relative grid size-[64px] place-items-center overflow-hidden rounded-[20px] bg-tile shadow-card ring-1 ring-white lg:size-24 lg:rounded-[28px]">
                    <img src={c.image} alt={c.name} className="size-full object-cover transition duration-500 group-hover:scale-110" />
                  </motion.span>
                  <span className="text-center text-xs font-medium text-ink group-hover:text-brand lg:text-sm lg:font-semibold">{c.short || c.name}</span>
                </Link>
              ) : <div className="size-[64px] animate-pulse rounded-[20px] bg-tile" />}
            </motion.div>
          ))}
        </div>
      </section>

      {/* ---------- POPULAR PICKS ---------- */}
      <section className="mt-6 lg:mt-14">
        <SectionTitle title="Popular picks" sub="What everyone is adding to cart right now." href="/shop?sort=popular" />
        <div className="no-scrollbar -mx-4 mb-4 flex gap-2 overflow-x-auto px-4 lg:mx-0 lg:px-0">
          {[{ slug: 'all', name: 'All' }, ...categories].map((c) => (
            <button key={c.slug} onClick={() => setTab(c.slug)} className={`relative shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition lg:text-sm ${tab === c.slug ? 'text-white' : 'bg-white text-ink ring-1 ring-line hover:text-brand'}`}>
              {tab === c.slug && <motion.span layoutId="poptab" className="absolute inset-0 rounded-full bg-brand" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
              <span className="relative">{c.short || c.name}</span>
            </button>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5 lg:gap-5">
          {!products ? Array.from({ length: 10 }).map((_, i) => <ProductSkeleton key={i} />) : popular.map((p, i) => <ProductCard key={p.id} p={p} i={i} />)}
        </div>
      </section>

      {/* ---------- BRANDS MARQUEE ---------- */}
      <section className="mt-10 overflow-hidden rounded-[28px] bg-white py-5 shadow-card ring-1 ring-line lg:mt-16 lg:py-7">
        <div className="mb-3 text-center text-[11px] font-bold uppercase tracking-[0.25em] text-muted">{featuredBrands.length}+ brands you love</div>
        <div className="relative flex overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_10%,black_90%,transparent)]">
          <div className="flex shrink-0 animate-marquee gap-3 pr-3">
            {[...featuredBrands, ...featuredBrands].map((b, k) => (
              <Link key={k} href={`/shop?brand=${encodeURIComponent(b.name)}`} className="shrink-0 rounded-full bg-canvas px-5 py-2.5 text-sm font-extrabold tracking-tight text-navy/70 transition hover:bg-brand hover:text-white lg:text-base">{b.name}</Link>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- DEAL OF THE DAY ---------- */}
      {deal && <DealOfDay p={deal} currency={currency} onAdd={() => addToCart(deal)} />}

      {/* ---------- SHOWCASE ROWS ---------- */}
      <Row title="Sneaker vault" sub="From Air Jordans to Ultraboosts." href="/shop?category=shoes" items={byCat('shoes')} Icon={Flame} />
      <SportsBanner />
      <Row title="Game day gear" sub="Football · Cricket · Tennis · Basketball · Gym" href="/shop?category=sports" items={byCat('sports')} Icon={Trophy} />
      <Row title="Desk & tech" sub="Keyboards, mice, monitors and laptops." href="/shop?category=tech" items={byCat('tech')} Icon={Laptop} />
      <Row title="Time pieces" sub="Luxury, automatic and smart." href="/shop?category=watches" items={byCat('watches')} Icon={Watch} />
      <DuoBanners />
      <Row title="Wardrobe edit" sub="Hoodies, tees, jeans and tailored suits." href="/shop?category=clothing" items={[...byCat('clothing', 5), ...byCat('pants', 3), ...byCat('coats', 4)]} Icon={Shirt} />
      {fresh.length > 0 && <Row title="Just landed" sub="New this week." href="/shop?flag=new" items={fresh} Icon={Zap} />}

      <section className="mt-12 lg:mt-16"><Features /></section>
    </div>
  );
}

function PromoCard({ href, title, text, img, tone }) {
  return (
    <Link href={href} className={`group relative overflow-hidden rounded-[32px] bg-gradient-to-br ${tone} p-6 text-white`}>
      <img src={img} alt="" className="absolute inset-0 size-full object-cover opacity-40 mix-blend-luminosity transition duration-700 group-hover:scale-110 group-hover:opacity-55" />
      <div className="relative">
        <div className="text-xs font-semibold uppercase tracking-widest text-white/70">Featured</div>
        <div className="mt-1 text-2xl font-extrabold">{title}</div>
        <div className="text-sm text-white/80">{text}</div>
      </div>
      <span className="absolute bottom-5 left-6 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-bold text-navy transition group-hover:gap-3">Shop now <ArrowRight className="size-3.5" /></span>
    </Link>
  );
}

function Row({ title, sub, href, items, Icon }) {
  if (!items?.length) return null;
  return (
    <section className="mt-10 lg:mt-16">
      <div className="mb-4 flex items-end justify-between">
        <div className="flex items-center gap-3">
          <span className="hidden size-11 place-items-center rounded-2xl bg-brand-50 text-brand lg:grid"><Icon className="size-5" /></span>
          <div>
            <h2 className="text-lg font-extrabold tracking-tight lg:text-3xl">{title}</h2>
            <p className="text-xs text-muted lg:text-sm">{sub}</p>
          </div>
        </div>
        <Link href={href} className="text-sm font-semibold text-brand underline underline-offset-4 lg:no-underline">See all</Link>
      </div>
      <div className="no-scrollbar -mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 lg:mx-0 lg:grid lg:grid-cols-5 lg:gap-5 lg:overflow-visible lg:px-0">
        {items.slice(0, 10).map((p, i) => (
          <div key={p.id} className={`w-[46%] shrink-0 snap-start sm:w-[30%] lg:w-auto ${i >= 5 ? 'lg:hidden' : ''}`}><ProductCard p={p} i={i} compact /></div>
        ))}
      </div>
    </section>
  );
}

function DealOfDay({ p, currency, onAdd }) {
  const [left, setLeft] = useState({ h: 0, m: 0, s: 0 });
  useEffect(() => {
    const tick = () => {
      const end = new Date(); end.setHours(23, 59, 59, 999);
      const d = Math.max(0, end - new Date());
      setLeft({ h: Math.floor(d / 36e5), m: Math.floor((d % 36e5) / 6e4), s: Math.floor((d % 6e4) / 1e3) });
    };
    tick(); const t = setInterval(tick, 1000); return () => clearInterval(t);
  }, []);
  const pad = (n) => String(n).padStart(2, '0');
  return (
    <motion.section initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}
      className="relative mt-10 overflow-hidden rounded-[32px] bg-navy p-5 text-white lg:mt-16 lg:rounded-[40px] lg:p-12">
      <div className="pointer-events-none absolute -left-20 -top-20 size-72 rounded-full bg-brand/40 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 right-10 size-72 rounded-full bg-[#7a5af8]/30 blur-3xl" />
      <div className="relative grid items-center gap-6 lg:grid-cols-2">
        <div>
          <span className="chip bg-white/10 text-brand-200"><Timer className="size-3.5" /> Deal of the day</span>
          <h3 className="mt-3 text-2xl font-extrabold tracking-tight lg:text-5xl">{p.brand} {p.name}</h3>
          <p className="mt-2 max-w-md text-sm text-white/70">{p.description}</p>
          <div className="mt-5 flex items-end gap-3">
            <span className="text-3xl font-extrabold text-white lg:text-5xl">{money(p.price, currency)}</span>
            <span className="pb-1 text-white/50 line-through">{money(p.oldPrice, currency)}</span>
            <span className="mb-1 rounded-full bg-brand px-2.5 py-1 text-xs font-bold">Save {discountPct(p)}%</span>
          </div>
          <div className="mt-5 flex gap-2">
            {[['Hours', left.h], ['Mins', left.m], ['Secs', left.s]].map(([l, v]) => (
              <div key={l} className="w-16 rounded-2xl bg-white/10 py-2 text-center ring-1 ring-white/10 lg:w-20 lg:py-3">
                <motion.div key={v} initial={{ y: -6, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="text-xl font-extrabold tabular-nums lg:text-3xl">{pad(v)}</motion.div>
                <div className="text-[10px] uppercase tracking-wider text-white/60">{l}</div>
              </div>
            ))}
          </div>
          <div className="mt-6 flex gap-3">
            <button onClick={onAdd} className="btn-primary">Add to cart</button>
            <Link href={`/product/${p.id}`} className="btn !border !border-white/20 px-5 py-2.5 text-white hover:bg-white/10">View details</Link>
          </div>
        </div>
        <div className="relative mx-auto aspect-square w-full max-w-md">
          <div className="absolute inset-6 rounded-full bg-gradient-to-br from-brand to-[#7a5af8] opacity-60 blur-2xl" />
          <motion.img src={p.image} alt={p.name} className="relative size-full rounded-[36px] object-cover shadow-2xl animate-float" />
        </div>
      </div>
    </motion.section>
  );
}

function SportsBanner() {
  return (
    <section className="mt-10 grid gap-3 lg:mt-16 lg:grid-cols-3 lg:gap-5">
      {[
        { t: 'Football', s: 'Match balls & training', img: P('footballMatch', 900), href: '/shop?category=sports&sub=Football' },
        { t: 'Cricket', s: 'English & Kashmir willow', img: P('cricketKit', 900), href: '/shop?category=sports&sub=Cricket' },
        { t: 'Tennis', s: 'Yonex & Wilson rackets', img: P('tennisGrass', 900), href: '/shop?category=sports&sub=Tennis' },
      ].map((b, i) => (
        <motion.div key={b.t} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}>
          <Link href={b.href} className="group relative block h-36 overflow-hidden rounded-[28px] lg:h-56">
            <img src={b.img} alt={b.t} className="absolute inset-0 size-full object-cover transition duration-700 group-hover:scale-110" />
            <div className="absolute inset-0 bg-gradient-to-t from-navy/85 via-navy/30 to-transparent" />
            <div className="absolute bottom-4 left-5 text-white">
              <div className="text-xl font-extrabold lg:text-2xl">{b.t}</div>
              <div className="text-xs text-white/80">{b.s}</div>
            </div>
            <span className="absolute bottom-4 right-4 grid size-10 place-items-center rounded-full bg-white text-navy transition group-hover:bg-brand group-hover:text-white"><ArrowRight className="size-4" /></span>
          </Link>
        </motion.div>
      ))}
    </section>
  );
}

function DuoBanners() {
  return (
    <section className="mt-10 grid gap-4 lg:mt-16 lg:grid-cols-2 lg:gap-5">
      <Link href="/shop?category=coats" className="group relative flex h-52 items-center overflow-hidden rounded-[32px] bg-gradient-to-br from-[#e9f0ff] to-[#c9d9ff] p-6 lg:h-72 lg:p-10">
        <div className="relative z-10 max-w-[55%]">
          <span className="chip bg-white text-brand">Tailored</span>
          <h3 className="mt-3 text-2xl font-extrabold text-navy lg:text-4xl">Suits & Coats</h3>
          <p className="mt-1 text-sm text-navy/70">Hugo Boss, Burberry, Ralph Lauren</p>
          <span className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-brand group-hover:gap-3 transition-all">Shop the edit <ArrowRight className="size-4" /></span>
        </div>
        <img src={P('suitBlue', 700)} alt="" className="absolute -bottom-2 right-4 h-[95%] w-[42%] rounded-t-[28px] object-cover transition duration-700 group-hover:-translate-y-2" />
      </Link>
      <Link href="/shop?category=audio" className="group relative flex h-52 items-center overflow-hidden rounded-[32px] bg-navy p-6 text-white lg:h-72 lg:p-10">
        <div className="relative z-10 max-w-[55%]">
          <span className="chip bg-white/10 text-brand-200">Sound on</span>
          <h3 className="mt-3 text-2xl font-extrabold lg:text-4xl">Audio Studio</h3>
          <p className="mt-1 text-sm text-white/70">Sony, Bose, Beats & JBL</p>
          <span className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-brand-200 group-hover:gap-3 transition-all">Listen in <ArrowRight className="size-4" /></span>
        </div>
        <img src={P('headphonesGold', 700)} alt="" className="absolute right-4 top-1/2 h-[80%] w-[42%] -translate-y-1/2 rounded-[28px] object-cover transition duration-700 group-hover:rotate-3 group-hover:scale-105" />
      </Link>
    </section>
  );
}
