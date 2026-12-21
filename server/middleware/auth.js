import jwt from 'jsonwebtoken';
import Admin from '../models/Admin.js';
import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

export const AUTH_COOKIE = 'cm_admin_token';

function extractToken(req) {
  const header = req.headers.authorization;
  if (header?.startsWith('Bearer ')) return header.slice(7);
  return req.cookies?.[AUTH_COOKIE];
}

export async function protect(req, _res, next) {
  const token = extractToken(req);
  if (!token) return next(new AppError('Authentication required', 401));
  try {
    const payload = jwt.verify(token, env.jwtSecret);
    const admin = await Admin.findById(payload.sub);
    if (!admin) return next(new AppError('Account no longer exists', 401));
    req.admin = admin;
    return next();
  } catch {
    return next(new AppError('Session expired or invalid. Please sign in again.', 401));
  }
}

export const authorize = (...roles) => (req, _res, next) => {
  if (!req.admin || !roles.includes(req.admin.role)) {
    return next(new AppError('You do not have permission to perform this action', 403));
  }
  return next();
};
