'use client';
// Developed by Syed Muhammad Tayyab
import { Suspense, useEffect, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { Search, SlidersHorizontal, X, PackageSearch } from 'lucide-react';
import { useStore } from '@/components/store/StoreProvider';
import ProductCard, { ProductSkeleton } from '@/components/store/ProductCard';
import { api } from '@/lib/format';

export default function ShopPage() {
  return <Suspense fallback={<div className="p-10" />}><Shop /></Suspense>;
}

const SORTS = [['popular', 'Most popular'], ['new', 'Newest'], ['price-asc', 'Price: low to high'], ['price-desc', 'Price: high to low'], ['rating', 'Top rated']];
const FLAGS = [['', 'Everything'], ['sale', 'On sale'], ['new', 'New in'], ['featured', 'Featured']];

function Shop() {
  const sp = useSearchParams();
  const router = useRouter();
  const { categories, currency } = useStore();
  const params = useMemo(() => Object.fromEntries(sp.entries()), [sp]);
  const [data, setData] = useState(null);
  const [q, setQ] = useState(params.q || '');
  const [sheet, setSheet] = useState(params.filters === '1');
  const [shown, setShown] = useState(20);

  useEffect(() => {
    setData(null); setShown(20);
    const qs = new URLSearchParams({ ...params, sort: params.sort || 'popular' }); qs.delete('filters');
    api('/api/products?' + qs.toString()).then(setData).catch(() => setData({ items: [], total: 0, brands: [], subs: [] }));
    setQ(params.q || '');
  }, [params]);

  const set = (patch) => {
    const next = { ...params, ...patch };
    Object.keys(next).forEach((k) => (next[k] === '' || next[k] == null) && delete next[k]);
    delete next.filters;
    if ('category' in patch) delete next.sub;
    router.push('/shop?' + new URLSearchParams(next).toString(), { scroll: false });
  };
  const brandsSel = params.brand ? params.brand.split(',') : [];
  const toggleBrand = (b) => set({ brand: (brandsSel.includes(b) ? brandsSel.filter((x) => x !== b) : [...brandsSel, b]).join(',') });
  const cat = categories.find((c) => c.slug === params.category);
  const activeCount = ['category', 'brand', 'min', 'max', 'flag', 'sub'].filter((k) => params[k]).length;

  const Filters = (
    <div className="space-y-6">
      <div>
        <div className="mb-2 text-xs font-bold uppercase tracking-wider text-muted">Category</div>
        <div className="flex flex-wrap gap-2 lg:flex-col lg:gap-1">
          <FilterBtn active={!params.category} onClick={() => set({ category: '' })}>All products</FilterBtn>
          {categories.map((c) => (
            <FilterBtn key={c.slug} active={params.category === c.slug} onClick={() => set({ category: c.slug })}>
              <img src={c.image} alt="" className="hidden size-6 rounded-lg object-cover lg:block" />{c.name}<span className="ml-auto hidden text-xs text-muted lg:block">{c.count}</span>
            </FilterBtn>
          ))}
        </div>
      </div>
      {data?.subs?.length > 1 && (
        <div>
          <div className="mb-2 text-xs font-bold uppercase tracking-wider text-muted">Type</div>
          <div className="flex flex-wrap gap-2">
            {data.subs.map((s) => <Pill key={s} active={params.sub === s} onClick={() => set({ sub: params.sub === s ? '' : s })}>{s}</Pill>)}
          </div>
        </div>
      )}
      <div>
        <div className="mb-2 text-xs font-bold uppercase tracking-wider text-muted">Show</div>
        <div className="flex flex-wrap gap-2">{FLAGS.map(([v, l]) => <Pill key={l} active={(params.flag || '') === v} onClick={() => set({ flag: v })}>{l}</Pill>)}</div>
      </div>
      <div>
        <div className="mb-2 text-xs font-bold uppercase tracking-wider text-muted">Price ({currency})</div>
        <form className="flex items-center gap-2" onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget); set({ min: f.get('min'), max: f.get('max') }); }}>
          <input name="min" defaultValue={params.min} placeholder="Min" type="number" className="input !py-2" />
          <span className="text-muted">–</span>
          <input name="max" defaultValue={params.max} placeholder="Max" type="number" className="input !py-2" />
          <button className="btn-dark !px-3 !py-2 text-xs">Go</button>
        </form>
        <div className="mt-2 flex flex-wrap gap-2">
          {[[0, 50], [50, 150], [150, 500], [500, '']].map(([a, b]) => (
            <Pill key={a} active={params.min == a && (params.max || '') == b} onClick={() => set({ min: String(a), max: String(b) })}>{b ? `${currency}${a}–${b}` : `${currency}${a}+`}</Pill>
          ))}
        </div>
      </div>
      {data?.brands?.length > 0 && (
        <div>
          <div className="mb-2 text-xs font-bold uppercase tracking-wider text-muted">Brands</div>
          <div className="flex max-h-64 flex-wrap gap-2 overflow-y-auto pr-1">
            {data.brands.map((b) => <Pill key={b} active={brandsSel.includes(b)} onClick={() => toggleBrand(b)}>{b}</Pill>)}
          </div>
        </div>
      )}
      {activeCount > 0 && <button onClick={() => router.push('/shop')} className="btn-ghost w-full">Clear all filters</button>}
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 pb-10 pt-2 lg:px-8 lg:pt-8">
      {/* header */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="relative overflow-hidden rounded-[28px] hero-grad p-5 lg:p-10">
        {cat && <img src={cat.image} alt="" className="absolute -right-6 top-1/2 hidden h-[130%] w-1/3 -translate-y-1/2 rotate-6 rounded-[36px] object-cover opacity-90 shadow-2xl lg:block" />}
        <div className="relative max-w-2xl">
          <div className="text-xs font-semibold uppercase tracking-wider text-navy/60">{params.q ? 'Search results' : 'Shop'}</div>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-navy lg:text-5xl">{params.q ? `“${params.q}”` : cat?.name || (params.flag === 'sale' ? 'Hot deals' : params.flag === 'new' ? 'New arrivals' : params.brand || 'All products')}</h1>
          {cat && <p className="mt-2 hidden text-navy/70 lg:block">{cat.blurb}</p>}
          <form onSubmit={(e) => { e.preventDefault(); set({ q }); }} className="mt-4 flex max-w-lg items-center gap-2">
            <div className="flex flex-1 items-center gap-2 rounded-full bg-white px-4 py-3 shadow-card">
              <Search className="size-4 text-brand" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products...." className="w-full bg-transparent text-sm outline-none" />
              {q && <button type="button" onClick={() => { setQ(''); set({ q: '' }); }}><X className="size-4 text-muted" /></button>}
            </div>
            <button type="button" onClick={() => setSheet(true)} className="relative grid size-12 shrink-0 place-items-center rounded-full bg-navy text-white lg:hidden">
              <SlidersHorizontal className="size-5" />
              {activeCount > 0 && <span className="absolute -right-0.5 -top-0.5 grid size-5 place-items-center rounded-full bg-brand text-[10px] font-bold ring-2 ring-white">{activeCount}</span>}
            </button>
          </form>
        </div>
      </motion.div>

      <div className="mt-6 grid gap-8 lg:grid-cols-[260px_1fr]">
        <aside className="hidden lg:block"><div className="card sticky top-24 p-5">{Filters}</div></aside>
        <div>
          <div className="mb-4 flex items-center justify-between gap-3">
            <div className="text-sm text-muted"><span className="font-bold text-ink">{data?.total ?? '…'}</span> products</div>
            <select value={params.sort || 'popular'} onChange={(e) => set({ sort: e.target.value })} className="rounded-full border border-line bg-white px-4 py-2 text-sm font-semibold outline-none focus:border-brand">
              {SORTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </div>
          {!data ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4 lg:gap-5">{Array.from({ length: 8 }).map((_, i) => <ProductSkeleton key={i} />)}</div>
          ) : data.items.length === 0 ? (
            <div className="card grid place-items-center gap-3 p-14 text-center">
              <PackageSearch className="size-12 text-brand" />
              <div className="text-lg font-bold">No products match</div>
              <p className="text-sm text-muted">Try a different search or clear some filters.</p>
              <button onClick={() => router.push('/shop')} className="btn-primary">Reset</button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4 lg:gap-5">
                {data.items.slice(0, shown).map((p, i) => <ProductCard key={p.id} p={p} i={i} />)}
              </div>
              {shown < data.items.length && (
                <div className="mt-8 text-center"><button onClick={() => setShown((s) => s + 20)} className="btn-ghost">Load more ({data.items.length - shown} left)</button></div>
              )}
            </>
          )}
        </div>
      </div>

      <AnimatePresence>
        {sheet && (
          <>
            <motion.div className="fixed inset-0 z-50 bg-navy/40 backdrop-blur-sm lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSheet(false)} />
            <motion.div initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', damping: 30, stiffness: 280 }}
              className="fixed inset-x-0 bottom-0 z-50 max-h-[85vh] overflow-y-auto rounded-t-[32px] bg-white p-5 pb-10 lg:hidden">
              <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-line" />
              <div className="mb-4 flex items-center justify-between"><div className="text-lg font-extrabold">Filters</div><button onClick={() => setSheet(false)} className="grid size-9 place-items-center rounded-full bg-canvas"><X className="size-4" /></button></div>
              {Filters}
              <button onClick={() => setSheet(false)} className="btn-primary mt-6 w-full">Show {data?.total ?? ''} results</button>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

function FilterBtn({ active, children, onClick }) {
  return <button onClick={onClick} className={`flex items-center gap-2 rounded-full px-3 py-1.5 text-left text-sm font-semibold transition lg:rounded-xl lg:px-2.5 lg:py-2 ${active ? 'bg-brand text-white lg:bg-brand-50 lg:text-brand' : 'bg-canvas text-ink hover:text-brand lg:bg-transparent'}`}>{children}</button>;
}
function Pill({ active, children, onClick }) {
  return <button onClick={onClick} className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${active ? 'bg-brand text-white' : 'bg-canvas text-ink hover:text-brand'}`}>{children}</button>;
}
