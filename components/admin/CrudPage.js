'use client';
// Developed by Syed Muhammad Tayyab
import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Plus, Search, Pencil, Trash2, X, Inbox } from 'lucide-react';
import { useStore } from '@/components/store/StoreProvider';
import { api } from '@/lib/format';

const toForm = (fields, item) => {
  const f = {};
  for (const fd of fields) {
    const v = item?.[fd.key];
    if (fd.type === 'list') f[fd.key] = (v || []).join(fd.sep === 'line' ? '\n' : ', ');
    else if (fd.type === 'colors') f[fd.key] = (v || []).map((c) => `${c.name} ${c.hex}`).join('\n');
    else if (fd.type === 'bool') f[fd.key] = v ?? fd.default ?? false;
    else if (fd.type === 'password') f[fd.key] = '';
    else f[fd.key] = v ?? fd.default ?? '';
  }
  return f;
};
const fromForm = (fields, f) => {
  const out = {};
  for (const fd of fields) {
    const v = f[fd.key];
    if (fd.type === 'number') out[fd.key] = v === '' || v == null ? null : Number(v);
    else if (fd.type === 'list') out[fd.key] = String(v || '').split(fd.sep === 'line' ? /\n/ : /[,\n]/).map((s) => s.trim()).filter(Boolean);
    else if (fd.type === 'colors') out[fd.key] = String(v || '').split('\n').map((l) => l.trim()).filter(Boolean).map((l) => { const m = l.match(/^(.*?)\s*(#[0-9a-fA-F]{3,8})?$/); return { name: m[1].trim() || l, hex: m[2] || '#94a3b8' }; });
    else if (fd.type === 'password') { if (v) out[fd.key] = v; }
    else out[fd.key] = v;
  }
  return out;
};

export default function CrudPage({ col, title, subtitle, fields, columns, searchKeys = ['name'], filter, canCreate = true, canEdit = true, defaultSort, extraActions }) {
  const { toast } = useStore();
  const [items, setItems] = useState(null);
  const [q, setQ] = useState('');
  const [fv, setFv] = useState('');
  const [edit, setEdit] = useState(null); // null | {} | item
  const [form, setForm] = useState({});
  const [busy, setBusy] = useState(false);

  const load = () => api(`/api/admin/${col}`).then((d) => setItems(defaultSort ? [...d].sort(defaultSort) : d)).catch((e) => toast(e.message, 'error'));
  useEffect(() => { load(); }, [col]);

  const shown = useMemo(() => {
    if (!items) return [];
    const s = q.toLowerCase();
    return items.filter((it) => (!s || searchKeys.some((k) => String(it[k] ?? '').toLowerCase().includes(s))) && (!fv || String(it[filter.key]) === fv));
  }, [items, q, fv]);

  const open = (item) => { setEdit(item || {}); setForm(toForm(fields, item)); };
  const save = async (e) => {
    e.preventDefault(); setBusy(true);
    try {
      const body = fromForm(fields, form);
      if (edit?.id) await api(`/api/admin/${col}/${edit.id}`, { method: 'PUT', body });
      else await api(`/api/admin/${col}`, { method: 'POST', body });
      toast(edit?.id ? 'Saved changes' : 'Created successfully');
      setEdit(null); load();
    } catch (err) { toast(err.message, 'error'); } finally { setBusy(false); }
  };
  const del = async (item) => {
    if (!window.confirm(`Delete "${item.name || item.title || item.code || item.email || item.id}"? This cannot be undone.`)) return;
    try { await api(`/api/admin/${col}/${item.id}`, { method: 'DELETE' }); toast('Deleted', 'info'); load(); } catch (err) { toast(err.message, 'error'); }
  };
  const quick = async (item, patch) => {
    setItems((xs) => xs.map((x) => (x.id === item.id ? { ...x, ...patch } : x)));
    try { await api(`/api/admin/${col}/${item.id}`, { method: 'PUT', body: patch }); } catch (err) { toast(err.message, 'error'); load(); }
  };

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div><h1 className="text-2xl font-extrabold tracking-tight">{title}</h1>{subtitle && <p className="text-sm text-muted">{subtitle}</p>}</div>
        <div className="flex gap-2">{extraActions}{canCreate && <button onClick={() => open(null)} className="btn-primary"><Plus className="size-4" />Add new</button>}</div>
      </div>
      <div className="mt-5 flex flex-wrap gap-2">
        <div className="flex min-w-60 flex-1 items-center gap-2 rounded-full border border-line bg-white px-4 py-2.5"><Search className="size-4 text-muted" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search…" className="w-full bg-transparent text-sm outline-none" /></div>
        {filter && (
          <select value={fv} onChange={(e) => setFv(e.target.value)} className="rounded-full border border-line bg-white px-4 py-2.5 text-sm font-semibold outline-none">
            <option value="">{filter.label}: all</option>
            {filter.options.map((o) => <option key={o.value ?? o} value={o.value ?? o}>{o.label ?? o}</option>)}
          </select>
        )}
      </div>
      <div className="mt-4 overflow-hidden rounded-3xl border border-line bg-white shadow-card">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="bg-canvas text-xs uppercase tracking-wider text-muted">
              <tr>{columns.map((c) => <th key={c.label} className="px-4 py-3 font-semibold">{c.label}</th>)}<th className="px-4 py-3 text-right font-semibold">Actions</th></tr>
            </thead>
            <tbody>
              {!items && Array.from({ length: 6 }).map((_, i) => <tr key={i}><td colSpan={columns.length + 1} className="px-4 py-3"><div className="h-8 animate-pulse rounded-xl bg-tile" /></td></tr>)}
              {items && shown.length === 0 && <tr><td colSpan={columns.length + 1} className="px-4 py-14 text-center text-muted"><Inbox className="mx-auto mb-2 size-8" />Nothing here yet</td></tr>}
              {shown.map((it, i) => (
                <motion.tr key={it.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: Math.min(i, 20) * 0.015 }} className="border-t border-line hover:bg-canvas/60">
                  {columns.map((c) => <td key={c.label} className="px-4 py-3 align-middle">{c.render ? c.render(it, quick) : String(it[c.key] ?? '—')}</td>)}
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex gap-1">
                      {canEdit && <button onClick={() => open(it)} className="grid size-9 place-items-center rounded-full text-brand hover:bg-brand-50" title="Edit"><Pencil className="size-4" /></button>}
                      <button onClick={() => del(it)} className="grid size-9 place-items-center rounded-full text-rose-500 hover:bg-rose-50" title="Delete"><Trash2 className="size-4" /></button>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
        {items && <div className="border-t border-line px-4 py-3 text-xs text-muted">Showing {shown.length} of {items.length}</div>}
      </div>

      <AnimatePresence>
        {edit && (
          <motion.div className="fixed inset-0 z-50 grid place-items-center bg-navy/50 p-3 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(e) => e.target === e.currentTarget && setEdit(null)}>
            <motion.form onSubmit={save} initial={{ y: 30, scale: 0.97 }} animate={{ y: 0, scale: 1 }} exit={{ y: 30, scale: 0.97 }} className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-[28px] bg-white p-6">
              <div className="mb-5 flex items-center justify-between"><div className="text-xl font-extrabold">{edit.id ? 'Edit' : 'Add'} {title.replace(/s$/, '').toLowerCase()}</div><button type="button" onClick={() => setEdit(null)} className="grid size-9 place-items-center rounded-full bg-canvas"><X className="size-4" /></button></div>
              <div className="grid gap-4 sm:grid-cols-2">
                {fields.map((fd) => (
                  <div key={fd.key} className={fd.full || ['textarea', 'list', 'colors', 'image'].includes(fd.type) ? 'sm:col-span-2' : ''}>
                    {fd.type !== 'bool' && <label className="label">{fd.label}{fd.required && ' *'}</label>}
                    <Field fd={fd} value={form[fd.key]} onChange={(v) => setForm((f) => ({ ...f, [fd.key]: v }))} isNew={!edit.id} />
                    {fd.hint && <p className="mt-1 text-[11px] text-muted">{fd.hint}</p>}
                  </div>
                ))}
              </div>
              <div className="mt-6 flex justify-end gap-2"><button type="button" onClick={() => setEdit(null)} className="btn-ghost">Cancel</button><button disabled={busy} className="btn-primary">{busy ? 'Saving…' : 'Save'}</button></div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Field({ fd, value, onChange, isNew }) {
  if (fd.type === 'textarea' || fd.type === 'list' || fd.type === 'colors') return <textarea rows={fd.rows || 3} required={fd.required} value={value} onChange={(e) => onChange(e.target.value)} className="input" placeholder={fd.placeholder} />;
  if (fd.type === 'select') return (
    <select required={fd.required} value={value} onChange={(e) => onChange(e.target.value)} className="input">
      <option value="">Select…</option>
      {(fd.options || []).map((o) => <option key={o.value ?? o} value={o.value ?? o}>{o.label ?? o}</option>)}
    </select>
  );
  if (fd.type === 'bool') return (
    <label className="flex cursor-pointer items-center justify-between rounded-2xl bg-canvas px-4 py-3">
      <span className="text-sm font-semibold">{fd.label}</span>
      <button type="button" onClick={() => onChange(!value)} className={`relative h-6 w-11 rounded-full transition ${value ? 'bg-brand' : 'bg-line'}`}><motion.span layout className={`absolute top-0.5 size-5 rounded-full bg-white shadow ${value ? 'right-0.5' : 'left-0.5'}`} /></button>
    </label>
  );
  if (fd.type === 'image') return (
    <div className="flex gap-3">
      <input required={fd.required} value={value} onChange={(e) => onChange(e.target.value)} className="input" placeholder="https://images.unsplash.com/…" />
      {value ? <img src={value} alt="" className="size-12 shrink-0 rounded-xl object-cover ring-1 ring-line" /> : null}
    </div>
  );
  return <input type={fd.type === 'number' ? 'number' : fd.type === 'password' ? 'password' : fd.type === 'email' ? 'email' : 'text'} step={fd.step || 'any'} required={fd.required && (fd.type !== 'password' || isNew)} value={value} onChange={(e) => onChange(e.target.value)} className="input" placeholder={fd.placeholder} />;
}

export const Toggle = ({ on, onClick }) => (
  <button onClick={onClick} className={`relative h-6 w-11 rounded-full transition ${on ? 'bg-brand' : 'bg-line'}`}><motion.span layout className={`absolute top-0.5 size-5 rounded-full bg-white shadow ${on ? 'right-0.5' : 'left-0.5'}`} /></button>
);
export const Thumb = ({ src }) => <img src={src} alt="" className="size-11 rounded-xl object-cover ring-1 ring-line" />;
