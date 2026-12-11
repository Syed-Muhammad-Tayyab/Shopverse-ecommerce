'use client';
// Developed by Syed Muhammad Tayyab
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Store, Truck, KeyRound, Database, AlertTriangle } from 'lucide-react';
import { useStore } from '@/components/store/StoreProvider';
import { api } from '@/lib/format';

export default function SettingsAdmin() {
  const { toast, user } = useStore();
  const [s, setS] = useState(null);
  const [mode, setMode] = useState('');
  const [pw, setPw] = useState({ email: '', currentPassword: '', newPassword: '' });
  useEffect(() => { api('/api/admin/settings').then((d) => { setS(d.settings); setMode(d.dbMode); }); }, []);
  useEffect(() => { if (user) setPw((p) => ({ ...p, email: user.email })); }, [user]);
  const up = (k) => (e) => setS({ ...s, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
  const save = async (e) => { e.preventDefault(); try { await api('/api/admin/settings', { method: 'PUT', body: s }); toast('Settings saved — refresh the store to see changes'); } catch (err) { toast(err.message, 'error'); } };
  const action = async (body, msg) => { try { const r = await api('/api/admin/settings', { method: 'PUT', body }); toast(msg + (r.removed != null ? ` (${r.removed} records)` : '')); } catch (err) { toast(err.message, 'error'); } };
  if (!s) return <div className="h-96 animate-pulse rounded-3xl bg-white" />;

  const F = ({ k, l, type = 'text', full }) => <div className={full ? 'sm:col-span-2' : ''}><label className="label">{l}</label>{type === 'textarea' ? <textarea rows={2} value={s[k] ?? ''} onChange={up(k)} className="input" /> : <input type={type} step="any" value={s[k] ?? ''} onChange={up(k)} className="input" />}</div>;

  return (
    <div className="space-y-5">
      <div><h1 className="text-2xl font-extrabold tracking-tight">Settings</h1><p className="text-sm text-muted">Control store identity, shipping, admin access and data.</p></div>
      <form onSubmit={save} className="grid gap-5 xl:grid-cols-2">
        <Section Icon={Store} title="Store identity">
          {F({ k: 'storeName', l: 'Store name' })}{F({ k: 'tagline', l: 'Tagline' })}
          {F({ k: 'announcement', l: 'Announcement bar text', full: true, type: 'textarea' })}
          {F({ k: 'email', l: 'Support email' })}{F({ k: 'phone', l: 'Phone' })}
          {F({ k: 'address', l: 'Address', full: true })}
        </Section>
        <Section Icon={Truck} title="Checkout & shipping">
          {F({ k: 'currency', l: 'Currency symbol' })}{F({ k: 'shippingFee', l: 'Shipping fee', type: 'number' })}
          {F({ k: 'freeShippingOver', l: 'Free shipping over', type: 'number' })}{F({ k: 'taxRate', l: 'Tax rate %', type: 'number' })}
          {F({ k: 'bankDetails', l: 'Bank transfer details (shown at checkout)', full: true, type: 'textarea' })}
          <div className="sm:col-span-2"><button className="btn-primary w-full">Save store settings</button></div>
        </Section>
      </form>
      <div className="grid gap-5 xl:grid-cols-2">
        <Section Icon={KeyRound} title="Admin login">
          <form onSubmit={(e) => { e.preventDefault(); action({ action: 'password', ...pw }, 'Admin credentials updated'); setPw({ ...pw, currentPassword: '', newPassword: '' }); }} className="grid gap-4 sm:col-span-2 sm:grid-cols-2">
            <div className="sm:col-span-2"><label className="label">Admin email</label><input type="email" value={pw.email} onChange={(e) => setPw({ ...pw, email: e.target.value })} className="input" /></div>
            <div><label className="label">Current password</label><input type="password" required value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} className="input" /></div>
            <div><label className="label">New password</label><input type="password" required minLength={6} value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} className="input" /></div>
            <button className="btn-dark sm:col-span-2">Update admin login</button>
          </form>
        </Section>
        <Section Icon={Database} title="Data">
          <div className="space-y-3 sm:col-span-2">
            <div className="rounded-2xl bg-canvas p-4 text-sm"><div className="font-bold">Database: {mode}</div><p className="mt-1 text-muted">Add a <code>MONGODB_URI</code> environment variable on Vercel to keep orders, messages and edits permanently.</p></div>
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-canvas p-4 text-sm"><div><div className="font-bold">Remove demo data</div><p className="text-muted">Deletes the sample orders, customers, messages and visit stats.</p></div><button onClick={() => confirm('Remove all demo records?') && action({ action: 'clearDemo' }, 'Demo data removed')} className="btn-ghost">Remove demo data</button></div>
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-rose-50 p-4 text-sm"><div><div className="flex items-center gap-1 font-bold text-rose-600"><AlertTriangle className="size-4" />Factory reset</div><p className="text-rose-600/80">Restores the original catalogue and wipes all changes.</p></div><button onClick={() => confirm('Reset EVERYTHING to the starter catalogue?') && action({ action: 'reset' }, 'Store reset')} className="btn bg-rose-600 px-5 py-2.5 text-white">Reset store</button></div>
          </div>
        </Section>
      </div>
    </div>
  );
}

function Section({ Icon, title, children }) {
  return (
    <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="card p-5 lg:p-6">
      <div className="mb-4 flex items-center gap-3"><span className="grid size-10 place-items-center rounded-2xl bg-brand-50 text-brand"><Icon className="size-5" /></span><div className="text-lg font-bold">{title}</div></div>
      <div className="grid gap-4 sm:grid-cols-2">{children}</div>
    </motion.div>
  );
}
