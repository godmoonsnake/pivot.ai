// ═══════════════════════════════════════════════════════════════
// PIVOT INTEL — Main Server Entry Point
// ═══════════════════════════════════════════════════════════════
require('dotenv').config();

const express    = require('express');
const cors       = require('cors');
const helmet     = require('helmet');
const path       = require('path');
const rateLimit  = require('express-rate-limit');

const { initDB }         = require('./scr/db/database');
const analyzeRoutes      = require('./scr/routes/analyze');
const historyRoutes      = require('./scr/routes/history');
const { logProviderInfo } = require('./scr/ai/provider');

const app  = express();
const PORT = process.env.PORT || 3000;

// ── Security middleware ─────────────────────────────────────────
app.use(helmet({
  contentSecurityPolicy: false, // allow inline scripts in frontend
}));
app.use(cors());
app.use(express.json({ limit: '10kb' }));

// ── Rate limiting — prevent API abuse ──────────────────────────
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 30,                   // max 30 requests per window per IP
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests. Please wait 15 minutes.' }
});
app.use('/api/', apiLimiter);

// ── Static files — serves public/ folder ───────────────────────
app.use(express.static(path.join(__dirname, 'public' )));

// ── Initialize database ─────────────────────────────────────────
initDB();

// ── Log which AI provider is active ────────────────────────────
logProviderInfo();

// ── API Routes ──────────────────────────────────────────────────
app.use('/api', analyzeRoutes);
app.use('/api', historyRoutes);

// ── Catch-all: serve frontend for any unmatched route ──────────
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// ── Start ───────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n╔══════════════════════════════════════════╗`);
  console.log(`║   PIVOT INTEL  running on port ${PORT}      ║`);
  console.log(`║   http://localhost:${PORT}                  ║`);
  console.log(`╚══════════════════════════════════════════╝\n`);
});
