const Coupon = require('../models/Coupon');
const asyncHandler = require('../utils/asyncHandler');
const httpError = require('../utils/httpError');
const { ok } = require('../utils/response');
const { validateCoupon } = require('../services/couponService');

exports.validate = asyncHandler(async (req, res) => {
  const subtotal = Number(req.body.subtotal) || 0;
  const c = await validateCoupon(req.body.code || '', subtotal, req.user && req.user._id);
  ok(res, { code: c.code, type: c.type, value: c.value, discount: c.discountFor(subtotal) }, 'Coupon applied');
});
const fields = ['code', 'description', 'type', 'value', 'maxDiscount', 'minOrderAmount', 'expiresAt', 'usageLimit', 'perUserLimit', 'isActive'];
const pick = (b) => Object.fromEntries(fields.filter((k) => b[k] !== undefined && b[k] !== '').map((k) => [k, b[k]]));
exports.list = asyncHandler(async (req, res) => ok(res, await Coupon.find().sort('-createdAt').select('-usedBy')));
exports.create = asyncHandler(async (req, res) => ok(res, await Coupon.create(pick(req.body)), 'Coupon created', 201));
exports.update = asyncHandler(async (req, res) => {
  const c = await Coupon.findById(req.params.id);
  if (!c) throw httpError(404, 'Coupon not found');
  Object.assign(c, pick(req.body));
  if (req.body.expiresAt === '') c.expiresAt = undefined;
  await c.save();
  ok(res, c, 'Coupon updated');
});
exports.remove = asyncHandler(async (req, res) => { await Coupon.findByIdAndDelete(req.params.id); ok(res, null, 'Coupon deleted'); });
