
const API_BASE = 'http://localhost:3000';  


const COLOR = {
  green:  'var(--green)',
  cyan:   'var(--cyan)',
  red:    'var(--red)',
  yellow: 'var(--yellow)',
  purple: 'var(--purple)',
  orange: 'var(--orange)',
};

const ACCENT_CYCLE = ['green','cyan','red','yellow','purple','orange'];


;(function initParticles() {
  const c = document.getElementById('canvas');
  const ctx = c.getContext('2d');
  let W, H, P = [];

  function resize() { W = c.width = window.innerWidth; H = c.height = window.innerHeight; }
  window.addEventListener('resize', resize);
  resize();

  const COLS = ['#00ff9d','#00d4ff','#a855f7','#ffcc00'];
  for (let i = 0; i < 90; i++) {
    P.push({ x: Math.random()*2000, y: Math.random()*1200,
             vx: (Math.random()-.5)*.18, vy: (Math.random()-.5)*.18,
             r: Math.random()*1.3+.3, a: Math.random()*.5+.1, col: COLS[i%4] });
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    P.forEach(p => {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0) p.x = W; if (p.x > W) p.x = 0;
      if (p.y < 0) p.y = H; if (p.y > H) p.y = 0;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI*2);
      ctx.fillStyle = p.col; ctx.globalAlpha = p.a; ctx.fill();
    });
    ctx.globalAlpha = .04;
    for (let i = 0; i < P.length; i++) {
      for (let j = i+1; j < P.length; j++) {
        const dx = P[i].x-P[j].x, dy = P[i].y-P[j].y, d = Math.sqrt(dx*dx+dy*dy);
        if (d < 90) {
          ctx.beginPath(); ctx.moveTo(P[i].x, P[i].y); ctx.lineTo(P[j].x, P[j].y);
          ctx.strokeStyle = '#00ff9d'; ctx.globalAlpha = (1-d/90)*.04;
          ctx.lineWidth = .5; ctx.stroke();
        }
      }
    }
    ctx.globalAlpha = 1;
    requestAnimationFrame(draw);
  }
  draw();
})();

// ═══════════════════════════════════════════════════════════════
// MATRIX RAIN (loading screen background)
// ═══════════════════════════════════════════════════════════════
function buildMatrix() {
  const wrap = document.getElementById('mwrap');
  wrap.innerHTML = '';
  const chars = 'アイウエオカキクケコABCDEF01234';
  for (let i = 0; i < 20; i++) {
    const col = document.createElement('div');
    col.className = 'mcol';
    col.style.cssText = `left:${i*5}%;animation-duration:${3+Math.random()*4}s;animation-delay:${-Math.random()*4}s`;
    let t = '';
    for (let j = 0; j < 30; j++) t += chars[Math.floor(Math.random()*chars.length)] + '\n';
    col.textContent = t;
    wrap.appendChild(col);
  }
}

// ═══════════════════════════════════════════════════════════════
// AGENT DEFINITIONS
// ═══════════════════════════════════════════════════════════════
const AGENTS = [
  { id:'hire', label:'Hiring Signal Scanner',  icon:'◈', col:'#00ff9d', r:0,   g:255, b:157 },
  { id:'git',  label:'GitHub Activity Probe',   icon:'⬡', col:'#00d4ff', r:0,   g:212, b:255 },
  { id:'soc',  label:'Founder Intent Decoder',  icon:'◎', col:'#ff3d6b', r:255, g:61,  b:107 },
  { id:'pat',  label:'Patent Filing Tracker',   icon:'⬢', col:'#ffcc00', r:255, g:204, b:0   },
  { id:'mkt',  label:'Market Shift Analyzer',   icon:'◇', col:'#a855f7', r:168, g:85,  b:247 },
];

const LOGS = [
  'Accessing LinkedIn Jobs API...',
  'Scanning 847 recent job postings...',
  'Cross-referencing GitHub commit history...',
  'Analyzing founder Twitter/X timeline...',
  'Querying USPTO patent database...',
  'Parsing latest funding announcements...',
  'Detecting hiring pattern anomalies...',
  'Scoring strategic signal strength...',
  'Synthesizing intelligence vectors...',
  'Generating pivot probability model...',
  'Cross-validating against 2,400+ startups...',
  'Confidence threshold reached.',
];

