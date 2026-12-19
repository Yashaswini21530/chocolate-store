const Order = require('../models/Order');
const Payment = require('../models/Payment');
const asyncHandler = require('../utils/asyncHandler');
const httpError = require('../utils/httpError');
const { ok, paginated } = require('../utils/response');
const { buildOrderItems, computeTotals, finalizeOrder, restockOrder, addHistory } = require('../services/orderService');
const { ORDER_STATUSES } = require('../config/constants');
const email = require('../utils/email');
const razorpay = require('../services/razorpay');

const esc = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const pageOf = (q) => { const page = Math.max(1, parseInt(q.page) || 1); const limit = Math.min(50, parseInt(q.limit) || 10); return { page, limit }; };

exports.preview = asyncHandler(async (req, res) => {
  const items = await buildOrderItems(req.body.items);
  const t = await computeTotals(items, req.body.couponCode, req.user && req.user._id);
  ok(res, { items, subtotal: t.subtotal, discount: t.discount, deliveryCharge: t.deliveryCharge, total: t.total, couponCode: t.coupon ? t.coupon.code : null });
});

exports.create = asyncHandler(async (req, res) => {
  const { items: rawItems, shippingAddress, instructions, paymentMethod, couponCode } = req.body;
  const items = await buildOrderItems(rawItems);
  const t = await computeTotals(items, couponCode, req.user._id);
  const order = new Order({
    user: req.user._id, items, shippingAddress, instructions, paymentMethod,
    subtotal: t.subtotal, discount: t.discount, deliveryCharge: t.deliveryCharge, total: t.total,
    couponCode: t.coupon ? t.coupon.code : undefined,
    status: paymentMethod === 'cod' ? 'confirmed' : 'pending',
  });
  addHistory(order, order.status, paymentMethod === 'cod' ? 'Order placed (Cash on Delivery)' : 'Order created, awaiting payment');
  await order.save();
  if (paymentMethod === 'cod') {
    try { await finalizeOrder(order); } catch (e) { await order.deleteOne(); throw e; }
  }
  ok(res, order, 'Order placed', 201);
});

exports.myOrders = asyncHandler(async (req, res) => {
  const { page, limit } = pageOf(req.query);
  const f = { user: req.user._id };
  const [items, total] = await Promise.all([Order.find(f).sort('-createdAt').skip((page - 1) * limit).limit(limit), Order.countDocuments(f)]);
  paginated(res, items, page, limit, total);
});
exports.myOrder = asyncHandler(async (req, res) => {
  const o = await Order.findOne({ _id: req.params.id, user: req.user._id });
  if (!o) throw httpError(404, 'Order not found');
  ok(res, o);
});
exports.track = asyncHandler(async (req, res) => {
  const o = await Order.findOne({ orderNumber: req.params.orderNumber.toUpperCase(), user: req.user._id });
  if (!o) throw httpError(404, 'No order found with that number on your account');
  ok(res, o);
});
exports.cancelMine = asyncHandler(async (req, res) => {
  const o = await Order.findOne({ _id: req.params.id, user: req.user._id });
  if (!o) throw httpError(404, 'Order not found');
  if (!['pending', 'confirmed'].includes(o.status)) throw httpError(400, 'This order can no longer be cancelled');
  await restockOrder(o);
  o.status = 'cancelled';
  if (o.paymentStatus === 'paid') o.refundStatus = 'requested';
  addHistory(o, 'cancelled', 'Cancelled by customer');
  await o.save();
  ok(res, o, 'Order cancelled');
});

// ---------- admin ----------
exports.adminList = asyncHandler(async (req, res) => {
  const { page, limit } = pageOf(req.query);
  const f = {};
  if (req.query.status) f.status = req.query.status;
  if (req.query.paymentStatus) f.paymentStatus = req.query.paymentStatus;
  if (req.query.user) f.user = req.query.user;
  if (req.query.search) { const r = new RegExp(esc(req.query.search), 'i'); f.$or = [{ orderNumber: r }, { 'shippingAddress.fullName': r }, { 'shippingAddress.phone': r }]; }
  if (req.query.from || req.query.to) { f.createdAt = {}; if (req.query.from) f.createdAt.$gte = new Date(req.query.from); if (req.query.to) f.createdAt.$lte = new Date(new Date(req.query.to).setHours(23, 59, 59, 999)); }
  const [items, total] = await Promise.all([Order.find(f).populate('user', 'name email').sort('-createdAt').skip((page - 1) * limit).limit(limit), Order.countDocuments(f)]);
  paginated(res, items, page, limit, total);
});
exports.adminGet = asyncHandler(async (req, res) => {
  const o = await Order.findById(req.params.id).populate('user', 'name email phone');
  if (!o) throw httpError(404, 'Order not found');
  ok(res, { order: o, payment: await Payment.findOne({ order: o._id }) });
});
exports.updateStatus = asyncHandler(async (req, res) => {
  const { status, note } = req.body;
  if (!ORDER_STATUSES.includes(status)) throw httpError(400, 'Invalid status');
  const o = await Order.findById(req.params.id).populate('user', 'email');
  if (!o) throw httpError(404, 'Order not found');
  if (o.status === status) throw httpError(400, `Order is already ${status}`);
  if (o.status === 'cancelled') throw httpError(400, 'A cancelled order cannot be changed');
  if (o.paymentMethod === 'razorpay' && o.paymentStatus !== 'paid' && status !== 'cancelled') throw httpError(400, 'Online payment is not completed for this order');
  if (status === 'cancelled') {
    await restockOrder(o);
    if (o.paymentStatus === 'paid' && o.refundStatus === 'none') o.refundStatus = 'requested';
  } else if (!o.stockDeducted) {
    await finalizeOrder(o); // e.g. confirming a pending order
  }
  if (status === 'delivered' && o.paymentMethod === 'cod') o.paymentStatus = 'paid';
  o.status = status;
  addHistory(o, status, note || '');
  await o.save();
  email.sendEmail({ to: o.user.email, subject: `Order ${o.orderNumber} is ${status}`, html: email.orderStatusHtml(o) });
  ok(res, o, `Order marked as ${status}`);
});
exports.refund = asyncHandler(async (req, res) => {
  const { action, note } = req.body; // 'refund' | 'reject'
  const o = await Order.findById(req.params.id);
  if (!o) throw httpError(404, 'Order not found');
  if (action === 'reject') { o.refundStatus = 'rejected'; addHistory(o, o.status, `Refund rejected. ${note || ''}`); await o.save(); return ok(res, o, 'Refund rejected'); }
  if (o.paymentStatus !== 'paid') throw httpError(400, 'Only paid orders can be refunded');
  const pay = await Payment.findOne({ order: o._id, status: 'paid' });
  if (o.paymentMethod === 'razorpay' && pay) {
    const rp = razorpay.get();
    if (!rp) throw httpError(503, 'Razorpay is not configured on the server');
    try {
      const r = await rp.payments.refund(pay.razorpayPaymentId, { amount: Math.round(o.total * 100) });
      pay.status = 'refunded'; pay.refundId = r.id; await pay.save();
    } catch (e) { throw httpError(502, `Razorpay refund failed: ${(e.error && e.error.description) || e.message}`); }
  }
  await restockOrder(o);
  o.paymentStatus = 'refunded';
  o.refundStatus = 'refunded';
  if (o.status !== 'cancelled') { o.status = 'cancelled'; }
  addHistory(o, 'cancelled', `Refund processed. ${note || ''}`);
  await o.save();
  ok(res, o, 'Refund processed');
});
