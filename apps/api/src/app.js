import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ZodError } from 'zod';
import { lotRouter } from './routes/lots.js';
import { HttpError } from './services/lots.js';

const webDist = fileURLToPath(new URL('../../web/dist/', import.meta.url));

export function createApp({ serveWeb = false } = {}) {
  const app = express();
  app.use(express.json({ limit: '32kb' }));
  app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
  app.use('/api/lots', lotRouter);
  app.use('/api', (req, res) => res.status(404).json({ error: 'Endpoint not found.' }));
  if (serveWeb) {
    app.use(express.static(webDist));
    app.get('/{*path}', (req, res) => res.sendFile(path.join(webDist, 'index.html')));
  }
  app.use((error, req, res, next) => {
    if (error instanceof ZodError) {
      return res.status(400).json({ error: 'Check the highlighted fields.', issues: error.issues.map(issue => ({ field: issue.path.join('.'), message: issue.message })) });
    }
    if (error instanceof HttpError) return res.status(error.status).json({ error: error.message });
    if (error.type === 'entity.parse.failed') return res.status(400).json({ error: 'Invalid JSON body.' });
    if (error.type === 'entity.too.large') return res.status(413).json({ error: 'Request is too large.' });
    console.error('Request failed:', error);
    res.status(500).json({ error: 'Something went wrong. Please try again.' });
  });
  return app;
}
