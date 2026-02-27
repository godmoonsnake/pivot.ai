// ═══════════════════════════════════════════════════════════════
// src/db/database.js
// SQLite database — all tables and prepared statements
// ═══════════════════════════════════════════════════════════════
const Database = require('better-sqlite3');
const path     = require('path');
const fs       = require('fs');

// Ensure db/ folder exists
const DB_DIR  = path.join(__dirname, '../../db');
const DB_PATH = path.join(DB_DIR, 'pivot.db');
if (!fs.existsSync(DB_DIR)) fs.mkdirSync(DB_DIR, { recursive: true });

const db = new Database(DB_PATH);

// ── Enable WAL mode for better concurrent performance ───────────
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// ── Create tables ───────────────────────────────────────────────
function initDB() {
  db.exec(`
    -- Every search the user runs
    CREATE TABLE IF NOT EXISTS searches (
      id          TEXT PRIMARY KEY,
      company     TEXT NOT NULL,
      created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
      status      TEXT DEFAULT 'pending'  -- pending | complete | error
    );

    -- Raw agent results (one row per agent per search)
    CREATE TABLE IF NOT EXISTS results (
      id          TEXT PRIMARY KEY,
      search_id   TEXT NOT NULL,
      agent       TEXT NOT NULL,     -- hiring | github | social | timeline
      data        TEXT NOT NULL,     -- JSON blob
      created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (search_id) REFERENCES searches(id) ON DELETE CASCADE
    );

    -- The final pivot summary card
    CREATE TABLE IF NOT EXISTS pivot_summary (
      id          TEXT PRIMARY KEY,
      search_id   TEXT NOT NULL UNIQUE,
      pivot_title TEXT,
      confidence  INTEGER,
      reasoning   TEXT,
      signals     TEXT,              -- full pivot JSON blob
      created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (search_id) REFERENCES searches(id) ON DELETE CASCADE
    );

    -- Indexes for fast lookups
    CREATE INDEX IF NOT EXISTS idx_searches_created  ON searches(created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_results_search_id ON results(search_id);
  `);

  console.log(`📁 Database ready: ${DB_PATH}`);
}

// ── Prepared statements — reused for performance ────────────────
const stmts = {
  // Searches
  insertSearch:  db.prepare('INSERT INTO searches (id, company) VALUES (?, ?)'),
  updateStatus:  db.prepare('UPDATE searches SET status = ? WHERE id = ?'),
  getSearch:     db.prepare('SELECT * FROM searches WHERE id = ?'),
  getAllSearches: db.prepare('SELECT * FROM searches ORDER BY created_at DESC'),
  deleteSearch:  db.prepare('DELETE FROM searches WHERE id = ?'),

  // Results
  insertResult:  db.prepare('INSERT INTO results (id, search_id, agent, data) VALUES (?, ?, ?, ?)'),
  getResults:    db.prepare('SELECT * FROM results WHERE search_id = ?'),

  // Pivot summary
  insertSummary: db.prepare(`
    INSERT OR REPLACE INTO pivot_summary (id, search_id, pivot_title, confidence, reasoning, signals)
    VALUES (?, ?, ?, ?, ?, ?)
  `),
  getSummary:    db.prepare('SELECT * FROM pivot_summary WHERE search_id = ?'),
};

module.exports = { db, stmts, initDB };