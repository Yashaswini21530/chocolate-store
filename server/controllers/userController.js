const User = require('../models/User');
const Address = require('../models/Address');
const asyncHandler = require('../utils/asyncHandler');
const httpError = require('../utils/httpError');
const { ok } = require('../utils/response');

exports.updateProfile = asyncHandler(async (req, res) => {
  const u = req.user;
  if (req.body.name) u.name = req.body.name;
  if (req.body.phone !== undefined) u.phone = req.body.phone;
  await u.save();
  ok(res, { _id: u._id, name: u.name, email: u.email, phone: u.phone }, 'Profile updated');
});
exports.getAddresses = asyncHandler(async (req, res) => ok(res, await Address.find({ user: req.user._id }).sort('-isDefault -createdAt')));
exports.addAddress = asyncHandler(async (req, res) => {
  const { label, fullName, phone, line1, line2, city, state, pincode, isDefault } = req.body;
  const count = await Address.countDocuments({ user: req.user._id });
  if (count >= 10) throw httpError(400, 'You can save up to 10 addresses');
  if (isDefault || count === 0) await Address.updateMany({ user: req.user._id }, { isDefault: false });
  const a = await Address.create({ user: req.user._id, label, fullName, phone, line1, line2, city, state, pincode, isDefault: !!isDefault || count === 0 });
  ok(res, a, 'Address saved', 201);
});
exports.updateAddress = asyncHandler(async (req, res) => {
  const a = await Address.findOne({ _id: req.params.id, user: req.user._id });
  if (!a) throw httpError(404, 'Address not found');
  ['label', 'fullName', 'phone', 'line1', 'line2', 'city', 'state', 'pincode'].forEach((k) => { if (req.body[k] !== undefined) a[k] = req.body[k]; });
  if (req.body.isDefault) { await Address.updateMany({ user: req.user._id }, { isDefault: false }); a.isDefault = true; }
  await a.save();
  ok(res, a, 'Address updated');
});
exports.deleteAddress = asyncHandler(async (req, res) => {
  const a = await Address.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!a) throw httpError(404, 'Address not found');
  ok(res, null, 'Address deleted');
});
