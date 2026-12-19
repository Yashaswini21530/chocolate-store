import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { adminApi, errMsg } from '../../services/api';
import { useAdminApi, Header, Box, Spin } from './ui';
import { OrderTimeline } from '../OrderDetails';
import ProductImage from '../../components/ProductImage';
import { money, dateTime, STATUS_COLORS } from '../../utils/format';

const ACTIONS = [['confirmed', 'Confirm Order'], ['processing', 'Mark Processing'], ['shipped', 'Mark Shipped'], ['delivered', 'Mark Delivered']];

export default function OrderDetail() {
  const { id } = useParams();
  const { data, loading, error, reload } = useAdminApi(`/orders/admin/${id}`);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  if (loading) return <Spin />;
  if (error) return <p className="text-red-600">{error}</p>;
  const { order: o, payment } = data;

  const run = async (fn, ok) => { setBusy(true); try { await fn(); toast.success(ok); setNote(''); reload(); } catch (e) { toast.error(errMsg(e)); } finally { setBusy(false); } };
  const setStatus = (status) => run(() => adminApi.put(`/orders/admin/${id}/status`, { status, note }), `Order marked ${status}`);
  const refund = (action) => { if (action === 'refund' && !window.confirm('Process refund and cancel this order?')) return; run(() => adminApi.post(`/orders/admin/${id}/refund`, { action, note }), action === 'refund' ? 'Refund processed' : 'Refund rejected'); };
  const closed = o.status === 'cancelled';

  return (
    <div>
      <Header title={`Order ${o.orderNumber}`}><Link to="/admin/orders" className="btn-outline btn-sm">← Back</Link></Header>
      <Box className="mb-5"><OrderTimeline order={o} /></Box>
      <div className="grid gap-5 lg:grid-cols-3">
        <Box className="lg:col-span-2">
          <h3 className="mb-3 font-semibold">Items</h3>
          {o.items.map((i, k) => <div key={k} className="flex items-center gap-3 border-b py-2 text-sm last:border-0"><ProductImage src={i.image} alt="" className="h-12 w-12 rounded object-cover" /><div className="flex-1"><b>{i.name}</b><p className="text-xs text-cocoa">{i.weight}g × {i.quantity} @ {money(i.price)}</p></div><b>{money(i.price * i.quantity)}</b></div>)}
          <div className="mt-3 space-y-1 text-right text-sm"><p>Subtotal: {money(o.subtotal)}</p>{o.discount > 0 && <p className="text-green-700">Discount ({o.couponCode}): −{money(o.discount)}</p>}<p>Delivery: {money(o.deliveryCharge)}</p><p className="text-lg font-bold">Total: {money(o.total)}</p></div>
          <h3 className="mb-2 mt-5 font-semibold">History</h3>
          <ul className="space-y-1 text-xs text-cocoa">{[...o.statusHistory].reverse().map((h, k) => <li key={k}><b className="capitalize">{h.status}</b> · {dateTime(h.date)} {h.note && `· ${h.note}`}</li>)}</ul>
        </Box>
        <div className="space-y-5">
          <Box className="text-sm"><h3 className="mb-2 font-semibold">Customer</h3><p>{o.user?.name}</p><p className="text-cocoa">{o.user?.email}</p><Link className="text-xs text-caramel" to={`/admin/customers/${o.user?._id}`}>View customer</Link>
            <h3 className="mb-1 mt-4 font-semibold">Shipping</h3><p>{o.shippingAddress.fullName} · {o.shippingAddress.phone}</p><p className="text-cocoa">{o.shippingAddress.line1}{o.shippingAddress.line2 && `, ${o.shippingAddress.line2}`}, {o.shippingAddress.city}, {o.shippingAddress.state} {o.shippingAddress.pincode}</p>{o.instructions && <p className="mt-1 text-xs">Note: {o.instructions}</p>}</Box>
          <Box className="text-sm"><h3 className="mb-2 font-semibold">Payment</h3>
            <p>Method: <b className="uppercase">{o.paymentMethod}</b></p><p>Status: <span className={`badge capitalize ${STATUS_COLORS[o.paymentStatus]}`}>{o.paymentStatus}</span></p>
            {payment?.razorpayPaymentId && <p className="mt-1 break-all text-xs text-cocoa">Razorpay payment: {payment.razorpayPaymentId}</p>}
            <p className="mt-1">Refund: <b className="capitalize">{o.refundStatus}</b></p>
            {o.refundStatus === 'requested' && <div className="mt-2 flex gap-2"><button disabled={busy} onClick={() => refund('refund')} className="btn-danger btn-sm">Approve refund</button><button disabled={busy} onClick={() => refund('reject')} className="btn-outline btn-sm">Reject</button></div>}
            {!closed && o.paymentStatus === 'paid' && o.refundStatus === 'none' && <button disabled={busy} onClick={() => refund('refund')} className="btn-outline btn-sm mt-2">Refund & cancel</button>}
          </Box>
          <Box>
            <h3 className="mb-2 font-semibold">Update Status</h3>
            <p className="mb-2 text-sm">Current: <span className={`badge capitalize ${STATUS_COLORS[o.status]}`}>{o.status}</span></p>
            {closed ? <p className="text-sm text-cocoa">Cancelled orders cannot be changed.</p> : (
              <>
                <input className="input mb-3" placeholder="Note (optional, e.g. tracking ID)" value={note} onChange={(e) => setNote(e.target.value)} />
                <div className="flex flex-wrap gap-2">{ACTIONS.filter(([s]) => s !== o.status).map(([s, l]) => <button key={s} disabled={busy} onClick={() => setStatus(s)} className="btn-primary btn-sm">{l}</button>)}
                  <button disabled={busy} onClick={() => window.confirm('Cancel this order?') && setStatus('cancelled')} className="btn-danger btn-sm">Cancel Order</button></div>
              </>
            )}
          </Box>
        </div>
      </div>
    </div>
  );
}
