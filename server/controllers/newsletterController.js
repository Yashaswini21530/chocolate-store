const Newsletter = require('../models/Newsletter');
const asyncHandler = require('../utils/asyncHandler');
const { ok } = require('../utils/response');
const email = require('../utils/email');

exports.subscribe = asyncHandler(async (req, res) => {
  const e = req.body.email.toLowerCase();
  const existing = await Newsletter.findOne({ email: e });
  if (existing && existing.isActive) return ok(res, null, 'You are already subscribed');
  if (existing) { existing.isActive = true; await existing.save(); } else await Newsletter.create({ email: e });
  email.sendEmail({ to: e, subject: 'Welcome to the ChocoDelight newsletter', html: email.newsletterHtml() });
  ok(res, null, 'Subscribed successfully! 🍫', 201);
});
exports.list = asyncHandler(async (req, res) => ok(res, await Newsletter.find().sort('-createdAt')));
exports.remove = asyncHandler(async (req, res) => { await Newsletter.findByIdAndDelete(req.params.id); ok(res, null, 'Subscriber removed'); });
exports.contact = asyncHandler(async (req, res) => {
  const { name, email: mail, message } = req.body;
  console.log(`[contact] ${name} <${mail}>: ${message}`);
  if (process.env.ADMIN_EMAIL) await email.sendEmail({ to: process.env.ADMIN_EMAIL, subject: `Contact form: ${name}`, html: email.contactHtml(req.body) });
  ok(res, null, 'Thanks! We will get back to you shortly.');
});
