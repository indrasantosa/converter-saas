import { Router } from 'express';
import { authMiddleware } from './middleware/auth';
import { rateLimitMiddleware } from './middleware/rateLimit';
import {
  convertImageHandler,
  convertAudioHandler,
  convertVideoHandler,
} from './controllers/convert';
import { getJobHandler, listJobsHandler } from './controllers/jobs';

const router = Router();

// Health check (no auth required)
router.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
  });
});

// Apply auth and rate limiting to all other routes
router.use(rateLimitMiddleware);
router.use(authMiddleware);

// Conversion endpoints
router.post('/convert/image', convertImageHandler);
router.post('/convert/audio', convertAudioHandler);
router.post('/convert/video', convertVideoHandler);

// Job management
router.get('/jobs/:jobId', getJobHandler);
router.get('/jobs', listJobsHandler);

export default router;
