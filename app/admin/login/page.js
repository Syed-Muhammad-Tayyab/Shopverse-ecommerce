'use client';
// Developed by Syed Muhammad Tayyab
import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { ShoppingBag, Lock, ArrowLeft } from 'lucide-react';
import { useStore } from '@/components/store/StoreProvider';
import { api } from '@/lib/format';

export default function AdminLogin() {
  const router = useRouter();
  const { setUser, toast } = useStore();
  const [f, setF] = useState({ email: '', password: '' });
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault(); setBusy(true);
    try {
      const u = await api('/api/auth/login', { method: 'POST', body: f });
      if (u.role !== 'admin') { await api('/api/auth/logout', { method: 'POST' }); throw new Error('This account is not an admin'); }
      setUser(u); router.push('/admin');
    } catch (err) { toast(err.message, 'error'); setBusy(false); }
  };
  return (
    <div className="relative grid min-h-screen place-items-center overflow-hidden bg-navy p-4">
      <div className="absolute -left-32 -top-32 size-[480px] rounded-full bg-brand/40 blur-3xl" />
      <div className="absolute -bottom-40 -right-20 size-[420px] rounded-full bg-[#7a5af8]/30 blur-3xl" />
      <motion.form onSubmit={submit} initial={{ opacity: 0, y: 30, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.5 }} className="relative w-full max-w-md rounded-[32px] bg-white p-8 shadow-2xl">
        <div className="flex items-center gap-3">
          <span className="grid size-12 place-items-center rounded-2xl bg-brand text-white shadow-soft"><ShoppingBag className="size-6" strokeWidth={2.5} /></span>
          <div><div className="text-xl font-extrabold">Shop<span className="text-brand">Verse</span> Admin</div><div className="text-xs text-muted">Developed by Syed Muhammad Tayyab</div></div>
        </div>
        <h1 className="mt-8 text-2xl font-extrabold">Welcome back</h1>
        <p className="text-sm text-muted">Sign in to manage your store.</p>
        <div className="mt-6 space-y-4">
          <div><label className="label">Email</label><input type="email" required value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} className="input" placeholder="admin@shopverse.com" /></div>
          <div><label className="label">Password</label><input type="password" required value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} className="input" /></div>
        </div>
        <button disabled={busy} className="btn-primary mt-6 w-full !py-3.5"><Lock className="size-4" />{busy ? 'Signing in…' : 'Sign in'}</button>
        <p className="mt-4 rounded-2xl bg-canvas p-3 text-center text-xs text-muted">First run default: <b>admin@shopverse.com</b> / <b>admin123</b> — change it in Settings.</p>
        <Link href="/" className="mt-4 flex items-center justify-center gap-1 text-sm font-semibold text-muted hover:text-brand"><ArrowLeft className="size-4" />Back to store</Link>
      </motion.form>
    </div>
  );
}
