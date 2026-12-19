const mongoose = require('mongoose');
const s = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true, index: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  title: { type: String, trim: true, maxlength: 100 },
  comment: { type: String, trim: true, maxlength: 1000 },
  verifiedPurchase: { type: Boolean, default: false },
}, { timestamps: true });
s.index({ user: 1, product: 1 }, { unique: true });
s.statics.calcRatings = async function (productId) {
  const r = await this.aggregate([{ $match: { product: new mongoose.Types.ObjectId(String(productId)) } }, { $group: { _id: '$product', avg: { $avg: '$rating' }, n: { $sum: 1 } } }]);
  await mongoose.model('Product').findByIdAndUpdate(productId, { rating: r[0] ? Math.round(r[0].avg * 10) / 10 : 0, numReviews: r[0] ? r[0].n : 0 });
};
module.exports = mongoose.model('Review', s);
