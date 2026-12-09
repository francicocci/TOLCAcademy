import { EXAM_TRACKS, getTrackById } from '../data/curriculum.js';
import { computeLevelInfo, computeLeagueInfo, buildLeagueStandings, store } from '../state/store.js';
import { computeStatsSnapshot } from '../utils/statsAnalytics.js';
import { getTrackBundle, isTrackUnlocked } from '../utils/billing.js';
import { BANNER_THEMES, isBannerThemeUnlocked } from '../data/qotd.js';

let selectedStatsTrack = 'all';
let expandedExamIdx = 0;
let bannerThemesOpen = false;
let bannerExpanded = false;
let bannerScrollWired = false;
let bannerLastScrollY = 0;

/* Pixel-art skyline silhouette shared by all banner themes.
   viewBox 0 0 240 72 — chunky 6px "pixels" for the Cozy Mode look. */
const PIXEL_SKYLINE = 'M0,72 L0,54 L6,54 L6,42 L12,42 L12,36 L18,36 L18,42 L24,42 L24,54 L30,54 L30,48 L36,48 L36,30 L42,30 L42,24 L48,24 L48,30 L54,30 L54,48 L60,48 L60,54 L66,54 L66,42 L72,42 L72,36 L78,36 L78,18 L84,18 L84,12 L90,12 L90,18 L96,18 L96,36 L102,36 L102,48 L108,48 L108,54 L114,54 L114,42 L120,42 L120,30 L126,30 L126,24 L132,24 L132,30 L138,30 L138,42 L144,42 L144,54 L150,54 L150,48 L156,48 L156,36 L162,36 L162,30 L168,30 L168,36 L174,36 L174,48 L180,48 L180,54 L186,54 L186,42 L192,42 L192,36 L198,36 L198,42 L204,42 L204,54 L210,54 L210,48 L216,48 L216,42 L222,42 L222,48 L228,48 L228,54 L234,54 L234,60 L240,60 L240,72 Z';
const PIXEL_STARS = [
  { x: 8, y: 10, s: 2 }, { x: 26, y: 6, s: 3 }, { x: 44, y: 14, s: 2 },
  { x: 62, y: 8, s: 2 }, { x: 80, y: 4, s: 3 }, { x: 98, y: 12, s: 2 },
  { x: 116, y: 6, s: 2 }, { x: 134, y: 10, s: 3 }, { x: 152, y: 5, s: 2 },
  { x: 170, y: 13, s: 2 }, { x: 188, y: 7, s: 3 }, { x: 206, y: 11, s: 2 },
  { x: 224, y: 6, s: 2 }, { x: 236, y: 15, s: 2 },
];