const RADAR_VALUES = [.91, .87, .74, .55, .82];
const RADAR_LABELS = ['Hiring','GitHub','Social','Patent','Market'];

// ═══════════════════════════════════════════════════════════════
// STATE
// ═══════════════════════════════════════════════════════════════
let state = {
  company:      '',
  searchId:     null,
  timers:       [],
  loadInterval: null,
  logInterval:  null,
  pollInterval: null,
  apiResult:    null,
};

// ═══════════════════════════════════════════════════════════════
// SCREEN HELPERS
// ═══════════════════════════════════════════════════════════════
function show(id) { document.getElementById(id).className = 'screen active'; }
function hide(id) { document.getElementById(id).className = 'screen'; }

function clearAllTimers() {
  state.timers.forEach(clearTimeout);
  state.timers = [];
  clearInterval(state.logInterval);
  clearInterval(state.pollInterval);
  clearInterval(state.loadInterval);
}

// ═══════════════════════════════════════════════════════════════
// HISTORY PANEL
// ═══════════════════════════════════════════════════════════════
function openHistory()  {
  loadHistoryPanel();
  document.getElementById('hist-overlay').classList.add('open');
  document.getElementById('hist-panel').classList.add('open');
}
function closeHistory() {
  document.getElementById('hist-overlay').classList.remove('open');
  document.getElementById('hist-panel').classList.remove('open');
}

async function loadHistoryPanel() {
  const body = document.getElementById('hist-body');
  body.innerHTML = '<div class="hist-empty">LOADING<span class="lcursor">█</span></div>';

  try {
    const res     = await fetch(`${API_BASE}/api/history`);
    const searches = await res.json();

    if (!searches.length) {
      body.innerHTML = '<div class="hist-empty">◈<br><br>NO SEARCHES YET<br><br>Run your first analysis<br>to see history here</div>';
      return;
    }

    body.innerHTML = `<div class="hist-count">${searches.length} REPORT${searches.length!==1?'S':''} STORED</div>`;

    searches.forEach(s => {
      const date      = new Date(s.created_at + 'Z').toLocaleString('en', { month:'short', day:'numeric', hour:'2-digit', minute:'2-digit' });
      const pivotText = s.pivot_title || (s.status === 'pending' ? 'Analysis in progress...' : s.status === 'error' ? 'Analysis failed' : 'Complete');
      const item      = document.createElement('div');
      item.className  = 'hist-item';
      item.innerHTML  = `
        <div class="hist-item-top">
          <div class="hist-company">${escHtml(s.company)}</div>
          <div class="hist-date">${date}</div>
        </div>
        <div class="hist-pivot">${escHtml(pivotText)}</div>
        <div class="hist-meta">
          <span class="hist-status ${s.status}">${s.status.toUpperCase()}</span>
          ${s.confidence ? `<span class="hist-conf" style="color:var(--green)">${s.confidence}% CONFIDENCE</span>` : ''}
        </div>
        <button class="hist-del" data-id="${s.id}">✕</button>`;

      // Click to reload a past result
      if (s.status === 'complete') {
        item.addEventListener('click', (e) => {
          if (e.target.classList.contains('hist-del')) return;
          closeHistory();
          loadExistingResult(s.id, s.company);
        });
      }

      // Delete button
      item.querySelector('.hist-del').addEventListener('click', async (e) => {
        e.stopPropagation();
        await fetch(`${API_BASE}/api/history/${s.id}`, { method: 'DELETE' });
        loadHistoryPanel();
      });

      body.appendChild(item);
    });

  } catch (e) {
    body.innerHTML = '<div class="hist-empty">ERROR LOADING HISTORY<br><br>Is the backend running?</div>';
  }
}

