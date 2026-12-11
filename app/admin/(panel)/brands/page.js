'use client';
// Developed by Syed Muhammad Tayyab
import CrudPage, { Toggle } from '@/components/admin/CrudPage';
export default function BrandsAdmin() {
  return (
    <CrudPage col="brands" title="Brands" subtitle="Brands available when adding products and shown in the home-page marquee." defaultSort={(a, b) => a.name.localeCompare(b.name)}
      fields={[{ key: 'name', label: 'Brand name', required: true }, { key: 'featured', label: 'Featured brand', type: 'bool' }]}
      columns={[
        { label: 'Brand', render: (b) => <span className="font-bold">{b.name}</span> },
        { label: 'Featured', render: (b, q) => <Toggle on={b.featured} onClick={() => q(b, { featured: !b.featured })} /> },
      ]}
    />
  );
}