function renderPixelBanner(state) {
  const activeTheme = BANNER_THEMES.find(t => t.id === state.bannerTheme) || BANNER_THEMES[0];
  const league = computeLeagueInfo(state.dragon.xp);
  const [skyA, skyB, skyC] = activeTheme.sky;
  const stars = activeTheme.stars ? PIXEL_STARS.map((st, i) => `
        <span class="pixel-banner-star" style="left:${(st.x / 240 * 100).toFixed(2)}%; top:${st.y}%; width:${st.s}px; height:${st.s}px; animation-delay:${(i * 0.35).toFixed(2)}s;"></span>`).join('') : '';

  return `
    <section class="pixel-banner${bannerExpanded ? ' is-expanded' : ''}${bannerThemesOpen ? ' themes-open' : ''}" id="pixel-banner" style="--sky-a:${skyA}; --sky-b:${skyB}; --sky-c:${skyC}; --banner-sil:${activeTheme.silhouette}; --banner-accent:${activeTheme.accent};">
      <div class="pixel-banner-sky" aria-hidden="true">${stars}</div>
      <svg class="pixel-banner-silhouette" viewBox="0 0 240 72" preserveAspectRatio="none" aria-hidden="true">
        <path d="${PIXEL_SKYLINE}" fill="var(--banner-sil)" />
      </svg>
      <div class="pixel-banner-row">
        <div class="pixel-banner-identity px-secondary">
          <span class="pixel-banner-kicker">${esc(activeTheme.tagline)}</span>
          <span class="pixel-banner-title">${esc(activeTheme.name)} · ${esc(league.name)}</span>
        </div>
        <div class="pixel-banner-controls">
          <button type="button" class="pet-immune-pill pet-exam-pill${state.mode === 'serious' ? ' is-on' : ''}" id="banner-exam-toggle" title="Toggle Exam Mode">
            ${state.mode === 'serious' ? 'EXAM ON' : 'EXAM OFF'}
          </button>
          <button type="button" class="banner-icon-btn px-secondary" id="banner-customize-btn" title="Customize banner theme" aria-label="Customize banner theme">
            <span class="material-symbols-outlined">palette</span>
          </button>
        </div>
      </div>
      <div class="pixel-banner-themes px-secondary">
        ${BANNER_THEMES.map(theme => {
          const unlocked = isBannerThemeUnlocked(theme, state);
          const isActive = theme.id === activeTheme.id;
          return `
            <button type="button" class="banner-theme-chip${isActive ? ' is-active' : ''}${unlocked ? '' : ' is-locked'}" data-banner-theme="${theme.id}" ${unlocked ? '' : 'disabled'} title="${unlocked ? esc(theme.name) : esc(theme.unlockHint)}">
              <span class="banner-theme-swatch" style="background:linear-gradient(180deg, ${theme.sky[0]}, ${theme.sky[2]});"></span>
              <span class="banner-theme-name">${esc(theme.name)}</span>
              ${unlocked ? '' : '<span class="material-symbols-outlined banner-theme-lock">lock</span>'}
            </button>`;
        }).join('')}
      </div>
    </section>`;
}

function bannerScrollDelta(y) {
  const delta = y - bannerLastScrollY;
  bannerLastScrollY = y;
  if (delta < -6) bannerExpanded = true;
  else if (delta > 30) bannerExpanded = false;
  const banner = document.getElementById('pixel-banner');
  if (banner) banner.classList.toggle('is-expanded', bannerExpanded);
}