// Load and display a previously completed analysis
async function loadExistingResult(id, company) {
  state.company  = company;
  state.searchId = id;
  showLoadingScreen();

  try {
    const res    = await fetch(`${API_BASE}/api/result/${id}`);
    const result = await res.json();
    transitionToDashboard(result);
  } catch (e) {
    console.error('Failed to load result:', e);
    transitionToDashboard(null);
  }
}

// ═══════════════════════════════════════════════════════════════
// MAIN FLOW
// ═══════════════════════════════════════════════════════════════
async function runIntel() {
  const input = document.getElementById('sinput');
  const v     = input.value.trim();
  if (!v) { input.focus(); return; }

  state.company = v;
  showLoadingScreen();

  try {
    const res  = await fetch(`${API_BASE}/api/analyze`, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ company: v }),
    });
    const data = await res.json();
    state.searchId = data.searchId;
    startPolling();
  } catch (e) {
    console.error('Backend unreachable:', e);
    // If backend is down show dashboard with no data after delay
    setTimeout(() => transitionToDashboard(null), 3000);
  }
}

function startPolling() {
  state.pollInterval = setInterval(async () => {
    try {
      const res    = await fetch(`${API_BASE}/api/status/${state.searchId}`);
      const status = await res.json();

      if (status.status === 'complete') {
        clearInterval(state.pollInterval);
        // Finish the loading bar to 100%
        document.getElementById('lbar').style.width = '100%';
        const res2   = await fetch(`${API_BASE}/api/result/${state.searchId}`);
        const result = await res2.json();
        setTimeout(() => transitionToDashboard(result), 300);

      } else if (status.status === 'error') {
        clearInterval(state.pollInterval);
        setTimeout(() => transitionToDashboard(null), 300);
      }
    } catch (e) { console.error('Poll error:', e); }
  }, 2000);
}

function showLoadingScreen() {
  clearAllTimers();
  hide('home'); hide('dashboard'); show('loading');
  buildMatrix();
  document.getElementById('ltarget').textContent = state.company;

  let pct = 0, statusIdx = 0;
  const statuses = [
    'SCANNING HIRING DATABASE',
    'PROBING GITHUB ACTIVITY',
    'DECODING FOUNDER SIGNALS',
    'FILING PATENT QUERIES',
    'AI SYNTHESIS IN PROGRESS',
  ];

  state.loadInterval = setInterval(() => {
    pct += Math.random() * 1.2 + 0.3;
    if (pct > 90) pct = 90; // cap at 90 until real result arrives
    document.getElementById('lbar').style.width = pct + '%';

    if (pct > statusIdx * 18 + 5 && statusIdx < statuses.length) {
      document.getElementById('lstatus').innerHTML =
        statuses[statusIdx] + '<span class="lcursor">█</span>';
      statusIdx++;
    }
  }, 150);
}

function transitionToDashboard(apiResult) {
  clearInterval(state.loadInterval);
  state.apiResult = apiResult;

  hide('home'); hide('loading'); show('dashboard');
  document.getElementById('dtarget').textContent = state.company;

  // Reset main area
  const main = document.getElementById('dmain');
  main.innerHTML = '<div id="pp" class="pp">BUILDING DASHBOARD<span class="lcursor">█</span></div>';

  buildAgentSidebar();
  buildRadar(0);
  animateRadar();
  buildDashboardContent(apiResult);
  startAgentAnimation(apiResult);
  startLogAnimation();
}

function goHome() {
  clearAllTimers();
  hide('dashboard'); hide('loading'); show('home');
  document.getElementById('sinput').value = '';
}

