import { EXAM_TRACKS, getTrackById } from '../data/curriculum.js';
import { computeLevelInfo, computeLeagueInfo, buildLeagueStandings, store } from '../state/store.js';
import { computeStatsSnapshot } from '../utils/statsAnalytics.js';
import { getTrackBundle, isTrackUnlocked } from '../utils/billing.js';
import { BANNER_THEMES, isBannerThemeUnlocked } from '../data/qotd.js';

let selectedStatsTrack = 'all';
let expandedExamIdx = 0;
let bannerThemesOpen = false;
let bannerScrollWired = false;
let bannerLastTouchY = 0;

/* Stitch "Stats & Readiness" banner expansion: progress 0..1 driven by
   scroll-up at the top of the page (wheel/touch), lerped via rAF. */
let bannerProgress = 0;
let bannerTarget = 0;
let bannerRafId = null;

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
  const lvlInfo = computeLevelInfo(state.dragon.xp, state.dragon.species);
  const isSerious = state.mode === 'serious';
  const [skyA, skyB, skyC] = activeTheme.sky;
  const stars = activeTheme.stars ? PIXEL_STARS.map((st, i) => `
        <span class="pixel-banner-star" style="left:${(st.x / 240 * 100).toFixed(2)}%; top:${st.y}%; width:${st.s}px; height:${st.s}px; animation-delay:${(i * 0.35).toFixed(2)}s;"></span>`).join('') : '';

  const filterPill = (id, label) => `
        <button type="button" role="tab" aria-selected="${selectedStatsTrack === id}" class="stats-filter-pill${selectedStatsTrack === id ? ' is-active' : ''}" data-stats-track="${id}">${esc(label)}</button>`;

  const modal = bannerThemesOpen ? `
  <div class="stats-banner-modal" id="banner-picker-modal" role="dialog" aria-modal="true" aria-label="Choose banner">
    <div class="stats-banner-modal-card">
      <div class="stats-banner-modal-head">
        <div class="stats-banner-modal-title">
          <h2>Choose Banner</h2>
          <span>Win pixel-art banners in leagues &amp; exams</span>
        </div>
        <button type="button" class="stats-icon-btn stats-icon-btn-dark" id="banner-picker-close" aria-label="Close banner picker">
          <span class="material-symbols-outlined" aria-hidden="true">close</span>
        </button>
      </div>
      <div class="stats-banner-grid">
        ${BANNER_THEMES.map(theme => {
          const unlocked = isBannerThemeUnlocked(theme, state);
          const isActive = theme.id === activeTheme.id;
          const themeStars = theme.stars ? PIXEL_STARS.slice(0, 8).map(st => `
            <span class="pixel-banner-star" style="left:${(st.x / 240 * 100).toFixed(2)}%; top:${st.y}%; width:${st.s}px; height:${st.s}px;"></span>`).join('') : '';
          return `
            <button type="button" class="banner-theme-card${isActive ? ' is-active' : ''}${unlocked ? '' : ' is-locked'}" data-banner-theme="${theme.id}" ${unlocked ? '' : 'disabled'} title="${unlocked ? esc(theme.name) : esc(theme.unlockHint)}">
              <span class="banner-theme-art" style="background:linear-gradient(180deg, ${theme.sky[0]}, ${theme.sky[1]} 55%, ${theme.sky[2]}); --banner-sil:${theme.silhouette};">
                ${themeStars}
                <svg viewBox="0 0 240 72" preserveAspectRatio="none" aria-hidden="true"><path d="${PIXEL_SKYLINE}" fill="var(--banner-sil)" /></svg>
                ${unlocked ? '' : '<span class="material-symbols-outlined banner-theme-lock">lock</span>'}
              </span>
              <span class="banner-theme-meta">
                <span class="banner-theme-name">${esc(theme.name)}</span>
                ${isActive
                  ? '<span class="stats2-chip stats2-chip-primary">Equipped</span>'
                  : unlocked
                    ? '<span class="stats2-chip">Tap to equip</span>'
                    : `<span class="stats2-chip">${esc(theme.unlockHint)}</span>`}
              </span>
            </button>`;
        }).join('')}
      </div>
    </div>
  </div>` : '';

  return `
    <header class="stats-header" id="pixel-banner" style="--sky-a:${skyA}; --sky-b:${skyB}; --sky-c:${skyC}; --banner-sil:${activeTheme.silhouette}; --banner-accent:${activeTheme.accent};">
      <div class="stats-header-bg" id="active-banner-art" aria-hidden="true" style="opacity:${(0.45 + bannerProgress * 0.55).toFixed(2)};">
        <div class="stats-header-sky">${stars}</div>
        <svg class="pixel-banner-silhouette" viewBox="0 0 240 72" preserveAspectRatio="none" aria-hidden="true">
          <path d="${PIXEL_SKYLINE}" fill="var(--banner-sil)" />
        </svg>
      </div>
      <div class="stats-header-row">
        <div class="stats-header-identity" id="header-brand-text">
          <img class="stats-header-avatar" id="header-profile-avatar" src="./assets/sprites/icon-dragon-head-cut.png?v=1" alt="" aria-hidden="true" />
          <div class="stats-header-brandtext">
            <div class="stats-header-brandrow">
              <span class="stats-header-brand">PrepDragon</span>
              <span class="stats-chip-label">STATS</span>
            </div>
            <span class="stats-header-sub">Lv ${lvlInfo.level} ${esc(state.dragon.name)} · ${state.dragon.xp} XP</span>
          </div>
        </div>
        <div class="stats-header-actions">
          <button type="button" class="stats-exam-toggle" id="banner-exam-toggle" aria-label="Switch to Exam Mode" title="Toggle Exam Mode">
            <span>Exam</span>
            <span class="stats-exam-state">${isSerious ? 'ON' : 'OFF'}</span>
          </button>
          <button type="button" class="stats-icon-btn" id="banner-customize-btn" title="Customize banner" aria-label="Customize banner">
            <span class="material-symbols-outlined" aria-hidden="true">palette</span>
          </button>
        </div>
      </div>
      <div class="stats-filter-strip" id="header-filter-strip" role="tablist" aria-label="Filter stats by exam">
        ${filterPill('all', 'All Exams')}
        ${EXAM_TRACKS.map(t => filterPill(t.id, t.shortName)).join('')}
      </div>
      <div class="stats-banner-spacer" id="banner-expand-spacer" style="height:${Math.round(bannerProgress * 144)}px; opacity:${bannerProgress.toFixed(2)};">
        <span class="stats-banner-status" id="active-banner-status">${esc(activeTheme.name)} · Equipped</span>
        <button type="button" class="stats-icon-btn stats-icon-btn-dark" id="banner-collapse-btn" aria-label="Collapse banner">
          <span class="material-symbols-outlined" aria-hidden="true">expand_less</span>
        </button>
      </div>
    </header>
    ${modal}`;
}

