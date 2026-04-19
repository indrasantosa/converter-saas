import { Request, Response, NextFunction } from 'express';

const API_KEYS = (process.env.API_KEYS || 'dev-api-key,test-api-key').split(',');

export interface AuthenticatedRequest extends Request {
  apiKey?: string;
}

export function authMiddleware(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const apiKey = req.headers['x-api-key'] as string;

  if (!apiKey) {
    res.status(401).json({
      error: 'Unauthorized',
      message: 'API key is required. Provide it via X-API-Key header.',
      statusCode: 401,
    });
    return;
  }

  if (!API_KEYS.includes(apiKey)) {
    res.status(401).json({
      error: 'Unauthorized',
      message: 'Invalid API key.',
      statusCode: 401,
    });
    return;
  }

  req.apiKey = apiKey;
  next();
}

export function generateApiKey(): string {
  const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let key = '';
  for (let i = 0; i < 32; i++) {
    key += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return key;
}
