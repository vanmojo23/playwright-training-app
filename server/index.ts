import cors from 'cors';
import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createPracticeApiRouter } from './practice/api';
import { createPracticePagesRouter } from './practice/pages';
import { createLessonsRouter } from './routes/lessons';
import { createRunRouter } from './routes/run';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, '..');
const CLIENT_DIST_DIR = path.join(PROJECT_ROOT, 'dist', 'client');
const CLIENT_INDEX_HTML = path.join(CLIENT_DIST_DIR, 'index.html');

const PORT = Number(process.env.PORT || 3001);

export function getServerBaseUrl(): string {
  return `http://127.0.0.1:${PORT}`;
}

export function createApp(): express.Express {
  const app = express();

  app.use(cors());
  app.use(express.json({ limit: '200kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  // Mount practice API before practice pages so /practice/api/* is matched cleanly
  app.use('/practice/api', createPracticeApiRouter());
  app.use('/practice', createPracticePagesRouter());

  // Mount curriculum, lessons, quizzes, and safe Playwright runner API
  app.use('/api', createLessonsRouter());
  app.use('/api', createRunRouter(getServerBaseUrl));

  // Unmatched /api/* endpoints return JSON 404
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  // Serve built frontend static assets when dist/client exists
  app.use(express.static(CLIENT_DIST_DIR));

  // SPA fallback for client routes (excluding /api and /practice)
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/practice')) {
      next();
      return;
    }
    if (fs.existsSync(CLIENT_INDEX_HTML)) {
      res.sendFile(CLIENT_INDEX_HTML);
      return;
    }
    res.status(404).send('Client bundle not built yet. Run "npm run build:client" or start Vite dev server.');
  });

  // Handle malformed JSON request bodies cleanly
  app.use((err: unknown, _req: Request, res: Response, next: NextFunction) => {
    if (err && typeof err === 'object' && 'type' in err && (err as { type?: string }).type === 'entity.parse.failed') {
      res.status(400).json({ error: 'Invalid JSON request body.' });
      return;
    }
    next(err);
  });

  return app;
}

const isMainModule =
  typeof process.argv[1] === 'string' &&
  path.resolve(process.argv[1]) === path.resolve(__filename);

if (isMainModule) {
  const app = createApp();
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[playwright-training-app] Server listening on http://0.0.0.0:${PORT} (runner baseURL: ${getServerBaseUrl()})`);
  });
}
