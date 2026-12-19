const mongoose = require('mongoose');
const s = new mongoose.Schema({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, match: [/^\S+@\S+\.\S+$/, 'Invalid email'] },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });
module.exports = mongoose.model('Newsletter', s);
