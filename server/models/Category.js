const mongoose = require('mongoose');
const slugify = require('../utils/slugify');
const s = new mongoose.Schema({
  name: { type: String, required: true, unique: true, trim: true },
  slug: { type: String, unique: true },
  description: String,
  image: { url: String, publicId: String },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });
s.pre('validate', function () { if (this.isModified('name')) this.slug = slugify(this.name); });
module.exports = mongoose.model('Category', s);
