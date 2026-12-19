import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { api, errMsg } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { usePreview, Summary } from './Cart';
import { payForOrder } from '../utils/razorpay';
import { Empty } from '../components/Loader';
import { money } from '../utils/format';
import useSEO from '../hooks/useSEO';

const blank = { fullName: '', phone: '', line1: '', line2: '', city: '', state: '', pincode: '' };

export default function Checkout() {
  useSEO('Checkout | ChocoDelight');
  const { user } = useAuth();
  const { items, coupon, clear } = useCart();
  const { pv, err, loading } = usePreview();
  const nav = useNavigate();
  const [saved, setSaved] = useState([]);
  const [addr, setAddr] = useState({ ...blank, fullName: user?.name || '', phone: user?.phone || '' });
  const [saveAddr, setSaveAddr] = useState(false);
  const [instructions, setInstructions] = useState('');
  const [method, setMethod] = useState('razorpay');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.get('/users/addresses').then((r) => { setSaved(r.data.data); const d = r.data.data.find((a) => a.isDefault) || r.data.data[0]; if (d) pick(d); }).catch(() => {});
  }, []); // eslint-disable-line
  const pick = (a) => setAddr({ fullName: a.fullName, phone: a.phone, line1: a.line1, line2: a.line2 || '', city: a.city, state: a.state, pincode: a.pincode });
  const set = (k) => (e) => setAddr({ ...addr, [k]: e.target.value });

  if (!items.length) return <div className="container-x"><Empty icon="🛒" title="Your cart is empty"><Link to="/shop" className="btn-primary">Shop now</Link></Empty></div>;

  const place = async (e) => {
    e.preventDefault();
    if (!pv) return toast.error(err || 'Unable to calculate your order');
    setBusy(true);
    let order;
    try {
      if (saveAddr) await api.post('/users/addresses', { ...addr, label: 'Home' }).catch(() => {});
      const r = await api.post('/orders', { items: items.map((i) => ({ productId: i.productId, quantity: i.quantity, weight: i.weight })), shippingAddress: addr, instructions, paymentMethod: method, couponCode: coupon || undefined });
      order = r.data.data;
    } catch (er) { setBusy(false); return toast.error(errMsg(er)); }
    if (method === 'cod') { clear(); toast.success('Order placed!'); return nav(`/order-success/${order._id}`); }
    try {
      await payForOrder(order, user);
      clear(); toast.success('Payment successful!'); nav(`/order-success/${order._id}`);
    } catch (er) {
      toast.error(er.message);
      nav(`/orders/${order._id}`); // order exists unpaid; user can retry payment there
    } finally { setBusy(false); }
  };

  return (
    <form onSubmit={place} className="container-x py-10">
      <h1 className="text-3xl font-bold">Checkout</h1>
      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <section className="card p-6">
            <h3 className="text-xl">Shipping Address</h3>
            {saved.length > 0 && <div className="mt-3 flex flex-wrap gap-2">{saved.map((a) => <button type="button" key={a._id} onClick={() => pick(a)} className="rounded-full border border-cocoa/30 px-3 py-1 text-xs hover:border-caramel">{a.label}: {a.line1.slice(0, 18)}…</button>)}</div>}
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div><label className="label">Full name</label><input required className="input" value={addr.fullName} onChange={set('fullName')} /></div>
              <div><label className="label">Phone</label><input required pattern="[0-9+\- ]{10,15}" title="10 to 15 digits" className="input" value={addr.phone} onChange={set('phone')} /></div>
              <div className="sm:col-span-2"><label className="label">Address line 1</label><input required className="input" value={addr.line1} onChange={set('line1')} /></div>
              <div className="sm:col-span-2"><label className="label">Address line 2 (optional)</label><input className="input" value={addr.line2} onChange={set('line2')} /></div>
              <div><label className="label">City</label><input required className="input" value={addr.city} onChange={set('city')} /></div>
              <div><label className="label">State</label><input required className="input" value={addr.state} onChange={set('state')} /></div>
              <div><label className="label">Pincode</label><input required pattern="[0-9]{5,8}" title="Digits only" className="input" value={addr.pincode} onChange={set('pincode')} /></div>
            </div>
            <label className="mt-4 flex items-center gap-2 text-sm"><input type="checkbox" checked={saveAddr} onChange={(e) => setSaveAddr(e.target.checked)} /> Save this address for next time</label>
            <div className="mt-4"><label className="label">Delivery instructions (optional)</label><textarea maxLength={500} rows="2" className="input" value={instructions} onChange={(e) => setInstructions(e.target.value)} placeholder="e.g. Leave with security, call before delivery" /></div>
          </section>
          <section className="card p-6">
            <h3 className="text-xl">Payment Method</h3>
            <div className="mt-4 space-y-3 text-sm">
              <label className={`flex cursor-pointer items-center gap-3 rounded-lg border p-4 ${method === 'razorpay' ? 'border-caramel bg-cream' : 'border-cocoa/20'}`}><input type="radio" checked={method === 'razorpay'} onChange={() => setMethod('razorpay')} /><div><b>Pay Online (Razorpay)</b><p className="text-xs text-cocoa">UPI, cards, net banking, wallets</p></div></label>
              <label className={`flex cursor-pointer items-center gap-3 rounded-lg border p-4 ${method === 'cod' ? 'border-caramel bg-cream' : 'border-cocoa/20'}`}><input type="radio" checked={method === 'cod'} onChange={() => setMethod('cod')} /><div><b>Cash on Delivery</b><p className="text-xs text-cocoa">Pay when your order arrives</p></div></label>
            </div>
          </section>
        </div>
        <div>
          <Summary pv={pv} loading={loading}>
            <ul className="mt-4 space-y-1 border-t pt-3 text-xs text-cocoa">{items.map((i) => <li key={i.productId + i.weight} className="flex justify-between"><span className="line-clamp-1 pr-2">{i.name} ({i.weight}g) × {i.quantity}</span></li>)}</ul>
            {err && <p className="mt-3 text-sm text-red-600">{err}</p>}
            <button disabled={busy || !pv} className="btn-primary mt-5 w-full">{busy ? 'Processing…' : method === 'cod' ? `Place Order · ${pv ? money(pv.total) : ''}` : `Pay ${pv ? money(pv.total) : ''}`}</button>
            <p className="mt-3 text-center text-xs text-cocoa">Prices & stock are verified securely on our server.</p>
          </Summary>
        </div>
      </div>
    </form>
  );
}
