'use client';
// Developed by Syed Muhammad Tayyab
import Link from 'next/link';
import { use, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { Heart, Star, Minus, Plus, Truck, ShieldCheck, RotateCcw, ChevronLeft, ShoppingBag, Zap, Check } from 'lucide-react';
import { useStore } from '@/components/store/StoreProvider';
import ProductCard from '@/components/store/ProductCard';
import { money, discountPct, timeAgo, api } from '@/lib/format';

export default function ProductPage({ params }) {
  const { id } = use(params);
  const router = useRouter();
  const { addToCart, toggleWish, isWished, currency, user, toast, categories } = useStore();
  const [data, setData] = useState(null);
  const [err, setErr] = useState('');
  const [img, setImg] = useState(0);
  const [size, setSize] = useState('');
  const [color, setColor] = useState('');
  const [qty, setQty] = useState(1);
  const [tab, setTab] = useState('details');
  const [review, setReview] = useState({ rating: 5, comment: '' });

  const load = () => api(`/api/products/${id}`).then((d) => { setData(d); setSize(d.product.sizes?.[0] || ''); setColor(d.product.colors?.[0]?.name || ''); }).catch((e) => setErr(e.message));
  useEffect(() => { setData(null); setImg(0); setQty(1); load(); }, [id]);

  if (err) return <div className="mx-auto max-w-xl p-10 text-center"><div className="text-xl font-bold">{err}</div><Link href="/shop" className="btn-primary mt-4">Back to shop</Link></div>;
  if (!data) return <div className="mx-auto grid max-w-7xl gap-8 px-4 py-8 lg:grid-cols-2 lg:px-8"><div className="aspect-square animate-pulse rounded-[32px] bg-tile" /><div className="space-y-4"><div className="h-6 w-1/3 animate-pulse rounded bg-tile" /><div className="h-10 w-3/4 animate-pulse rounded bg-tile" /><div className="h-32 animate-pulse rounded-3xl bg-tile" /></div></div>;

  const { product: p, reviews, related } = data;
  const off = discountPct(p);
  const cat = categories.find((c) => c.slug === p.category);
  const submitReview = async (e) => {
    e.preventDefault();
    try { await api('/api/reviews', { method: 'POST', body: { productId: p.id, ...review } }); setReview({ rating: 5, comment: '' }); toast('Thanks for your review!'); load(); } catch (e2) { toast(e2.message, 'error'); }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 pb-10 pt-3 lg:px-8 lg:pt-8">
      <div className="mb-4 flex items-center gap-2 text-sm text-muted">
        <button onClick={() => router.back()} className="grid size-9 place-items-center rounded-full bg-white shadow-card lg:hidden"><ChevronLeft className="size-4" /></button>
        <Link href="/" className="hidden hover:text-brand lg:inline">Home</Link><span className="hidden lg:inline">/</span>
        <Link href={`/shop?category=${p.category}`} className="hover:text-brand">{cat?.name || p.category}</Link><span>/</span>
        <span className="truncate font-semibold text-ink">{p.name}</span>
      </div>

      <div className="grid gap-6 lg:grid-cols-2 lg:gap-12">
        {/* gallery */}
        <div>
          <div className="relative aspect-square overflow-hidden rounded-[32px] bg-gradient-to-br from-[#e8f0ff] to-[#cbd9fb]">
            <AnimatePresence mode="wait">
              <motion.img key={img} src={p.images[img]} alt={p.name} initial={{ opacity: 0, scale: 1.06 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.98 }} transition={{ duration: 0.4 }} className="size-full object-cover" />
            </AnimatePresence>
            {off > 0 && <span className="absolute left-4 top-4 rounded-full bg-brand px-3 py-1 text-xs font-bold text-white">-{off}% OFF</span>}
            <motion.button whileTap={{ scale: 0.8 }} onClick={() => toggleWish(p)} className="absolute right-4 top-4 grid size-11 place-items-center rounded-full bg-white shadow-card">
              <Heart className={`size-5 ${isWished(p.id) ? 'fill-brand text-brand' : 'text-brand'}`} />
            </motion.button>
          </div>
          {p.images.length > 1 && (
            <div className="mt-3 flex gap-3">
              {p.images.map((src, k) => (
                <button key={k} onClick={() => setImg(k)} className={`size-20 overflow-hidden rounded-2xl ring-2 transition ${img === k ? 'ring-brand' : 'ring-transparent opacity-70 hover:opacity-100'}`}><img src={src} alt="" className="size-full object-cover" /></button>
              ))}
            </div>
          )}
        </div>

        {/* info */}
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }}>
          <div className="flex items-center gap-2">
            <Link href={`/shop?brand=${encodeURIComponent(p.brand)}`} className="chip bg-brand-50 text-brand">{p.brand}</Link>
            <span className="chip bg-white text-muted ring-1 ring-line">{p.subcategory}</span>
            {p.isNew && <span className="chip bg-navy text-white">New</span>}
          </div>
          <h1 className="mt-3 text-3xl font-extrabold leading-tight tracking-tight lg:text-5xl">{p.name}</h1>
          <div className="mt-3 flex items-center gap-2 text-sm">
            <div className="flex">{[1, 2, 3, 4, 5].map((s) => <Star key={s} className={`size-4 ${s <= Math.round(p.rating) ? 'fill-amber-400 text-amber-400' : 'text-line'}`} />)}</div>
            <span className="text-muted">{p.reviewsCount ? `${p.rating} · ${p.reviewsCount} review${p.reviewsCount > 1 ? 's' : ''}` : 'No reviews yet'}</span>
            {p.sold > 0 && <span className="text-muted">· {p.sold} sold</span>}
          </div>
          <div className="mt-5 flex items-end gap-3">
            <span className="text-4xl font-extrabold tracking-tight text-brand">{money(p.price, currency)}</span>
            {off > 0 && <span className="pb-1 text-lg text-muted line-through">{money(p.oldPrice, currency)}</span>}
          </div>
          <p className="mt-4 leading-relaxed text-muted">{p.description}</p>

          {p.colors?.length > 0 && (
            <div className="mt-6">
              <div className="label">Colour: <span className="text-ink">{color}</span></div>
              <div className="flex gap-2.5">
                {p.colors.map((c) => (
                  <button key={c.name} onClick={() => setColor(c.name)} title={c.name} className={`grid size-10 place-items-center rounded-full ring-2 ring-offset-2 transition ${color === c.name ? 'ring-brand' : 'ring-transparent'}`} style={{ background: c.hex }}>
                    {color === c.name && <Check className={`size-4 ${['White', 'Silver', 'Yellow'].includes(c.name) ? 'text-navy' : 'text-white'}`} />}
                  </button>
                ))}
              </div>
            </div>
          )}
          {p.sizes?.length > 0 && (
            <div className="mt-5">
              <div className="label">Size</div>
              <div className="flex flex-wrap gap-2">
                {p.sizes.map((s) => (
                  <button key={s} onClick={() => setSize(s)} className={`relative h-11 min-w-12 rounded-2xl px-3 text-sm font-bold transition ${size === s ? 'text-white' : 'bg-white text-ink ring-1 ring-line hover:ring-brand'}`}>
                    {size === s && <motion.span layoutId="size" className="absolute inset-0 rounded-2xl bg-navy" />}<span className="relative">{s}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <div className="flex items-center rounded-full bg-white p-1 ring-1 ring-line">
              <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="grid size-10 place-items-center rounded-full hover:bg-canvas"><Minus className="size-4" /></button>
              <span className="w-8 text-center font-bold">{qty}</span>
              <button onClick={() => setQty((q) => Math.min(10, q + 1))} className="grid size-10 place-items-center rounded-full hover:bg-canvas"><Plus className="size-4" /></button>
            </div>
            <button disabled={p.stock < 1} onClick={() => addToCart(p, { size, color, qty })} className="btn-primary flex-1 !py-3.5"><ShoppingBag className="size-5" />{p.stock < 1 ? 'Out of stock' : 'Add to cart'}</button>
            <button disabled={p.stock < 1} onClick={() => { addToCart(p, { size, color, qty }); router.push('/checkout'); }} className="btn-dark !py-3.5"><Zap className="size-4" />Buy now</button>
          </div>
          <div className={`mt-3 text-xs font-semibold ${p.stock <= 8 ? 'text-rose-500' : 'text-emerald-600'}`}>{p.stock < 1 ? 'Currently unavailable' : p.stock <= 8 ? `Hurry — only ${p.stock} left in stock` : 'In stock and ready to ship'}</div>

          <div className="mt-6 grid grid-cols-3 gap-2">
            {[[Truck, 'Fast delivery'], [ShieldCheck, 'Authentic'], [RotateCcw, '7-day returns']].map(([I, t]) => (
              <div key={t} className="flex flex-col items-center gap-1 rounded-2xl bg-white p-3 text-center text-xs font-semibold ring-1 ring-line"><I className="size-5 text-brand" />{t}</div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* tabs */}
      <div className="mt-10 card p-5 lg:p-8">
        <div className="flex gap-2 border-b border-line pb-3">
          {[['details', 'Details'], ['reviews', `Reviews (${reviews.length})`], ['shipping', 'Shipping & returns']].map(([k, l]) => (
            <button key={k} onClick={() => setTab(k)} className={`relative rounded-full px-4 py-2 text-sm font-semibold ${tab === k ? 'text-white' : 'text-muted hover:text-ink'}`}>
              {tab === k && <motion.span layoutId="ptab" className="absolute inset-0 rounded-full bg-brand" />}<span className="relative">{l}</span>
            </button>
          ))}
        </div>
        <div className="pt-5">
          {tab === 'details' && (
            <dl className="grid gap-3 text-sm sm:grid-cols-2">
              {[['Brand', p.brand], ['Category', cat?.name], ['Type', p.subcategory], ['Colours', p.colors?.map((c) => c.name).join(', ') || '—'], ['Sizes', p.sizes?.join(', ') || 'One size'], ['SKU', p.id.toUpperCase()]].map(([k, v]) => (
                <div key={k} className="flex justify-between rounded-2xl bg-canvas px-4 py-3"><dt className="text-muted">{k}</dt><dd className="font-semibold">{v}</dd></div>
              ))}
            </dl>
          )}
          {tab === 'shipping' && <p className="max-w-2xl text-sm leading-relaxed text-muted">Orders are processed within 24 hours and delivered nationwide in 2–5 working days. Shipping is free on orders over the free-shipping threshold. Unworn items in original packaging can be returned within 7 days — just message us from the contact page with your order number.</p>}
          {tab === 'reviews' && (
            <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
              <div className="space-y-4">
                {reviews.length === 0 && <p className="text-sm text-muted">No reviews yet — be the first to share your thoughts.</p>}
                {reviews.map((r) => (
                  <div key={r.id} className="rounded-2xl bg-canvas p-4">
                    <div className="flex items-center justify-between"><span className="font-bold">{r.name}</span><span className="text-xs text-muted">{timeAgo(r.createdAt)}</span></div>
                    <div className="mt-1 flex">{[1, 2, 3, 4, 5].map((s) => <Star key={s} className={`size-3.5 ${s <= r.rating ? 'fill-amber-400 text-amber-400' : 'text-line'}`} />)}</div>
                    <p className="mt-2 text-sm text-ink/80">{r.comment}</p>
                  </div>
                ))}
              </div>
              {user ? (
                <form onSubmit={submitReview} className="rounded-3xl bg-canvas p-5">
                  <div className="font-bold">Write a review</div>
                  <div className="mt-3 flex gap-1">{[1, 2, 3, 4, 5].map((s) => <button type="button" key={s} onClick={() => setReview((r) => ({ ...r, rating: s }))}><Star className={`size-7 transition ${s <= review.rating ? 'fill-amber-400 text-amber-400' : 'text-line'}`} /></button>)}</div>
                  <textarea value={review.comment} onChange={(e) => setReview((r) => ({ ...r, comment: e.target.value }))} rows={4} placeholder="What did you like or dislike?" className="input mt-3" />
                  <button className="btn-primary mt-3 w-full">Post review</button>
                </form>
              ) : (
                <div className="rounded-3xl bg-canvas p-5 text-sm"><div className="font-bold">Bought this item?</div><p className="mt-1 text-muted">Sign in to leave a review.</p><Link href="/account" className="btn-primary mt-3">Sign in</Link></div>
              )}
            </div>
          )}
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-4 text-xl font-extrabold lg:text-3xl">You may also like</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 lg:gap-5">{related.slice(0, 8).map((r, i) => <ProductCard key={r.id} p={r} i={i} />)}</div>
        </section>
      )}
    </div>
  );
}
