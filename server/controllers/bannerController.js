const Banner = require('../models/Banner');
const asyncHandler = require('../utils/asyncHandler');
const httpError = require('../utils/httpError');
const { ok } = require('../utils/response');
const { uploadImage, deleteImage } = require('../utils/imageUpload');

exports.listPublic = asyncHandler(async (req, res) => ok(res, await Banner.find({ isActive: true }).sort('order')));
exports.listAll = asyncHandler(async (req, res) => ok(res, await Banner.find().sort('order')));
const fields = ['title', 'subtitle', 'link', 'buttonText', 'position', 'order', 'isActive'];
exports.create = asyncHandler(async (req, res) => {
  const d = Object.fromEntries(fields.filter((k) => req.body[k] !== undefined).map((k) => [k, req.body[k]]));
  if (req.file) d.image = await uploadImage(req.file, 'chocodelight/banners');
  ok(res, await Banner.create(d), 'Banner created', 201);
});
exports.update = asyncHandler(async (req, res) => {
  const b = await Banner.findById(req.params.id);
  if (!b) throw httpError(404, 'Banner not found');
  fields.forEach((k) => { if (req.body[k] !== undefined) b[k] = k === 'isActive' ? req.body[k] === true || req.body[k] === 'true' : req.body[k]; });
  if (req.file) { await deleteImage(b.image); b.image = await uploadImage(req.file, 'chocodelight/banners'); }
  await b.save();
  ok(res, b, 'Banner updated');
});
exports.remove = asyncHandler(async (req, res) => {
  const b = await Banner.findByIdAndDelete(req.params.id);
  if (b) await deleteImage(b.image);
  ok(res, null, 'Banner deleted');
});
