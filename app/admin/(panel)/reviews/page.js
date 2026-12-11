'use client';
// Developed by Syed Muhammad Tayyab
import { Star } from 'lucide-react';
import CrudPage, { Toggle } from '@/components/admin/CrudPage';
export default function ReviewsAdmin() {
  return (
    <CrudPage col="reviews" title="Reviews" subtitle="Customer reviews — hide or remove anything inappropriate." canCreate={false} canEdit={false} searchKeys={['name', 'comment', 'productId']}
      fields={[]}
      columns={[
        { label: 'Customer', render: (r) => <span className="font-bold">{r.name}</span> },
        { label: 'Product', render: (r) => <a href={`/product/${r.productId}`} target="_blank" className="font-semibold text-brand">{r.productId}</a> },
        { label: 'Rating', render: (r) => <span className="flex">{[1, 2, 3, 4, 5].map((s) => <Star key={s} className={`size-3.5 ${s <= r.rating ? 'fill-amber-400 text-amber-400' : 'text-line'}`} />)}</span> },
        { label: 'Comment', render: (r) => <span className="line-clamp-2 max-w-sm text-muted">{r.comment}</span> },
        { label: 'Visible', render: (r, q) => <Toggle on={r.approved !== false} onClick={() => q(r, { approved: r.approved === false })} /> },
      ]}
    />
  );
}
