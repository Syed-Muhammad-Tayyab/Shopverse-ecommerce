'use client';
// Developed by Syed Muhammad Tayyab
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { PackageSearch } from 'lucide-react';

export default function TrackPage() {
  const router = useRouter();
  const [id, setId] = useState('');
  useEffect(() => { try { setId(localStorage.getItem('sv_last_order') || ''); } catch {} }, []);
  return (
    <div className="mx-auto max-w-lg px-4 py-12 lg:py-20">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="card p-6 text-center lg:p-10">
        <div className="mx-auto grid size-16 place-items-center rounded-3xl bg-brand-50 text-brand"><PackageSearch className="size-8" /></div>
        <h1 className="mt-4 text-2xl font-extrabold">Track your order</h1>
        <p className="mt-1 text-sm text-muted">Enter the order number from your confirmation.</p>
        <form onSubmit={(e) => { e.preventDefault(); if (id.trim()) router.push(`/order/${id.trim().replace('#', '')}`); }} className="mt-6 flex gap-2">
          <input value={id} onChange={(e) => setId(e.target.value.toUpperCase())} placeholder="e.g. SV10245" className="input" />
          <button className="btn-primary">Track</button>
        </form>
      </motion.div>
    </div>
  );
}
