// ═══════════════════════════════════════════════════════════════
// src/routes/history.js
// GET    /api/history       — all past searches
// DELETE /api/history/:id   — delete a search + its results
// ═══════════════════════════════════════════════════════════════
const express = require('express');
const { stmts } = require('../db/database');

const router = express.Router();

// ── GET /api/history ────────────────────────────────────────────
router.get('/history', (req, res) => {
  const searches = stmts.getAllSearches.all();

  // Attach pivot title + confidence to each search if available
  const enriched = searches.map(s => {
    if (s.status === 'complete') {
      const summary = stmts.getSummary.get(s.id);
      if (summary) {
        return {
          ...s,
          pivot_title: summary.pivot_title,
          confidence:  summary.confidence,
        };
      }
    }
    return s;
  });

  res.json(enriched);
});

// ── DELETE /api/history/:id ─────────────────────────────────────
// Cascade delete is set in DB so results & summary auto-delete
router.delete('/history/:id', (req, res) => {
  const search = stmts.getSearch.get(req.params.id);
  if (!search) return res.status(404).json({ error: 'Not found' });
  stmts.deleteSearch.run(req.params.id);
  res.json({ ok: true, deleted: req.params.id });
});

module.exports = router;