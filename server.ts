import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import fs from 'node:fs';
import { createServer as createViteServer } from 'vite';
import { closeDb, getDb } from './server/db.ts';
import { createApiApp } from './server/app.ts';
import { expireOverdueBookings } from './server/services/bookingLifecycle.ts';
import { isRealSmtpConfigured } from './server/services/integrations.ts';

const PORT = Number(process.env.PORT || 3000);
const isProd = process.env.NODE_ENV === 'production';

async function bootstrap() {
  const db = getDb();
  expireOverdueBookings(db);
  const expireTimer = setInterval(() => {
    try {
      expireOverdueBookings(db);
    } catch (err) {
      console.error('[LIFECYCLE] Auto-expire error:', err);
    }
  }, 60_000);
  expireTimer.unref();

  const app = createApiApp(db);

  if (!isProd) {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR === 'true' ? false : undefined,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.join(process.cwd(), 'dist');
    app.use('/src/assets/images', express.static(path.join(process.cwd(), 'src', 'assets', 'images')));
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build not found. Please run npm run build first.');
      }
    });
  }

  const httpServer = app.listen(PORT, '0.0.0.0', () => {
    console.log(`HomeStay Server running on http://0.0.0.0:${PORT} (${isProd ? 'production' : 'development'})`);
    if (isRealSmtpConfigured()) {
      console.log(`[MAIL] Gmail SMTP active (${process.env.SMTP_USER})`);
    } else {
      console.log('[MAIL] Sandbox mode (them SMTP_USER & SMTP_PASS vao file .env de gui Gmail that)');
    }
  });

  let shuttingDown = false;
  const shutdown = (signal?: string) => {
    if (shuttingDown) return;
    shuttingDown = true;
    clearInterval(expireTimer);
    httpServer.close(() => {
      closeDb();
      if (signal) process.exit(0);
    });
    setTimeout(() => {
      closeDb();
      if (signal) process.exit(0);
    }, 1500).unref();
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('beforeExit', () => closeDb());
}

bootstrap();
