'use client';
// Developed by Syed Muhammad Tayyab
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Heart, Plus, Star } from 'lucide-react';
import { useStore } from './StoreProvider';
import { money, discountPct } from '@/lib/format';

export default function ProductCard({ p, i = 0, compact = false }) {
  const { addToCart, toggleWish, isWished, currency, categories } = useStore();
  const wished = isWished(p.id);
  const off = discountPct(p);
  const cat = categories.find((c) => c.slug === p.category);
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.45, delay: (i % 8) * 0.05, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -6 }}
      className="group relative flex h-full flex-col rounded-[26px] border border-line bg-white p-2.5 shadow-card transition-shadow hover:shadow-[0_20px_40px_-18px_rgba(21,87,255,.35)]"
    >
      <Link href={`/product/${p.id}`} className="relative block aspect-[1/0.86] overflow-hidden rounded-[20px] bg-gradient-to-br from-[#e8f0ff] to-[#cfdcfb]">
        <img src={p.image} alt={p.name} loading="lazy" onError={(e) => { e.currentTarget.style.opacity = 0; }} className="size-full object-cover transition duration-700 group-hover:scale-110" />
        {off > 0 && <span className="absolute right-2 top-2 rounded-full bg-brand px-2 py-0.5 text-[10px] font-bold text-white">-{off}%</span>}
        {p.isNew && !off && <span className="absolute right-2 top-2 rounded-full bg-navy px-2 py-0.5 text-[10px] font-bold text-white">NEW</span>}
      </Link>
      <motion.button
        whileTap={{ scale: 0.8 }}
        onClick={() => toggleWish(p)}
        aria-label="Wishlist"
        className="absolute left-4 top-4 grid size-7 place-items-center rounded-full bg-white shadow-md"
      >
        <Heart className={`size-3.5 transition ${wished ? 'fill-brand text-brand' : 'text-brand'}`} strokeWidth={2.5} />
      </motion.button>
      <div className="flex flex-1 flex-col px-1.5 pb-1 pt-3">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate text-[10px] font-semibold uppercase tracking-wide text-muted">{cat?.short || cat?.name || p.category} · {p.brand}</span>
          {p.rating > 0 && <span className="flex items-center gap-0.5 text-[10px] font-semibold text-amber-500"><Star className="size-3 fill-amber-400 text-amber-400" />{p.rating}</span>}
        </div>
        <Link href={`/product/${p.id}`} className={`mt-0.5 line-clamp-2 font-bold leading-snug text-ink hover:text-brand ${compact ? 'text-sm' : 'text-[15px]'}`}>{p.name}</Link>
        <div className="mt-auto flex items-end justify-between pt-2">
          <div>
            <div className="text-lg font-extrabold tracking-tight text-brand">{money(p.price, currency)}</div>
            {off > 0 && <div className="text-[11px] text-muted line-through">{money(p.oldPrice, currency)}</div>}
          </div>
          <motion.button
            whileTap={{ scale: 0.85, rotate: 90 }}
            whileHover={{ scale: 1.08 }}
            onClick={() => addToCart(p)}
            aria-label="Add to cart"
            className="grid size-9 place-items-center rounded-xl bg-brand text-white shadow-soft"
          >
            <Plus className="size-5" strokeWidth={3} />
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
}

export function ProductSkeleton() {
  return (
    <div className="animate-pulse rounded-[26px] border border-line bg-white p-2.5">
      <div className="aspect-[1/0.86] rounded-[20px] bg-tile" />
      <div className="mt-3 h-2.5 w-16 rounded bg-tile" />
      <div className="mt-2 h-4 w-3/4 rounded bg-tile" />
      <div className="mt-4 flex justify-between"><div className="h-5 w-16 rounded bg-tile" /><div className="size-9 rounded-xl bg-tile" /></div>
    </div>
  );
}
