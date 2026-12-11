'use client';
// Developed by Syed Muhammad Tayyab
import CrudPage, { Toggle, Thumb } from '@/components/admin/CrudPage';
export default function CategoriesAdmin() {
  return (
    <CrudPage col="categories" title="Categories" subtitle="Departments shown in navigation, home page and filters." searchKeys={['name', 'slug']}
      fields={[
        { key: 'name', label: 'Name', required: true },
        { key: 'short', label: 'Short label (mobile)' },
        { key: 'slug', label: 'Slug (URL id)', required: true, hint: 'Lowercase, no spaces — e.g. shoes. Products link to this.' },
        { key: 'order', label: 'Display order', type: 'number', default: 10 },
        { key: 'image', label: 'Image URL', type: 'image', required: true },
        { key: 'blurb', label: 'Description', type: 'textarea' },
        { key: 'active', label: 'Visible', type: 'bool', default: true },
      ]}
      columns={[
        { label: 'Category', render: (c) => <div className="flex items-center gap-3"><Thumb src={c.image} /><div><div className="font-bold">{c.name}</div><div className="text-xs text-muted">/{c.slug}</div></div></div> },
        { label: 'Order', key: 'order' },
        { label: 'Description', render: (c) => <span className="line-clamp-1 max-w-xs text-muted">{c.blurb}</span> },
        { label: 'Visible', render: (c, q) => <Toggle on={c.active !== false} onClick={() => q(c, { active: c.active === false })} /> },
      ]}
    />
  );
}
