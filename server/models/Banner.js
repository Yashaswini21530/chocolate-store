const mongoose = require('mongoose');
const s = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  subtitle: String,
  image: { url: String, publicId: String },
  link: { type: String, default: '/shop' },
  buttonText: { type: String, default: 'Shop Now' },
  position: { type: String, enum: ['home-top', 'home-middle', 'offer'], default: 'home-top' },
  order: { type: Number, default: 0 },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });
module.exports = mongoose.model('Banner', s);
