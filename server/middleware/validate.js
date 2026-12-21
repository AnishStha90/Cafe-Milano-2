import { validationResult } from 'express-validator';
import { AppError } from '../utils/AppError.js';

// Runs an array of express-validator chains and returns field errors in a
// consistent shape: { field: message }.
export const validate = (chains) => async (req, _res, next) => {
  for (const chain of chains) {
    await chain.run(req);
  }
  const result = validationResult(req);
  if (result.isEmpty()) return next();
  const details = {};
  for (const err of result.array()) {
    if (err.type === 'field' && !details[err.path]) details[err.path] = err.msg;
  }
  return next(new AppError('Please check the highlighted fields', 422, details));
};
