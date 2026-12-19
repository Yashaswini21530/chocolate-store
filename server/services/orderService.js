const Product = require('../models/Product');
const Coupon = require('../models/Coupon');
const Order = require('../models/Order');
const httpError = require('../utils/httpError');
const { validateCoupon } = require('./couponService');
const { DELIVERY_CHARGE, FREE_DELIVERY_ABOVE, LOW_STOCK_THRESHOLD } = require('../config/constants');
const email = require('../utils/email');

const round = (n) => Math.round(n * 100) / 100;

// Builds order lines using prices from the DATABASE (never from the client)
exports.buildOrderItems = async (items) => {
  if (!Array.isArray(items) || !items.length) throw httpError(400, 'Your cart is empty');
  const ids = [...new Set(items.map((i) => String(i.productId)))];
  const products = await Product.find({ _id: { $in: ids } });
  const map = new Map(products.map((p) => [String(p._id), p]));
  const qtyTotals = {};
  return items.map((i) => {
    const p = map.get(String(i.productId));
    if (!p || !p.isActive) throw httpError(400, 'A product in your cart is no longer available');
    const qty = Math.floor(Number(i.quantity));
    if (!(qty >= 1) || qty > 20) throw httpError(400, 'Invalid quantity');
    qtyTotals[p.id] = (qtyTotals[p.id] || 0) + qty;
    if (qtyTotals[p.id] > p.stock) throw httpError(400, p.stock === 0 ? `${p.name} is out of stock` : `Only ${p.stock} units of ${p.name} are available`);
    let price = p.finalPrice, weight = p.weight;
    if (i.weight) {
      const opt = p.weightOptions.find((w) => w.grams === Number(i.weight));
      if (opt) { price = opt.price; weight = opt.grams; }
    }
    return { product: p._id, name: p.name, image: (p.images[0] && p.images[0].url) || '', price, quantity: qty, weight };
  });
};

exports.computeTotals = async (items, couponCode, userId) => {
  const subtotal = round(items.reduce((s, i) => s + i.price * i.quantity, 0));
  let coupon = null, discount = 0;
  if (couponCode) { coupon = await validateCoupon(couponCode, subtotal, userId); discount = coupon.discountFor(subtotal); }
  const after = subtotal - discount;
  const deliveryCharge = after >= FREE_DELIVERY_ABOVE || after <= 0 ? 0 : DELIVERY_CHARGE;
  return { subtotal, discount, deliveryCharge, total: round(after + deliveryCharge), coupon };
};

exports.addHistory = (order, status, note = '') => order.statusHistory.push({ status, note });

// Deduct stock atomically + mark coupon used + send emails. Safe to call once per order.
exports.finalizeOrder = async (order) => {
  if (order.stockDeducted) return order;
  const done = [];
  for (const it of order.items) {
    const r = await Product.updateOne({ _id: it.product, stock: { $gte: it.quantity } }, { $inc: { stock: -it.quantity, sold: it.quantity } });
    if (!r.modifiedCount) {
      for (const d of done) await Product.updateOne({ _id: d.product }, { $inc: { stock: d.quantity, sold: -d.quantity } });
      throw httpError(409, `${it.name} just went out of stock`);
    }
    done.push(it);
  }
  order.stockDeducted = true;
  if (order.couponCode) {
    await Coupon.updateOne({ code: order.couponCode }, { $inc: { usedCount: 1 }, $addToSet: { usedBy: order.user } });
  }
  await order.save();
  // notifications (non-blocking)
  const low = await Product.find({ _id: { $in: order.items.map((i) => i.product) }, stock: { $lte: LOW_STOCK_THRESHOLD } }).select('name stock');
  if (low.length && process.env.ADMIN_EMAIL) email.sendEmail({ to: process.env.ADMIN_EMAIL, subject: 'Low stock alert - ChocoDelight', html: email.lowStockHtml(low) });
  const populated = await order.populate('user', 'email');
  email.sendEmail({ to: populated.user.email, subject: `Order ${order.orderNumber} confirmed`, html: email.orderConfirmationHtml(order) });
  return order;
};

exports.restockOrder = async (order) => {
  if (!order.stockDeducted) return;
  for (const it of order.items) await Product.updateOne({ _id: it.product }, { $inc: { stock: it.quantity, sold: -it.quantity } });
  order.stockDeducted = false;
};