function wireBannerScrollUp() {
  if (bannerScrollWired) return;
  bannerScrollWired = true;
  let ticking = false;
  window.addEventListener('scroll', (e) => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      const t = e && e.target;
      const y = (t && t !== window && t.nodeType === 1 && typeof t.scrollTop === 'number') ? t.scrollTop : (window.scrollY || 0);
      bannerScrollDelta(y);
    });
  }, { passive: true, capture: true });
  window.addEventListener('wheel', (e) => {
    const banner = document.getElementById('pixel-banner');
    if (!banner || !banner.contains(e.target)) return;
    if (e.deltaY < -4) bannerExpanded = true;
    else if (e.deltaY > 24) bannerExpanded = false;
    banner.classList.toggle('is-expanded', bannerExpanded);
  }, { passive: true, capture: true });
}

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function renderStatsView(state) {
  const snap = computeStatsSnapshot(state, selectedStatsTrack);
  const ov = snap.overview;
  const lvlInfo = computeLevelInfo(state.dragon.xp, state.dragon.species);
  const league = computeLeagueInfo(state.dragon.xp);
  const isSerious = state.mode === 'serious';
  const isIbFilter = selectedStatsTrack.startsWith('ib-');
  const benchmarkPct = isIbFilter ? 72 : 75;
  const activeTrack = selectedStatsTrack === 'all' ? null : getTrackById(selectedStatsTrack);

  let headlineValue = `${ov.readinessPct}%`;
  let headlineSub = ov.examsTaken > 0
    ? `Avg across ${ov.examsTaken} exam${ov.examsTaken === 1 ? '' : 's'}`
    : ov.totalSolved > 0
      ? `Based on ${ov.totalSolved} practice attempts`
      : 'Complete practice or an exam to generate your score profile';

  if (isIbFilter) {
    headlineValue = ov.totalSolved > 0 || ov.examsTaken > 0 ? `Band ${ov.projectedIbGrade} / 7` : '—';
    headlineSub = `${ov.readinessPct}% readiness · Benchmark ${benchmarkPct}% (Band 6+)`;
  } else if (activeTrack) {
    headlineValue = ov.totalSolved > 0 || ov.examsTaken > 0 ? `${ov.readinessPct}%` : '—';
    headlineSub = `Benchmark ${benchmarkPct}% · ${activeTrack.scoring.label}`;
  }

  return `
    <div class="stats-page">
      ${renderPixelBanner(state)}
      <!-- Track Filter Bar -->
      <div class="card" style="padding:12px 16px;">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap;">
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            <button class="btn btn-sm ${selectedStatsTrack === 'all' ? 'btn-primary' : ''}" data-stats-track="all">All Exams</button>
            ${EXAM_TRACKS.map(t => `
              <button class="btn btn-sm ${selectedStatsTrack === t.id ? 'btn-primary' : ''}" data-stats-track="${t.id}">${t.shortName}</button>
            `).join('')}
          </div>
          ${!isSerious ? `
            <div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center;">
              <button type="button" class="chip league-pill league-pill-btn" data-nav="league" title="View league podium" style="border-color:${league.color}; display:inline-flex; align-items:center; gap:5px;"><img class="ui-icon-xs" src="./assets/sprites/icon-trophy.png?v=1" alt="" aria-hidden="true" /> ${league.name}</button>
              <span class="chip">Lv ${lvlInfo.level} · ${state.dragon.xp} XP · ${state.dragon.bestStreak} Best Streak</span>
            </div>
          ` : ''}
        </div>
      </div>

      <!-- Score Overview & Benchmark Gauge -->
      <section class="card stats-overview-card">
        <div class="stats-overview-top">
          <div>
            <div class="small muted" style="font-weight:700; text-transform:uppercase; letter-spacing:0.04em; display:flex; align-items:center; gap:8px;">
              <img class="ui-icon ui-icon-lg ui-icon-gamified" src="./assets/sprites/icon-abacus.png?v=3" alt="" aria-hidden="true" />
              ${activeTrack ? `${activeTrack.shortName} Score Overview` : 'Score Overview & Readiness'}
            </div>
            <div class="stats-headline">${headlineValue}</div>
            <div class="small muted">${headlineSub}</div>
          </div>

          <div class="stats-kpi-grid">
            <div class="stats-kpi">
              <div class="small muted">Accuracy</div>
              <div class="h2 mono">${ov.overallAccuracyPct !== null ? `${ov.overallAccuracyPct}%` : '—'}</div>
            </div>
            <div class="stats-kpi">
              <div class="small muted">Exams</div>
              <div class="h2 mono">${ov.examsTaken}</div>
            </div>
            <div class="stats-kpi">
              <div class="small muted">Mastered</div>
              <div class="h2 mono">${ov.masteredCount}/${ov.totalSkills}</div>
            </div>
            <div class="stats-kpi">
              <div class="small muted">Avg Pace</div>
              <div class="h2 mono">${ov.avgSecondsPerQ !== null ? `${ov.avgSecondsPerQ}s/Q` : '—'}</div>
            </div>
          </div>
        </div>

        <div class="cb-gauge-wrap">
          <div class="cb-gauge-labels">
            <span>0%</span>
            <span class="small muted">Benchmark: ${benchmarkPct}%+</span>
            <span>100%</span>
          </div>
          <div class="cb-gauge-track" aria-label="Score readiness ${ov.readinessPct}%">
            <div class="cb-gauge-benchmark" style="left:${benchmarkPct}%; width:${100 - benchmarkPct}%;"></div>
            <div class="cb-gauge-fill" style="width:${ov.readinessPct}%;"></div>
            <div class="cb-gauge-marker" style="left:${ov.readinessPct}%;" title="${ov.readinessPct}%"></div>
          </div>
          <div class="cb-gauge-foot">
            <span>Current Readiness: <strong>${ov.readinessPct}%</strong></span>
            ${ov.examDeltaPct !== null ? `
              <span class="chip ${ov.examDeltaPct >= 0 ? 'chip-mastered' : ''}">
                ${ov.examDeltaPct >= 0 ? '+' : ''}${ov.examDeltaPct}% Exam Growth
              </span>
            ` : '<span>Take 2+ exams to track score delta</span>'}
          </div>
        </div>
      </section>

      ${!isSerious ? `
        <section class="card league-card">
          <div class="section-header" style="margin-bottom:10px;">
            <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
              <img class="ui-icon" src="./assets/sprites/icon-trophy.png?v=1" alt="" aria-hidden="true" />
              <h2 class="h3" style="margin:0;">${league.name} Standings</h2>
            </div>
            <span class="small muted">${league.next ? `${league.next.minXp - state.dragon.xp} XP to ${league.next.name}` : 'Top League Reached'}</span>
          </div>
          <div class="league-ladder">
            ${buildLeagueStandings(state.dragon.xp, state.dragon.name).map(row => `
              <div class="league-row ${row.isSelf ? 'is-self' : ''}">
                <span class="league-rank">#${row.rank}</span>
                <span class="league-name">${esc(row.name)}</span>
                <span class="chip" style="font-size:0.68rem;">${row.badge}</span>
                <strong class="mono">${row.xp} XP</strong>
              </div>
            `).join('')}
          </div>
        </section>
      ` : ''}

      <!-- Core Score Insights: 7-Segment Knowledge & Skills + How to Improve -->
      <div class="grid-2" style="align-items:start;">
        <section class="card">
          <div class="section-header" style="margin-bottom:12px;">
            <div>
              <h2 class="h2">Knowledge &amp; Skills</h2>
              <div class="small muted">7-band performance across practice and exams</div>
            </div>
          </div>

          <div class="cb-skills-list">
            ${snap.skills.map(sk => `
              <div class="cb-skill-row">
                <div class="cb-skill-head">
                  <div style="min-width:0;">
                    ${snap.isAll ? `<span class="chip" style="border-color:${sk.trackColor}; color:${sk.trackColor}; font-size:0.65rem; padding:1px 6px; margin-right:6px;">${sk.trackName}</span>` : ''}
                    <strong style="font-size:0.9rem;">${esc(sk.title)}</strong>
                  </div>
                  <div class="small mono" style="white-space:nowrap;">
                    ${sk.totalAttempts > 0 ? `${sk.totalCorrect}/${sk.totalAttempts} · ${sk.accuracyPct}%` : '0 attempts'}
                  </div>
                </div>

                <div class="cb-skill-meter-row">
                  <div class="cb-seg-bar" role="img" aria-label="Band ${sk.band} of 7 (${sk.bandLabel})">
                    ${Array.from({ length: 7 }, (_, i) => `
                      <span class="cb-seg ${i < sk.band ? `on ${sk.tier}` : ''}"></span>
                    `).join('')}
                  </div>
                  <span class="cb-band-lbl ${sk.tier}">${sk.bandLabel}</span>
                  <button class="btn btn-sm" data-stats-drill-track="${sk.trackId}" data-stats-drill-skill="${sk.id}">Practice</button>
                </div>
              </div>
            `).join('')}
          </div>
        </section>

        <div style="display:flex; flex-direction:column; gap:18px;">
          <section class="card">
            <div class="section-header" style="margin-bottom:12px;">
              <div>
                <h2 class="h2">How to Improve</h2>
                <div class="small muted">Highest-impact next steps based on your scores</div>
              </div>
            </div>

            ${snap.recommendations.length === 0 ? `
              <div class="formula-row">
                <strong>Great standing across current topics!</strong>
                <div class="small muted" style="margin-top:4px;">Run another timed simulation or add custom questions to push further.</div>
              </div>
            ` : `
              <div style="display:flex; flex-direction:column; gap:10px;">
                ${snap.recommendations.map(rec => `
                  <div class="stats-rec-card">
                    <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
                      <span class="chip">${esc(rec.priority)}</span>
                      <button class="btn btn-sm btn-primary"
                        data-stats-action-nav="${rec.nav}"
                        data-stats-action-track="${rec.trackId || ''}"
                        data-stats-action-skill="${rec.skillId || ''}">
                        ${esc(rec.actionLabel)}
                      </button>
                    </div>
                    <div style="font-weight:700; margin-top:6px;">${esc(rec.title)}</div>
                    <div class="small muted" style="margin-top:2px;">${esc(rec.detail)}</div>
                  </div>
                `).join('')}
              </div>
            `}
          </section>

          <section class="card">
            <h3 class="h3" style="margin-bottom:10px;">Accuracy by Difficulty (Exams)</h3>
            ${['Easy', 'Medium', 'Hard'].every(k => snap.difficulties[k].total === 0) ? `
              <div class="small muted">Complete a timed exam to see Easy / Medium / Hard accuracy.</div>
            ` : `
              <div style="display:flex; flex-direction:column; gap:10px;">
                ${['Easy', 'Medium', 'Hard'].map(level => {
                  const d = snap.difficulties[level];
                  const pct = d.pct ?? 0;
                  return `
                    <div>
                      <div style="display:flex; justify-content:space-between; font-size:0.84rem; margin-bottom:4px;">
                        <span>${level}</span>
                        <span class="mono">${d.total > 0 ? `${d.correct}/${d.total} (${pct}%)` : 'No items'}</span>
                      </div>
                      <div class="progress-track">
                        <div class="progress-fill" style="width:${d.total > 0 ? pct : 0}%;"></div>
                      </div>
                    </div>
                  `;
                }).join('')}
              </div>
            `}
          </section>
        </div>
      </div>

      <!-- General Growth & Score Trends -->
      <div class="grid-2">
        <section class="card">
          <div class="section-header" style="margin-bottom:10px;">
            <div>
              <h2 class="h2">Score Trend Across Exams</h2>
              <div class="small muted">Percentage score trajectory over timed simulations</div>
            </div>
            ${ov.examDeltaPct !== null ? `
              <span class="chip ${ov.examDeltaPct >= 0 ? 'chip-mastered' : ''}">
                ${ov.examDeltaPct >= 0 ? '+' : ''}${ov.examDeltaPct}%
              </span>
            ` : ''}
          </div>
          ${renderExamTrendSvg(snap.examTrend, benchmarkPct)}
        </section>

        <section class="card">
          <div class="section-header" style="margin-bottom:10px;">
            <div>
              <h2 class="h2">General Growth &amp; Activity</h2>
              <div class="small muted">Questions solved &amp; daily accuracy</div>
            </div>
            <span class="chip">${ov.totalSolved} Solved</span>
          </div>
          ${renderDailyGrowthSvg(snap.dailyGrowth)}
        </section>
      </div>

      <!-- Cross-Exam Comparison -->
      <section class="card">
        <div class="section-header" style="margin-bottom:12px;">
          <div>
            <h2 class="h2">Cross-Exam Comparison</h2>
            <div class="small muted">Compare mastery, practice accuracy, and exam growth across all tracks</div>
          </div>
        </div>
        <div style="overflow-x:auto;">
          <table class="stats-table">
            <thead>
              <tr>
                <th>Track</th>
                <th>Board</th>
                <th>Mastery</th>
                <th>Practice Acc</th>
                <th>Exams</th>
                <th>Avg Score</th>
                <th>Growth</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              ${snap.trackSummaries.map(ts => {
                const unlocked = isTrackUnlocked(state, ts.id);
                const bundle = getTrackBundle(ts.id);
                const unlockPlanId = bundle === 'ib' ? 'cross-unlock-ib' : 'cross-unlock-tolc';
                return `
                <tr>
                  <td>
                    <span class="stats-track-dot" style="background:${ts.color};"></span>
                    <strong>${unlocked ? '' : '🔒 '}${esc(ts.shortName)}</strong>
                  </td>
                  <td><span class="chip">${ts.provider}</span></td>
                  <td>
                    <div style="display:flex; align-items:center; gap:8px; min-width:110px;">
                      <div class="progress-track" style="flex:1; height:7px;"><div class="progress-fill" style="width:${ts.masteryPct}%; background:${ts.color};"></div></div>
                      <span class="small mono">${ts.masteredCount}/${ts.totalSkills}</span>
                    </div>
                  </td>
                  <td class="mono">${ts.practiceAccuracyPct !== null ? `${ts.practiceAccuracyPct}%` : '—'}</td>
                  <td class="mono">${ts.examsTaken}</td>
                  <td class="mono">${ts.avgExamPct !== null ? `${ts.avgExamPct}%` : '—'}</td>
                  <td class="mono">${ts.examDeltaPct !== null ? `${ts.examDeltaPct >= 0 ? '+' : ''}${ts.examDeltaPct}%` : '—'}</td>
                  <td style="text-align:right; white-space:nowrap;">
                    <button class="btn btn-sm" data-stats-track="${ts.id}">Filter</button>
                    ${unlocked
                      ? `<button class="btn btn-sm btn-primary" data-stats-action-nav="exam" data-stats-action-track="${ts.id}">Exam</button>`
                      : `<button class="btn btn-sm btn-primary" data-open-billing="${unlockPlanId}">Unlock</button>`}
                  </td>
                </tr>
              `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </section>

      <!-- Exam Score Details -->
      <section class="card">
        <div class="section-header" style="margin-bottom:12px;">
          <div>
            <h2 class="h2">Exam Score Details</h2>
            <div class="small muted">Select any simulation to inspect breakdown and timing</div>
          </div>
        </div>
        ${snap.examsNewest.length === 0 ? `
          <div class="formula-row" style="display:flex; justify-content:space-between; align-items:center; gap:12px; flex-wrap:wrap;">
            <span class="small muted">No timed exams recorded in this filter yet.</span>
            <button class="btn btn-sm btn-primary" data-stats-action-nav="exam" data-stats-action-track="${selectedStatsTrack === 'all' ? state.selectedTrackId : selectedStatsTrack}">Start Exam</button>
          </div>
        ` : `
          <div style="display:flex; flex-direction:column; gap:10px;">
            ${snap.examsNewest.map((ex, idx) => {
              const pct = ex.maxScore ? Math.round((ex.netScore / ex.maxScore) * 100) : 0;
              const isOpen = expandedExamIdx === idx;
              const total = Math.max(1, ex.totalQuestions || (ex.correctCount + ex.wrongCount + ex.skippedCount));
              const cPct = (ex.correctCount / total) * 100;
              const wPct = (ex.wrongCount / total) * 100;
              const sPct = (ex.skippedCount / total) * 100;
              const pace = ex.elapsedSec && ex.totalQuestions ? `${Math.round(ex.elapsedSec / ex.totalQuestions)}s/Q` : ex.durationText;
              return `
                <div class="stats-exam-item ${isOpen ? 'open' : ''}">
                  <button type="button" class="stats-exam-row" data-stats-exam-idx="${idx}">
                    <div>
                      <strong>${esc(ex.trackName)}</strong>
                      <span class="small muted" style="margin-left:8px;">${esc(ex.dateLabel)} · ${esc(ex.durationText)}</span>
                    </div>
                    <div style="display:flex; align-items:center; gap:10px;">
                      <span class="mono" style="font-weight:800;">${ex.netScore}/${ex.maxScore} (${pct}%)</span>
                      ${String(ex.trackId || '').startsWith('ib-') ? `<span class="chip">Band ${ex.ibGrade}/7</span>` : ''}
                      <span>${isOpen ? '▾' : '▸'}</span>
                    </div>
                  </button>
                  ${isOpen ? `
                    <div class="stats-exam-detail">
                      <div class="cb-split-bar" title="Correct / Wrong / Skipped">
                        <span class="cb-split-c" style="width:${cPct}%;"></span>
                        <span class="cb-split-w" style="width:${wPct}%;"></span>
                        <span class="cb-split-s" style="width:${sPct}%;"></span>
                      </div>
                      <div class="small" style="display:flex; gap:14px; flex-wrap:wrap; margin-top:6px;">
                        <span><strong>${ex.correctCount}</strong> Correct</span>
                        <span><strong>${ex.wrongCount}</strong> Wrong</span>
                        <span><strong>${ex.skippedCount}</strong> Skipped</span>
                        <span>Pace: <strong>${pace}</strong></span>
                      </div>
                      ${ex.strategyNote ? `<div class="small muted" style="margin-top:6px;">${esc(ex.strategyNote)}</div>` : ''}
                    </div>
                  ` : ''}
                </div>
              `;
            }).join('')}
          </div>
        `}
      </section>
    </div>
  `;
}

