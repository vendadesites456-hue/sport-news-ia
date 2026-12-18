import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { newsEngine } from './src/server/newsService.ts';
import { translateArticlesBatch } from './src/server/geminiTranslateService.ts';
import type { NewsArticle, SortMode, SupportedLanguage } from './src/shared/types.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const app = express();

app.use(express.json());

// Allow requests from any browser origin, Android Capacitor WebView, iOS WKWebView, or hosted mirror
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'Content-Type, Accept, Cache-Control, X-Requested-With'
  );
  res.setHeader('Access-Control-Max-Age', '86400');
  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }
  next();
});

// Ensure cross-browser PWA headers for Service Worker and Web App Manifest
app.get('/sw.js', (_req, res, next) => {
  res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
  res.setHeader('Service-Worker-Allowed', '/');
  next();
});

app.get('/manifest.webmanifest', (_req, res) => {
  const distManifest = path.resolve(__dirname, 'dist', 'manifest.webmanifest');
  const publicManifest = path.resolve(__dirname, 'public', 'manifest.webmanifest');
  const manifestPath =
    process.env.NODE_ENV === 'production' && fs.existsSync(distManifest)
      ? distManifest
      : publicManifest;
  if (fs.existsSync(manifestPath)) {
    res.setHeader('Content-Type', 'application/manifest+json; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.sendFile(manifestPath);
    return;
  }
  res.status(404).end();
});

// Health check
app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    configured: newsEngine.isPrimarySourceConfigured(),
    timestamp: new Date().toISOString(),
  });
});

// Public non-secret configuration status (AdMob validation + capabilities)
app.get('/api/config', (_req, res) => {
  res.json({
    appName: 'ArenaPress',
    newsConfigured: newsEngine.isPrimarySourceConfigured(),
    liveScoresAvailable: false,
    adMob: newsEngine.getAdMobStatus(),
  });
});

// Search engine discoverability: robots.txt & sitemap.xml
app.get('/robots.txt', (req, res) => {
  const baseUrl =
    (process.env.APP_URL || '').replace(/\/+$/, '') ||
    `${req.protocol}://${req.get('host')}`;
  res.type('text/plain').send(
    `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${baseUrl}/sitemap.xml\n`
  );
});

app.get('/sitemap.xml', (req, res) => {
  const baseUrl =
    (process.env.APP_URL || '').replace(/\/+$/, '') ||
    `${req.protocol}://${req.get('host')}`;
  const today = new Date().toISOString().split('T')[0];
  const paths = [
    '/',
    '/?modality=futebol',
    '/?modality=basquetebol',
    '/?modality=tenis',
    '/?modality=andebol',
    '/?modality=voleibol',
    '/?modality=atletismo',
    '/?modality=formula1',
    '/?modality=boxe',
    '/?modality=mma',
    '/?modality=rugby',
    '/?modality=basebol',
    '/?modality=outros',
  ];
  const urlsXml = paths
    .map((p, idx) => {
      const escaped = `${baseUrl}${p}`.replace(/&/g, '&amp;');
      const priority = idx === 0 ? '1.0' : idx <= 4 ? '0.9' : '0.7';
      return `  <url>\n    <loc>${escaped}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>hourly</changefreq>\n    <priority>${priority}</priority>\n  </url>`;
    })
    .join('\n');

  res
    .type('application/xml')
    .send(
      `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urlsXml}\n</urlset>\n`
    );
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
      apiStatus: newsEngine.isPrimarySourceConfigured() ? 'ok' : 'degraded',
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

// Batch sports news translation via Gemini Interactions API
app.post('/api/translate', async (req, res) => {
  try {
    const rawLang = req.body?.targetLanguage;
    const targetLanguage: SupportedLanguage | null =
      rawLang === 'pt' || rawLang === 'en' || rawLang === 'fr' || rawLang === 'es'
        ? rawLang
        : null;

    if (!targetLanguage) {
      res.status(400).json({ error: 'Idioma de destino inválido.' });
      return;
    }

    const rawItems: unknown[] = Array.isArray(req.body?.items) ? req.body.items : [];
    const items = rawItems
      .filter(
        (item: unknown): item is { id: string; title: string; description?: string } =>
          Boolean(item) &&
          typeof item === 'object' &&
          typeof (item as { id?: unknown }).id === 'string' &&
          typeof (item as { title?: unknown }).title === 'string'
      )
      .slice(0, 12)
      .map((item) => ({
        id: item.id.trim(),
        title: item.title.trim(),
        description: typeof item.description === 'string' ? item.description.trim() : '',
      }))
      .filter((item) => item.id.length > 0 && item.title.length > 0);

    if (items.length === 0) {
      res.json({ targetLanguage, translations: {} });
      return;
    }

    const translations = await translateArticlesBatch(targetLanguage, items);
    res.json({ targetLanguage, translations });
  } catch (err) {
    console.warn('[API /api/translate] Fallback silencioso:', err);
    res.json({
      targetLanguage: req.body?.targetLanguage || 'pt',
      translations: {},
      fallback: true,
    });
  }
});

// Real-time Server-Sent Events (SSE) stream
app.get('/api/stream', async (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders?.();
  res.write(': connected\n\n');

  const sendEvent = (eventName: string, payload: unknown) => {
    try {
      if (res.writableEnded) return;
      res.write(`event: ${eventName}\n`);
      res.write(`data: ${JSON.stringify(payload)}\n\n`);
    } catch {
      // Ignore broken pipe when browser tab closes mid-write
    }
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
    app.use(
      express.static(distPath, {
        setHeaders: (res, filePath) => {
          if (filePath.endsWith(`${path.sep}sw.js`)) {
            res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
          } else if (filePath.endsWith('.webmanifest')) {
            res.setHeader('Content-Type', 'application/manifest+json; charset=utf-8');
          }
        },
      })
    );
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
    console.log(`ArenaPress server running at http://0.0.0.0:${PORT}`);
    newsEngine.startBackgroundPolling();
    void newsEngine.ensureBootstrapped();
  });
}

void startServer();
