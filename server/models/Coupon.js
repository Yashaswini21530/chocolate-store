const mongoose = require('mongoose');
const s = new mongoose.Schema({
  code: { type: String, required: true, unique: true, uppercase: true, trim: true },
  description: String,
  type: { type: String, enum: ['percentage', 'fixed'], required: true },
  value: { type: Number, required: true, min: 1 },
  maxDiscount: { type: Number, default: 0 }, // cap for percentage coupons (0 = no cap)
  minOrderAmount: { type: Number, default: 0 },
  expiresAt: Date,
  usageLimit: { type: Number, default: 0 }, // 0 = unlimited
  perUserLimit: { type: Number, default: 1 },
  usedCount: { type: Number, default: 0 },
  usedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  isActive: { type: Boolean, default: true },
}, { timestamps: true });
s.methods.discountFor = function (subtotal) {
  let d = this.type === 'percentage' ? (subtotal * this.value) / 100 : this.value;
  if (this.type === 'percentage' && this.maxDiscount > 0) d = Math.min(d, this.maxDiscount);
  return Math.round(Math.min(d, subtotal) * 100) / 100;
};
module.exports = mongoose.model('Coupon', s);
