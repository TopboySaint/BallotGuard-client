require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Admin = require('../models/Admin');

async function run() {
  const { URI, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  if (!URI) {
    console.error('Missing URI in .env');
    process.exit(1);
  }
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
    console.error('Missing ADMIN_EMAIL or ADMIN_PASSWORD in .env');
    process.exit(1);
  }

  await mongoose.connect(URI);

  try {
    const hash = await bcrypt.hash(ADMIN_PASSWORD, 12);
    const email = ADMIN_EMAIL.toLowerCase().trim();
    const admin = await Admin.findOneAndUpdate(
      { email },
      { email, password: hash, role: 'admin' },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    console.log('Admin seeded:', admin.email);
  } catch (err) {
    console.error('Seeding failed:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
}

run();
