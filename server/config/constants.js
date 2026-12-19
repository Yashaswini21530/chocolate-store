require('dotenv').config();
module.exports = {
  ROLES: ['super_admin', 'product_manager', 'order_manager', 'marketing_manager'],
  ROLE_PERMISSIONS: {
    super_admin: ['*'],
    product_manager: ['dashboard', 'products', 'categories'],
    order_manager: ['dashboard', 'orders', 'customers'],
    marketing_manager: ['dashboard', 'coupons', 'banners', 'newsletter'],
  },
  ALL_PERMISSIONS: ['dashboard', 'products', 'categories', 'orders', 'customers', 'coupons', 'banners', 'newsletter', 'admins'],
  ORDER_STATUSES: ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'],
  DELIVERY_CHARGE: Number(process.env.DELIVERY_CHARGE) || 60,
  FREE_DELIVERY_ABOVE: Number(process.env.FREE_DELIVERY_ABOVE) || 999,
  LOW_STOCK_THRESHOLD: Number(process.env.LOW_STOCK_THRESHOLD) || 10,
};