function renderExamTrendSvg(trend, benchmarkPct) {
  if (!trend || trend.length === 0) {
    return `
      <div class="stats-chart-empty">
        <div class="small muted">No exam trend data yet. Complete a timed simulation to plot your growth curve.</div>
        <button class="btn btn-sm btn-primary" data-nav="exam">Launch Timed Exam</button>
      </div>
    `;
  }

  const W = 460;
  const H = 190;
  const padL = 36;
  const padR = 16;
  const padT = 16;
  const padB = 28;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const toY = pct => padT + plotH - (Math.max(0, Math.min(100, pct)) / 100) * plotH;
  const toX = idx => (trend.length === 1 ? padL + plotW / 2 : padL + (idx / (trend.length - 1)) * plotW);

  const pts = trend.map((pt, i) => ({ ...pt, x: toX(i), y: toY(pt.pct) }));
  const polyPoints = pts.map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const benchY = toY(benchmarkPct);

  return `
    <svg class="stats-chart-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Score trend across exams">
      ${[0, 25, 50, 75, 100].map(v => {
        const y = toY(v);
        return `
          <line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="currentColor" stroke-opacity="0.12" stroke-width="1" />
          <text x="${padL - 6}" y="${y + 4}" text-anchor="end" font-size="10" fill="currentColor" opacity="0.6">${v}%</text>
        `;
      }).join('')}
      <line x1="${padL}" y1="${benchY}" x2="${W - padR}" y2="${benchY}" stroke="#10b981" stroke-dasharray="4 4" stroke-width="1.5" />
      <text x="${W - padR}" y="${benchY - 4}" text-anchor="end" font-size="9.5" fill="#10b981">Benchmark ${benchmarkPct}%</text>
      ${pts.length > 1 ? `<polyline fill="none" stroke="var(--primary)" stroke-width="2.5" points="${polyPoints}" />` : ''}
      ${pts.map(p => `
        <g>
          <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="5" fill="${p.color}" stroke="#ffffff" stroke-width="1.5">
            <title>${esc(p.trackName)}: ${p.pct}% (${p.netScore}/${p.maxScore})</title>
          </circle>
          <text x="${p.x.toFixed(1)}" y="${(p.y - 9).toFixed(1)}" text-anchor="middle" font-size="10" font-weight="700" fill="currentColor">${p.pct}%</text>
          <text x="${p.x.toFixed(1)}" y="${H - 8}" text-anchor="middle" font-size="9.5" fill="currentColor" opacity="0.65">#${p.index} ${esc(p.trackName)}</text>
        </g>
      `).join('')}
    </svg>
  `;
}

