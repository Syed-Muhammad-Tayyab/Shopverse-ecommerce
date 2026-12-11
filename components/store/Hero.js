'use client';
// Developed by Syed Muhammad Tayyab
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';

export default function Hero({ banners = [] }) {
  const [i, setI] = useState(0);
  const [dir, setDir] = useState(1);
  const n = banners.length;
  useEffect(() => {
    if (n < 2) return;
    const t = setInterval(() => { setDir(1); setI((x) => (x + 1) % n); }, 5500);
    return () => clearInterval(t);
  }, [n, i]);
  if (!n) return <div className="hero-grad h-44 animate-pulse rounded-[28px] lg:h-[440px]" />;
  const b = banners[i];
  const go = (d) => { setDir(d); setI((x) => (x + d + n) % n); };

  return (
    <div className="hero-grad relative overflow-hidden rounded-[28px] lg:rounded-[40px]">
      {/* decorative */}
      <div className="pointer-events-none absolute -right-10 -top-16 size-64 rounded-full bg-white/40 blur-2xl lg:size-[420px]" />
      <div className="pointer-events-none absolute bottom-0 right-[18%] hidden h-24 w-56 rounded-[50%] bg-brand/20 blur-xl lg:block" />

      <div className="relative h-[178px] sm:h-[230px] lg:h-[460px]">
        <AnimatePresence initial={false} custom={dir} mode="popLayout">
          <motion.div
            key={b.id}
            custom={dir}
            initial={{ opacity: 0, x: dir * 60 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: dir * -60 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            onDragEnd={(_, info) => { if (info.offset.x < -50) go(1); if (info.offset.x > 50) go(-1); }}
            className="absolute inset-0 grid grid-cols-[1.05fr_1fr] items-center"
          >
            <div className="z-10 pl-5 pr-2 sm:pl-8 lg:pl-16">
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
                className="flex items-center gap-1.5 text-[9px] font-semibold uppercase tracking-wider text-navy/80 lg:text-xs">
                <Sparkles className="hidden size-3.5 text-brand lg:block" />{b.tag}
              </motion.div>
              <motion.h2 initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.22 }}
                className="mt-1.5 text-[21px] font-extrabold leading-[1.12] tracking-tight text-navy sm:text-3xl lg:mt-4 lg:text-6xl">
                {b.title}
              </motion.h2>
              <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="mt-4 hidden max-w-md text-base text-navy/70 lg:block">{b.subtitle}</motion.p>
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }} className="mt-3 flex gap-3 lg:mt-8">
                <Link href={b.link || '/shop'} className="btn-primary !px-4 !py-2 text-[11px] lg:!px-7 lg:!py-3.5 lg:text-sm">
                  {b.cta || 'Shop Now'} <ArrowRight className="size-3.5 lg:size-4" />
                </Link>
                <Link href="/shop" className="btn-ghost hidden !py-3.5 lg:inline-flex">Browse all</Link>
              </motion.div>
            </div>
            <div className="relative h-full">
              <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.1, duration: 0.6 }}
                className="absolute inset-y-3 right-3 left-0 overflow-hidden rounded-[22px] lg:inset-y-10 lg:right-12 lg:left-6 lg:rounded-[36px]">
                <motion.img src={b.image} alt={b.title} className="size-full object-cover" initial={{ scale: 1.15 }} animate={{ scale: 1 }} transition={{ duration: 6, ease: 'easeOut' }} />
                <div className="absolute inset-0 bg-gradient-to-r from-[#d6e3ff]/60 via-transparent to-transparent" />
              </motion.div>
              <motion.div className="absolute bottom-12 left-0 hidden rounded-2xl bg-white/90 px-4 py-3 shadow-card backdrop-blur lg:block"
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
                <div className="text-[10px] font-semibold uppercase tracking-wider text-muted">Free delivery</div>
                <div className="text-sm font-bold text-navy">On orders over $100</div>
              </motion.div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* dots */}
      <div className="absolute bottom-2 left-1/2 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-white/70 px-2.5 py-1.5 backdrop-blur lg:bottom-5">
        {banners.map((x, k) => (
          <button key={x.id} onClick={() => { setDir(k > i ? 1 : -1); setI(k); }} aria-label={`Slide ${k + 1}`}
            className={`h-1.5 rounded-full transition-all ${k === i ? 'w-4 bg-brand' : 'w-1.5 bg-brand/30'}`} />
        ))}
      </div>
      {n > 1 && (
        <div className="absolute bottom-5 right-6 hidden gap-2 lg:flex">
          <button onClick={() => go(-1)} className="grid size-11 place-items-center rounded-full bg-white text-navy shadow-card hover:bg-brand hover:text-white"><ChevronLeft className="size-5" /></button>
          <button onClick={() => go(1)} className="grid size-11 place-items-center rounded-full bg-navy text-white shadow-card hover:bg-brand"><ChevronRight className="size-5" /></button>
        </div>
      )}
    </div>
  );
}
