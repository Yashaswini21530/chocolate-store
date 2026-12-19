import { api, errMsg } from '../services/api';

const loadScript = () => new Promise((resolve) => {
  if (window.Razorpay) return resolve(true);
  const s = document.createElement('script');
  s.src = 'https://checkout.razorpay.com/v1/checkout.js';
  s.onload = () => resolve(true);
  s.onerror = () => resolve(false);
  document.body.appendChild(s);
});

// Resolves with the verified order on success; rejects with Error on failure/dismiss.
export async function payForOrder(order, user) {
  if (!(await loadScript())) throw new Error('Could not load Razorpay. Check your internet connection.');
  let data;
  try { ({ data } = await api.post('/payments/create-order', { orderId: order._id })); }
  catch (e) { throw new Error(errMsg(e)); }
  const info = data.data;
  return new Promise((resolve, reject) => {
    const rzp = new window.Razorpay({
      key: info.key || import.meta.env.VITE_RAZORPAY_KEY_ID,
      amount: info.amount, currency: info.currency, name: 'ChocoDelight',
      description: `Order ${info.orderNumber}`, order_id: info.razorpayOrderId,
      prefill: { name: user?.name, email: user?.email, contact: order.shippingAddress?.phone },
      theme: { color: '#6D4C41' },
      handler: async (resp) => {
        try {
          const r = await api.post('/payments/verify', { orderId: order._id, ...resp });
          resolve(r.data.data);
        } catch (e) { reject(new Error(errMsg(e))); }
      },
      modal: { ondismiss: () => reject(new Error('Payment cancelled')) },
    });
    rzp.on('payment.failed', (r) => reject(new Error(r.error?.description || 'Payment failed')));
    rzp.open();
  });
}