function renderDailyGrowthSvg(days) {
  if (!days || days.length === 0) {
    return `
      <div class="stats-chart-empty">
        <div class="small muted">Solve practice questions or finish an exam to track daily volume and accuracy.</div>
        <button class="btn btn-sm btn-primary" data-nav="learn">Practice Topics</button>
      </div>
    `;
  }

  const W = 460;
  const H = 190;
  const padL = 32;
  const padR = 14;
  const padT = 20;
  const padB = 28;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const maxSolved = Math.max(4, ...days.map(d => d.solved));
  const slotW = plotW / days.length;
  const barW = Math.min(34, slotW * 0.62);

  return `
    <svg class="stats-chart-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Daily activity growth">
      <line x1="${padL}" y1="${padT + plotH}" x2="${W - padR}" y2="${padT + plotH}" stroke="currentColor" stroke-opacity="0.2" stroke-width="1" />
      ${days.map((d, i) => {
        const h = (d.solved / maxSolved) * plotH;
        const cH = (d.correct / maxSolved) * plotH;
        const x = padL + i * slotW + (slotW - barW) / 2;
        const y = padT + plotH - h;
        const cy = padT + plotH - cH;
        return `
          <g>
            <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${h.toFixed(1)}" rx="4" fill="var(--primary)" opacity="0.28">
              <title>${d.date}: ${d.correct}/${d.solved} correct (${d.accuracyPct}%)</title>
            </rect>
            <rect x="${x.toFixed(1)}" y="${cy.toFixed(1)}" width="${barW.toFixed(1)}" height="${cH.toFixed(1)}" rx="4" fill="var(--primary)" />
            <text x="${(x + barW / 2).toFixed(1)}" y="${(y - 5).toFixed(1)}" text-anchor="middle" font-size="9.5" font-weight="700" fill="currentColor">${d.solved} (${d.accuracyPct}%)</text>
            <text x="${(x + barW / 2).toFixed(1)}" y="${H - 8}" text-anchor="middle" font-size="9.5" fill="currentColor" opacity="0.65">${esc(d.label)}</text>
          </g>
        `;
      }).join('')}
    </svg>
  `;
}

