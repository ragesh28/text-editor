'use strict';

const WebSocket = require('ws');
const Y = require('yjs');
const { setupWSConnection, setPersistence } = require('y-websocket/bin/utils');
const { query } = require('./db');

// ─── Debounce helper ──────────────────────────────────────────────────────────
const debounceTimers = new Map();

function debounce(key, fn, delay) {
  if (debounceTimers.has(key)) {
    clearTimeout(debounceTimers.get(key));
  }
  debounceTimers.set(
    key,
    setTimeout(() => {
      debounceTimers.delete(key);
      fn();
    }, delay)
  );
}

// ─── PostgreSQL persistence for Yjs ───────────────────────────────────────────
setPersistence({
  bindState: async (docName, ydoc) => {
    try {
      const { rows } = await query(
        'SELECT content FROM documents WHERE id = $1',
        [docName]
      );

      if (rows.length > 0 && rows[0].content) {
        const savedState = new Uint8Array(rows[0].content);
        Y.applyUpdate(ydoc, savedState);
        console.log(`[ws] Loaded saved state for document: ${docName}`);
      } else {
        console.log(`[ws] No saved state for document: ${docName} — starting fresh`);
      }
    } catch (err) {
      console.error(`[ws] Error loading state for ${docName}:`, err.message);
    }

    ydoc.on('update', () => {
      debounce(docName, async () => {
        try {
          const state = Buffer.from(Y.encodeStateAsUpdate(ydoc));
          await query(
            `UPDATE documents SET content = $1 WHERE id = $2`,
            [state, docName]
          );
          console.log(`[ws] Persisted state for document: ${docName}`);
        } catch (err) {
          console.error(`[ws] Error persisting state for ${docName}:`, err.message);
        }
      }, 2000);
    });
  },

  writeState: async (docName, ydoc) => {
    try {
      if (debounceTimers.has(docName)) {
        clearTimeout(debounceTimers.get(docName));
        debounceTimers.delete(docName);
      }

      const state = Buffer.from(Y.encodeStateAsUpdate(ydoc));
      await query(
        `UPDATE documents SET content = $1 WHERE id = $2`,
        [state, docName]
      );
      console.log(`[ws] Final state persisted for document: ${docName}`);
    } catch (err) {
      console.error(`[ws] Error in final persist for ${docName}:`, err.message);
    }
  },
});

function setupAppWebsockets(server) {
  const wss = new WebSocket.Server({ server });

  wss.on('connection', (ws, req) => {
    setupWSConnection(ws, req);
    console.log(`[ws] Client connected. Total clients: ${wss.clients.size}`);
  });

  return wss;
}

module.exports = { setupAppWebsockets };
