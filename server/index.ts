import './utils/loadEnv.js';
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

export function createApiApp() {
  const db = getDb();
  seedDatabase(db);

  const apiApp = express();
  apiApp.set('trust proxy', 1);
  apiApp.use(express.json({ limit: '256kb' }));
  apiApp.use(cookieParser());

  apiApp.use('/api', publicRouter);
  apiApp.use('/api/admin', adminRouter);
  apiApp.use('/', seoRouter);

  // Safe JSON error handler
  apiApp.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    console.error('[VKIAS API Error]', err.message);
    res.status(500).json({ error: 'An unexpected internal error occurred. Please try again shortly.' });
  });

  return apiApp;
}

export function createApp() {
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

  const apiApp = createApiApp();
  app.use(apiApp);

  // Serve built Vite SPA in production
  const distDir = path.resolve(process.cwd(), 'dist');
  const distIndex = path.join(distDir, 'index.html');
  if (fs.existsSync(distDir)) {
    app.use(
      express.static(distDir, {
        maxAge: process.env.NODE_ENV === 'production' ? '7d' : 0,
        index: false,
        // Otherwise /about would redirect to /about/ because dist/about/ exists
        redirect: false,
      })
    );
    app.get(/^\/(?!api\/).*/, (req, res) => {
      if (fs.existsSync(distIndex)) {
        // Prefer the page with its own prerendered SEO tags (scripts/prerender-seo.ts)
        const prerendered = path.join(distDir, req.path, 'index.html');
        const file =
          prerendered.startsWith(distDir + path.sep) && fs.existsSync(prerendered)
            ? prerendered
            : distIndex;
        const html = fs
          .readFileSync(file, 'utf8')
          .replace(
            '<meta name="vk-api-mode" content="static" />',
            '<meta name="vk-api-mode" content="live" />'
          );
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        res.setHeader('Cache-Control', 'no-cache');
        res.send(html);
        return;
      }
      res.status(404).send('Production bundle not built yet.');
    });
  }

  return app;
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(import.meta.filename);
if (isMain) {
  const port = Number(process.env.PORT) || 4000;
  const app = createApp();
  app.listen(port, () => {
    console.log(`VK IAS ACADEMY server listening on http://localhost:${port}`);
  });
}
