import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { adminApi, errMsg } from '../../services/api';
import { useAdminApi, Header, Box, Th, Spin, Pager } from './ui';
import { money, dateFmt, STATUS_COLORS } from '../../utils/format';

export default function Customers() {
  const [q, setQ] = useState({ page: 1, search: '', status: '' });
  const [text, setText] = useState('');
  const { data, loading, reload } = useAdminApi('/admin/customers', q);
  const toggle = async (c) => { try { const r = await adminApi.patch(`/admin/customers/${c._id}/toggle`); toast.success(r.data.message); reload(); } catch (e) { toast.error(errMsg(e)); } };
  return (
    <div>
      <Header title="Customers" />
      <Box>
        <div className="mb-4 flex flex-wrap gap-3">
          <form onSubmit={(e) => { e.preventDefault(); setQ({ ...q, search: text, page: 1 }); }} className="flex gap-2"><input className="input" placeholder="Name, email, phone" value={text} onChange={(e) => setText(e.target.value)} /><button className="btn-primary btn-sm">Search</button></form>
          <select className="input w-auto" value={q.status} onChange={(e) => setQ({ ...q, status: e.target.value, page: 1 })}><option value="">All</option><option value="active">Active</option><option value="inactive">Deactivated</option></select>
        </div>
        {loading ? <Spin /> : (
          <div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr><Th>Name</Th><Th>Email</Th><Th>Joined</Th><Th>Orders</Th><Th>Spent</Th><Th>Status</Th><Th>Actions</Th></tr></thead>
            <tbody>{data.items.map((c) => <tr key={c._id} className="border-t"><td className="px-3 py-2 font-medium">{c.name}</td><td className="px-3">{c.email}</td><td className="px-3">{dateFmt(c.createdAt)}</td><td className="px-3">{c.orders}</td><td className="px-3">{money(c.spent)}</td>
              <td className="px-3"><span className={`badge ${c.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-700'}`}>{c.isActive ? 'Active' : 'Deactivated'}</span></td>
              <td className="px-3"><Link to={`/admin/customers/${c._id}`} className="mr-3 text-caramel">View</Link><button onClick={() => toggle(c)} className={c.isActive ? 'text-red-600' : 'text-green-700'}>{c.isActive ? 'Deactivate' : 'Activate'}</button></td></tr>)}</tbody></table>
            {!data.items.length && <p className="py-8 text-center text-sm text-cocoa">No customers found.</p>}</div>
        )}
        {data && <Pager page={data.page} pages={data.pages} onChange={(page) => setQ({ ...q, page })} />}
      </Box>
    </div>
  );
}

export function CustomerDetail() {
  const { id } = useParams();
  const { data, loading, error, reload } = useAdminApi(`/admin/customers/${id}`);
  if (loading) return <Spin />;
  if (error) return <p className="text-red-600">{error}</p>;
  const { user, orders } = data;
  const toggle = async () => { try { await adminApi.patch(`/admin/customers/${id}/toggle`); reload(); } catch (e) { toast.error(errMsg(e)); } };
  return (
    <div>
      <Header title={user.name}><Link to="/admin/customers" className="btn-outline btn-sm">← Back</Link><button onClick={toggle} className={user.isActive ? 'btn-danger btn-sm' : 'btn-primary btn-sm'}>{user.isActive ? 'Deactivate account' : 'Activate account'}</button></Header>
      <Box className="mb-5 text-sm"><p>Email: {user.email}</p><p>Phone: {user.phone || '—'}</p><p>Joined: {dateFmt(user.createdAt)}</p><p>Status: <b>{user.isActive ? 'Active' : 'Deactivated'}</b></p></Box>
      <Box className="overflow-x-auto"><h3 className="mb-3 font-semibold">Orders ({orders.length})</h3>
        <table className="w-full text-sm"><thead><tr><Th>Order</Th><Th>Date</Th><Th>Total</Th><Th>Status</Th></tr></thead><tbody>{orders.map((o) => <tr key={o._id} className="border-t"><td className="px-3 py-2"><Link className="text-caramel" to={`/admin/orders/${o._id}`}>{o.orderNumber}</Link></td><td className="px-3">{dateFmt(o.createdAt)}</td><td className="px-3">{money(o.total)}</td><td className="px-3"><span className={`badge capitalize ${STATUS_COLORS[o.status]}`}>{o.status}</span></td></tr>)}</tbody></table>
        {!orders.length && <p className="py-4 text-sm text-cocoa">No orders yet.</p>}
      </Box>
    </div>
  );
}
