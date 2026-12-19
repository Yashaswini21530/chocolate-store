const r = require('express').Router();
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { protect, optionalAuth, adminProtect, allow } = require('../middleware/auth');
const c = require('../controllers/orderController');
const orderV = [
  body('items').isArray({ min: 1 }).withMessage('Cart is empty'),
  body('paymentMethod').isIn(['razorpay', 'cod']).withMessage('Invalid payment method'),
  body('shippingAddress.fullName').trim().notEmpty().withMessage('Full name required'),
  body('shippingAddress.phone').trim().matches(/^[0-9+\- ]{10,15}$/).withMessage('Valid phone required'),
  body('shippingAddress.line1').trim().notEmpty().withMessage('Address required'),
  body('shippingAddress.city').trim().notEmpty().withMessage('City required'),
  body('shippingAddress.state').trim().notEmpty().withMessage('State required'),
  body('shippingAddress.pincode').trim().matches(/^[0-9]{5,8}$/).withMessage('Valid pincode required'),
];
r.post('/preview', optionalAuth, c.preview);
// admin (before :id routes)
r.get('/admin/all', adminProtect, allow('orders'), c.adminList);
r.get('/admin/:id', adminProtect, allow('orders'), c.adminGet);
r.put('/admin/:id/status', adminProtect, allow('orders'), c.updateStatus);
r.post('/admin/:id/refund', adminProtect, allow('orders'), c.refund);
// customer
r.post('/', protect, orderV, validate, c.create);
r.get('/', protect, c.myOrders);
r.get('/track/:orderNumber', protect, c.track);
r.get('/:id', protect, c.myOrder);
r.put('/:id/cancel', protect, c.cancelMine);
module.exports = r;
