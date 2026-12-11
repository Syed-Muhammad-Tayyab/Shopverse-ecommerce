// Developed by Syed Muhammad Tayyab
import { CREDITS } from '@/lib/images';
export const metadata = { title: 'Photo credits' };

export default function CreditsPage() {
  const names = [...new Set(CREDITS.map((c) => c.name))].sort((a, b) => a.localeCompare(b));
  return (
    <div className="mx-auto max-w-5xl px-4 pb-10 pt-6 lg:pt-12">
      <h1 className="text-3xl font-extrabold tracking-tight">Photo credits</h1>
      <p className="mt-2 text-muted">Product and banner photography in this store comes from <a href="https://unsplash.com" className="font-semibold text-brand">Unsplash</a>. Huge thanks to these photographers:</p>
      <div className="mt-6 flex flex-wrap gap-2">{names.map((n) => <span key={n} className="chip bg-white ring-1 ring-line">{n}</span>)}</div>
      <div className="mt-8 grid grid-cols-3 gap-2 sm:grid-cols-6 lg:grid-cols-8">{CREDITS.map((c) => <img key={c.key} src={c.src} alt={`Photo by ${c.name}`} title={`Photo by ${c.name} on Unsplash`} className="aspect-square rounded-xl object-cover" loading="lazy" />)}</div>
    </div>
  );
}
