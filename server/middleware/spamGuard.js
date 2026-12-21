import { AppError } from '../utils/AppError.js';

// Lightweight spam protection for public forms:
// 1. Honeypot field "website" must be empty (hidden from humans).
// 2. Form must not be submitted faster than a human could fill it.
const MIN_FILL_MS = 2500;

export function spamGuard(req, _res, next) {
  const { website, formStartedAt } = req.body || {};
  if (website) {
    // Pretend success so bots get no signal.
    return next(new AppError('Submission received', 202));
  }
  const started = Number(formStartedAt);
  if (started && Date.now() - started < MIN_FILL_MS) {
    return next(new AppError('That was quick! Please take a moment and try again.', 429));
  }
  delete req.body.website;
  delete req.body.formStartedAt;
  return next();
}
