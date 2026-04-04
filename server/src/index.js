'use strict';

require('dotenv').config();

const express = require('express');
const cors = require('cors');
const http = require('http');
const path = require('path');
const { ping } = require('./db');
const documentsRouter = require('./routes/documents');
const { setupAppWebsockets } = require('./ws-server');

const PORT = parseInt(process.env.PORT || '4000', 10);
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5173';

const app = express();
const server = http.createServer(app);

// ─── Middleware ──────────────────────────────────────────────────────────────

app.use(
  cors({
    origin: CLIENT_ORIGIN,
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type'],
  })
);

app.use(express.json({ limit: '1mb' }));

// ─── Health check (used by Render / Docker / uptime bots) ───────────────────
app.get('/health', async (_req, res) => {
  try {
    await ping();
    res.json({ status: 'ok', db: 'connected', ts: new Date().toISOString() });
  } catch (err) {
    res.status(503).json({ status: 'error', db: 'disconnected', error: err.message });
  }
});

// ─── API Routes ─────────────────────────────────────────────────────────────
app.use('/api/documents', documentsRouter);

// ─── Static Files & SPA Routing (Production Only) ───────────────────────────
if (process.env.NODE_ENV === 'production') {
  console.log('[api] Running in production mode, serving static files from client/dist');
  const clientDist = path.join(__dirname, '../../client/dist');
  app.use(express.static(clientDist));
  // All other GET requests not handled by the API map to the React app
  app.get('*', (req, res) => {
    res.sendFile(path.join(clientDist, 'index.html'));
  });
} else {
  // 404 catch-all for DEV
  app.use((_req, res) => {
    res.status(404).json({ error: 'Not found' });
  });
}

// ─── Centralised error handler ───────────────────────────────────────────────
// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  console.error('[api] Unhandled error:', err.message);
  res.status(500).json({ error: 'Internal server error' });
});

// ─── Startup ─────────────────────────────────────────────────────────────────
async function start() {
  try {
    console.log('[api] Checking database connection…');
    await ping();
    console.log('[api] Database connection OK.');

    // Attach Yjs WebSockets to the Express HTTP Server
    setupAppWebsockets(server);

    server.listen(PORT, '0.0.0.0', () => {
      console.log(`[server] Listening on 0.0.0.0:${PORT}`);
    });
  } catch (err) {
    console.error('[server] Failed to start:', err.message);
    process.exit(1);
  }
}

start();
