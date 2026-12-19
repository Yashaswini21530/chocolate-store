const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Admin = require('../models/Admin');
const asyncHandler = require('../utils/asyncHandler');
const httpError = require('../utils/httpError');
const { ROLE_PERMISSIONS } = require('../config/constants');

const getToken = (req) => {
  const h = req.headers.authorization;
  return h && h.startsWith('Bearer ') ? h.split(' ')[1] : null;
};
const decode = (token, type) => {
  let d;
  try { d = jwt.verify(token, process.env.JWT_SECRET); } catch { throw httpError(401, 'Session expired. Please login again'); }
  if (d.type !== type) throw httpError(401, 'Not authorized');
  return d;
};
exports.getPermissions = (admin) => [...(ROLE_PERMISSIONS[admin.role] || []), ...(admin.permissions || [])];

exports.protect = asyncHandler(async (req, res, next) => {
  const token = getToken(req);
  if (!token) throw httpError(401, 'Please login to continue');
  const d = decode(token, 'user');
  const user = await User.findById(d.id);
  if (!user) throw httpError(401, 'User no longer exists');
  if (!user.isActive) throw httpError(403, 'Your account has been deactivated');
  req.user = user;
  next();
});

exports.optionalAuth = asyncHandler(async (req, res, next) => {
  const token = getToken(req);
  if (token) {
    try {
      const d = jwt.verify(token, process.env.JWT_SECRET);
      if (d.type === 'user') { const u = await User.findById(d.id); if (u && u.isActive) req.user = u; }
    } catch { /* ignore */ }
  }
  next();
});

exports.adminProtect = asyncHandler(async (req, res, next) => {
  const token = getToken(req);
  if (!token) throw httpError(401, 'Admin login required');
  const d = decode(token, 'admin');
  const admin = await Admin.findById(d.id);
  if (!admin || !admin.isActive) throw httpError(401, 'Admin account not available');
  req.admin = admin;
  next();
});

exports.allow = (...perms) => (req, res, next) => {
  const mine = exports.getPermissions(req.admin);
  if (mine.includes('*') || perms.some((p) => mine.includes(p))) return next();
  next(httpError(403, 'You do not have permission to perform this action'));
};
exports.superAdminOnly = (req, res, next) =>
  req.admin.role === 'super_admin' ? next() : next(httpError(403, 'Only Super Admin can do this'));
