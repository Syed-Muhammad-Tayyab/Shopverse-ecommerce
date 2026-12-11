'use client';
// Developed by Syed Muhammad Tayyab
import CrudPage, { Toggle } from '@/components/admin/CrudPage';
export default function CouponsAdmin() {
  return (
    <CrudPage col="coupons" title="Coupons" subtitle="Discount codes customers can apply in the cart." searchKeys={['code']}
      fields={[
        { key: 'code', label: 'Code', required: true, placeholder: 'SUMMER20' },
        { key: 'type', label: 'Type', type: 'select', required: true, options: [{ value: 'percent', label: 'Percentage %' }, { value: 'fixed', label: 'Fixed amount' }] },
        { key: 'value', label: 'Value', type: 'number', required: true },
        { key: 'minOrder', label: 'Minimum order', type: 'number', default: 0 },
        { key: 'active', label: 'Active', type: 'bool', default: true },
      ]}
      columns={[
        { label: 'Code', render: (c) => <code className="rounded-lg bg-navy px-2 py-1 text-xs font-bold text-white">{c.code}</code> },
        { label: 'Discount', render: (c) => <span className="font-bold">{c.type === 'percent' ? `${c.value}%` : `${c.value} off`}</span> },
        { label: 'Min order', key: 'minOrder' },
        { label: 'Active', render: (c, q) => <Toggle on={c.active} onClick={() => q(c, { active: !c.active })} /> },
      ]}
    />
  );
}