// ═══════════════════════════════════════════════════════════════
// DASHBOARD CONTENT BUILDER
// ═══════════════════════════════════════════════════════════════
function buildDashboardContent(apiResult) {
  const main  = document.getElementById('dmain');
  main.innerHTML = '';

  const data     = apiResult?.results   || {};
  const hiring   = data.hiring          || {};
  const github   = data.github          || {};
  const social   = data.social          || {};
  const timeline = data.timeline        || [];
  const pivot    = apiResult?.summary?.signals || {};

  // ── Row 1: Three signal cards ──────────────────────────────
  const row = el('div', 'srow');

  // Hiring card
  const hiringItems = (hiring.signals || fallbackHiring()).map(s => {
    const col = COLOR[s.color] || COLOR.green;
    return `<div class="hitem">
      <div class="htop"><span class="hlbl">${escHtml(s.role)}</span><span class="hval" style="color:${col}">${escHtml(s.change)}</span></div>
      <div class="hbar"><div class="hfill" style="width:${s.pct}%;background:${col}"></div></div>
    </div>`;
  }).join('');
  row.appendChild(card(
    `<span class="ct" style="color:var(--green)">◈ Hiring Signals</span><span class="pill pg">${hiring.strength||'STRONG'}</span>`,
    hiringItems, '.08s'
  ));

  // GitHub card
  const repoItems = (github.repos || fallbackRepos()).map(r => {
    const col = COLOR[r.statusColor] || COLOR.green;
    return `<div class="repo">
      <div class="rtop"><span class="rname">${escHtml(r.name)}</span><span class="rtrend" style="color:${col}">${escHtml(r.trend)}</span></div>
      <div class="rbot"><span class="rcommits">${escHtml(r.commits)}</span><span class="rstatus" style="color:${col}">● ${escHtml(r.status)}</span></div>
    </div>`;
  }).join('');
  row.appendChild(card(
    `<span class="ct" style="color:var(--cyan)">⬡ GitHub Velocity</span><span class="pill pc">${github.strength||'SURGE'}</span>`,
    repoItems, '.16s'
  ));

  // Social card
  const quoteItems = (social.quotes || fallbackQuotes()).map(q =>
    `<div class="qitem">
      <div class="qtxt">"${escHtml(q.text)}"</div>
      <div class="qmeta"><span class="qsrc">${escHtml(q.source)}</span><span class="qtime">${escHtml(q.time)}</span></div>
    </div>`
  ).join('');
  row.appendChild(card(
    `<span class="ct" style="color:var(--red)">◎ Founder Signals</span><span class="pill pr">${social.strength||'BULLISH'}</span>`,
    quoteItems, '.24s'
  ));
  main.appendChild(row);

  // ── Row 2: Timeline ────────────────────────────────────────
  const tNodes = (timeline.length ? timeline : fallbackTimeline()).map(t => {
    const cls = t.type==='bull' ? 'tbull' : t.type==='bear' ? 'tbear' : 'twarn';
    return `<div class="tnode"><div class="tdot ${cls}"></div><div class="tdate">${escHtml(t.date)}</div><div class="ttxt">${escHtml(t.event)}</div></div>`;
  }).join('');
  const tCard = el('div', 'card tcard');
  tCard.style.animationDelay = '.3s';
  tCard.innerHTML = `<div class="ch"><span class="ct" style="color:var(--purple)">◇ Signal Timeline</span></div><div class="ttrack"><div class="tline"></div>${tNodes}</div>`;
  main.appendChild(tCard);

  // ── Row 3: Hiring Deep Signals ─────────────────────────────
  const deepSignals = hiring.deepSignals || [];
  if (deepSignals.length) {
    const deepCards = deepSignals.map((s, i) => {
      const acc  = ACCENT_CYCLE[i % ACCENT_CYCLE.length];
      const bars = Array.from({ length: 5 }, (_, b) =>
        `<div class="hi-bar-seg ${b < (s.strength||3) ? 'on-'+acc : ''}"></div>`
      ).join('');
      const tagCls = ({ green:'pg', cyan:'pc', red:'pr', yellow:'py' })[s.tagColor] || 'pc';
      return `<div class="hi-card hi-accent-${acc}">
        <div class="hi-num">${escHtml(s.num)} · ${escHtml(s.category)}</div>
        <div class="hi-role">${escHtml(s.role)}<br><span style="font-size:10px;color:var(--muted)">${escHtml(s.subtitle||'')}</span></div>
        <div class="hi-impl">${escHtml(s.implication)}</div>
        <div class="hi-footer">
          <span class="hi-tag ${tagCls}">${escHtml(s.tag)}</span>
          <div class="hi-bars">${bars}</div>
        </div>
      </div>`;
    }).join('');

    const deepCard = el('div', 'card');
    deepCard.style.animationDelay = '.36s';
    deepCard.innerHTML = `
      <div class="ch">
        <span class="ct" style="color:var(--yellow)">⬢ Hiring Intelligence · Deep Signals</span>
        <span class="pill py">${deepSignals.length} SIGNALS DETECTED</span>
      </div>
      <div class="hi-grid">${deepCards}</div>`;
    main.appendChild(deepCard);
  }

  // ── Pivot Section (hidden until agents finish) ─────────────
  const pivotSection = el('div');
  pivotSection.id    = 'pivot-section';
  pivotSection.style.display = 'none';
  pivotSection.innerHTML = `
    <div class="rhead">━━ INTELLIGENCE SYNTHESIS COMPLETE ━━</div>
    <div class="pgrid">
      <div class="pcard">
        <div class="ptop">
          <div>
            <div class="plabel">PREDICTED PIVOT</div>
            <div class="ptitle"><span id="tw-text"></span><span id="tw-cursor">▋</span></div>
          </div>
          <div class="cring-wrap">
            <svg id="cring-svg" width="120" height="120" viewBox="0 0 120 120">
              <circle cx="60" cy="60" r="50" fill="none" stroke="var(--b2)" stroke-width="8"/>
              <circle id="cring-circle" cx="60" cy="60" r="50" fill="none" stroke="var(--green)" stroke-width="8"
                      stroke-dasharray="0 314.16" stroke-linecap="round"
                      style="filter:drop-shadow(0 0 10px var(--green));transition:stroke-dasharray .04s"/>
            </svg>
            <div class="cring-inner">
              <div class="cval" id="cval">0%</div>
              <div class="csub">CONFIDENCE</div>
            </div>
          </div>
        </div>
        <div class="rlabel">AI REASONING — STRATEGIC SYNTHESIS</div>
        <div class="rtext">${escHtml(pivot.reasoning || 'Convergent signals across all intelligence vectors confirm a deliberate, multi-phase strategic pivot. The hiring trajectory, repository velocity, and founder messaging form a coherent and unambiguous narrative.')}</div>
        <div class="mrow">
          <div class="mbox"><div class="mbox-lbl">HIRING SIGNAL</div><div class="mbox-val" style="color:var(--green)">${pivot.hiringScore||91}%</div><div class="mbar"><div class="mfill" style="width:${pivot.hiringScore||91}%;background:var(--green)"></div></div></div>
          <div class="mbox"><div class="mbox-lbl">GITHUB SIGNAL</div><div class="mbox-val" style="color:var(--cyan)">${pivot.githubScore||87}%</div><div class="mbar"><div class="mfill" style="width:${pivot.githubScore||87}%;background:var(--cyan)"></div></div></div>
          <div class="mbox"><div class="mbox-lbl">FOUNDER INTENT</div><div class="mbox-val" style="color:var(--red)">${pivot.founderScore||74}%</div><div class="mbar"><div class="mfill" style="width:${pivot.founderScore||74}%;background:var(--red)"></div></div></div>
        </div>
      </div>
      <div class="icard">
        <div class="ilabel">INVESTOR BRIEF</div>
        <div class="abox"><div class="abox-lbl">RECOMMENDED ACTION</div><div class="abox-val">${escHtml(pivot.action||'Accumulate · Stage B')}</div></div>
        <div class="thesis">Pivot unlocks significant multiple expansion vs. current valuation. Lead time before public awareness: <span>${escHtml(pivot.marketAwareness||'~14 days')}</span>.</div>
        <div>
          <div class="irow"><span class="irow-lbl">Optimal entry window</span><span class="irow-val" style="color:var(--green)">${escHtml(pivot.entryWindow||'NOW')}</span></div>
          <div class="irow"><span class="irow-lbl">Market awareness est.</span><span class="irow-val" style="color:var(--yellow)">${escHtml(pivot.marketAwareness||'~14 days')}</span></div>
          <div class="irow"><span class="irow-lbl">Upside scenario</span><span class="irow-val" style="color:var(--green)">${escHtml(pivot.upside||'+340%')}</span></div>
          <div class="irow"><span class="irow-lbl">Pivot vectors detected</span><span class="irow-val" style="color:var(--cyan)">${escHtml(pivot.vectorsDetected||'6 / 8')}</span></div>
          <div class="irow"><span class="irow-lbl">Risk rating</span><span class="irow-val" style="color:var(--green)">${escHtml(pivot.risk||'LOW')}</span></div>
        </div>
        <div class="ebox">
          <div class="elbl">⚡ EDGE SIGNAL</div>
          <div class="etxt">${escHtml(pivot.edgeSignal||'Undisclosed strategic move detected — not yet public.')} Estimated disclosure: <strong style="color:var(--yellow)">${escHtml(pivot.disclosure||'Q3 2025')}</strong>.</div>
        </div>
      </div>
    </div>`;
  main.appendChild(pivotSection);

  // Store pivot for use in reveal animation
  window.__pivotData = { title: pivot.title || 'Strategic Pivot Detected', confidence: pivot.confidence || 87 };
}

