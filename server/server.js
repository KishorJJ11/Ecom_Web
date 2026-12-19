const dns = require('node:dns');
const path = require('path');

dns.setDefaultResultOrder('ipv4first');
require('dotenv').config({ path: path.resolve(__dirname, './.env') });

const bcrypt = require('bcryptjs');
const app = require('./app');
const connectDB = require('./config/db');
const User = require('./models/User');

const ensureAdminAccount = async () => {
  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;
  const adminUsername = process.env.ADMIN_USERNAME || 'admin';

  if (!adminEmail || !adminPassword) {
    console.log('Admin seeding skipped (set ADMIN_EMAIL and ADMIN_PASSWORD in .env to enable).');
    return;
  }

  const normalizedEmail = adminEmail.trim().toLowerCase();
  const existing = await User.findOne({ $or: [{ email: normalizedEmail }, { username: adminUsername }] }).select('+password');

  if (!existing) {
    const hashedPassword = await bcrypt.hash(adminPassword, 10);
    await User.create({
      username: adminUsername,
      email: normalizedEmail,
      password: hashedPassword,
      role: 'admin',
      phone: process.env.ADMIN_PHONE || '',
      address: process.env.ADMIN_ADDRESS || 'MethaKadai Head Office, Tamil Nadu.',
    });
    console.log(`Admin account created for ${normalizedEmail}`);
  } else if (existing.role !== 'admin') {
    existing.role = 'admin';
    await existing.save();
    console.log(`Updated role to admin for ${existing.email}`);
  }
};

const startServer = async () => {
  try {
    await connectDB();
    await ensureAdminAccount();

    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => {
      console.log(`MethaKadai server listening on port ${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  }
};

startServer();