export function wireStatsEvents(root, rerender) {
  // Pixel banner: theme chips, customize, exam toggle, scroll-up expansion
  wireBannerScrollUp();
  root.querySelectorAll('[data-banner-theme]').forEach(btn => {
    btn.addEventListener('click', () => {
      store.setBannerTheme(btn.dataset.bannerTheme);
      bannerThemesOpen = false;
      rerender();
    });
  });
  const customizeBtn = root.querySelector('#banner-customize-btn');
  if (customizeBtn) {
    customizeBtn.addEventListener('click', () => { bannerThemesOpen = !bannerThemesOpen; rerender(); });
  }
  const bannerExamToggle = root.querySelector('#banner-exam-toggle');
  if (bannerExamToggle) {
    bannerExamToggle.addEventListener('click', () => { store.toggleMode(); rerender(); });
  }

  root.querySelectorAll('[data-stats-track]').forEach(btn => {
    btn.addEventListener('click', () => {
      selectedStatsTrack = btn.dataset.statsTrack;
      expandedExamIdx = 0;
      rerender();
    });
  });

  root.querySelectorAll('[data-stats-drill-track]').forEach(btn => {
    btn.addEventListener('click', () => {
      store.navigate('learn', {
        trackId: btn.dataset.statsDrillTrack,
        skillId: btn.dataset.statsDrillSkill
      });
    });
  });

  root.querySelectorAll('[data-stats-action-nav]').forEach(btn => {
    btn.addEventListener('click', () => {
      const nav = btn.dataset.statsActionNav;
      const trackId = btn.dataset.statsActionTrack || undefined;
      const skillId = btn.dataset.statsActionSkill || undefined;
      store.navigate(nav, { trackId, skillId });
    });
  });

  root.querySelectorAll('[data-stats-exam-idx]').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.statsExamIdx);
      expandedExamIdx = expandedExamIdx === idx ? -1 : idx;
      rerender();
    });
  });
}