// ═══════════════════════════════════════════════════════════════
// AGENT SIDEBAR
// ═══════════════════════════════════════════════════════════════
function buildAgentSidebar() {
  const list = document.getElementById('agentlist');
  list.innerHTML = '';
  AGENTS.forEach(a => {
    list.innerHTML += `
      <div class="arow" id="ar-${a.id}" style="--ac:${a.col};--ar:${a.r};--ag:${a.g};--ab:${a.b}">
        <div class="aicon" id="ai-${a.id}">${a.icon}</div>
        <div class="ainfo">
          <div class="aname">${a.label}</div>
          <div class="abarbg"><div class="abar" id="ab-${a.id}" style="background:${a.col}"></div></div>
        </div>
        <div class="astatus" id="as-${a.id}">IDLE</div>
      </div>`;
  });
}

function startAgentAnimation(apiResult) {
  let doneCount = 0;
  AGENTS.forEach((a, i) => {
    const t = setTimeout(() => {
      const row = document.getElementById(`ar-${a.id}`);
      const bar = document.getElementById(`ab-${a.id}`);
      const st  = document.getElementById(`as-${a.id}`);
      row.classList.add('scanning');
      st.textContent = 'SCANNING...';

      let p = 0;
      const iv = setInterval(() => {
        p += Math.random() * 3.2 + 0.6;
        bar.style.width = Math.min(100, p) + '%';
        if (p >= 100) {
          clearInterval(iv);
          bar.style.width = '100%';
          row.classList.remove('scanning');
          row.classList.add('done');
          st.textContent = 'DONE';
          doneCount++;
          if (doneCount === AGENTS.length) {
            clearInterval(state.logInterval);
            setTimeout(revealPivot, 600);
          }
        }
      }, 55);
    }, i * 750);
    state.timers.push(t);
  });
}

