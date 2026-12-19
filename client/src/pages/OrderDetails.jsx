import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { api, errMsg } from '../services/api';
import { useAuth } from '../context/AuthContext';
import useApi from '../hooks/useApi';
import { payForOrder } from '../utils/razorpay';
import Loader from '../components/Loader';
import ProductImage from '../components/ProductImage';
import { money, dateTime, STATUS_COLORS } from '../utils/format';

const STEPS = ['pending', 'confirmed', 'processing', 'shipped', 'delivered'];

export function OrderTimeline({ order }) {
  const idx = STEPS.indexOf(order.status);
  if (order.status === 'cancelled') return <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">This order was cancelled.</div>;
  return (
    <div className="flex items-start justify-between">
      {STEPS.map((s, i) => (
        <div key={s} className="flex flex-1 flex-col items-center text-center">
          <div className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold ${i <= idx ? 'bg-green-600 text-white' : 'bg-gray-200 text-gray-500'}`}>{i <= idx ? '✓' : i + 1}</div>
          <span className={`mt-1 text-[11px] capitalize sm:text-xs ${i <= idx ? 'font-semibold' : 'text-gray-500'}`}>{s}</span>
        </div>
      ))}
    </div>
  );
}

export default function OrderDetails({ byNumber }) {
  const params = useParams();
  const { user } = useAuth();
  const { data: o, loading, error, reload } = useApi(byNumber ? `/orders/track/${params.orderNumber}` : `/orders/${params.id}`);
  const [busy, setBusy] = useState(false);
  if (loading) return <Loader full />;
  if (error || !o) return <div className="container-x py-20 text-center"><p>{error || 'Order not found'}</p><Link to="/orders" className="btn-primary mt-4">My orders</Link></div>;

  const pay = async () => { setBusy(true); try { await payForOrder(o, user); toast.success('Payment successful'); reload(); } catch (e) { toast.error(e.message); } finally { setBusy(false); } };
  const cancel = async () => {
    if (!window.confirm('Cancel this order?')) return;
    try { await api.put(`/orders/${o._id}/cancel`); toast.success('Order cancelled'); reload(); } catch (e) { toast.error(errMsg(e)); }
  };
  const canPay = o.paymentMethod === 'razorpay' && o.paymentStatus !== 'paid' && o.paymentStatus !== 'refunded' && o.status === 'pending';
  const canCancel = ['pending', 'confirmed'].includes(o.status);
  return (
    <div className="container-x py-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h1 className="text-3xl font-bold">Order {o.orderNumber}</h1><p className="text-sm text-cocoa">Placed on {dateTime(o.createdAt)}</p></div>
        <span className={`badge capitalize ${STATUS_COLORS[o.status]}`}>{o.status}</span>
      </div>
      <div className="card mt-6 p-6"><OrderTimeline order={o} /></div>
      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="card divide-y">
          {o.items.map((i, k) => (
            <div key={k} className="flex items-center gap-4 p-4"><ProductImage src={i.image} alt={i.name} className="h-16 w-16 rounded-lg object-cover" /><div className="flex-1 text-sm"><b>{i.name}</b><p className="text-xs text-cocoa">{i.weight}g × {i.quantity}</p></div><b className="text-sm">{money(i.price * i.quantity)}</b></div>
          ))}
          <div className="p-4"><h4 className="mb-2 text-sm font-semibold">Status history</h4>
            <ul className="space-y-1 text-xs text-cocoa">{[...o.statusHistory].reverse().map((h, k) => <li key={k}><b className="capitalize">{h.status}</b> · {dateTime(h.date)} {h.note && `· ${h.note}`}</li>)}</ul>
          </div>
        </div>
        <div className="space-y-4">
          <div className="card p-5 text-sm">
            <h3 className="mb-2 text-lg">Payment</h3>
            <div className="flex justify-between"><span>Method</span><b className="uppercase">{o.paymentMethod}</b></div>
            <div className="flex justify-between"><span>Status</span><span className={`badge capitalize ${STATUS_COLORS[o.paymentStatus]}`}>{o.paymentStatus}</span></div>
            <div className="mt-2 flex justify-between"><span>Subtotal</span>{money(o.subtotal)}</div>
            {o.discount > 0 && <div className="flex justify-between text-green-700"><span>Discount ({o.couponCode})</span>− {money(o.discount)}</div>}
            <div className="flex justify-between"><span>Delivery</span>{o.deliveryCharge ? money(o.deliveryCharge) : 'FREE'}</div>
            <div className="mt-2 flex justify-between border-t pt-2 text-base font-semibold"><span>Total</span>{money(o.total)}</div>
            {o.refundStatus !== 'none' && <p className="mt-2 text-xs">Refund: <b className="capitalize">{o.refundStatus}</b></p>}
          </div>
          <div className="card p-5 text-sm"><h3 className="mb-2 text-lg">Delivery Address</h3><p>{o.shippingAddress.fullName}</p><p>{o.shippingAddress.phone}</p><p className="text-cocoa">{o.shippingAddress.line1}{o.shippingAddress.line2 && `, ${o.shippingAddress.line2}`}, {o.shippingAddress.city}, {o.shippingAddress.state} {o.shippingAddress.pincode}</p>{o.instructions && <p className="mt-2 text-xs">Note: {o.instructions}</p>}</div>
          {canPay && <button disabled={busy} onClick={pay} className="btn-gold w-full">{busy ? 'Opening…' : `Pay ${money(o.total)} now`}</button>}
          {canCancel && <button onClick={cancel} className="btn-outline w-full">Cancel Order</button>}
        </div>
      </div>
    </div>
  );
}
