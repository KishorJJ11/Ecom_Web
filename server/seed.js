const dns = require('node:dns');
const path = require('path');

dns.setDefaultResultOrder('ipv4first');
require('dotenv').config({ path: path.resolve(__dirname, './.env') });

const mongoose = require('mongoose');
const connectDB = require('./config/db');
const Product = require('./models/Product');
const seedProducts = require('./utils/seedData');

const seedDB = async () => {
  try {
    await connectDB();
    await Product.deleteMany({});
    await Product.insertMany(seedProducts);
    console.log(`Seeded ${seedProducts.length} MethaKadai products successfully.`);
  } catch (err) {
    console.error('Seeding failed:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
};

seedDB();