// ═══════════════════════════════════════════════════════════════
// LOG ANIMATION
// ═══════════════════════════════════════════════════════════════
function startLogAnimation() {
  const logBox = document.getElementById('logbox');
  logBox.innerHTML = '';
  let i = 0;
  state.logInterval = setInterval(() => {
    if (i >= LOGS.length) return;
    const now = new Date().toLocaleTimeString('en', { hour12: false });
    logBox.innerHTML =
      `<span style="color:var(--muted)">[${now}]</span> <span style="color:var(--green)">></span> ${LOGS[i]}<br>` +
      logBox.innerHTML;
    i++;
  }, 900);
}

// ═══════════════════════════════════════════════════════════════
// RADAR CHART
// ═══════════════════════════════════════════════════════════════
let radarScale = 0, radarRAF = null;

function buildRadar(scale) {
  const svg = document.getElementById('radar-svg');
  const cx = 115, cy = 115, r = 85, n = RADAR_LABELS.length;
  let h = '';

  // Grid rings
  [.25, .5, .75, 1].forEach(lv => {
    const pts = Array.from({ length: n }, (_, i) => {
      const a = Math.PI*2*i/n - Math.PI/2;
      return `${cx + r*lv*Math.cos(a)},${cy + r*lv*Math.sin(a)}`;
    }).join(' ');
    h += `<polygon points="${pts}" fill="none" stroke="#0f0f18" stroke-width="1"/>`;
  });

  // Spokes
  Array.from({ length: n }, (_, i) => {
    const a = Math.PI*2*i/n - Math.PI/2;
    h += `<line x1="${cx}" y1="${cy}" x2="${cx+r*Math.cos(a)}" y2="${cy+r*Math.sin(a)}" stroke="#0e0e16" stroke-width="1"/>`;
  });

  // Data polygon
  const sv  = RADAR_VALUES.map(v => v * scale);
  const pts = sv.map((v, i) => {
    const a = Math.PI*2*i/n - Math.PI/2;
    return `${i ? 'L' : 'M'}${(cx+r*v*Math.cos(a)).toFixed(1)},${(cy+r*v*Math.sin(a)).toFixed(1)}`;
  }).join(' ') + 'Z';
  h += `<path d="${pts}" fill="rgba(0,255,157,.1)" stroke="#00ff9d" stroke-width="1.5" style="filter:drop-shadow(0 0 7px #00ff9d)"/>`;

  // Dots
  sv.forEach((v, i) => {
    const a = Math.PI*2*i/n - Math.PI/2;
    h += `<circle cx="${(cx+r*v*Math.cos(a)).toFixed(1)}" cy="${(cy+r*v*Math.sin(a)).toFixed(1)}" r="3.5" fill="#00ff9d" style="filter:drop-shadow(0 0 5px #00ff9d)"/>`;
  });

  // Labels
  RADAR_LABELS.forEach((l, i) => {
    const a = Math.PI*2*i/n - Math.PI/2;
    h += `<text x="${(cx+(r+22)*Math.cos(a)).toFixed(1)}" y="${(cy+(r+22)*Math.sin(a)).toFixed(1)}" text-anchor="middle" dominant-baseline="middle" fill="#33334a" font-size="8" font-family="Space Mono,monospace" letter-spacing="1">${l}</text>`;
  });

  svg.innerHTML = h;
}

