// Usage: npm run seed   (WARNING: clears categories, products, coupons, banners, reviews first)
require('dotenv').config();
const mongoose = require('mongoose');
const Category = require('../models/Category');
const Product = require('../models/Product');
const Coupon = require('../models/Coupon');
const Banner = require('../models/Banner');
const Admin = require('../models/Admin');
const User = require('../models/User');
const Review = require('../models/Review');

const IMG = [
  'photo-1511381939415-e44015466834', 'photo-1481391319762-47dff72954d9', 'photo-1549007994-cb92caebd54b',
  'photo-1606312619070-d48b4c652a52', 'photo-1582176604856-e824b4736522', 'photo-1548907040-4baa42d10919',
].map((id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=800&q=70`);

const categories = [
  ['Dark Chocolate', 'Rich, intense cocoa for true chocolate lovers.'],
  ['Milk Chocolate', 'Creamy, smooth and irresistibly sweet.'],
  ['White Chocolate', 'Buttery, vanilla-kissed white chocolate.'],
  ['Handmade Chocolates', 'Small-batch chocolates crafted by hand.'],
  ['Chocolate Truffles', 'Silky ganache centres in a cocoa shell.'],
  ['Chocolate Bars', 'Classic bars for every mood.'],
  ['Chocolate Gift Boxes', 'Beautifully packed boxes for gifting.'],
  ['Premium Imported Chocolates', 'Finest chocolates from around the world.'],
  ['Chocolate Hampers', 'Generous hampers for celebrations.'],
  ['Customized Chocolates', 'Personalised with names, photos and messages.'],
];
const ING = {
  'Dark Chocolate': ['Cocoa mass', 'Cocoa butter', 'Sugar', 'Vanilla extract'],
  'Milk Chocolate': ['Sugar', 'Cocoa butter', 'Whole milk powder', 'Cocoa mass', 'Soy lecithin'],
  'White Chocolate': ['Sugar', 'Cocoa butter', 'Milk powder', 'Vanilla'],
};
const DEF_ING = ['Cocoa mass', 'Cocoa butter', 'Sugar', 'Milk powder', 'Almonds', 'Soy lecithin'];
const NUT = { calories: '540 kcal', fat: '32 g', sugar: '46 g', protein: '7 g', carbs: '55 g' };
// [name, category, price, discount, weight, stock, collections, flags(F=featured,B=bestseller,N=new)]
const P = [
  ['Midnight 85% Dark Bar', 'Dark Chocolate', 349, 299, 100, 60, [], 'FB'],
  ['Single Origin 70% Dark', 'Dark Chocolate', 399, 0, 100, 45, [], 'N'],
  ['Dark Sea Salt Crunch', 'Dark Chocolate', 379, 329, 120, 40, ['festival'], 'B'],
  ['Classic Milk Silk', 'Milk Chocolate', 249, 0, 100, 80, ['birthday'], 'FB'],
  ['Hazelnut Milk Delight', 'Milk Chocolate', 299, 259, 120, 55, ['birthday'], 'N'],
  ['Caramel Milk Bliss', 'Milk Chocolate', 279, 0, 100, 70, [], 'B'],
  ['Vanilla Cloud White', 'White Chocolate', 269, 0, 100, 50, ['valentine'], 'F'],
  ['Strawberry White Crisp', 'White Chocolate', 319, 279, 110, 35, ['valentine'], 'N'],
  ['Artisan Almond Cluster', 'Handmade Chocolates', 549, 499, 200, 30, ['festival'], 'FB'],
  ['Handmade Praline Collection', 'Handmade Chocolates', 699, 0, 250, 25, ['anniversary'], 'F'],
  ['Orange Peel Dark Bites', 'Handmade Chocolates', 459, 0, 180, 40, [], 'N'],
  ['Classic Cocoa Truffles (12 pcs)', 'Chocolate Truffles', 599, 549, 180, 45, ['valentine', 'anniversary'], 'FB'],
  ['Espresso Truffles (9 pcs)', 'Chocolate Truffles', 499, 0, 135, 38, [], 'N'],
  ['Salted Caramel Truffles', 'Chocolate Truffles', 549, 0, 150, 42, ['birthday'], 'B'],
  ['Crunchy Nut Bar', 'Chocolate Bars', 199, 0, 80, 100, [], 'B'],
  ['Roasted Almond Bar', 'Chocolate Bars', 229, 199, 90, 90, [], 'N'],
  ['Love Box (16 pcs)', 'Chocolate Gift Boxes', 899, 799, 300, 28, ['valentine', 'anniversary'], 'FB'],
  ['Celebration Gift Box', 'Chocolate Gift Boxes', 749, 0, 260, 32, ['birthday', 'festival'], 'F'],
  ['Swiss Premium Assortment', 'Premium Imported Chocolates', 1499, 1299, 300, 20, ['anniversary'], 'FN'],
  ['Belgian Dark Pralines', 'Premium Imported Chocolates', 1299, 0, 250, 18, [], 'B'],
  ['Festive Delight Hamper', 'Chocolate Hampers', 1999, 1799, 800, 15, ['festival', 'corporate'], 'FB'],
  ['Corporate Gifting Hamper', 'Chocolate Hampers', 2499, 0, 1000, 20, ['corporate'], 'N'],
  ['Name Print Chocolate Bar', 'Customized Chocolates', 449, 0, 120, 60, ['birthday', 'anniversary'], 'F'],
  ['Photo Message Chocolate Box', 'Customized Chocolates', 999, 899, 300, 25, ['corporate', 'valentine'], 'N'],
];

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  await Promise.all([Category.deleteMany(), Product.deleteMany(), Coupon.deleteMany(), Banner.deleteMany(), Review.deleteMany()]);
  const cats = {};
  for (const [name, description] of categories) cats[name] = await Category.create({ name, description, image: { url: IMG[Math.floor(Math.random() * IMG.length)] } });

  const products = [];
  for (let i = 0; i < P.length; i++) {
    const [name, cat, price, discountPrice, weight, stock, collections, flags] = P[i];
    const weightOptions = weight >= 100 && weight <= 300 ? [{ grams: weight, price: discountPrice || price }, { grams: weight * 2, price: Math.round((discountPrice || price) * 1.85) }] : [];
    products.push(await new Product({
      name, category: cats[cat]._id, price, discountPrice, weight, stock, collections, weightOptions,
      description: `${name} is a luxurious treat from our ${cat.toLowerCase()} range, made with carefully sourced cocoa and finished by our chocolatiers. Perfect for gifting or a moment of well-deserved indulgence.`,
      images: [IMG[i % IMG.length], IMG[(i + 1) % IMG.length], IMG[(i + 2) % IMG.length]].map((url) => ({ url })),
      ingredients: ING[cat] || DEF_ING, nutrition: NUT,
      allergens: ['Contains milk', 'Contains soy', 'May contain nuts'],
      isFeatured: flags.includes('F'), isBestSeller: flags.includes('B'), isNewArrival: flags.includes('N'),
      metaTitle: `${name} | ChocoDelight`, metaDescription: `Buy ${name} online. Premium ${cat.toLowerCase()} delivered fresh across India.`,
    }).save());
  }

  const demo = (await User.findOne({ email: 'demo@chocodelight.com' })) || (await User.create({ name: 'Demo Customer', email: 'demo@chocodelight.com', password: 'Demo@12345', phone: '9876543210' }));
  const texts = [[5, 'Absolutely divine', 'The truffles melted in my mouth. Will order again!'], [5, 'Perfect gift', 'Packaging was gorgeous and my wife loved it.'], [4, 'Rich and smooth', 'Great dark chocolate, not too bitter.']];
  for (let i = 0; i < 3; i++) { await Review.create({ user: demo._id, product: products[[11, 16, 0][i]]._id, rating: texts[i][0], title: texts[i][1], comment: texts[i][2] }); await Review.calcRatings(products[[11, 16, 0][i]]._id); }

  await Coupon.create([
    { code: 'WELCOME10', description: '10% off your order', type: 'percentage', value: 10, maxDiscount: 200, minOrderAmount: 299, perUserLimit: 1 },
    { code: 'FLAT100', description: '₹100 off on orders above ₹999', type: 'fixed', value: 100, minOrderAmount: 999, perUserLimit: 5 },
    { code: 'LOVE20', description: 'Valentine special 20% off', type: 'percentage', value: 20, maxDiscount: 500, minOrderAmount: 799, perUserLimit: 2 },
  ]);
  await Banner.create([
    { title: 'Valentine\'s Special – Up to 20% OFF', subtitle: 'Use code LOVE20 on gift boxes & truffles', link: '/shop?collection=valentine', buttonText: 'Shop Valentine', position: 'home-top', order: 1, image: { url: IMG[0] } },
    { title: 'Corporate Gifting', subtitle: 'Premium hampers for your team & clients', link: '/shop?collection=corporate', buttonText: 'Explore', position: 'home-middle', order: 2, image: { url: IMG[3] } },
  ]);

  const adminEmail = (process.env.ADMIN_SEED_EMAIL || 'admin@chocodelight.com').toLowerCase();
  if (!(await Admin.findOne({ email: adminEmail }))) await Admin.create({ name: process.env.ADMIN_NAME || 'Super Admin', email: adminEmail, password: process.env.ADMIN_SEED_PASSWORD || 'Admin@12345', role: 'super_admin' });

  console.log(`Seeded ${Object.keys(cats).length} categories, ${products.length} products, 3 coupons, 2 banners.`);
  console.log(`Admin login: ${adminEmail} / ${process.env.ADMIN_SEED_PASSWORD || 'Admin@12345'}`);
  console.log('Demo customer: demo@chocodelight.com / Demo@12345');
  await mongoose.disconnect();
})().catch((e) => { console.error(e); process.exit(1); });
