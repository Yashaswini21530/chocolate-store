const Order = require('../models/Order');
const User = require('../models/User');
const Product = require('../models/Product');
const asyncHandler = require('../utils/asyncHandler');
const { ok } = require('../utils/response');
const { LOW_STOCK_THRESHOLD } = require('../config/constants');

exports.stats = asyncHandler(async (req, res) => {
  const revenueMatch = { paymentStatus: 'paid', status: { $ne: 'cancelled' } };
  const since12 = new Date(); since12.setMonth(since12.getMonth() - 11); since12.setDate(1); since12.setHours(0, 0, 0, 0);
  const since30 = new Date(Date.now() - 29 * 864e5); since30.setHours(0, 0, 0, 0);
  const [rev, totalOrders, totalCustomers, totalProducts, pending, delivered, lowStock, monthly, daily, best, recent, byStatus] = await Promise.all([
    Order.aggregate([{ $match: revenueMatch }, { $group: { _id: null, total: { $sum: '$total' } } }]),
    Order.countDocuments(), User.countDocuments(), Product.countDocuments(),
    Order.countDocuments({ status: 'pending' }), Order.countDocuments({ status: 'delivered' }),
    Product.find({ stock: { $lte: LOW_STOCK_THRESHOLD } }).select('name stock images').sort('stock').limit(10),
    Order.aggregate([{ $match: { ...revenueMatch, createdAt: { $gte: since12 } } }, { $group: { _id: { y: { $year: '$createdAt' }, m: { $month: '$createdAt' } }, revenue: { $sum: '$total' }, orders: { $sum: 1 } } }, { $sort: { '_id.y': 1, '_id.m': 1 } }]),
    Order.aggregate([{ $match: { ...revenueMatch, createdAt: { $gte: since30 } } }, { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, revenue: { $sum: '$total' } } }, { $sort: { _id: 1 } }]),
    Order.aggregate([{ $match: { status: { $ne: 'cancelled' } } }, { $unwind: '$items' }, { $group: { _id: '$items.product', name: { $first: '$items.name' }, image: { $first: '$items.image' }, sold: { $sum: '$items.quantity' }, revenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } } } }, { $sort: { sold: -1 } }, { $limit: 5 }]),
    Order.find().populate('user', 'name').sort('-createdAt').limit(6),
    Order.aggregate([{ $group: { _id: '$status', n: { $sum: 1 } } }]),
  ]);
  const MN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  ok(res, {
    totalRevenue: rev[0] ? rev[0].total : 0, totalOrders, totalCustomers, totalProducts, pendingOrders: pending, deliveredOrders: delivered,
    lowStock, bestSelling: best, recentOrders: recent,
    monthlyRevenue: monthly.map((m) => ({ label: `${MN[m._id.m - 1]} ${String(m._id.y).slice(2)}`, revenue: m.revenue, orders: m.orders })),
    dailySales: daily.map((d) => ({ label: d._id.slice(5), revenue: d.revenue })),
    statusBreakdown: byStatus.map((s) => ({ status: s._id, count: s.n })),
  });
});
