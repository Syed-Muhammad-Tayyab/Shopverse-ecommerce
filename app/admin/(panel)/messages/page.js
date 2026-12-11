'use client';
// Developed by Syed Muhammad Tayyab
import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Mail, Trash2, Reply, MailOpen, Inbox, Users, Search, Phone, Download } from 'lucide-react';
import { useStore } from '@/components/store/StoreProvider';
import { timeAgo, initials, api } from '@/lib/format';

export default function MessagesAdmin() {
  const { toast } = useStore();
  const [tab, setTab] = useState('inbox');
  const [msgs, setMsgs] = useState(null);
  const [subs, setSubs] = useState(null);
  const [sel, setSel] = useState(null);
  const [q, setQ] = useState('');
  const [onlyUnread, setOnlyUnread] = useState(false);
  const load = () => { api('/api/admin/messages').then((d) => setMsgs(d.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)))); api('/api/admin/subscribers').then(setSubs); };
  useEffect(() => { load(); }, []);
  const shown = useMemo(() => (msgs || []).filter((m) => (!onlyUnread || !m.read) && (!q || `${m.name} ${m.email} ${m.subject} ${m.message}`.toLowerCase().includes(q.toLowerCase()))), [msgs, q, onlyUnread]);
  const unread = (msgs || []).filter((m) => !m.read).length;

  const open = async (m) => {
    setSel(m);
    if (!m.read) { setMsgs((xs) => xs.map((x) => (x.id === m.id ? { ...x, read: true } : x))); await api(`/api/admin/messages/${m.id}`, { method: 'PUT', body: { read: true } }); }
  };
  const markUnread = async (m) => { setMsgs((xs) => xs.map((x) => (x.id === m.id ? { ...x, read: false } : x))); setSel(null); await api(`/api/admin/messages/${m.id}`, { method: 'PUT', body: { read: false } }); };
  const del = async (m) => { if (!confirm('Delete this message?')) return; await api(`/api/admin/messages/${m.id}`, { method: 'DELETE' }); setSel(null); load(); toast('Message deleted', 'info'); };
  const delSub = async (s) => { await api(`/api/admin/subscribers/${s.id}`, { method: 'DELETE' }); load(); };
  const exportCsv = () => {
    const csv = 'email,subscribed\n' + (subs || []).map((s) => `${s.email},${s.createdAt}`).join('\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = 'subscribers.csv'; a.click();
  };

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div><h1 className="text-2xl font-extrabold tracking-tight">Messages</h1><p className="text-sm text-muted">Everything customers send from the contact page, plus newsletter sign-ups.</p></div>
        <div className="flex rounded-full bg-white p-1 ring-1 ring-line">
          {[['inbox', `Inbox${unread ? ` (${unread})` : ''}`, Inbox], ['subs', `Subscribers (${subs?.length ?? 0})`, Users]].map(([k, l, I]) => (
            <button key={k} onClick={() => setTab(k)} className={`relative flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold ${tab === k ? 'text-white' : 'text-muted'}`}>
              {tab === k && <motion.span layoutId="msgtab" className="absolute inset-0 rounded-full bg-brand" />}<I className="relative size-4" /><span className="relative">{l}</span>
            </button>
          ))}
        </div>
      </div>

      {tab === 'inbox' ? (
        <div className="mt-5 grid gap-4 lg:grid-cols-[380px_1fr]">
          <div className="card overflow-hidden">
            <div className="flex items-center gap-2 border-b border-line p-3">
              <div className="flex flex-1 items-center gap-2 rounded-full bg-canvas px-3 py-2"><Search className="size-4 text-muted" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search messages" className="w-full bg-transparent text-sm outline-none" /></div>
              <button onClick={() => setOnlyUnread((v) => !v)} className={`rounded-full px-3 py-2 text-xs font-bold ${onlyUnread ? 'bg-brand text-white' : 'bg-canvas'}`}>Unread</button>
            </div>
            <div className="max-h-[70vh] overflow-y-auto">
              {!msgs && <div className="m-3 h-40 animate-pulse rounded-2xl bg-tile" />}
              {msgs && !shown.length && <div className="p-10 text-center text-sm text-muted">No messages</div>}
              {shown.map((m) => (
                <button key={m.id} onClick={() => open(m)} className={`flex w-full gap-3 border-b border-line p-4 text-left transition ${sel?.id === m.id ? 'bg-brand-50' : 'hover:bg-canvas'}`}>
                  <span className={`grid size-10 shrink-0 place-items-center rounded-full text-xs font-bold ${m.read ? 'bg-canvas text-muted' : 'bg-brand text-white'}`}>{initials(m.name)}</span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2"><span className={`truncate text-sm ${m.read ? 'font-semibold' : 'font-extrabold'}`}>{m.name}</span><span className="ml-auto shrink-0 text-[11px] text-muted">{timeAgo(m.createdAt)}</span></div>
                    <div className={`truncate text-xs ${m.read ? 'text-muted' : 'font-semibold text-ink'}`}>{m.subject}</div>
                    <div className="truncate text-xs text-muted">{m.message}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>
          <div className="card min-h-[50vh] p-6">
            <AnimatePresence mode="wait">
              {sel ? (
                <motion.div key={sel.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-center gap-3"><span className="grid size-12 place-items-center rounded-full bg-brand text-sm font-bold text-white">{initials(sel.name)}</span><div><div className="text-lg font-extrabold">{sel.name}</div><a href={`mailto:${sel.email}`} className="text-sm text-brand">{sel.email}</a>{sel.phone && <div className="flex items-center gap-1 text-xs text-muted"><Phone className="size-3" />{sel.phone}</div>}</div></div>
                    <div className="text-xs text-muted">{new Date(sel.createdAt).toLocaleString()}</div>
                  </div>
                  <div className="mt-6 text-xl font-bold">{sel.subject}</div>
                  <p className="mt-3 whitespace-pre-wrap leading-relaxed text-ink/80">{sel.message}</p>
                  <div className="mt-8 flex flex-wrap gap-2">
                    <a href={`mailto:${sel.email}?subject=${encodeURIComponent('Re: ' + sel.subject)}`} className="btn-primary"><Reply className="size-4" />Reply by email</a>
                    <button onClick={() => markUnread(sel)} className="btn-ghost"><MailOpen className="size-4" />Mark unread</button>
                    <button onClick={() => del(sel)} className="btn bg-rose-50 px-5 py-2.5 text-rose-600"><Trash2 className="size-4" />Delete</button>
                  </div>
                </motion.div>
              ) : (
                <div className="grid h-full min-h-[40vh] place-items-center text-center text-muted"><div><Mail className="mx-auto size-12 text-brand/40" /><div className="mt-2 font-semibold">Select a message to read it</div></div></div>
              )}
            </AnimatePresence>
          </div>
        </div>
      ) : (
        <div className="card mt-5 p-5">
          <div className="mb-4 flex justify-end"><button onClick={exportCsv} className="btn-ghost"><Download className="size-4" />Export CSV</button></div>
          {!subs?.length ? <p className="p-8 text-center text-sm text-muted">No subscribers yet. The newsletter form is in the store footer.</p> : (
            <div className="divide-y divide-line">{subs.map((s) => <div key={s.id} className="flex items-center gap-3 py-3"><Mail className="size-4 text-brand" /><span className="flex-1 font-semibold">{s.email}</span><span className="text-xs text-muted">{timeAgo(s.createdAt)}</span><button onClick={() => delSub(s)} className="grid size-8 place-items-center rounded-full text-rose-500 hover:bg-rose-50"><Trash2 className="size-4" /></button></div>)}</div>
          )}
        </div>
      )}
    </div>
  );
}
