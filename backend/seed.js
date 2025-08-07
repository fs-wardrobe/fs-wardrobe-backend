<<<<<<< HEAD
import connectDB from './config/db.js';
=======
import connectDB from './config/connectDB.js';
>>>>>>> 4074dcf (Initial commit)
import dotenv from 'dotenv';
dotenv.config();

connectDB();

import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import mongoose from 'mongoose';
import Product from './models/Product.js';
import products from './data/Products.js';

console.log("Product:", Product);
console.log("🧪 Product type:", typeof Product);
console.log("🧪 Product keys:", Object.keys(Product));

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log("✅ __dirname:", __dirname);
console.log("✅ ENV file exists:", fs.existsSync(path.join(__dirname, '.env')));
console.log("🔍 MONGODB_URI from env:", process.env.MONGODB_URI);

const seedDB = async () => {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error("❌ MONGODB_URI not found in .env file. Please check path and filename.");
    }

    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log('✅ MongoDB connected.');

    await Product.deleteMany();
    console.log('🗑️ Old products deleted.');

    await Product.insertMany(products);
    console.log('✅ Products inserted successfully.');
  } catch (error) {
    console.error('❌ Error seeding database:', error.message);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 MongoDB disconnected.');
    console.log("🧪 process.env keys:", Object.keys(process.env));
  }
};

seedDB();
