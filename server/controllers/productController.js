const mongoose = require('mongoose');
const Product = require('../models/Product');
const Category = require('../models/Category');
const asyncHandler = require('../utils/asyncHandler');
const httpError = require('../utils/httpError');
const { ok, paginated } = require('../utils/response');
const { uploadImage, deleteImage } = require('../utils/imageUpload');

const esc = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const toArr = (v) => (Array.isArray(v) ? v : typeof v === 'string' ? v.split(/[\n,]/).map((s) => s.trim()).filter(Boolean) : []);
const toJSON = (v, d) => { if (typeof v !== 'string') return v ?? d; try { return JSON.parse(v); } catch { return d; } };
const bool = (v) => v === true || v === 'true' || v === 'on' || v === '1';

function parseBody(b) {
  const d = {};
  ['name', 'description', 'metaTitle', 'metaDescription'].forEach((k) => { if (b[k] !== undefined) d[k] = b[k]; });
  ['price', 'discountPrice', 'stock', 'weight'].forEach((k) => { if (b[k] !== undefined && b[k] !== '') d[k] = Number(b[k]); });
  if (b.discountPrice === '') d.discountPrice = 0;
  if (b.category) d.category = b.category;
  ['ingredients', 'allergens', 'collections'].forEach((k) => { if (b[k] !== undefined) d[k] = toArr(typeof b[k] === 'string' && b[k].startsWith('[') ? toJSON(b[k], []) : b[k]); });
  if (b.nutrition !== undefined) d.nutrition = toJSON(b.nutrition, {});
  if (b.weightOptions !== undefined) d.weightOptions = toJSON(b.weightOptions, []).filter((w) => w.grams > 0 && w.price >= 0);
  ['isActive', 'isFeatured', 'isBestSeller', 'isNewArrival'].forEach((k) => { if (b[k] !== undefined) d[k] = bool(b[k]); });
  return d;
}

const buildFilter = async (q, isAdmin) => {
  const f = isAdmin ? {} : { isActive: true };
  if (q.search) { const r = new RegExp(esc(q.search), 'i'); f.$or = [{ name: r }, { description: r }]; }
  if (q.category) {
    const cat = mongoose.isValidObjectId(q.category) ? await Category.findById(q.category) : await Category.findOne({ slug: q.category });
    f.category = cat ? cat._id : new mongoose.Types.ObjectId();
  }
  if (q.minPrice || q.maxPrice) { f.finalPrice = {}; if (q.minPrice) f.finalPrice.$gte = Number(q.minPrice); if (q.maxPrice) f.finalPrice.$lte = Number(q.maxPrice); }
  if (q.collection) f.collections = q.collection;
  if (q.featured === 'true') f.isFeatured = true;
  if (q.bestseller === 'true') f.isBestSeller = true;
  if (q.newArrival === 'true') f.isNewArrival = true;
  if (q.onOffer === 'true') f.discountPrice = { $gt: 0 };
  if (q.minRating) f.rating = { $gte: Number(q.minRating) };
  if (q.lowStock === 'true') f.stock = { $lte: Number(process.env.LOW_STOCK_THRESHOLD) || 10 };
  return f;
};
const SORTS = { newest: '-createdAt', price_asc: 'finalPrice', price_desc: '-finalPrice', rating: '-rating', popular: '-sold', name: 'name' };

const listHandler = (isAdmin) => asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page) || 1);
  const limit = Math.min(60, Math.max(1, parseInt(req.query.limit) || 12));
  const filter = await buildFilter(req.query, isAdmin);
  const [items, total] = await Promise.all([
    Product.find(filter).populate('category', 'name slug').sort(SORTS[req.query.sort] || '-createdAt').skip((page - 1) * limit).limit(limit),
    Product.countDocuments(filter),
  ]);
  paginated(res, items, page, limit, total);
});
exports.list = listHandler(false);
exports.adminList = listHandler(true);

exports.get = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const p = await Product.findOne(mongoose.isValidObjectId(id) ? { $or: [{ _id: id }, { slug: id }] } : { slug: id }).populate('category', 'name slug');
  if (!p || (!p.isActive && !req.admin)) throw httpError(404, 'Product not found');
  ok(res, p);
});
exports.related = asyncHandler(async (req, res) => {
  const p = await Product.findById(req.params.id);
  if (!p) throw httpError(404, 'Product not found');
  ok(res, await Product.find({ category: p.category, _id: { $ne: p._id }, isActive: true }).limit(4).populate('category', 'name slug'));
});
exports.byIds = asyncHandler(async (req, res) => {
  const ids = String(req.query.ids || '').split(',').filter(mongoose.isValidObjectId).slice(0, 12);
  ok(res, await Product.find({ _id: { $in: ids }, isActive: true }).populate('category', 'name slug'));
});

exports.create = asyncHandler(async (req, res) => {
  const data = parseBody(req.body);
  if (!(await Category.exists({ _id: data.category }))) throw httpError(400, 'Invalid category');
  data.images = [];
  for (const f of req.files || []) data.images.push(await uploadImage(f, 'chocodelight/products'));
  const p = new Product(data);
  await p.save();
  ok(res, p, 'Product created', 201);
});
exports.update = asyncHandler(async (req, res) => {
  const p = await Product.findById(req.params.id);
  if (!p) throw httpError(404, 'Product not found');
  Object.assign(p, parseBody(req.body));
  if (req.body.existingImages !== undefined) {
    const keep = toJSON(req.body.existingImages, []);
    const removed = p.images.filter((i) => !keep.includes(i.url));
    for (const r of removed) await deleteImage(r);
    p.images = p.images.filter((i) => keep.includes(i.url));
  }
  for (const f of req.files || []) p.images.push(await uploadImage(f, 'chocodelight/products'));
  if (!p.images.length) throw httpError(400, 'At least one product image is required');
  await p.save();
  ok(res, p, 'Product updated');
});
exports.updateStock = asyncHandler(async (req, res) => {
  const stock = Number(req.body.stock);
  if (!Number.isInteger(stock) || stock < 0) throw httpError(400, 'Stock must be a whole number 0 or more');
  const p = await Product.findByIdAndUpdate(req.params.id, { stock }, { new: true });
  if (!p) throw httpError(404, 'Product not found');
  ok(res, p, 'Stock updated');
});
exports.remove = asyncHandler(async (req, res) => {
  const p = await Product.findByIdAndDelete(req.params.id);
  if (!p) throw httpError(404, 'Product not found');
  for (const i of p.images) await deleteImage(i);
  ok(res, null, 'Product deleted');
});
