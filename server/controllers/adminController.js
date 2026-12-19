const Admin = require('../models/Admin');
const User = require('../models/User');
const Order = require('../models/Order');
const asyncHandler = require('../utils/asyncHandler');
const httpError = require('../utils/httpError');
const generateToken = require('../utils/generateToken');
const { ok, paginated } = require('../utils/response');
const { getPermissions } = require('../middleware/auth');
const { ALL_PERMISSIONS } = require('../config/constants');

const esc = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const adminData = (a) => ({ _id: a._id, name: a.name, email: a.email, role: a.role, isActive: a.isActive, extraPermissions: a.permissions, permissions: getPermissions(a), createdAt: a.createdAt });

exports.login = asyncHandler(async (req, res) => {
  const a = await Admin.findOne({ email: req.body.email.toLowerCase() }).select('+password');
  if (!a || !(await a.matchPassword(req.body.password))) throw httpError(401, 'Invalid admin credentials');
  if (!a.isActive) throw httpError(403, 'This admin account is disabled');
  ok(res, { admin: adminData(a), token: generateToken(a._id, 'admin') }, 'Login successful');
});
exports.me = asyncHandler(async (req, res) => ok(res, adminData(req.admin)));

exports.listAdmins = asyncHandler(async (req, res) => ok(res, (await Admin.find().sort('createdAt')).map(adminData)));
exports.createAdmin = asyncHandler(async (req, res) => {
  const { name, email, password, role, permissions } = req.body;
  const a = await Admin.create({ name, email, password, role, permissions: (permissions || []).filter((p) => ALL_PERMISSIONS.includes(p)), createdBy: req.admin._id });
  ok(res, adminData(a), 'Admin created', 201);
});
exports.updateAdmin = asyncHandler(async (req, res) => {
  const a = await Admin.findById(req.params.id).select('+password');
  if (!a) throw httpError(404, 'Admin not found');
  const { name, role, permissions, isActive, password } = req.body;
  if (String(a._id) === String(req.admin._id) && (role && role !== a.role || isActive === false)) throw httpError(400, 'You cannot change your own role or disable yourself');
  if (name) a.name = name;
  if (role) a.role = role;
  if (Array.isArray(permissions)) a.permissions = permissions.filter((p) => ALL_PERMISSIONS.includes(p));
  if (isActive !== undefined) a.isActive = isActive;
  if (password) a.password = password;
  await a.save();
  ok(res, adminData(a), 'Admin updated');
});
exports.deleteAdmin = asyncHandler(async (req, res) => {
  if (req.params.id === String(req.admin._id)) throw httpError(400, 'You cannot delete yourself');
  const a = await Admin.findByIdAndDelete(req.params.id);
  if (!a) throw httpError(404, 'Admin not found');
  ok(res, null, 'Admin deleted');
});

exports.listCustomers = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page) || 1), limit = 15;
  const f = {};
  if (req.query.search) { const r = new RegExp(esc(req.query.search), 'i'); f.$or = [{ name: r }, { email: r }, { phone: r }]; }
  if (req.query.status) f.isActive = req.query.status === 'active';
  const [items, total] = await Promise.all([User.find(f).sort('-createdAt').skip((page - 1) * limit).limit(limit).lean(), User.countDocuments(f)]);
  const stats = await Order.aggregate([{ $match: { user: { $in: items.map((u) => u._id) } } }, { $group: { _id: '$user', orders: { $sum: 1 }, spent: { $sum: { $cond: [{ $eq: ['$paymentStatus', 'paid'] }, '$total', 0] } } } }]);
  const m = Object.fromEntries(stats.map((s) => [String(s._id), s]));
  paginated(res, items.map((u) => ({ ...u, orders: (m[String(u._id)] || {}).orders || 0, spent: (m[String(u._id)] || {}).spent || 0 })), page, limit, total);
});
exports.getCustomer = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw httpError(404, 'Customer not found');
  ok(res, { user, orders: await Order.find({ user: user._id }).sort('-createdAt') });
});
exports.toggleCustomer = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw httpError(404, 'Customer not found');
  user.isActive = !user.isActive;
  await user.save();
  ok(res, user, user.isActive ? 'Customer activated' : 'Customer deactivated');
});
