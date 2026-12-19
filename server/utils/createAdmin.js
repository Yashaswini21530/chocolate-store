// Usage: npm run create-admin            (uses ADMIN_* values from .env)
//        node utils/createAdmin.js "Name" email@x.com Password123 super_admin
require('dotenv').config();
const mongoose = require('mongoose');
const Admin = require('../models/Admin');
const { ROLES } = require('../config/constants');

(async () => {
  const [name, email, password, role] = process.argv.slice(2);
  const data = {
    name: name || process.env.ADMIN_NAME || 'Super Admin',
    email: email || process.env.ADMIN_SEED_EMAIL || 'admin@chocodelight.com',
    password: password || process.env.ADMIN_SEED_PASSWORD || 'Admin@12345',
    role: role || 'super_admin',
  };
  if (!ROLES.includes(data.role)) { console.error('Role must be one of:', ROLES.join(', ')); process.exit(1); }
  await mongoose.connect(process.env.MONGO_URI);
  if (await Admin.findOne({ email: data.email.toLowerCase() })) console.log('Admin already exists:', data.email);
  else { await Admin.create(data); console.log(`Admin created: ${data.email} / ${data.password} (${data.role})`); }
  await mongoose.disconnect();
})().catch((e) => { console.error(e.message); process.exit(1); });
