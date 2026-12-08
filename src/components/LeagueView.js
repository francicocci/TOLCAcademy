import { LEAGUE_TIERS, computeLeagueInfo, buildLeagueStandings } from '../state/store.js';

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function initialsOf(name) {
  const clean = String(name || '?').replace(/\(.*?\)/g, '').trim();
  const parts = clean.split(/[\s·]+/).filter(Boolean);
  return ((parts[0]?.[0] || '?') + (parts[1]?.[0] || '')).toUpperCase();
}

const MEDALS = ['\u{1F947}', '\u{1F948}', '\u{1F949}']; // 🥇🥈🥉
const PODIUM_CLASS = ['rank-1', 'rank-2', 'rank-3'];

function renderPodiumColumn(row, idx, leagueColor) {
  const isSelf = !!row.isSelf;
  return `
    <div class="podium-col ${PODIUM_CLASS[idx]}" style="--podium-delay:${idx * 120}ms; --podium-color:${leagueColor};">
      <div class="podium-avatar ${isSelf ? 'is-self' : ''}" aria-hidden="true">
        <span>${esc(initialsOf(row.name))}</span>
      </div>
      <div class="podium-medal" aria-hidden="true">${MEDALS[idx]}</div>
      <div class="podium-name ${isSelf ? 'is-self' : ''}">${esc(row.name)}</div>
      <div class="podium-xp">${row.xp.toLocaleString()} XP</div>
      <div class="podium-block podium-block-${idx + 1}">
        <span class="podium-block-rank">#${idx + 1}</span>
      </div>
    </div>
  `;
}

export function renderLeagueView(state) {
  const xp = state.dragon.xp;
  const league = computeLeagueInfo(xp);
  const standings = buildLeagueStandings(xp, state.dragon.name);
  const self = standings.find(r => r.isSelf);
  const top3 = standings.slice(0, 3);
  const selfInPodium = top3.some(r => r.isSelf);

  // Order the podium visually: #2 left, #1 center, #3 right.
  const podiumOrder = [top3[1], top3[0], top3[2]].filter(Boolean);
  const podiumRows = podiumOrder.map(row => {
    const displayIdx = row.rank - 1;
    return renderPodiumColumn(row, displayIdx, league.color);
  }).join('');

  const tierLadder = LEAGUE_TIERS.map((tier, i) => {
    const reached = xp >= tier.minXp;
    const current = tier.id === league.id;
    return `
      <button type="button" class="tier-chip ${reached ? 'is-reached' : ''} ${current ? 'is-current' : ''}"
        style="--tier-color:${tier.color};" disabled>
        <span class="tier-chip-dot" aria-hidden="true"></span>
        <span class="tier-chip-name">${esc(tier.name)}</span>
        <span class="tier-chip-xp">${tier.minXp}+</span>
      </button>
    `;
  }).join('<span class="tier-link" aria-hidden="true"></span>');

  const progressPct = league.next ? league.pct : 100;
  const xpToNext = league.next ? league.next.minXp - xp : 0;

  return `
    <section class="league-view" aria-label="League standings">
      <div class="league-hero card">
        <div class="league-hero-head">
          <button type="button" class="league-back-btn" data-nav="dashboard" title="Back to Overview">←</button>
          <div class="league-hero-title">
            <h1 class="h2" style="margin:0;">${esc(league.name)}</h1>
            <p class="small muted" style="margin:2px 0 0;">
              ${league.next
                ? `${xpToNext.toLocaleString()} XP to ${esc(league.next.name)}`
                : 'Top league reached — defend your crown.'}
            </p>
          </div>
          <span class="chip league-pill" style="border-color:${league.color};">
            <img class="ui-icon-xs" src="./assets/sprites/icon-trophy.png?v=1" alt="" aria-hidden="true" />
            #${self ? self.rank : '—'} this week
          </span>
        </div>
        ${league.next ? `
          <div class="league-progress" role="progressbar" aria-valuenow="${progressPct}" aria-valuemin="0" aria-valuemax="100" aria-label="Progress to next league">
            <div class="league-progress-fill" style="width:${progressPct}%; background:${league.color};"></div>
          </div>
        ` : ''}
      </div>

      <div class="tier-ladder" aria-label="League tiers">
        ${tierLadder}
      </div>

      <div class="card podium-card">
        <div class="podium-wrap">
          ${podiumRows}
        </div>
        ${selfInPodium ? '' : `
          <button type="button" class="league-self-row ${self && self.rank <= 10 ? 'is-visible' : ''}" data-nav="${self && self.rank <= 1 ? 'dashboard' : 'dashboard'}">
            <span class="league-self-rank">#${self ? self.rank : '—'}</span>
            <span class="league-self-text">You're #${self ? self.rank : '—'} — earn XP to climb the podium</span>
            <span class="league-self-cta">Practice now →</span>
          </button>
        `}
      </div>

      <div class="card league-full-board">
        <h2 class="h3" style="margin:0 0 10px;">Full Standings</h2>
        <div class="league-ladder-list">
          ${standings.map(row => `
            <div class="league-row ${row.isSelf ? 'is-self' : ''}">
              <span class="league-rank">#${row.rank}</span>
              <span class="league-name">${esc(row.name)}</span>
              <span class="league-badge small muted">${esc(row.badge)}</span>
              <span class="league-xp">${row.xp.toLocaleString()} XP</span>
            </div>
          `).join('')}
        </div>
      </div>
    </section>
  `;
}