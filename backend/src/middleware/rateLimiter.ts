import rateLimit from 'express-rate-limit';

export function createTutorApiLimiter() {
  return rateLimit({
    windowMs: 60 * 1000, // 1 minute
    max: 60, // 60 requests per minute per IP
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      error: 'RATE_LIMITED',
      message: 'Too many requests. Please wait a moment before trying again.',
    },
  });
}
