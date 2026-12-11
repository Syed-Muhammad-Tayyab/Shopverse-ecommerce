'use client';
// Developed by Syed Muhammad Tayyab
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { useStore } from '@/components/store/StoreProvider';

export default function CategoriesPage() {
  const { categories } = useStore();
  return (
    <div className="mx-auto max-w-7xl px-4 pb-10 pt-4 lg:px-8 lg:pt-10">
      <h1 className="text-3xl font-extrabold tracking-tight lg:text-5xl">All <span className="text-grad">categories</span></h1>
      <p className="mt-2 text-muted">Pick a department to explore every brand we carry.</p>
      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-3 lg:gap-6">
        {categories.map((c, i) => (
          <motion.div key={c.slug} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}>
            <Link href={`/shop?category=${c.slug}`} className="group relative block aspect-[4/5] overflow-hidden rounded-[28px] lg:aspect-[4/3]">
              <img src={c.image.replace('w=400', 'w=900')} alt={c.name} className="absolute inset-0 size-full object-cover transition duration-700 group-hover:scale-110" />
              <div className="absolute inset-0 bg-gradient-to-t from-navy/90 via-navy/20 to-transparent" />
              <div className="absolute inset-x-4 bottom-4 text-white lg:inset-x-6 lg:bottom-6">
                <div className="text-xs font-semibold text-white/70">{c.count} products</div>
                <div className="text-lg font-extrabold lg:text-2xl">{c.name}</div>
                <p className="mt-1 hidden text-sm text-white/75 lg:block">{c.blurb}</p>
              </div>
              <span className="absolute right-3 top-3 grid size-10 place-items-center rounded-full bg-white/90 text-navy transition group-hover:rotate-45 group-hover:bg-brand group-hover:text-white"><ArrowUpRight className="size-5" /></span>
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
