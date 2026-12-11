'use client';
// Developed by Syed Muhammad Tayyab
import CrudPage, { Toggle } from '@/components/admin/CrudPage';
import { Avatar } from '@/components/store/Chrome';
export default function CustomersAdmin() {
  return (
    <CrudPage col="users" title="Customers" subtitle="Registered shoppers and admin accounts." searchKeys={['name', 'email', 'city']}
      filter={{ key: 'role', label: 'Role', options: [{ value: 'customer', label: 'Customers' }, { value: 'admin', label: 'Admins' }] }}
      fields={[
        { key: 'name', label: 'Full name', required: true },
        { key: 'email', label: 'Email', type: 'email', required: true },
        { key: 'role', label: 'Role', type: 'select', required: true, options: [{ value: 'customer', label: 'Customer' }, { value: 'admin', label: 'Admin' }], default: 'customer' },
        { key: 'password', label: 'Password', type: 'password', required: true, hint: 'Leave empty when editing to keep the current password' },
        { key: 'phone', label: 'Phone' },
        { key: 'city', label: 'City' },
        { key: 'blocked', label: 'Block sign-in', type: 'bool' },
      ]}
      columns={[
        { label: 'Customer', render: (u) => <div className="flex items-center gap-3"><Avatar name={u.name} size="size-10" /><div><div className="font-bold">{u.name}</div><div className="text-xs text-muted">{u.email}</div></div></div> },
        { label: 'Role', render: (u) => <span className={`chip ${u.role === 'admin' ? 'bg-navy text-white' : 'bg-brand-50 text-brand'}`}>{u.role}</span> },
        { label: 'City', render: (u) => u.city || '—' },
        { label: 'Joined', render: (u) => <span className="text-muted">{new Date(u.createdAt).toLocaleDateString()}</span> },
        { label: 'Blocked', render: (u, q) => <Toggle on={!!u.blocked} onClick={() => q(u, { blocked: !u.blocked })} /> },
      ]}
    />
  );
}
