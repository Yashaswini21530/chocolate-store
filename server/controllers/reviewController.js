const Review = require('../models/Review');
const Order = require('../models/Order');
const Product = require('../models/Product');
const asyncHandler = require('../utils/asyncHandler');
const httpError = require('../utils/httpError');
const { ok } = require('../utils/response');

exports.forProduct = asyncHandler(async (req, res) =>
  ok(res, await Review.find({ product: req.params.productId }).populate('user', 'name').sort('-createdAt').limit(50)));

exports.testimonials = asyncHandler(async (req, res) =>
  ok(res, await Review.find({ rating: { $gte: 4 }, comment: { $exists: true, $ne: '' } }).populate('user', 'name').populate('product', 'name slug').sort('-createdAt').limit(6)));

exports.upsert = asyncHandler(async (req, res) => {
  if (!(await Product.exists({ _id: req.params.productId }))) throw httpError(404, 'Product not found');
  const verified = !!(await Order.exists({ user: req.user._id, status: 'delivered', 'items.product': req.params.productId }));
  const { rating, title, comment } = req.body;
  const r = await Review.findOneAndUpdate(
    { user: req.user._id, product: req.params.productId },
    { rating, title, comment, verifiedPurchase: verified },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true });
  await Review.calcRatings(req.params.productId);
  ok(res, r, 'Review saved', 201);
});

exports.remove = asyncHandler(async (req, res) => {
  const r = await Review.findById(req.params.id);
  if (!r || String(r.user) !== String(req.user._id)) throw httpError(404, 'Review not found');
  await r.deleteOne();
  await Review.calcRatings(r.product);
  ok(res, null, 'Review deleted');
});
