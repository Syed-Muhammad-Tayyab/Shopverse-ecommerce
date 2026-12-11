'use client';
// Developed by Syed Muhammad Tayyab
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, Phone, MapPin, Send, Clock, CheckCircle2 } from 'lucide-react';
import { useStore } from '@/components/store/StoreProvider';
import { api } from '@/lib/format';

export default function ContactPage() {
  const { settings, user, toast } = useStore();
  const [f, setF] = useState({ name: user?.name || '', email: user?.email || '', phone: '', subject: '', message: '' });
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault(); setBusy(true);
    try { await api('/api/messages', { method: 'POST', body: f }); setSent(true); } catch (err) { toast(err.message, 'error'); } finally { setBusy(false); }
  };
  const info = [[Mail, 'Email us', settings.email], [Phone, 'Call us', settings.phone], [MapPin, 'Visit us', settings.address], [Clock, 'Hours', 'Mon–Sat, 10am – 8pm']];
  return (
    <div className="mx-auto max-w-6xl px-4 pb-10 pt-4 lg:px-8 lg:pt-10">
      <div className="rounded-[32px] hero-grad p-6 lg:p-12">
        <div className="text-xs font-semibold uppercase tracking-widest text-navy/60">Contact</div>
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-navy lg:text-5xl">We’d love to hear from you</h1>
        <p className="mt-2 max-w-xl text-navy/70">Questions about sizing, an order, bulk pricing or anything else — drop us a message and our team will get back to you.</p>
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_1.4fr]">
        <div className="grid h-fit gap-3 sm:grid-cols-2 lg:grid-cols-1">
          {info.map(([I, t, v], i) => (
            <motion.div key={t} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.07 }} className="card flex items-center gap-4 p-4">
              <span className="grid size-12 place-items-center rounded-2xl bg-brand text-white"><I className="size-5" /></span>
              <div><div className="text-xs font-semibold text-muted">{t}</div><div className="font-bold">{v}</div></div>
            </motion.div>
          ))}
        </div>
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="card p-6 lg:p-8">
          {sent ? (
            <div className="grid place-items-center gap-3 py-12 text-center">
              <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="grid size-16 place-items-center rounded-full bg-emerald-50 text-emerald-600"><CheckCircle2 className="size-8" /></motion.div>
              <div className="text-xl font-bold">Message sent!</div>
              <p className="text-sm text-muted">Thanks {f.name.split(' ')[0]} — we’ll reply to {f.email} soon.</p>
              <button onClick={() => { setSent(false); setF({ ...f, subject: '', message: '' }); }} className="btn-ghost">Send another</button>
            </div>
          ) : (
            <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
              <div><label className="label">Your name</label><input required value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} className="input" /></div>
              <div><label className="label">Email</label><input required type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} className="input" /></div>
              <div><label className="label">Phone (optional)</label><input value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} className="input" /></div>
              <div><label className="label">Subject</label><input value={f.subject} onChange={(e) => setF({ ...f, subject: e.target.value })} className="input" placeholder="Order, sizing, bulk…" /></div>
              <div className="sm:col-span-2"><label className="label">Message</label><textarea required rows={6} value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} className="input" /></div>
              <button disabled={busy} className="btn-primary sm:col-span-2 !py-3.5"><Send className="size-4" />{busy ? 'Sending…' : 'Send message'}</button>
            </form>
          )}
        </motion.div>
      </div>
    </div>
  );
}
