'use strict';

const { Pool } = require('pg');
require('dotenv').config();

if (!process.env.DATABASE_URL) {
  throw new Error(
    '[db] DATABASE_URL is not set. Copy server/.env.example to server/.env and fill in your credentials.'
  );
}

// Detect SSL requirement from connection string (Neon, Render, Supabase, etc.)
const dbUrl = process.env.DATABASE_URL;
const requiresSSL = dbUrl.includes('sslmode=require') || dbUrl.includes('.neon.tech');

const pool = new Pool({
  connectionString: dbUrl,
  // Enable SSL for cloud-hosted PostgreSQL providers
  ssl: requiresSSL ? { rejectUnauthorized: false } : false,
  // Keep connections alive; sensible defaults for a local/Render setup
  max: 10,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 5_000,
});

// Emit a console message the first time we successfully connect
pool.on('connect', () => {
  console.log('[db] New client connected to PostgreSQL');
});

pool.on('error', (err) => {
  console.error('[db] Unexpected error on idle client:', err.message);
});

/**
 * Execute a parameterised SQL query.
 * @param {string} text   - SQL statement
 * @param {any[]}  params - Bound parameter values
 * @returns {Promise<import('pg').QueryResult>}
 */
async function query(text, params) {
  const start = Date.now();
  try {
    const result = await pool.query(text, params);
    const duration = Date.now() - start;
    console.log(`[db] query (${duration}ms) rows=${result.rowCount} — ${text.slice(0, 80)}`);
    return result;
  } catch (err) {
    console.error('[db] Query error:', err.message, '\nSQL:', text);
    throw err;
  }
}

/**
 * Check the connection pool is healthy. Used by a health-check endpoint.
 * @returns {Promise<void>}
 */
async function ping() {
  const client = await pool.connect();
  try {
    await client.query('SELECT 1');
  } finally {
    client.release();
  }
}

module.exports = { pool, query, ping };
