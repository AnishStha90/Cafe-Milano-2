import mongoose from 'mongoose';
import { AppError } from '../utils/AppError.js';

// Fail fast with 503 when MongoDB is not connected, instead of letting
// queries buffer. The frontend shows skeletons rather than stale or
// made-up content when it receives this.
export function requireDb(_req, _res, next) {
  if (mongoose.connection.readyState !== 1) {
    return next(new AppError('The service is temporarily unavailable. Please try again shortly.', 503));
  }
  return next();
}
