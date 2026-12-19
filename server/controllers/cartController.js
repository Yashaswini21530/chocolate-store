const Cart = require('../models/Cart');
const asyncHandler = require('../utils/asyncHandler');
const { ok } = require('../utils/response');

const populated = (userId) => Cart.findOne({ user: userId }).populate('items.product', 'name slug images price discountPrice finalPrice stock weight weightOptions isActive');
exports.get = asyncHandler(async (req, res) => {
  const c = await populated(req.user._id);
  ok(res, c ? c.items.filter((i) => i.product && i.product.isActive) : []);
});
exports.replace = asyncHandler(async (req, res) => {
  const items = (Array.isArray(req.body.items) ? req.body.items : [])
    .filter((i) => i.product && Number(i.quantity) >= 1)
    .slice(0, 50)
    .map((i) => ({ product: i.product, quantity: Math.min(20, Math.floor(Number(i.quantity))), weight: i.weight ? Number(i.weight) : undefined }));
  await Cart.findOneAndUpdate({ user: req.user._id }, { items }, { upsert: true, new: true });
  ok(res, null, 'Cart saved');
});
exports.clear = asyncHandler(async (req, res) => { await Cart.findOneAndUpdate({ user: req.user._id }, { items: [] }); ok(res, null, 'Cart cleared'); });
