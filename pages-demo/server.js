// The ShopVerse API, running inside the visitor's browser (GitHub Pages build only).
// GitHub Pages serves static files and cannot run Next.js route handlers, so the build copies the
// real files from app/api to pages-demo/api and this router calls them directly.
// Developed by Syed Muhammad Tayyab
import * as adminItem from './api/admin/[col]/[id]/route';
import * as adminList from './api/admin/[col]/route';
import * as adminSettings from './api/admin/settings/route';
import * as adminStats from './api/admin/stats/route';
import * as login from './api/auth/login/route';
import * as logout from './api/auth/logout/route';
import * as me from './api/auth/me/route';
import * as profile from './api/auth/profile/route';
import * as register from './api/auth/register/route';
import * as coupon from './api/coupons/validate/route';
import * as messages from './api/messages/route';
import * as order from './api/orders/[id]/route';
import * as orders from './api/orders/route';
import * as product from './api/products/[id]/route';
import * as products from './api/products/route';
import * as reviews from './api/reviews/route';
import * as store from './api/store/route';
import * as subscribe from './api/subscribe/route';
import * as track from './api/track/route';

// Fixed paths first, as in Next.js: "admin/stats" must win over "admin/:col".
const ROUTES = Object.entries({
  'admin/settings': adminSettings, 'admin/stats': adminStats, 'admin/:col/:id': adminItem, 'admin/:col': adminList,
  'auth/login': login, 'auth/logout': logout, 'auth/me': me, 'auth/profile': profile, 'auth/register': register,
  'coupons/validate': coupon, messages, 'orders/:id': order, orders, 'products/:id': product, products,
  reviews, store, subscribe, track,
}).map(([pattern, mod]) => ({ parts: pattern.split('/'), mod }));

export async function handle(url, opts = {}) {
  const { cache, ...init } = opts;
  const req = new Request(new URL(url, location.origin), init);
  const parts = new URL(req.url).pathname.replace(/^\/api\/|\/$/g, '').split('/').map(decodeURIComponent);
  const hit = ROUTES.find((r) => r.parts.length === parts.length && r.parts.every((p, i) => p[0] === ':' || p === parts[i]));
  const fn = hit?.mod[req.method];
  if (!fn) return Response.json({ error: 'Not found' }, { status: 404 });
  const params = Object.fromEntries(hit.parts.flatMap((p, i) => (p[0] === ':' ? [[p.slice(1), parts[i]]] : [])));
  try {
    return await fn(req, { params: Promise.resolve(params) });
  } catch (e) {
    console.error('[demo api]', e);
    return Response.json({ error: 'Something went wrong' }, { status: 500 });
  }
}
