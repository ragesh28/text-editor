'use strict';

const path = require('path');
const fs = require('fs');
const { pool } = require('../db');

async function runMigrations() {
  const migrationsDir = __dirname;
  const sqlFiles = fs
    .readdirSync(migrationsDir)
    .filter((f) => f.endsWith('.sql'))
    .sort(); // run in lexicographic order (001_, 002_, …)

  if (sqlFiles.length === 0) {
    console.log('[migrate] No SQL files found.');
    await pool.end();
    return;
  }

  const client = await pool.connect();
  try {
    for (const file of sqlFiles) {
      const filePath = path.join(migrationsDir, file);
      const sql = fs.readFileSync(filePath, 'utf8');
      console.log(`[migrate] Running: ${file}`);
      await client.query(sql);
      console.log(`[migrate] ✓ Done: ${file}`);
    }
    console.log('[migrate] All migrations completed successfully.');
  } catch (err) {
    console.error('[migrate] Migration failed:', err.message);
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

runMigrations();
