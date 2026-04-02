'use strict';

const { Router } = require('express');
const { query } = require('../db');

const router = Router();

// ─── Helpers ────────────────────────────────────────────────────────────────

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function isValidUUID(id) {
  return UUID_RE.test(id);
}

// ─── GET /api/documents ─────────────────────────────────────────────────────
// Returns a list of all documents (lightweight — no binary content).
router.get('/', async (req, res, next) => {
  try {
    const { rows } = await query(
      `SELECT id, title, created_at, updated_at
       FROM documents
       ORDER BY updated_at DESC`,
      []
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

// ─── POST /api/documents ────────────────────────────────────────────────────
// Creates a new blank document. Accepts optional { title } in the body.
router.post('/', async (req, res, next) => {
  try {
    const title = (req.body.title || 'Untitled Document').trim().slice(0, 255);
    const { rows } = await query(
      `INSERT INTO documents (title)
       VALUES ($1)
       RETURNING id, title, created_at, updated_at`,
      [title]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    next(err);
  }
});

// ─── GET /api/documents/:id ─────────────────────────────────────────────────
// Returns document metadata plus the Yjs binary state (base64-encoded).
router.get('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidUUID(id)) return res.status(400).json({ error: 'Invalid document ID.' });

    const { rows } = await query(
      `SELECT id, title, content, created_at, updated_at
       FROM documents WHERE id = $1`,
      [id]
    );

    if (rows.length === 0) return res.status(404).json({ error: 'Document not found.' });

    const doc = rows[0];
    // Send binary content as base64 so it travels safely through JSON
    res.json({
      id: doc.id,
      title: doc.title,
      content: doc.content ? doc.content.toString('base64') : null,
      created_at: doc.created_at,
      updated_at: doc.updated_at,
    });
  } catch (err) {
    next(err);
  }
});

// ─── PATCH /api/documents/:id ───────────────────────────────────────────────
// Updates the document title only.
router.patch('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidUUID(id)) return res.status(400).json({ error: 'Invalid document ID.' });

    const title = (req.body.title || '').trim().slice(0, 255);
    if (!title) return res.status(400).json({ error: 'title is required.' });

    const { rows, rowCount } = await query(
      `UPDATE documents SET title = $1 WHERE id = $2
       RETURNING id, title, updated_at`,
      [title, id]
    );

    if (rowCount === 0) return res.status(404).json({ error: 'Document not found.' });
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
});

// ─── DELETE /api/documents/:id ──────────────────────────────────────────────
router.delete('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidUUID(id)) return res.status(400).json({ error: 'Invalid document ID.' });

    const { rowCount } = await query(
      `DELETE FROM documents WHERE id = $1`,
      [id]
    );

    if (rowCount === 0) return res.status(404).json({ error: 'Document not found.' });
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

module.exports = router;
