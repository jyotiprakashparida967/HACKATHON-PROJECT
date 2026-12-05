import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { createTutorApiLimiter } from './middleware/rateLimiter.js';
import { createTutorRouter } from './routes/tutorRoutes.js';
import type { AIClient } from './services/geminiService.js';

export function createApp(aiClient?: AIClient) {
  const app = express();

  app.set('trust proxy', 1);

  app.use(
    helmet({
      contentSecurityPolicy: false,
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    })
  );

  const allowedOrigins = (
    process.env.CORS_ORIGIN || 'http://localhost:5173'
  )
    .split(',')
    .map((s) => s.trim().replace(/\/+$/, ''))
    .filter(Boolean);

  if (process.env.VERCEL_URL) {
    allowedOrigins.push(`https://${process.env.VERCEL_URL}`);
  }
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    allowedOrigins.push(`https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`);
  }

  app.use(
    cors({
      origin(origin, callback) {
        if (!origin) return callback(null, true);
        const normalizedOrigin = origin.replace(/\/+$/, '');
        if (
          allowedOrigins.includes('*') ||
          allowedOrigins.includes(normalizedOrigin) ||
          /^https:\/\/[a-z0-9-]+\.vercel\.app$/i.test(normalizedOrigin)
        ) {
          return callback(null, true);
        }
        return callback(new Error('CORS_NOT_ALLOWED'));
      },
    })
  );

  app.use(express.json({ limit: '32kb' }));
  app.use('/api', createTutorApiLimiter(), createTutorRouter(aiClient));
  app.use('/api', notFoundHandler);

  // Serve built frontend assets when running standalone Express (`npm start`)
  if (!process.env.VERCEL && process.env.NODE_ENV !== 'test') {
    const __filename = fileURLToPath(import.meta.url);
    const __dirname = path.dirname(__filename);
    const frontendDistDir = path.resolve(__dirname, '../../frontend/dist');
    const frontendIndexHtml = path.join(frontendDistDir, 'index.html');

    if (fs.existsSync(frontendIndexHtml)) {
      app.use(express.static(frontendDistDir));
      app.get('*', (req, res, next) => {
        if (req.path.startsWith('/api')) {
          return next();
        }
        return res.sendFile(frontendIndexHtml);
      });
    }
  }

  app.use(errorHandler);

  return app;
}
