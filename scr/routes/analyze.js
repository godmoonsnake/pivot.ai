// ═══════════════════════════════════════════════════════════════
// src/routes/analyze.js
// POST /api/analyze  — start analysis
// GET  /api/status/:id — poll for status
// GET  /api/result/:id — get full result
// ═══════════════════════════════════════════════════════════════
const express  = require('express');
const { v4: uuid } = require('uuid');
const { stmts } = require('../db/database');
const { analyzeCompany } = require('../ai/analyze');

const router = express.Router();

// ── POST /api/analyze ───────────────────────────────────────────
// Kicks off async analysis. Returns searchId immediately.
// Frontend polls /api/status/:id until status === 'complete'
router.post('/analyze', async (req, res) => {
  const { company } = req.body;

  if (!company?.trim()) {
    return res.status(400).json({ error: 'Company name is required' });
  }

  const searchId = uuid();
  const name     = company.trim();

  // Save to DB immediately so frontend can poll
  stmts.insertSearch.run(searchId, name);

  // Respond right away — don't make the user wait
  res.json({ searchId, company: name, status: 'pending' });

  // ── Run AI analysis in background (fire-and-forget) ──────────
  setImmediate(async () => {
    try {
      console.log(`🔍 Analyzing: ${name} [${searchId}]`);
      const data = await analyzeCompany(name);

      // Store each agent's data separately
      const agents = ['hiring', 'github', 'social'];
      for (const agent of agents) {
        stmts.insertResult.run(uuid(), searchId, agent, JSON.stringify(data[agent] || {}));
      }
      stmts.insertResult.run(uuid(), searchId, 'timeline', JSON.stringify(data.timeline || []));

      // Store the pivot summary
      const p = data.pivot || {};
      stmts.insertSummary.run(uuid(), searchId, p.title, p.confidence, p.reasoning, JSON.stringify(p));

      stmts.updateStatus.run('complete', searchId);
      console.log(`✅ Complete: ${name} [${searchId}] — confidence: ${p.confidence}%`);

    } catch (err) {
      console.error(`❌ Analysis failed for ${name}:`, err.message);
      stmts.updateStatus.run('error', searchId);
    }
  });
});

// ── GET /api/status/:id ─────────────────────────────────────────
// Returns { id, company, status, created_at }
// Frontend polls this every 2s until status !== 'pending'
router.get('/status/:id', (req, res) => {
  const search = stmts.getSearch.get(req.params.id);
  if (!search) return res.status(404).json({ error: 'Search not found' });
  res.json(search);
});

// ── GET /api/result/:id ─────────────────────────────────────────
// Returns full analysis: { search, results, summary }
router.get('/result/:id', (req, res) => {
  const search = stmts.getSearch.get(req.params.id);
  if (!search) return res.status(404).json({ error: 'Search not found' });

  if (search.status !== 'complete') {
    return res.status(202).json({ error: 'Analysis still in progress', status: search.status });
  }

  // Build results object keyed by agent name
  const rawResults = stmts.getResults.all(req.params.id);
  const results    = {};
  rawResults.forEach(r => {
    try { results[r.agent] = JSON.parse(r.data); }
    catch { results[r.agent] = {}; }
  });

  // Get pivot summary
  const summaryRow = stmts.getSummary.get(req.params.id);
  const summary = summaryRow ? {
    ...summaryRow,
    signals: JSON.parse(summaryRow.signals || '{}'),
  } : null;

  res.json({ search, results, summary });
});

module.exports = router;