const r = require('express').Router();
const { protect, adminProtect, allow } = require('../middleware/auth');
const c = require('../controllers/paymentController');
r.post('/create-order', protect, c.createRazorpayOrder);
r.post('/verify', protect, c.verify);
r.get('/admin/all', adminProtect, allow('orders'), c.adminList);
module.exports = r;
