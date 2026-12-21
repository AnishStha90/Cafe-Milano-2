import rateLimit from 'express-rate-limit';

const base = {
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests. Please try again later.' },
};

export const apiLimiter = rateLimit({ ...base, windowMs: 15 * 60 * 1000, limit: 600 });
export const formLimiter = rateLimit({ ...base, windowMs: 15 * 60 * 1000, limit: 8 });
export const loginLimiter = rateLimit({ ...base, windowMs: 15 * 60 * 1000, limit: 10 });
