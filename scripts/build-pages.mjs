// Builds the static GitHub Pages version of ShopVerse into out/   →   npm run build:pages
// Works on a temporary copy (.data/pages-build), so the normal Next.js / Vercel app is never changed.
// Developed by Syed Muhammad Tayyab
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const WORK = path.join(ROOT, '.data', 'pages-build');
const BASE = process.env.PAGES_BASE || '/Shopverse-ecommerce';
const at = (...p) => path.join(WORK, ...p);
const read = (f) => fs.readFileSync(at(f), 'utf8');
const write = (f, text) => { fs.mkdirSync(path.dirname(at(f)), { recursive: true }); fs.writeFileSync(at(f), text); };
const move = (a, b) => { fs.mkdirSync(path.dirname(at(b)), { recursive: true }); fs.renameSync(at(a), at(b)); };
// Replace text and stop the build if the source no longer contains it.
const patch = (file, ...pairs) => {
  let text = read(file);
  for (const [from, to] of pairs) {
    if (!text.includes(from)) throw new Error(`build-pages: "${from}" was not found in ${file} — update scripts/build-pages.mjs`);
    text = text.replaceAll(from, to);
  }
  write(file, text);
};

fs.rmSync(WORK, { recursive: true, force: true });
for (const f of ['app', 'components', 'lib', 'public', 'pages-demo', 'jsconfig.json', 'package.json', 'postcss.config.mjs']) {
  fs.cpSync(path.join(ROOT, f), at(f), { recursive: true });
}

// 1. The API runs in the browser: same route files, with browser versions of the server modules.
move('app/api', 'pages-demo/api');
patch('lib/db.js',
  ["import fs from 'fs';\nimport path from 'path';\nimport { MongoClient } from 'mongodb';", "import { fs, path, MongoClient } from '@/pages-demo/shims';"],
  ["'JSON file (.data/db.json)'", "'Browser storage (GitHub Pages demo)'"]);
patch('lib/auth.js', ["import { cookies } from 'next/headers';\nimport { NextResponse } from 'next/server';", "import { cookies, NextResponse } from '@/pages-demo/shims';"]);
patch('lib/format.js',
  ['// Developed by Syed Muhammad Tayyab\n', "// Developed by Syed Muhammad Tayyab\nimport { demoFetch } from '@/pages-demo/fetch';\n"],
  ['await fetch(url,', 'await demoFetch(url,']);
patch('components/store/StoreProvider.js',
  ["import { api } from '@/lib/format';", "import { api } from '@/lib/format';\nimport { demoFetch } from '@/pages-demo/fetch';"],
  ["fetch('/api/", "demoFetch('/api/"],
  ['href={t.action.href}', `href={\`${BASE}\${t.action.href}\`}`]);

// 2. Products get one page each; orders are created later, so they use /order/?id=… instead.
move('app/(store)/product/[id]/page.js', 'pages-demo/ProductView.js');
write('app/(store)/product/[id]/page.js', `import { buildProducts } from '@/lib/seed';
import ProductView from '@/pages-demo/ProductView';
export const dynamicParams = false;
export const generateStaticParams = () => buildProducts().map((p) => ({ id: p.id }));
export default function Page({ params }) { return <ProductView params={params} />; }
`);
move('app/(store)/order/[id]/page.js', 'app/(store)/order/page.js');
fs.rmdirSync(at('app/(store)/order/[id]'));
patch('app/(store)/order/page.js',
  ['export default function OrderPage({ params }) {\n  const { id } = use(params);\n  return <Suspense><Order id={id} /></Suspense>;\n}',
    "export default function OrderPage() {\n  return <Suspense><OrderFromLink /></Suspense>;\n}\nfunction OrderFromLink() {\n  const id = useSearchParams().get('id') || '-';\n  return <Order key={id} id={id} />;\n}"]);
patch('app/(store)/account/page.js', ['/order/${', '/order/?id=${']);
patch('app/(store)/track/page.js', ['/order/${', '/order/?id=${']);
patch('app/(store)/checkout/page.js', ['/order/${order.id}?new=1', '/order/?id=${order.id}&new=1']);

// 3. Plain links and files need the /repository-name prefix (next/link adds it by itself).
patch('app/layout.js', ["'/favicon.svg'", `'${BASE}/favicon.svg'`]);
patch('app/admin/(panel)/reviews/page.js', ['href={`/product/${r.productId}`}', `href={\`${BASE}/product/\${r.productId}\`}`]);
move('app/not-found.js', 'pages-demo/NotFoundView.js');
write('app/not-found.js', "export { default } from '@/pages-demo/not-found';\n");

// 4. .data is git-ignored, which Tailwind respects: point it at the files explicitly.
patch('app/globals.css', ['@import "tailwindcss";', '@import "tailwindcss";\n@source "../app";\n@source "../components";\n@source "../pages-demo";']);

write('next.config.mjs', `export default ${JSON.stringify({
  output: 'export', basePath: BASE, trailingSlash: true, images: { unoptimized: true }, turbopack: { root: ROOT },
}, null, 2)};\n`);

const next = path.join(ROOT, 'node_modules', 'next', 'dist', 'bin', 'next');
const run = spawnSync(process.execPath, [next, 'build'], { cwd: WORK, stdio: 'inherit' });
if (run.status !== 0) process.exit(run.status || 1);

const OUT = path.join(ROOT, 'out');
fs.rmSync(OUT, { recursive: true, force: true });
fs.cpSync(at('out'), OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, '.nojekyll'), ''); // keep the _next folder
fs.rmSync(WORK, { recursive: true, force: true });
console.log(`\n✓ GitHub Pages site ready in out/ (base path ${BASE})`);
