const crypto = require('crypto');
const Order = require('../models/Order');
const Payment = require('../models/Payment');
const asyncHandler = require('../utils/asyncHandler');
const httpError = require('../utils/httpError');
const { ok } = require('../utils/response');
const razorpay = require('../services/razorpay');
const { finalizeOrder, addHistory } = require('../services/orderService');

const safeEqual = (a, b) => { const x = Buffer.from(String(a)), y = Buffer.from(String(b)); return x.length === y.length && crypto.timingSafeEqual(x, y); };

// Marks an order paid + deducts stock. Used by BOTH the browser verify call and the Razorpay webhook (idempotent).
async function settlePaid(order, payment, paymentId, signature, note) {
  if (order.paymentStatus === 'paid') return order;
  payment.razorpayPaymentId = paymentId;
  if (signature) payment.razorpaySignature = signature;
  payment.status = 'paid';
  await payment.save();
  order.paymentStatus = 'paid';
  order.status = 'confirmed';
  addHistory(order, 'confirmed', note);
  try { await finalizeOrder(order); }
  catch (e) { // paid but item went out of stock: flag for refund
    order.refundStatus = 'requested'; addHistory(order, 'pending', 'Paid but item went out of stock - refund requested'); await order.save();
    throw httpError(409, `${e.message}. Your payment will be refunded.`);
  }
  await order.save();
  return order;
}

exports.createRazorpayOrder = asyncHandler(async (req, res) => {
  const rp = razorpay.get();
  if (!rp) throw httpError(503, 'Online payment is not configured. Please choose Cash on Delivery.');
  const order = await Order.findOne({ _id: req.body.orderId, user: req.user._id });
  if (!order) throw httpError(404, 'Order not found');
  if (order.paymentMethod !== 'razorpay') throw httpError(400, 'This order is not an online payment order');
  if (order.paymentStatus === 'paid') throw httpError(400, 'Order already paid');
  if (order.status === 'cancelled') throw httpError(400, 'Order is cancelled');
  const amount = Math.round(order.total * 100); // amount comes from the saved order, never from the browser
  let rpOrder;
  try { rpOrder = await rp.orders.create({ amount, currency: 'INR', receipt: order.orderNumber }); }
  catch (e) { throw httpError(502, `Could not start payment: ${(e.error && e.error.description) || e.message}`); }
  await Payment.findOneAndUpdate({ order: order._id }, { order: order._id, user: req.user._id, razorpayOrderId: rpOrder.id, amount: order.total, status: 'created' }, { upsert: true, new: true });
  ok(res, { razorpayOrderId: rpOrder.id, amount, currency: 'INR', key: process.env.RAZORPAY_KEY_ID, orderNumber: order.orderNumber });
});

exports.verify = asyncHandler(async (req, res) => {
  const { orderId, razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
  const order = await Order.findOne({ _id: orderId, user: req.user._id });
  if (!order) throw httpError(404, 'Order not found');
  if (order.paymentStatus === 'paid') return ok(res, order, 'Payment already verified');
  const payment = await Payment.findOne({ order: order._id });
  if (!payment || payment.razorpayOrderId !== razorpay_order_id) throw httpError(400, 'Payment does not match this order');
  const expected = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET).update(`${razorpay_order_id}|${razorpay_payment_id}`).digest('hex');
  if (!safeEqual(expected, razorpay_signature || '')) {
    payment.status = 'failed'; await payment.save();
    order.paymentStatus = 'failed'; await order.save();
    throw httpError(400, 'Payment verification failed');
  }
  await settlePaid(order, payment, razorpay_payment_id, razorpay_signature, 'Payment received via Razorpay');
  ok(res, order, 'Payment successful');
});

// Razorpay -> server webhook. Catches payments where the customer paid but closed the browser before verify ran.
// Needs the RAW body, so it is mounted in server.js before express.json().
exports.webhook = async (req, res) => {
  try {
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
    if (!secret) return res.status(503).json({ success: false, message: 'Webhook secret not configured' });
    const expected = crypto.createHmac('sha256', secret).update(req.body).digest('hex');
    if (!safeEqual(expected, req.headers['x-razorpay-signature'] || '')) return res.status(400).json({ success: false, message: 'Invalid signature' });
    const evt = JSON.parse(req.body.toString('utf8'));
    if (['payment.captured', 'order.paid'].includes(evt.event)) {
      const pay = evt.payload.payment && evt.payload.payment.entity;
      const rpOrderId = (pay && pay.order_id) || (evt.payload.order && evt.payload.order.entity.id);
      const payment = rpOrderId && (await Payment.findOne({ razorpayOrderId: rpOrderId }));
      const order = payment && (await Order.findById(payment.order));
      if (order && order.paymentStatus !== 'paid' && order.status !== 'cancelled' && pay && pay.amount === Math.round(order.total * 100)) {
        try { await settlePaid(order, payment, pay.id, '', 'Payment confirmed by Razorpay webhook'); }
        catch (e) { console.error('Webhook settle error:', e.message); }
      }
    }
    res.json({ success: true });
  } catch (e) { console.error('Webhook error:', e.message); res.status(400).json({ success: false }); }
};

exports.adminList = asyncHandler(async (req, res) => ok(res, await Payment.find().populate('order', 'orderNumber total').populate('user', 'name email').sort('-createdAt').limit(200)));
