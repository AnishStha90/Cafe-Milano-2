// Express 5 forwards rejected promises automatically, but keeping a wrapper
// makes intent explicit and keeps controllers portable.
export const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
