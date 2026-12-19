const Category = require('../models/Category');
const Product = require('../models/Product');
const asyncHandler = require('../utils/asyncHandler');
const httpError = require('../utils/httpError');
const { ok } = require('../utils/response');
const { uploadImage, deleteImage } = require('../utils/imageUpload');

exports.list = asyncHandler(async (req, res) => {
  const filter = req.query.all === 'true' && req.admin ? {} : { isActive: true };
  const cats = await Category.find(filter).sort('name').lean();
  const counts = await Product.aggregate([{ $match: { isActive: true } }, { $group: { _id: '$category', n: { $sum: 1 } } }]);
  const m = Object.fromEntries(counts.map((c) => [String(c._id), c.n]));
  ok(res, cats.map((c) => ({ ...c, productCount: m[String(c._id)] || 0 })));
});
exports.create = asyncHandler(async (req, res) => {
  const data = { name: req.body.name, description: req.body.description };
  if (req.file) data.image = await uploadImage(req.file, 'chocodelight/categories');
  ok(res, await Category.create(data), 'Category created', 201);
});
exports.update = asyncHandler(async (req, res) => {
  const c = await Category.findById(req.params.id);
  if (!c) throw httpError(404, 'Category not found');
  if (req.body.name) c.name = req.body.name;
  if (req.body.description !== undefined) c.description = req.body.description;
  if (req.body.isActive !== undefined) c.isActive = req.body.isActive === true || req.body.isActive === 'true';
  if (req.file) { await deleteImage(c.image); c.image = await uploadImage(req.file, 'chocodelight/categories'); }
  await c.save();
  ok(res, c, 'Category updated');
});
exports.remove = asyncHandler(async (req, res) => {
  if (await Product.exists({ category: req.params.id })) throw httpError(400, 'Cannot delete: category has products');
  const c = await Category.findByIdAndDelete(req.params.id);
  if (!c) throw httpError(404, 'Category not found');
  await deleteImage(c.image);
  ok(res, null, 'Category deleted');
});
