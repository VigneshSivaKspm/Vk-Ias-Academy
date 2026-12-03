import express from 'express';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import path from 'node:path';
import fs from 'node:fs';
import { getDb } from './db/database.js';
import { seedDatabase } from './db/seed.js';
import { publicRouter } from './routes/public.js';
import { adminRouter } from './routes/admin.js';
import { seoRouter } from './routes/seo.js';

export function createApp() {
  const db = getDb();
  seedDatabase(db);

  const app = express();
  app.set('trust proxy', 1);

  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'", "'unsafe-inline'"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          imgSrc: ["'self'", 'data:', 'blob:'],
          fontSrc: ["'self'", 'data:'],
          connectSrc: ["'self'"],
          frameSrc: ["'self'", 'https://www.google.com'],
          objectSrc: ["'none'"],
          upgradeInsecureRequests: process.env.FORCE_HTTPS === 'true' ? [] : null,
        },
      },
      crossOriginEmbedderPolicy: false,
    })
  );

  const corsOrigin = process.env.CORS_ORIGIN || 'http://localhost:5173';
  app.use(
    cors({
      origin: corsOrigin,
      credentials: true,
    })
  );

  app.use(express.json({ limit: '256kb' }));
  app.use(cookieParser());

  app.use('/api', publicRouter);
  app.use('/api/admin', adminRouter);
  app.use('/', seoRouter);

  // Serve built Vite SPA in production
  const distDir = path.resolve(process.cwd(), 'dist');
  if (fs.existsSync(distDir)) {
    app.use(
      express.static(distDir, {
        maxAge: process.env.NODE_ENV === 'production' ? '7d' : 0,
        index: false,
      })
    );
    app.get(/^\/(?!api\/).*/, (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  // Safe global error handler (never leaks stack traces to clients)
  app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    console.error('[VKIAS Server Error]', err.message);
    res.status(500).json({ error: 'An unexpected internal error occurred. Please try again shortly.' });
  });

  return app;
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(import.meta.filename);
if (isMain) {
  const port = Number(process.env.PORT) || 4000;
  const app = createApp();
  app.listen(port, () => {
    console.log(`VK IAS ACADEMY API server listening on http://localhost:${port}`);
  });
}