function applyBannerProgress(p) {
  const spacer = document.getElementById('banner-expand-spacer');
  if (!spacer) return;
  const bg = document.getElementById('active-banner-art');
  const brandText = document.getElementById('header-brand-text');
  const examToggle = document.getElementById('banner-exam-toggle');
  const filterStrip = document.getElementById('header-filter-strip');
  const avatar = document.getElementById('header-profile-avatar');
  const customizeBtn = document.getElementById('banner-customize-btn');

  spacer.style.height = Math.round(p * 144) + 'px';
  spacer.style.opacity = String(p);
  if (bg) bg.style.opacity = String(0.45 + p * 0.55);

  const fadeOut = Math.max(0, 1 - p * 1.25);
  if (brandText) brandText.style.opacity = String(fadeOut);
  if (examToggle) examToggle.style.opacity = String(fadeOut);
  if (filterStrip) filterStrip.style.opacity = String(fadeOut);
  const pe = fadeOut < 0.1 ? 'none' : 'auto';
  if (examToggle) examToggle.style.pointerEvents = pe;
  if (filterStrip) filterStrip.style.pointerEvents = pe;

  const subtleAlpha = String(1 - p * 0.55);
  if (avatar) avatar.style.opacity = subtleAlpha;
  if (customizeBtn) customizeBtn.style.opacity = subtleAlpha;
}

