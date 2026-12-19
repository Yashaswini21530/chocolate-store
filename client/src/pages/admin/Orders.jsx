import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAdminApi, Header, Box, Th, Spin, Pager } from './ui';
import { money, dateFmt, STATUS_COLORS } from '../../utils/format';

export default function Orders() {
  const [q, setQ] = useState({ page: 1, status: '', paymentStatus: '', search: '', from: '', to: '' });
  const [text, setText] = useState('');
  const { data, loading } = useAdminApi('/orders/admin/all', { ...q, limit: 12 });
  return (
    <div>
      <Header title="Orders" />
      <Box>
        <div className="mb-4 flex flex-wrap items-end gap-3">
          <form onSubmit={(e) => { e.preventDefault(); setQ({ ...q, search: text, page: 1 }); }} className="flex gap-2"><input className="input" placeholder="Order no, name, phone" value={text} onChange={(e) => setText(e.target.value)} /><button className="btn-primary btn-sm">Search</button></form>
          <select className="input w-auto" value={q.status} onChange={(e) => setQ({ ...q, status: e.target.value, page: 1 })}><option value="">All statuses</option>{['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'].map((s) => <option key={s}>{s}</option>)}</select>
          <select className="input w-auto" value={q.paymentStatus} onChange={(e) => setQ({ ...q, paymentStatus: e.target.value, page: 1 })}><option value="">All payments</option>{['pending', 'paid', 'failed', 'refunded'].map((s) => <option key={s}>{s}</option>)}</select>
          <div><label className="label">From</label><input type="date" className="input" value={q.from} onChange={(e) => setQ({ ...q, from: e.target.value, page: 1 })} /></div>
          <div><label className="label">To</label><input type="date" className="input" value={q.to} onChange={(e) => setQ({ ...q, to: e.target.value, page: 1 })} /></div>
        </div>
        {loading ? <Spin /> : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm"><thead><tr><Th>Order</Th><Th>Date</Th><Th>Customer</Th><Th>Total</Th><Th>Payment</Th><Th>Status</Th><Th>Refund</Th></tr></thead>
              <tbody>{data.items.map((o) => (
                <tr key={o._id} className="border-t hover:bg-cream/40">
                  <td className="px-3 py-2"><Link className="font-medium text-caramel" to={`/admin/orders/${o._id}`}>{o.orderNumber}</Link></td>
                  <td className="px-3">{dateFmt(o.createdAt)}</td><td className="px-3">{o.shippingAddress.fullName}</td><td className="px-3">{money(o.total)}</td>
                  <td className="px-3"><span className="uppercase text-xs">{o.paymentMethod}</span> <span className={`badge capitalize ${STATUS_COLORS[o.paymentStatus]}`}>{o.paymentStatus}</span></td>
                  <td className="px-3"><span className={`badge capitalize ${STATUS_COLORS[o.status]}`}>{o.status}</span></td>
                  <td className="px-3 text-xs capitalize">{o.refundStatus !== 'none' ? o.refundStatus : '—'}</td>
                </tr>))}</tbody></table>
            {!data.items.length && <p className="py-8 text-center text-sm text-cocoa">No orders found.</p>}
          </div>
        )}
        {data && <Pager page={data.page} pages={data.pages} onChange={(page) => setQ({ ...q, page })} />}
      </Box>
    </div>
  );
}
