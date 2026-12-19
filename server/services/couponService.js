const Coupon = require('../models/Coupon');
const httpError = require('../utils/httpError');
exports.validateCoupon = async (code, subtotal, userId) => {
  const c = await Coupon.findOne({ code: String(code).trim().toUpperCase() });
  if (!c || !c.isActive) throw httpError(400, 'Invalid coupon code');
  if (c.expiresAt && c.expiresAt < new Date()) throw httpError(400, 'This coupon has expired');
  if (c.usageLimit > 0 && c.usedCount >= c.usageLimit) throw httpError(400, 'Coupon usage limit reached');
  if (subtotal < c.minOrderAmount) throw httpError(400, `Minimum order amount for this coupon is ₹${c.minOrderAmount}`);
  if (userId && c.perUserLimit > 0 && c.usedBy.filter((u) => String(u) === String(userId)).length >= c.perUserLimit)
    throw httpError(400, 'You have already used this coupon');
  return c;
};
