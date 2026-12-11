'use client';
// Developed by Syed Muhammad Tayyab
import Link from 'next/link';
import { Heart } from 'lucide-react';
import { useStore } from '@/components/store/StoreProvider';
import ProductCard from '@/components/store/ProductCard';

export default function WishlistPage() {
  const { wishlist, hydrated } = useStore();
  return (
    <div className="mx-auto max-w-7xl px-4 pb-10 pt-4 lg:px-8 lg:pt-10">
      <h1 className="text-2xl font-extrabold tracking-tight lg:text-4xl">Wishlist <span className="text-muted">({wishlist.length})</span></h1>
      {hydrated && wishlist.length === 0 ? (
        <div className="card mt-6 grid place-items-center gap-3 p-14 text-center">
          <div className="grid size-20 place-items-center rounded-[28px] bg-brand-50 text-brand"><Heart className="size-9" /></div>
          <div className="text-lg font-bold">Nothing saved yet</div>
          <p className="text-sm text-muted">Tap the heart on any product to save it here.</p>
          <Link href="/shop" className="btn-primary">Discover products</Link>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5 lg:gap-5">{wishlist.map((p, i) => <ProductCard key={p.id} p={p} i={i} />)}</div>
      )}
    </div>
  );
}
