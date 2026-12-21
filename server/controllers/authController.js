import jwt from 'jsonwebtoken';
import Admin from '../models/Admin.js';
import { env } from '../config/env.js';
import { AUTH_COOKIE } from '../middleware/auth.js';
import { AppError } from '../utils/AppError.js';

const MAX_ATTEMPTS = 5;
const LOCK_MS = 15 * 60 * 1000;

function cookieOptions() {
  return {
    httpOnly: true,
    secure: env.isProd,
    sameSite: 'strict',
    path: '/api',
    maxAge: 24 * 60 * 60 * 1000,
  };
}

export async function login(req, res) {
  const { email, password } = req.body;
  const admin = await Admin.findOne({ email }).select('+password +loginAttempts +lockUntil');
  const invalid = new AppError('Incorrect email or password', 401);
  if (!admin) throw invalid;
  if (admin.isLocked()) throw new AppError('Too many failed attempts. Try again in 15 minutes.', 423);

  const ok = await admin.comparePassword(password);
  if (!ok) {
    admin.loginAttempts += 1;
    if (admin.loginAttempts >= MAX_ATTEMPTS) {
      admin.lockUntil = new Date(Date.now() + LOCK_MS);
      admin.loginAttempts = 0;
    }
    await admin.save({ validateModifiedOnly: true });
    throw invalid;
  }

  admin.loginAttempts = 0;
  admin.lockUntil = undefined;
  admin.lastLoginAt = new Date();
  await admin.save({ validateModifiedOnly: true });

  const token = jwt.sign({ sub: admin.id, role: admin.role }, env.jwtSecret, { expiresIn: env.jwtExpiresIn });
  res.cookie(AUTH_COOKIE, token, cookieOptions());
  res.json({ success: true, admin: admin.toJSON() });
}

export function logout(_req, res) {
  res.clearCookie(AUTH_COOKIE, { ...cookieOptions(), maxAge: undefined });
  res.json({ success: true });
}

export function me(req, res) {
  res.json({ success: true, admin: req.admin.toJSON() });
}

export async function changePassword(req, res) {
  const admin = await Admin.findById(req.admin.id).select('+password');
  if (!(await admin.comparePassword(req.body.currentPassword))) {
    throw new AppError('Current password is incorrect', 400, { currentPassword: 'Current password is incorrect' });
  }
  admin.password = req.body.newPassword;
  await admin.save();
  res.json({ success: true, message: 'Password updated' });
}
