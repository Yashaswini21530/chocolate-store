import { Link, useParams } from 'react-router-dom';
import { FaCheckCircle } from 'react-icons/fa';
import useApi from '../hooks/useApi';
import Loader from '../components/Loader';
import { money } from '../utils/format';

export default function OrderSuccess() {
  const { id } = useParams();
  const { data: o, loading } = useApi(`/orders/${id}`);
  if (loading) return <Loader full />;
  if (!o) return null;
  return (
    <div className="container-x py-16">
      <div className="card mx-auto max-w-xl p-8 text-center">
        <FaCheckCircle className="mx-auto text-5xl text-green-600" />
        <h1 className="mt-4 text-3xl font-bold">Order Confirmed!</h1>
        <p className="mt-2 text-sm text-cocoa">Thank you, {o.shippingAddress.fullName}. A confirmation email is on its way.</p>
        <div className="mt-6 rounded-lg bg-cream p-4 text-left text-sm">
          <div className="flex justify-between"><span>Order number</span><b>{o.orderNumber}</b></div>
          <div className="mt-1 flex justify-between"><span>Total</span><b>{money(o.total)}</b></div>
          <div className="mt-1 flex justify-between"><span>Payment</span><b className="capitalize">{o.paymentMethod === 'cod' ? 'Cash on Delivery' : `Online (${o.paymentStatus})`}</b></div>
          <div className="mt-1 flex justify-between"><span>Deliver to</span><b className="text-right">{o.shippingAddress.city}, {o.shippingAddress.pincode}</b></div>
        </div>
        <div className="mt-6 flex justify-center gap-3"><Link to={`/orders/${o._id}`} className="btn-primary">Track Order</Link><Link to="/shop" className="btn-outline">Continue Shopping</Link></div>
      </div>
    </div>
  );
}
