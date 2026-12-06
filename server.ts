import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import express from 'express';
import { PLATFORMS } from './api/_omdown.js';
import downloadHandler from './api/download.js';
import resolveHandler from './api/resolve.js';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

async function createServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/platforms', (_req, res) => {
    res.json({ count: PLATFORMS.length, platforms: PLATFORMS.map((p) => ({ name: p.name, category: p.category })) });
  });

  app.all('/api/resolve', async (req, res) => {
    await resolveHandler(req, res);
  });

  app.all('/api/download', async (req, res) => {
    await downloadHandler(req, res);
  });

  if (!IS_PRODUCTION) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Omdown server running on http://0.0.0.0:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start Omdown server:', err);
  process.exit(1);
});
