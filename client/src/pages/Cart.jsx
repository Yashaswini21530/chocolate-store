import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FaTrash, FaMinus, FaPlus } from 'react-icons/fa';
import { api, errMsg } from '../services/api';
import { useCart } from '../context/CartContext';
import ProductImage from '../components/ProductImage';
import { Empty } from '../components/Loader';
import { money } from '../utils/format';
import useSEO from '../hooks/useSEO';

// Hook shared by Cart & Checkout: asks the SERVER for authoritative totals
export function usePreview() {
  const { items, coupon, setCoupon } = useCart();
  const [pv, setPv] = useState(null);
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    if (!items.length) { setPv(null); return; }
    let alive = true; setLoading(true);
    api.post('/orders/preview', { items: items.map((i) => ({ productId: i.productId, quantity: i.quantity, weight: i.weight })), couponCode: coupon })
      .then((r) => { if (alive) { setPv(r.data.data); setErr(''); } })
      .catch((e) => {
        if (!alive) return;
        const m = errMsg(e);
        if (coupon && /coupon|minimum order/i.test(m)) { toast.error(m); setCoupon(''); } else setErr(m);
        setPv(null);
      }).finally(() => alive && setLoading(false));
    return () => { alive = false; };
  }, [items, coupon]); // eslint-disable-line
  return { pv, err, loading };
}

export function Summary({ pv, loading, children }) {
  return (
    <div className="card h-fit p-6">
      <h3 className="text-xl">Order Summary</h3>
      <dl className="mt-4 space-y-2 text-sm">
        <div className="flex justify-between"><dt>Subtotal</dt><dd>{pv ? money(pv.subtotal) : '—'}</dd></div>
        {pv?.discount > 0 && <div className="flex justify-between text-green-700"><dt>Discount ({pv.couponCode})</dt><dd>− {money(pv.discount)}</dd></div>}
        <div className="flex justify-between"><dt>Delivery</dt><dd>{pv ? (pv.deliveryCharge ? money(pv.deliveryCharge) : 'FREE') : '—'}</dd></div>
        <div className="flex justify-between border-t pt-3 text-lg font-semibold"><dt>Total</dt><dd>{loading ? '…' : pv ? money(pv.total) : '—'}</dd></div>
      </dl>
      {children}
    </div>
  );
}

export default function Cart() {
  useSEO('Your Cart | ChocoDelight');
  const { items, remove, setQty, keyOf, coupon, setCoupon } = useCart();
  const { pv, err, loading } = usePreview();
  const [code, setCode] = useState('');
  const nav = useNavigate();
  if (!items.length) return <div className="container-x"><Empty icon="🛒" title="Your cart is empty" text="Add some chocolates to make it sweeter."><Link to="/shop" className="btn-primary">Start Shopping</Link></Empty></div>;
  return (
    <div className="container-x py-10">
      <h1 className="text-3xl font-bold">Shopping Cart</h1>
      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_340px]">
        <div className="space-y-4">
          {err && <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{err}. Please update your cart.</div>}
          {items.map((i) => {
            const k = keyOf(i);
            const live = pv?.items.find((x) => String(x.product) === i.productId && x.weight === i.weight);
            return (
              <div key={k} className="card flex gap-4 p-4">
                <Link to={`/product/${i.slug}`}><ProductImage src={i.image} alt={i.name} className="h-24 w-24 rounded-lg object-cover" /></Link>
                <div className="flex-1">
                  <Link to={`/product/${i.slug}`} className="font-display text-lg font-semibold">{i.name}</Link>
                  <p className="text-xs text-cocoa">{i.weight}g · {money(live ? live.price : i.price)} each</p>
                  <div className="mt-3 flex items-center justify-between">
                    <div className="flex items-center rounded-full border border-cocoa/30">
                      <button className="p-2.5" onClick={() => setQty(k, i.quantity - 1)}><FaMinus size={10} /></button>
                      <span className="w-8 text-center text-sm">{i.quantity}</span>
                      <button className="p-2.5" onClick={() => setQty(k, i.quantity + 1)}><FaPlus size={10} /></button>
                    </div>
                    <b>{money((live ? live.price : i.price) * i.quantity)}</b>
                    <button onClick={() => remove(k)} className="text-red-500" aria-label="Remove"><FaTrash /></button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        <Summary pv={pv} loading={loading}>
          <div className="mt-5">
            <span className="label">Coupon code</span>
            {coupon ? (
              <div className="flex items-center justify-between rounded-lg bg-green-50 px-3 py-2 text-sm text-green-800"><span>🎟 {coupon} applied</span><button onClick={() => setCoupon('')} className="text-xs underline">Remove</button></div>
            ) : (
              <form onSubmit={(e) => { e.preventDefault(); if (code.trim()) { setCoupon(code.trim().toUpperCase()); setCode(''); } }} className="flex gap-2"><input className="input uppercase" value={code} onChange={(e) => setCode(e.target.value)} placeholder="WELCOME10" /><button className="btn-outline btn-sm">Apply</button></form>
            )}
          </div>
          <button disabled={!pv} onClick={() => nav('/checkout')} className="btn-primary mt-5 w-full">Proceed to Checkout</button>
          {pv && pv.deliveryCharge > 0 && <p className="mt-3 text-center text-xs text-cocoa">Add items worth {money(999 - (pv.subtotal - pv.discount))} more for free delivery</p>}
        </Summary>
      </div>
    </div>
  );
}
