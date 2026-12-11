'use client';
// Developed by Syed Muhammad Tayyab
import CrudPage, { Toggle } from '@/components/admin/CrudPage';
export default function BannersAdmin() {
  return (
    <CrudPage col="banners" title="Hero banners" subtitle="The sliding offers at the top of the home page." searchKeys={['title', 'tag']}
      fields={[
        { key: 'tag', label: 'Small tag', placeholder: 'Limited time offer' },
        { key: 'title', label: 'Headline', required: true, placeholder: '40% Off New Arrivals' },
        { key: 'subtitle', label: 'Sub-headline (desktop)', full: true },
        { key: 'cta', label: 'Button text', default: 'Shop Now' },
        { key: 'link', label: 'Button link', default: '/shop', placeholder: '/shop?category=shoes' },
        { key: 'order', label: 'Order', type: 'number', default: 1 },
        { key: 'image', label: 'Image URL', type: 'image', required: true },
        { key: 'active', label: 'Active', type: 'bool', default: true },
      ]}
      columns={[
        { label: 'Banner', render: (b) => <div className="flex items-center gap-3"><img src={b.image} alt="" className="h-12 w-20 rounded-xl object-cover" /><div><div className="text-[10px] font-semibold uppercase text-muted">{b.tag}</div><div className="font-bold">{b.title}</div></div></div> },
        { label: 'Link', render: (b) => <code className="text-xs text-muted">{b.link}</code> },
        { label: 'Order', key: 'order' },
        { label: 'Active', render: (b, q) => <Toggle on={b.active !== false} onClick={() => q(b, { active: b.active === false })} /> },
      ]}
    />
  );
}
