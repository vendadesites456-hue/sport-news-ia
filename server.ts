import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { newsEngine } from './src/server/newsService.ts';
import type { NewsArticle, SortMode } from './src/shared/types.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const app = express();

app.use(express.json());

// Allow requests from Android Capacitor WebView origins and hosted web apps
app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (
    origin &&
    (origin === 'https://localhost' ||
      origin === 'http://localhost' ||
      origin === 'capacitor://localhost' ||
      origin.startsWith('http://localhost:') ||
      origin.endsWith('.run.app'))
  ) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  }
  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }
  next();
});

// Health check
app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    configured: Boolean(process.env.NEWSDATA_API_KEY),
    timestamp: new Date().toISOString(),
  });
});

// Public non-secret configuration status (AdMob validation + capabilities)
app.get('/api/config', (_req, res) => {
  res.json({
    appName: 'Sports News IA',
    newsConfigured: Boolean(process.env.NEWSDATA_API_KEY),
    liveScoresAvailable: false,
    adMob: newsEngine.getAdMobStatus(),
  });
});

// Filtered sports news feed
app.get('/api/news', async (req, res) => {
  try {
    const modality = typeof req.query.modality === 'string' ? req.query.modality : undefined;
    const search = typeof req.query.search === 'string' ? req.query.search : undefined;
    const language = typeof req.query.language === 'string' ? req.query.language : undefined;
    const videoOnly = req.query.videoOnly === 'true';
    const sort: SortMode = req.query.sort === 'relevance' ? 'relevance' : 'recent';
    const dateWindow =
      req.query.dateWindow === '24h' || req.query.dateWindow === '7d'
        ? req.query.dateWindow
        : 'all';

    if (videoOnly) {
      await newsEngine.ensureVideoPopulated();
    } else if (search && search.trim().length >= 3) {
      await newsEngine.ensureBootstrapped();
      await newsEngine.ensureSearchPopulated(search);
    } else {
      await newsEngine.ensureModalityPopulated(modality);
    }

    const data = newsEngine.getArticles({
      modality,
      search,
      language,
      videoOnly,
      sort,
      dateWindow,
    });

    res.json({
      ...data,
      apiStatus: process.env.NEWSDATA_API_KEY ? 'ok' : 'degraded',
    });
  } catch (err) {
    console.error('[API /api/news] Erro:', err);
    res.status(500).json({ error: 'Falha ao carregar notícias desportivas.' });
  }
});

// Immediate manual refresh
app.post('/api/news/refresh', async (req, res) => {
  try {
    const modality = typeof req.body?.modality === 'string' ? req.body.modality : undefined;
    const result = await newsEngine.refreshNow(modality);
    const data = newsEngine.getArticles({ modality });

    res.json({
      ...data,
      addedCount: result.added.length,
      addedArticles: result.added,
      rateLimited: result.rateLimited,
      apiStatus: 'ok',
    });
  } catch (err) {
    console.error('[API /api/news/refresh] Erro:', err);
    res.status(500).json({ error: 'Falha ao atualizar o feed desportivo.' });
  }
});

// Real-time Server-Sent Events (SSE) stream
app.get('/api/stream', async (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders?.();

  const sendEvent = (eventName: string, payload: unknown) => {
    res.write(`event: ${eventName}\n`);
    res.write(`data: ${JSON.stringify(payload)}\n\n`);
  };

  sendEvent('connected', {
    connectedAt: new Date().toISOString(),
  });

  await newsEngine.ensureBootstrapped();

  const unsubscribe = newsEngine.subscribe((newArticles: NewsArticle[]) => {
    if (newArticles.length > 0) {
      sendEvent('news_update', {
        articles: newArticles,
        timestamp: new Date().toISOString(),
      });
    }
  });

  const heartbeat = setInterval(() => {
    sendEvent('ping', { timestamp: new Date().toISOString() });
  }, 25_000);

  req.on('close', () => {
    clearInterval(heartbeat);
    unsubscribe();
  });
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('/{*splat}', (_req, res) => {
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build not found');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Sports News IA server running at http://0.0.0.0:${PORT}`);
    newsEngine.startBackgroundPolling();
    void newsEngine.ensureBootstrapped();
  });
}

void startServer();
