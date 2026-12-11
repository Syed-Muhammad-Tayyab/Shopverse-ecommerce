// Developed by Syed Muhammad Tayyab
import { all, dbMode } from '@/lib/db';
import { json, requireAdmin } from '@/lib/auth';
export const dynamic = 'force-dynamic';

const day = (d) => new Date(d).toISOString().slice(0, 10);

export async function GET(req) {
  const { error } = await requireAdmin(); if (error) return error;
  const range = Math.min(90, Math.max(7, Number(new URL(req.url).searchParams.get('days')) || 30));
  const [orders, products, users, messages, visits, subscribers, categories, reviews] = await Promise.all(
    ['orders', 'products', 'users', 'messages', 'visits', 'subscribers', 'categories', 'reviews'].map(all)
  );
  const since = Date.now() - range * 864e5;
  const prevSince = since - range * 864e5;
  const valid = orders.filter((o) => o.status !== 'Cancelled');
  const inRange = valid.filter((o) => new Date(o.createdAt) >= since);
  const prevRange = valid.filter((o) => new Date(o.createdAt) >= prevSince && new Date(o.createdAt) < since);
  const sum = (arr) => +arr.reduce((s, o) => s + (o.total || 0), 0).toFixed(2);
  const pct = (a, b) => (b ? +(((a - b) / b) * 100).toFixed(1) : null);

  const daysList = [];
  for (let i = range - 1; i >= 0; i--) daysList.push(day(Date.now() - i * 864e5));
  const visitMap = Object.fromEntries(visits.map((v) => [v.date, v.count]));
  const series = daysList.map((d) => {
    const os = valid.filter((o) => day(o.createdAt) === d);
    return { date: d.slice(5), revenue: sum(os), orders: os.length, visits: visitMap[d] || 0 };
  });

  const statusCount = {};
  for (const o of orders) statusCount[o.status] = (statusCount[o.status] || 0) + 1;

  const catRevenue = {};
  const prodSales = {};
  for (const o of inRange) for (const it of o.items) {
    catRevenue[it.category] = (catRevenue[it.category] || 0) + it.price * it.qty;
    prodSales[it.productId] = prodSales[it.productId] || { name: it.name, brand: it.brand, image: it.image, qty: 0, revenue: 0 };
    prodSales[it.productId].qty += it.qty;
    prodSales[it.productId].revenue += it.price * it.qty;
  }
  const catName = Object.fromEntries(categories.map((c) => [c.slug, c.short || c.name]));
  const customers = users.filter((u) => u.role !== 'admin');
  const totalVisits = series.reduce((s, x) => s + x.visits, 0);

  return json({
    dbMode: dbMode(),
    range,
    kpis: {
      revenue: sum(inRange), revenueChange: pct(sum(inRange), sum(prevRange)),
      orders: inRange.length, ordersChange: pct(inRange.length, prevRange.length),
      aov: inRange.length ? +(sum(inRange) / inRange.length).toFixed(2) : 0,
      customers: customers.length, newCustomers: customers.filter((u) => new Date(u.createdAt) >= since).length,
      products: products.length, lowStock: products.filter((p) => p.stock <= 8).length,
      unread: messages.filter((m) => !m.read).length, messages: messages.length,
      visits: totalVisits, conversion: totalVisits ? +((inRange.length / totalVisits) * 100).toFixed(2) : 0,
      pending: orders.filter((o) => o.status === 'Pending').length,
      subscribers: subscribers.length, reviews: reviews.length,
      lifetimeRevenue: sum(valid),
    },
    series,
    status: Object.entries(statusCount).map(([name, value]) => ({ name, value })),
    categories: Object.entries(catRevenue).map(([k, v]) => ({ name: catName[k] || k, revenue: +v.toFixed(2) })).sort((a, b) => b.revenue - a.revenue),
    topProducts: Object.values(prodSales).sort((a, b) => b.revenue - a.revenue).slice(0, 6),
    recentOrders: [...orders].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 7),
    recentMessages: [...messages].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5),
    lowStock: products.filter((p) => p.stock <= 8).slice(0, 6).map((p) => ({ id: p.id, name: p.name, stock: p.stock, image: p.image })),
  });
}