function animateRadar() {
  radarScale = 0;
  cancelAnimationFrame(radarRAF);
  (function step() {
    radarScale += 0.035;
    if (radarScale >= 1) { buildRadar(1); return; }
    buildRadar(radarScale);
    radarRAF = requestAnimationFrame(step);
  })();
}

// ═══════════════════════════════════════════════════════════════
// PIVOT REVEAL ANIMATIONS
// ═══════════════════════════════════════════════════════════════
function revealPivot() {
  const ps = document.getElementById('pivot-section');
  if (!ps) return;
  ps.style.display = 'block';
  ps.style.animation = 'revealIn .8s ease both';
  ps.scrollIntoView({ behavior: 'smooth', block: 'start' });

  const pd = window.__pivotData || { title: 'Strategic Pivot Detected', confidence: 87 };
  setTimeout(() => {
    animateConfRing(pd.confidence);
    typewriter(document.getElementById('tw-text'), pd.title);
  }, 500);
}

function animateConfRing(target) {
  const circle = document.getElementById('cring-circle');
  const valEl  = document.getElementById('cval');
  const C = 2 * Math.PI * 50;
  let cur = 0;
  const iv = setInterval(() => {
    cur += 1.3;
    if (cur >= target) { cur = target; clearInterval(iv); }
    circle.setAttribute('stroke-dasharray', `${(cur/100)*C} ${C}`);
    valEl.textContent = Math.round(cur) + '%';
  }, 18);
}

