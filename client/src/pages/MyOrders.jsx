import { useState } from 'react';
import { Link } from 'react-router-dom';
import useApi from '../hooks/useApi';
import Loader, { Empty } from '../components/Loader';
import Pagination from '../components/Pagination';
import { money, dateFmt, STATUS_COLORS } from '../utils/format';
import useSEO from '../hooks/useSEO';

export default function MyOrders() {
  useSEO('My Orders | ChocoDelight');
  const [page, setPage] = useState(1);
  const { data, loading } = useApi('/orders', { page });
  if (loading) return <Loader full />;
  return (
    <div className="container-x py-10">
      <h1 className="text-3xl font-bold">My Orders</h1>
      {!data?.items.length ? <Empty icon="📦" title="No orders yet" text="Your orders will show up here."><Link to="/shop" className="btn-primary">Shop now</Link></Empty> : (
        <div className="mt-6 space-y-4">
          {data.items.map((o) => (
            <Link key={o._id} to={`/orders/${o._id}`} className="card flex flex-col gap-2 p-4 transition hover:shadow-md sm:flex-row sm:items-center sm:justify-between">
              <div><b>{o.orderNumber}</b><p className="text-xs text-cocoa">{dateFmt(o.createdAt)} · {o.items.length} item(s)</p><p className="mt-1 line-clamp-1 text-sm text-cocoa">{o.items.map((i) => i.name).join(', ')}</p></div>
              <div className="flex items-center gap-4"><span className={`badge capitalize ${STATUS_COLORS[o.status]}`}>{o.status}</span><b>{money(o.total)}</b></div>
            </Link>
          ))}
          <Pagination page={data.page} pages={data.pages} onChange={setPage} />
        </div>
      )}
    </div>
  );
}