function animateBanner() {
  const diff = bannerTarget - bannerProgress;
  if (Math.abs(diff) < 0.005) {
    bannerProgress = bannerTarget;
    applyBannerProgress(bannerProgress);
    bannerRafId = null;
    return;
  }
  bannerProgress += diff * 0.16;
  applyBannerProgress(bannerProgress);
  bannerRafId = requestAnimationFrame(animateBanner);
}

function setBannerTarget(val) {
  bannerTarget = Math.max(0, Math.min(1, val));
  if (!bannerRafId) bannerRafId = requestAnimationFrame(animateBanner);
}

function wireBannerScrollUp() {
  if (bannerScrollWired) return;
  bannerScrollWired = true;

  // Smoothly expand header banner when scrolling up at top; collapse when scrolling down
  window.addEventListener('wheel', (e) => {
    if (!document.getElementById('pixel-banner')) return;
    if (window.scrollY <= 4 && e.deltaY < 0) {
      setBannerTarget(bannerTarget + Math.min(0.35, Math.abs(e.deltaY) / 140));
    } else if (e.deltaY > 0 && bannerTarget > 0) {
      setBannerTarget(bannerTarget - Math.min(0.4, e.deltaY / 120));
    }
  }, { passive: true });

  window.addEventListener('touchstart', (e) => {
    bannerLastTouchY = e.touches[0].clientY;
  }, { passive: true });

  window.addEventListener('touchmove', (e) => {
    if (!document.getElementById('pixel-banner')) return;
    const dy = e.touches[0].clientY - bannerLastTouchY;
    bannerLastTouchY = e.touches[0].clientY;
    if (window.scrollY <= 4 && dy > 0) {
      setBannerTarget(bannerTarget + dy / 140);
    } else if (dy < 0 && bannerTarget > 0) {
      setBannerTarget(bannerTarget + dy / 110);
    }
  }, { passive: true });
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

      <!-- Score Overview & Readiness (Stitch: big %, league chip, benchmark bar, 2x2 stats) -->
      <section class="card stats-overview-card stats2-card" aria-labelledby="stats-readiness-heading">
        <div class="stats2-top">
          <div class="stats2-headline-block">
            <span class="stats2-label">${activeTrack ? `${activeTrack.shortName} Score Overview` : 'Score Overview & Readiness'}</span>
            <h1 class="stats2-headline" id="stats-readiness-heading">${headlineValue}</h1>
          </div>
          ${!isSerious ? `<button type="button" class="stats2-chip" data-nav="league" title="View league podium" style="border-color:${league.color}; color:${league.color}; display:inline-flex; align-items:center; gap:5px;"><img class="ui-icon-xs" src="./assets/sprites/icon-trophy.png?v=1" alt="" aria-hidden="true" /> ${esc(league.name)}</button>` : ''}
        </div>

        <p class="stats2-sub">${esc(headlineSub)}</p>

        <div class="cb-gauge-wrap">
          <div class="cb-gauge-labels stats2-gauge-labels">
            <span>0%</span>
            <span class="stats2-bench-lbl">Benchmark: ${benchmarkPct}%+</span>
            <span>100%</span>
          </div>
          <div class="cb-gauge-track" aria-label="Score readiness ${ov.readinessPct}%">
            <div class="cb-gauge-benchmark" style="left:${benchmarkPct}%; width:${100 - benchmarkPct}%;"></div>
            <div class="cb-gauge-fill" style="width:${ov.readinessPct}%;"></div>
            <div class="cb-gauge-marker" style="left:${ov.readinessPct}%;" title="${ov.readinessPct}%"></div>
          </div>
          <div class="cb-gauge-foot stats2-gauge-foot">
            <span>Current Readiness: <strong>${ov.readinessPct}%</strong></span>
            ${ov.examDeltaPct !== null ? `
              <span class="chip ${ov.examDeltaPct >= 0 ? 'chip-mastered' : ''}">
                ${ov.examDeltaPct >= 0 ? '+' : ''}${ov.examDeltaPct}% Exam Growth
              </span>
            ` : '<span>Take 2+ exams to track score delta</span>'}
          </div>
        </div>

        <div class="stats2-kpi-grid">
          <div class="stats2-kpi">
            <span class="stats2-kpi-label">Accuracy</span>
            <span class="stats2-kpi-value">${ov.overallAccuracyPct !== null ? `${ov.overallAccuracyPct}%` : '—'}</span>
          </div>
          <div class="stats2-kpi">
            <span class="stats2-kpi-label">Exams</span>
            <span class="stats2-kpi-value">${ov.examsTaken}</span>
          </div>
          <div class="stats2-kpi">
            <span class="stats2-kpi-label">Mastered</span>
            <span class="stats2-kpi-value stats2-kpi-primary">${ov.masteredCount} / ${ov.totalSkills}</span>
          </div>
          <div class="stats2-kpi">
            <span class="stats2-kpi-label">Avg Pace</span>
            <span class="stats2-kpi-value">${ov.avgSecondsPerQ !== null ? `${ov.avgSecondsPerQ}s/Q` : '—'}</span>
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

          <div class="stats2-skill-list">
            ${snap.skills.map(sk => `
              <div class="stats2-skill-row">
                <div class="stats2-skill-main">
                  <span class="stats2-skill-track" style="color:${sk.trackColor};">${esc(sk.trackName)}</span>
                  <strong class="stats2-skill-title">${esc(sk.title)}</strong>
                  <span class="stats2-skill-meta">${sk.totalAttempts > 0 ? `${sk.totalAttempts} attempt${sk.totalAttempts === 1 ? '' : 's'} · ${esc(sk.bandLabel)} · ${sk.accuracyPct}%` : '0 attempts · Not Started'}</span>
                  <div class="cb-seg-bar stats2-seg" role="img" aria-label="Band ${sk.band} of 7 (${esc(sk.bandLabel)})">
                    ${Array.from({ length: 7 }, (_, i) => `
                      <span class="cb-seg ${i < sk.band ? `on ${sk.tier}` : ''}"></span>
                    `).join('')}
                  </div>
                </div>
                <button type="button" class="btn btn-sm btn-primary stats2-practice" data-stats-drill-track="${sk.trackId}" data-stats-drill-skill="${sk.id}">Practice</button>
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
  // Pixel banner header: picker modal, exam toggle, scroll-up expansion
  wireBannerScrollUp();
  root.querySelectorAll('[data-banner-theme]').forEach(btn => {
    btn.addEventListener('click', () => {
      store.setBannerTheme(btn.dataset.bannerTheme);
      bannerThemesOpen = false;
      rerender();
      setBannerTarget(1);
    });
  });
  const customizeBtn = root.querySelector('#banner-customize-btn');
  if (customizeBtn) {
    customizeBtn.addEventListener('click', () => { bannerThemesOpen = !bannerThemesOpen; rerender(); });
  }
  const pickerClose = root.querySelector('#banner-picker-close');
  if (pickerClose) {
    pickerClose.addEventListener('click', () => { bannerThemesOpen = false; rerender(); });
  }
  const pickerModal = root.querySelector('#banner-picker-modal');
  if (pickerModal) {
    pickerModal.addEventListener('click', (e) => {
      if (e.target === pickerModal) { bannerThemesOpen = false; rerender(); }
    });
  }
  const collapseBtn = root.querySelector('#banner-collapse-btn');
  if (collapseBtn) {
    collapseBtn.addEventListener('click', () => setBannerTarget(0));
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