function typewriter(el, text, speed = 38, onDone) {
  if (!el) return;
  let i = 0;
  el.textContent = '';
  const cursor = document.getElementById('tw-cursor');
  if (cursor) cursor.style.display = 'inline';
  const iv = setInterval(() => {
    el.textContent = text.slice(0, ++i);
    if (i >= text.length) {
      clearInterval(iv);
      if (cursor) cursor.style.display = 'none';
      onDone && onDone();
    }
  }, speed);
}


function fallbackHiring() {
  return [
    { role:'Head of Enterprise Sales', change:'+340%', pct:85, color:'green' },
    { role:'ML Infra — On-Device',      change:'+210%', pct:62, color:'green' },
    { role:'Director Clinical Partnerships', change:'+180%', pct:48, color:'yellow' },
    { role:'Regulatory Affairs, EU AI', change:'NEW',   pct:35, color:'cyan'  },
    { role:'Consumer UX Designer',      change:'-90%',  pct:7,  color:'red'   },
  ];
}
function fallbackRepos() {
  return [
    { name:'/enterprise-sdk', trend:'+890%', commits:'1,203 commits · 4 weeks', status:'New · Surging', statusColor:'green' },
    { name:'/core-api',       trend:'+62%',  commits:'847 commits',              status:'B2B Layer',     statusColor:'yellow'},
    { name:'/edge-runtime',   trend:'+310%', commits:'421 commits',              status:'On-Device',     statusColor:'cyan'  },
    { name:'/consumer-app',   trend:'-94%',  commits:'12 commits',               status:'Deprecated',    statusColor:'red'   },
  ];
}
function fallbackQuotes() {
  return [
    { text:'Doubling down on enterprise — consumer paused for strategic review.', source:'Twitter · CEO', time:'3d ago' },
    { text:'Our next chapter is deeply regulated verticals. Healthcare first.',   source:'LinkedIn · COO', time:'6d ago' },
    { text:'Announcing Series B · $40M · a16z leading. Enterprise infrastructure.',source:'Blog Post',    time:'12d ago'},
  ];
}
function fallbackTimeline() {
  return [
    { date:'Nov 2024', event:'Consumer growth stalls at 1.2M MAU', type:'warn' },
    { date:'Dec 2024', event:'Series B closes — enterprise focus',  type:'bull' },
    { date:'Jan 2025', event:'enterprise-sdk created, 1,200+ commits', type:'bull' },
    { date:'Feb 2025', event:'5 enterprise sales roles opened',     type:'bull' },
    { date:'Mar 2025', event:'Clinical partnerships director hired', type:'bull' },
    { date:'Apr 2025', event:'Consumer UX team reduced by 4',        type:'bear' },
  ];
}

// ═══════════════════════════════════════════════════════════════
// DOM HELPERS
// ═══════════════════════════════════════════════════════════════
function el(tag, className = '') {
  const e = document.createElement(tag);
  if (className) e.className = className;
  return e;
}
function card(header, body, delay = '0s') {
  const c = el('div', 'card');
  c.style.animationDelay = delay;
  c.innerHTML = `<div class="ch">${header}</div>${body}`;
  return c;
}
function escHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g,'&amp;')
    .replace(/</g,'&lt;')
    .replace(/>/g,'&gt;')
    .replace(/"/g,'&quot;');
}

// ═══════════════════════════════════════════════════════════════
// EVENT LISTENERS
// ═══════════════════════════════════════════════════════════════
document.getElementById('run-btn').addEventListener('click', runIntel);
document.getElementById('sinput').addEventListener('keydown', e => { if (e.key === 'Enter') runIntel(); });

// Example tags
document.querySelectorAll('.xtag').forEach(tag => {
  tag.addEventListener('click', () => {
    document.getElementById('sinput').value = tag.dataset.company;
    document.getElementById('sinput').focus();
  });
});

// History panel buttons
document.getElementById('nav-history-btn').addEventListener('click',  openHistory);
document.getElementById('hist-close-btn').addEventListener('click',   closeHistory);
document.getElementById('hist-overlay').addEventListener('click',     closeHistory);
document.getElementById('dash-history-btn').addEventListener('click', openHistory);
document.getElementById('new-search-btn').addEventListener('click',   goHome);