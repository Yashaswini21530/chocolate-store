const mongoose = require('mongoose');
const { ORDER_STATUSES } = require('../config/constants');
const s = new mongoose.Schema({
  orderNumber: { type: String, unique: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  items: [{ _id: false, product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' }, name: String, image: String, price: Number, quantity: Number, weight: Number }],
  shippingAddress: { fullName: String, phone: String, line1: String, line2: String, city: String, state: String, pincode: String },
  instructions: { type: String, maxlength: 500 },
  paymentMethod: { type: String, enum: ['razorpay', 'cod'], required: true },
  paymentStatus: { type: String, enum: ['pending', 'paid', 'failed', 'refunded'], default: 'pending' },
  subtotal: Number, discount: { type: Number, default: 0 }, deliveryCharge: { type: Number, default: 0 }, total: Number,
  couponCode: String,
  status: { type: String, enum: ORDER_STATUSES, default: 'pending', index: true },
  statusHistory: [{ _id: false, status: String, note: String, date: { type: Date, default: Date.now } }],
  refundStatus: { type: String, enum: ['none', 'requested', 'refunded', 'rejected'], default: 'none' },
  stockDeducted: { type: Boolean, default: false },
}, { timestamps: true });
s.pre('validate', function () {
  if (!this.orderNumber) this.orderNumber = `CD${Date.now().toString().slice(-8)}${Math.floor(100 + Math.random() * 900)}`;
});
module.exports = mongoose.model('Order', s);
