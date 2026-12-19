const mongoose = require('mongoose');
const slugify = require('../utils/slugify');
const s = new mongoose.Schema({
  name: { type: String, required: [true, 'Product name is required'], trim: true, maxlength: 120 },
  slug: { type: String, unique: true, index: true },
  description: { type: String, required: [true, 'Description is required'] },
  price: { type: Number, required: [true, 'Price is required'], min: 0 },
  discountPrice: { type: Number, default: 0, min: 0, validate: { validator(v) { return !v || v < this.price; }, message: 'Discount price must be lower than price' } },
  finalPrice: { type: Number, index: true },
  stock: { type: Number, required: true, min: 0, default: 0 },
  weight: { type: Number, required: true, min: 1 },
  weightOptions: [{ _id: false, grams: { type: Number, required: true }, price: { type: Number, required: true } }],
  category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: [true, 'Category is required'], index: true },
  images: [{ _id: false, url: String, publicId: String }],
  ingredients: [String],
  nutrition: { calories: String, fat: String, sugar: String, protein: String, carbs: String },
  allergens: [String],
  collections: [{ type: String, enum: ['valentine', 'birthday', 'anniversary', 'corporate', 'festival'] }],
  isActive: { type: Boolean, default: true },
  isFeatured: { type: Boolean, default: false },
  isBestSeller: { type: Boolean, default: false },
  isNewArrival: { type: Boolean, default: false },
  rating: { type: Number, default: 0 },
  numReviews: { type: Number, default: 0 },
  sold: { type: Number, default: 0 },
  metaTitle: String,
  metaDescription: String,
}, { timestamps: true });
s.index({ name: 'text', description: 'text' });
s.pre('validate', function () {
  if (!this.slug) this.slug = `${slugify(this.name)}-${Math.random().toString(36).slice(2, 6)}`;
});
s.pre('save', function () {
  this.finalPrice = this.discountPrice > 0 && this.discountPrice < this.price ? this.discountPrice : this.price;
});
module.exports = mongoose.model('Product', s);
