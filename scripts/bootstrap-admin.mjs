import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { Admin } from '../apps/api/dist/models.js';

function requireValue(condition, message) {
  if (!condition) {
    console.error(message);
    process.exit(1);
  }
}

const uri = process.env.MONGODB_URI;
const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD;
const target = process.env.ADMIN_BOOTSTRAP_TARGET;

requireValue(process.env.ADMIN_BOOTSTRAP_CONFIRM === 'YES', 'Set ADMIN_BOOTSTRAP_CONFIRM=YES for this one-time action.');
requireValue(target === 'staging' || target === 'production', 'Set ADMIN_BOOTSTRAP_TARGET to staging or production.');
requireValue(Boolean(uri), 'MONGODB_URI is required.');
requireValue(Boolean(email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 254), 'ADMIN_EMAIL must be a valid email address.');
requireValue(Boolean(password && password.length >= 16), 'ADMIN_PASSWORD must contain at least 16 characters.');

let connected = false;
try {
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10_000 });
  connected = true;
  await Admin.init();
  if (await Admin.exists({})) throw new Error('An administrator already exists; refusing to modify accounts');
  await Admin.create({ email, passwordHash: await bcrypt.hash(password, 12) });
  console.log(`One-time administrator bootstrap completed for ${target}.`);
} catch (error) {
  console.error(error instanceof Error && error.message.includes('administrator already exists')
    ? 'An administrator already exists; no account was changed.'
    : 'Administrator bootstrap failed. Check the database service and try again.');
  process.exitCode = 1;
} finally {
  if (connected) await mongoose.disconnect();
}
