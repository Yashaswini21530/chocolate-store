const crypto = require('crypto');
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');
const httpError = require('../utils/httpError');
const generateToken = require('../utils/generateToken');
const { ok } = require('../utils/response');
const email = require('../utils/email');

const userData = (u) => ({ _id: u._id, name: u.name, email: u.email, phone: u.phone, createdAt: u.createdAt });

exports.register = asyncHandler(async (req, res) => {
  const { name, email: mail, password, phone } = req.body;
  if (await User.findOne({ email: mail.toLowerCase() })) throw httpError(400, 'An account with this email already exists');
  const user = await User.create({ name, email: mail, password, phone });
  email.sendEmail({ to: user.email, subject: 'Welcome to ChocoDelight 🍫', html: email.welcomeHtml(user.name) });
  ok(res, { user: userData(user), token: generateToken(user._id, 'user') }, 'Registration successful', 201);
});

exports.login = asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: req.body.email.toLowerCase() }).select('+password');
  if (!user || !(await user.matchPassword(req.body.password))) throw httpError(401, 'Invalid email or password');
  if (!user.isActive) throw httpError(403, 'Your account has been deactivated. Contact support.');
  ok(res, { user: userData(user), token: generateToken(user._id, 'user') }, 'Login successful');
});

exports.me = asyncHandler(async (req, res) => ok(res, userData(req.user)));

exports.forgotPassword = asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: req.body.email.toLowerCase() });
  if (user) {
    const raw = user.createResetToken();
    await user.save({ validateBeforeSave: false });
    const url = `${process.env.CLIENT_URL}/reset-password/${raw}`;
    if (!email.isEmailConfigured()) console.log('\n[DEV] Password reset link:', url, '\n');
    await email.sendEmail({ to: user.email, subject: 'Reset your ChocoDelight password', html: email.resetPasswordHtml(url) });
  }
  ok(res, null, 'If that email exists, a reset link has been sent');
});

exports.resetPassword = asyncHandler(async (req, res) => {
  const hashed = crypto.createHash('sha256').update(req.params.token).digest('hex');
  const user = await User.findOne({ resetPasswordToken: hashed, resetPasswordExpire: { $gt: Date.now() } });
  if (!user) throw httpError(400, 'Reset link is invalid or has expired');
  user.password = req.body.password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpire = undefined;
  await user.save();
  ok(res, { user: userData(user), token: generateToken(user._id, 'user') }, 'Password reset successful');
});

exports.changePassword = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select('+password');
  if (!(await user.matchPassword(req.body.currentPassword))) throw httpError(400, 'Current password is incorrect');
  user.password = req.body.newPassword;
  await user.save();
  ok(res, null, 'Password changed successfully');
});
