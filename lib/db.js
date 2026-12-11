// Developed by Syed Muhammad Tayyab
// Tiny data layer with two drivers:
//  • MongoDB  — used automatically when MONGODB_URI is set (recommended for Vercel production)
//  • JSON file — zero-config default (.data/db.json locally, /tmp on Vercel)
import fs from 'fs';
import path from 'path';
import { MongoClient } from 'mongodb';
import { buildSeed, DEFAULT_SETTINGS } from './seed';

export const COLLECTIONS = ['products', 'categories', 'brands', 'banners', 'coupons', 'users', 'orders', 'messages', 'reviews', 'subscribers', 'visits', 'settings'];

const g = globalThis;
g.__sv = g.__sv || {};

/* ---------------- JSON driver ---------------- */
const FILE = process.env.VERCEL ? '/tmp/shopverse-db.json' : path.join(process.cwd(), '.data', 'db.json');

async function jsonData() {
  if (g.__sv.json) return g.__sv.json;
  if (!g.__sv.jsonLoading) {
    g.__sv.jsonLoading = (async () => {
      try {
        if (fs.existsSync(FILE)) {
          const data = JSON.parse(fs.readFileSync(FILE, 'utf8'));
          for (const c of COLLECTIONS) data[c] = data[c] || [];
          return data;
        }
      } catch { /* corrupt file -> reseed */ }
      const seed = await buildSeed();
      persist(seed);
      return seed;
    })();
  }
  g.__sv.json = await g.__sv.jsonLoading;
  return g.__sv.json;
}
function persist(data) {
  try {
    fs.mkdirSync(path.dirname(FILE), { recursive: true });
    fs.writeFileSync(FILE, JSON.stringify(data));
  } catch (e) { console.warn('[db] could not persist JSON database:', e.message); }
}

/* ---------------- Mongo driver ---------------- */
async function mongo() {
  if (g.__sv.mdb) return g.__sv.mdb;
  if (!g.__sv.mongoLoading) {
    g.__sv.mongoLoading = (async () => {
      const client = new MongoClient(process.env.MONGODB_URI);
      await client.connect();
      const db = client.db(process.env.MONGODB_DB || 'shopverse');
      const count = await db.collection('products').countDocuments();
      if (count === 0) {
        const seed = await buildSeed();
        for (const c of COLLECTIONS) if (seed[c]?.length) await db.collection(c).insertMany(seed[c].map((d) => ({ ...d })));
      }
      return db;
    })();
  }
  g.__sv.mdb = await g.__sv.mongoLoading;
  return g.__sv.mdb;
}
const useMongo = () => Boolean(process.env.MONGODB_URI);
const strip = ({ _id, ...rest }) => rest;

/* ---------------- Public API ---------------- */
export const uid = (prefix = '') => prefix + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

export async function all(col) {
  if (useMongo()) return (await (await mongo()).collection(col).find({}).toArray()).map(strip);
  return [...(await jsonData())[col]];
}
export async function get(col, id) {
  if (useMongo()) { const d = await (await mongo()).collection(col).findOne({ id }); return d ? strip(d) : null; }
  return (await jsonData())[col].find((d) => d.id === id) || null;
}
export async function insert(col, doc) {
  const item = { id: doc.id || uid(), createdAt: new Date().toISOString(), ...doc };
  if (useMongo()) { await (await mongo()).collection(col).insertOne({ ...item }); return item; }
  const data = await jsonData();
  data[col].unshift(item);
  persist(data);
  return item;
}
export async function update(col, id, patch) {
  const clean = { ...patch }; delete clean.id; delete clean._id;
  if (useMongo()) {
    const db = await mongo();
    await db.collection(col).updateOne({ id }, { $set: { ...clean, updatedAt: new Date().toISOString() } });
    return get(col, id);
  }
  const data = await jsonData();
  const i = data[col].findIndex((d) => d.id === id);
  if (i === -1) return null;
  data[col][i] = { ...data[col][i], ...clean, updatedAt: new Date().toISOString() };
  persist(data);
  return data[col][i];
}
export async function remove(col, id) {
  if (useMongo()) { await (await mongo()).collection(col).deleteOne({ id }); return true; }
  const data = await jsonData();
  data[col] = data[col].filter((d) => d.id !== id);
  persist(data);
  return true;
}
export async function removeWhere(col, fn) {
  const items = await all(col);
  const doomed = items.filter(fn);
  for (const d of doomed) await remove(col, d.id);
  return doomed.length;
}

export async function getSettings() {
  const s = await get('settings', 'site');
  return { ...DEFAULT_SETTINGS, ...(s || {}) };
}
export async function saveSettings(patch) {
  const s = await get('settings', 'site');
  if (!s) return insert('settings', { id: 'site', ...DEFAULT_SETTINGS, ...patch });
  return update('settings', 'site', patch);
}

export async function resetDatabase() {
  const seed = await buildSeed();
  if (useMongo()) {
    const db = await mongo();
    for (const c of COLLECTIONS) { await db.collection(c).deleteMany({}); if (seed[c]?.length) await db.collection(c).insertMany(seed[c].map((d) => ({ ...d }))); }
    return;
  }
  g.__sv.json = seed;
  persist(seed);
}

export const dbMode = () => (useMongo() ? 'MongoDB' : process.env.VERCEL ? 'JSON (temporary /tmp — add MONGODB_URI)' : 'JSON file (.data/db.json)');
