const Wishlist = require('../models/Wishlist');
const Product = require('../models/Product');
const asyncHandler = require('../utils/asyncHandler');
const httpError = require('../utils/httpError');
const { ok } = require('../utils/response');

exports.get = asyncHandler(async (req, res) => {
  const w = await Wishlist.findOne({ user: req.user._id }).populate({ path: 'products', match: { isActive: true }, populate: { path: 'category', select: 'name slug' } });
  ok(res, w ? w.products.filter(Boolean) : []);
});
exports.toggle = asyncHandler(async (req, res) => {
  if (!(await Product.exists({ _id: req.params.productId }))) throw httpError(404, 'Product not found');
  const w = (await Wishlist.findOne({ user: req.user._id })) || new Wishlist({ user: req.user._id, products: [] });
  const i = w.products.findIndex((p) => String(p) === req.params.productId);
  if (i >= 0) w.products.splice(i, 1); else w.products.push(req.params.productId);
  await w.save();
  ok(res, { ids: w.products.map(String), added: i < 0 }, i < 0 ? 'Added to wishlist' : 'Removed from wishlist');
});
exports.ids = asyncHandler(async (req, res) => {
  const w = await Wishlist.findOne({ user: req.user._id });
  ok(res, w ? w.products.map(String) : []);
});
