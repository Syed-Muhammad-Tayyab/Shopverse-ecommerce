// Browser stand-ins for the server-only modules used by lib/db.js and lib/auth.js.
// Used by the GitHub Pages build only (see scripts/build-pages.mjs).
// Developed by Syed Muhammad Tayyab
const DB_KEY = 'sv_demo_db';
const SESSION_KEY = 'sv_demo_session';

// fs / path: the JSON "database file" becomes one localStorage entry
export const fs = {
  existsSync: () => localStorage.getItem(DB_KEY) !== null,
  readFileSync: () => localStorage.getItem(DB_KEY),
  writeFileSync: (_file, text) => localStorage.setItem(DB_KEY, text),
  mkdirSync: () => {},
};
export const path = { join: (...p) => p.join('/'), dirname: (p) => p };
export class MongoClient {} // never used: the demo has no MONGODB_URI

// next/headers + next/server: the session never leaves this browser
export const cookies = async () => ({
  get: () => { const value = localStorage.getItem(SESSION_KEY); return value ? { value } : undefined; },
  set: (_name, value) => localStorage.setItem(SESSION_KEY, value),
  delete: () => localStorage.removeItem(SESSION_KEY),
});
export const NextResponse = { json: (data, init) => Response.json(data, init) };
