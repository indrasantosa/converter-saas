import express from 'express';
import path from 'path';
import { ensureStorageDirs } from './utils/storage';
import routes from './api/routes';

// Initialize storage directories
ensureStorageDirs();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json({ limit: '500mb' }));
app.use(express.urlencoded({ extended: true, limit: '500mb' }));

// Serve static output files
app.use('/storage/output', express.static(path.join(process.env.STORAGE_PATH || './storage', 'output')));

// API routes
app.use('/api/v1', routes);

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    name: 'Converter SaaS Platform',
    version: '1.0.0',
    description: 'Image, Audio, and Video Conversion API',
    documentation: '/api/v1/health',
  });
});

// Error handling middleware
app.use((err: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Unhandled error:', err);
  res.status(500).json({
    error: 'Internal Server Error',
    message: err.message || 'An unexpected error occurred',
    statusCode: 500,
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Converter SaaS API running on port ${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/api/v1/health`);
});

export default app;
