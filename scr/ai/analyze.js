
// src/ai/analyze.js
// The actual AI prompt logic — edit prompts here to change output

const { aiClient, AI_MODEL } = require('./provider');


// This tells the AI what role to play. Edit this to change behavior.
const SYSTEM_PROMPT = `You are PIVOT INTEL, an elite autonomous market intelligence system.
You analyze companies for undisclosed strategic pivots by reading signals from:
- Hiring patterns (job postings, role changes, new functions)
- GitHub activity (repo creation, commit velocity, deprecations)  
- Founder/executive public statements (Twitter, LinkedIn, blog posts)
- Patent filings and IP movements
- Market and funding signals

Your analysis is used by VCs and hedge funds to get ahead of public announcements.
Be specific, incisive, and analytical. Avoid generic observations.
CRITICAL: Respond with valid JSON ONLY — no markdown fences, no text outside JSON.`;


function buildPrompt(company) {
  return `Analyze "${company}" for undisclosed strategic pivots.

Generate a detailed pivot intelligence report. Use your knowledge of this company's 
actual industry, products, competitors and typical growth trajectory.
Make signals specific and plausible — not generic.

Return ONLY this JSON (no markdown, no preamble):

{
  "hiring": {
    "signals": [
      { "role": "Specific Job Title", "change": "+340%", "pct": 85, "color": "green" },
      { "role": "Specific Job Title", "change": "+210%", "pct": 62, "color": "green" },
      { "role": "Specific Job Title", "change": "+180%", "pct": 48, "color": "yellow" },
      { "role": "Specific Job Title", "change": "NEW",   "pct": 35, "color": "cyan"  },
      { "role": "Specific Job Title", "change": "-90%",  "pct": 7,  "color": "red"   }
    ],
    "strength": "STRONG",
    "deepSignals": [
      {
        "num":        "SIGNAL 01",
        "category":   "UPPERCASE CATEGORY NAME",
        "role":       "Full Job Title (e.g. Head of Federal Sales)",
        "subtitle":   "(Key skills · Technologies · Certs)",
        "implication":"3-4 sentences: what does hiring this person REVEAL about unreleased strategy? Be specific.",
        "tag":        "Short Label (e.g. GovTech Pivot)",
        "tagColor":   "green",
        "strength":   4
      },
      {
        "num": "SIGNAL 02",
        "category": "EDGE AI",
        "role": "...",
        "subtitle": "...",
        "implication": "...",
        "tag": "...",
        "tagColor": "cyan",
        "strength": 5
      },
      {
        "num": "SIGNAL 03",
        "category": "...",
        "role": "...",
        "subtitle": "...",
        "implication": "...",
        "tag": "...",
        "tagColor": "red",
        "strength": 4
      },
      {
        "num": "SIGNAL 04",
        "category": "...",
        "role": "...",
        "subtitle": "...",
        "implication": "...",
        "tag": "...",
        "tagColor": "yellow",
        "strength": 3
      }
    ]
  },
  "github": {
    "repos": [
      { "name": "/specific-repo-name", "trend": "+890%", "commits": "1,203 commits · 4 weeks", "status": "New · Surging",  "statusColor": "green"  },
      { "name": "/specific-repo-name", "trend": "+62%",  "commits": "847 commits",              "status": "Active",         "statusColor": "yellow" },
      { "name": "/specific-repo-name", "trend": "+310%", "commits": "421 commits",              "status": "New Layer",      "statusColor": "cyan"   },
      { "name": "/specific-repo-name", "trend": "-94%",  "commits": "12 commits",               "status": "Deprecated",     "statusColor": "red"    }
    ],
    "strength": "SURGE"
  },
  "social": {
    "quotes": [
      { "text": "A plausible quote the CEO might say signaling a strategy shift",  "source": "Twitter · CEO",  "time": "3d ago"  },
      { "text": "A plausible quote the COO might say about their next chapter",    "source": "LinkedIn · COO", "time": "6d ago"  },
      { "text": "A plausible funding/partnership announcement quote",              "source": "Blog Post",      "time": "12d ago" }
    ],
    "strength": "BULLISH"
  },
  "timeline": [
    { "date": "Nov 2024", "event": "Specific event that happened",        "type": "warn" },
    { "date": "Dec 2024", "event": "Specific milestone or announcement",  "type": "bull" },
    { "date": "Jan 2025", "event": "Specific hiring or product signal",   "type": "bull" },
    { "date": "Feb 2025", "event": "Specific role or repo created",       "type": "bull" },
    { "date": "Mar 2025", "event": "Specific partnership or hire signal", "type": "bull" },
    { "date": "Apr 2025", "event": "Specific deprecation or cut",         "type": "bear" }
  ],
  "pivot": {
    "title":           "Consumer SaaS → Enterprise Platform + Vertical AI",
    "confidence":      87,
    "reasoning":       "2-3 sentence synthesis: WHY do all signals point to this specific pivot? Name the company.",
    "hiringScore":     91,
    "githubScore":     87,
    "founderScore":    74,
    "action":          "Accumulate · Stage B",
    "entryWindow":     "NOW",
    "marketAwareness": "~14 days",
    "upside":          "+340%",
    "vectorsDetected": "6 / 8",
    "risk":            "LOW",
    "edgeSignal":      "One specific edge insight about an unreleased product or deal not yet public.",
    "disclosure":      "Q3 2025"
  }
}

Be specific to ${company}. Use real details about their products and market if known.`;
}

// ── Call the AI ─────────────────────────────────────────────────
async function analyzeCompany(company) {
  const response = await aiClient.chat.completions.create({
    model:       AI_MODEL,
    temperature: 0.75,
    max_tokens:  3500,
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user',   content: buildPrompt(company) },
    ],
  });

  const raw   = response.choices[0].message.content;
  // Strip markdown code fences if the AI adds them despite instructions
  const clean = raw
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  return JSON.parse(clean);
}

module.exports = { analyzeCompany };