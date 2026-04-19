import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from './auth';

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const RATE_LIMIT_WINDOW = 60 * 1000; // 1 minute
const RATE_LIMIT_MAX = 100; // 100 requests per minute

const rateLimitStore = new Map<string, RateLimitEntry>();

export function rateLimitMiddleware(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const apiKey = req.apiKey || 'anonymous';
  const now = Date.now();

  let entry = rateLimitStore.get(apiKey);

  if (!entry || now > entry.resetAt) {
    entry = { count: 0, resetAt: now + RATE_LIMIT_WINDOW };
    rateLimitStore.set(apiKey, entry);
  }

  entry.count++;

  if (entry.count > RATE_LIMIT_MAX) {
    res.status(429).json({
      error: 'Too Many Requests',
      message: `Rate limit exceeded. Max ${RATE_LIMIT_MAX} requests per minute.`,
      statusCode: 429,
      retryAfter: Math.ceil((entry.resetAt - now) / 1000),
    });
    return;
  }

  res.setHeader('X-RateLimit-Limit', RATE_LIMIT_MAX.toString());
  res.setHeader('X-RateLimit-Remaining', (RATE_LIMIT_MAX - entry.count).toString());
  res.setHeader('X-RateLimit-Reset', entry.resetAt.toString());

  next();
}

// Cleanup old entries periodically
setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of rateLimitStore.entries()) {
    if (now > entry.resetAt) {
      rateLimitStore.delete(key);
    }
  }
}, RATE_LIMIT_WINDOW);
