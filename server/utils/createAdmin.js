import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import Admin from '../models/Admin.js';

// Usage: ADMIN_EMAIL=... ADMIN_PASSWORD=... npm run create-admin
async function run() {
  const { ADMIN_EMAIL: email, ADMIN_PASSWORD: password, ADMIN_NAME: name = 'Cafe Milano Admin' } = process.env;
  if (!email || !password) {
    console.error('Set ADMIN_EMAIL and ADMIN_PASSWORD (at least 10 characters) in server/.env or the environment.');
    process.exit(1);
  }
  if (password.length < 10) {
    console.error('ADMIN_PASSWORD must be at least 10 characters.');
    process.exit(1);
  }
  await connectDB();
  const existing = await Admin.findOne({ email: email.toLowerCase() }).select('+password');
  if (existing) {
    existing.password = password;
    existing.name = name;
    await existing.save();
    console.log(`Updated password for ${email}`);
  } else {
    await Admin.create({ email, password, name, role: 'admin' });
    console.log(`Created admin ${email}`);
  }
  await mongoose.connection.close();
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
