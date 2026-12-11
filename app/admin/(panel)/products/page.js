'use client';
// Developed by Syed Muhammad Tayyab
import CrudPage, { Toggle, Thumb } from '@/components/admin/CrudPage';
import { useStore } from '@/components/store/StoreProvider';
import { money } from '@/lib/format';

export default function ProductsAdmin() {
  const { categories, brands, currency } = useStore();
  const catOpts = categories.map((c) => ({ value: c.slug, label: c.name }));
  return (
    <CrudPage
      col="products" title="Products" subtitle="Add, edit, price and stock every item in the store."
      searchKeys={['name', 'brand', 'subcategory', 'id']}
      filter={{ key: 'category', label: 'Category', options: catOpts }}
      fields={[
        { key: 'name', label: 'Product name', required: true },
        { key: 'brand', label: 'Brand', type: 'select', required: true, options: brands.map((b) => b.name) },
        { key: 'category', label: 'Category', type: 'select', required: true, options: catOpts },
        { key: 'subcategory', label: 'Type / sub-category', placeholder: 'Running, Football, Keyboards…' },
        { key: 'price', label: `Price (${currency})`, type: 'number', required: true },
        { key: 'oldPrice', label: `Compare-at price (${currency})`, type: 'number', hint: 'Leave empty for no discount' },
        { key: 'stock', label: 'Stock', type: 'number', required: true, default: 20 },
        { key: 'image', label: 'Main image URL', type: 'image', required: true },
        { key: 'images', label: 'Gallery image URLs (one per line)', type: 'list', sep: 'line', rows: 3 },
        { key: 'description', label: 'Description', type: 'textarea', rows: 4 },
        { key: 'sizes', label: 'Sizes (comma separated)', type: 'list', placeholder: '7, 8, 9, 10 or S, M, L' },
        { key: 'colors', label: 'Colours (one per line: Name #hex)', type: 'colors', placeholder: 'Royal Blue #1557ff' },
        { key: 'active', label: 'Visible in store', type: 'bool', default: true },
        { key: 'featured', label: 'Featured', type: 'bool' },
        { key: 'popular', label: 'Popular pick', type: 'bool' },
        { key: 'isNew', label: 'Mark as new', type: 'bool' },
      ]}
      columns={[
        { label: 'Product', render: (p) => <div className="flex items-center gap-3"><Thumb src={p.image} /><div className="min-w-0"><div className="max-w-[220px] truncate font-bold">{p.name}</div><div className="text-xs text-muted">{p.brand} · {p.subcategory}</div></div></div> },
        { label: 'Category', render: (p) => <span className="chip bg-brand-50 text-brand">{categories.find((c) => c.slug === p.category)?.short || p.category}</span> },
        { label: 'Price', render: (p) => <div><div className="font-bold">{money(p.price, currency)}</div>{p.oldPrice ? <div className="text-xs text-muted line-through">{money(p.oldPrice, currency)}</div> : null}</div> },
        { label: 'Stock', render: (p) => <span className={`chip ${p.stock <= 8 ? 'bg-rose-50 text-rose-600' : 'bg-emerald-50 text-emerald-700'}`}>{p.stock}</span> },
        { label: 'Sold', key: 'sold' },
        { label: 'Popular', render: (p, q) => <Toggle on={p.popular} onClick={() => q(p, { popular: !p.popular })} /> },
        { label: 'Visible', render: (p, q) => <Toggle on={p.active !== false} onClick={() => q(p, { active: p.active === false })} /> },
      ]}
    />
  );
}
