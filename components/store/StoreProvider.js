'use client';
// Developed by Syed Muhammad Tayyab
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, XCircle, Info } from 'lucide-react';
import { api } from '@/lib/format';

const Ctx = createContext(null);
export const useStore = () => useContext(Ctx);

const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

export default function StoreProvider({ children }) {
  const [store, setStore] = useState({ settings: { currency: '$', storeName: 'ShopVerse' }, categories: [], brands: [], banners: [], ready: false });
  const [user, setUser] = useState(null);
  const [cart, setCart] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [toasts, setToasts] = useState([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setCart(load('sv_cart', []));
    setWishlist(load('sv_wish', []));
    setHydrated(true);
    api('/api/store').then((d) => setStore({ ...d, ready: true })).catch(() => setStore((s) => ({ ...s, ready: true })));
    api('/api/auth/me').then((d) => setUser(d.user)).catch(() => {});
    try {
      if (!location.pathname.startsWith('/admin') && !sessionStorage.getItem('sv_seen')) { sessionStorage.setItem('sv_seen', '1'); fetch('/api/track', { method: 'POST' }); }
    } catch {}
  }, []);
  useEffect(() => { if (hydrated) save('sv_cart', cart); }, [cart, hydrated]);
  useEffect(() => { if (hydrated) save('sv_wish', wishlist); }, [wishlist, hydrated]);

  const toast = useCallback((message, type = 'success', action) => {
    const id = Math.random().toString(36).slice(2);
    setToasts((t) => [...t, { id, message, type, action }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200);
  }, []);

  const addToCart = useCallback((p, opts = {}) => {
    const size = opts.size ?? (p.sizes?.[0] || '');
    const color = opts.color ?? (p.colors?.[0]?.name || '');
    const qty = opts.qty || 1;
    const key = `${p.id}|${size}|${color}`;
    setCart((c) => {
      const found = c.find((x) => x.key === key);
      if (found) return c.map((x) => (x.key === key ? { ...x, qty: Math.min(10, x.qty + qty) } : x));
      return [...c, { key, productId: p.id, name: p.name, brand: p.brand, image: p.image, price: p.price, category: p.category, size, color, qty }];
    });
    toast(`${p.name} added to cart`, 'success', { href: '/cart', label: 'View cart' });
  }, [toast]);

  const value = useMemo(() => ({
    ...store, user, setUser, cart, wishlist, toast, addToCart, hydrated,
    currency: store.settings?.currency || '$',
    cartCount: cart.reduce((s, x) => s + x.qty, 0),
    cartSubtotal: cart.reduce((s, x) => s + x.price * x.qty, 0),
    setQty: (key, qty) => setCart((c) => c.map((x) => (x.key === key ? { ...x, qty: Math.max(1, Math.min(10, qty)) } : x))),
    removeFromCart: (key) => setCart((c) => c.filter((x) => x.key !== key)),
    clearCart: () => setCart([]),
    isWished: (id) => wishlist.some((w) => w.id === id),
    toggleWish: (p) => setWishlist((w) => {
      if (w.some((x) => x.id === p.id)) { toast('Removed from wishlist', 'info'); return w.filter((x) => x.id !== p.id); }
      toast('Saved to wishlist', 'success', { href: '/wishlist', label: 'View' });
      return [...w, { id: p.id, name: p.name, brand: p.brand, image: p.image, price: p.price, oldPrice: p.oldPrice, category: p.category, sizes: p.sizes, colors: p.colors }];
    }),
    logout: async () => { await api('/api/auth/logout', { method: 'POST' }); setUser(null); toast('Signed out', 'info'); },
  }), [store, user, cart, wishlist, toast, addToCart, hydrated]);

  return (
    <Ctx.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 top-4 z-[100] flex flex-col items-center gap-2 px-4">
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div key={t.id} initial={{ opacity: 0, y: -20, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -10, scale: 0.95 }}
              className="pointer-events-auto flex items-center gap-3 rounded-2xl bg-navy px-4 py-3 text-sm text-white shadow-2xl">
              {t.type === 'success' ? <CheckCircle2 className="size-5 text-emerald-400" /> : t.type === 'error' ? <XCircle className="size-5 text-rose-400" /> : <Info className="size-5 text-sky-300" />}
              <span className="max-w-[60vw] truncate">{t.message}</span>
              {t.action && <a href={t.action.href} className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold hover:bg-white/25">{t.action.label}</a>}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </Ctx.Provider>
  );
}
