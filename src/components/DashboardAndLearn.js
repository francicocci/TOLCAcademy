import { EXAM_TRACKS, getTrackById, getAllSkills } from '../data/curriculum.js';
import { getQuestionsForSkill } from '../data/questions.js';
import { getQuestionOfTheDay, qotdCompletedToday } from '../data/qotd.js';
import { computeLevelInfo, computeLeagueInfo, buildLeagueStandings, computeDayStreak, store } from '../state/store.js';
import { renderDragonRoom } from './DragonArt.js?v=32';
import { renderConceptPlayer, getAnimationSteps } from './LessonDiagrams.js';
import { renderRichText } from '../utils/mathRender.js';
import { getCrossUnlockPlanId, getTrackBundle, isTrackUnlocked } from '../utils/billing.js';
import { startFlashPractice, startModuleQuiz, startMiniQuiz } from './ExamSimulator.js?v=32';

let practiceSession = {
  skillId: null,
  stage: 'concept', // 'concept' | 'practice'
  animStep: 0,
  isPlaying: false,
  exampleStepsRevealed: 1,
  quickCheckChoice: null,
  qIndex: 0,
  selectedOption: null,
  submitted: false,
  hintsShown: 0
};

let animTimer = null;

function stopAnimationTimer() {
  if (animTimer) {
    clearInterval(animTimer);
    animTimer = null;
  }
  practiceSession.isPlaying = false;
}

export function renderDashboard(state) {
  const isSerious = state.mode === 'serious';
  const track = getTrackById(state.selectedTrackId);
  const allSkills = getAllSkills(track.id);
  const masteredCount = allSkills.filter(s => state.mastery[s.id]?.level === 'mastered').length;
  const lvlInfo = computeLevelInfo(state.dragon.xp, state.dragon.species);
  const league = computeLeagueInfo(state.dragon.xp);
  const dayStreak = computeDayStreak(state);
  const dailyGoal = state.dragon.daily?.goal || 5;
  const dailySolved = state.dragon.daily?.date === new Date().toDateString() ? (state.dragon.daily.solved || 0) : 0;
  const crossUnlockId = getCrossUnlockPlanId(state);
  const qotd = getQuestionOfTheDay();
  const qotdDoneToday = qotdCompletedToday(state.qotd);
  const qotdPicked = qotdDoneToday ? (state.qotd?.answeredIdx ?? null) : null;
  const qotdWasCorrect = !!state.qotd?.correct;

  return `
    <div style="display:flex; flex-direction:column; gap:24px;">
      ${isSerious ? `
        <section class="card" style="padding:26px;">
          <div class="section-header" style="margin-bottom:16px;">
            <div>
              <h1 class="h1" style="font-size:1.7rem;">${track.name}</h1>
              <p class="muted" style="margin:6px 0 0;">
                ${track.scoring.label} · <strong>${track.id.startsWith('ib-') ? (track.calculatorAllowed ? 'GDC Allowed' : 'Paper 1 No-Calc · Paper 2 GDC') : (track.calculatorAllowed ? 'Calculator Permitted' : 'No Calculator')}</strong>
              </p>
            </div>
            <div style="display:flex; gap:10px; flex-wrap:wrap;">
              <button class="btn btn-flash-serious" data-start-flash="${track.id}">⚡ 5-Min Flash Drill</button>
              <button class="btn btn-primary" data-nav="exam">Start Exam</button>
              <button class="btn" data-nav="learn">Practice</button>
              <button class="btn" data-nav="stats">Stats</button>
            </div>
          </div>

          <div class="grid-4">
            <div class="formula-row">
              <div class="small muted">Study Streak</div>
              <div class="h2">${dayStreak.days} ${dayStreak.days === 1 ? 'Day' : 'Days'}</div>
              <div class="small muted">${dayStreak.doneToday ? 'Active today' : 'Not yet today'}</div>
            </div>
            <div class="formula-row">
              <div class="small muted">Mastered</div>
              <div class="h2">${masteredCount} / ${allSkills.length} Skills</div>
            </div>
            <div class="formula-row">
              <div class="small muted">Exams</div>
              <div class="h2">${state.examHistory.length}</div>
            </div>
            <div class="formula-row">
              <div class="small muted">Latest</div>
              <div class="h2">${state.examHistory[0] ? `${state.examHistory[0].netScore} / ${state.examHistory[0].maxScore} (${state.examHistory[0].trackName})` : 'None yet'}</div>
            </div>
          </div>
        </section>
      ` : `
        <section class="home-momentum-bar">
          <div class="streak-spotlight ${dayStreak.doneToday ? 'lit' : ''}">
            <div class="streak-spotlight-main">
              <div class="streak-flame-badge" aria-hidden="true">🔥</div>
              <div>
                <div class="streak-count-row">
                  <span class="streak-count">${dayStreak.days}</span>
                  <span class="streak-count-label">${dayStreak.days === 1 ? 'Day Streak' : 'Days Streak'}</span>
                </div>
                <div class="small muted">
                  ${dayStreak.doneToday ? "Today's streak is locked in!" : "Complete a 5-min drill to light today's streak"}
                </div>
              </div>
            </div>

            <div class="streak-right-col">
              <div class="streak-week" aria-label="Last 7 days activity">
                ${dayStreak.week.map(d => `
                  <span class="streak-day-dot ${d.active ? 'active' : ''} ${d.isToday ? 'today' : ''}" title="${d.label}">${d.label}</span>
                `).join('')}
              </div>
              <div class="quest-inline-row">
                <span class="small muted">Daily Quest ${Math.min(dailySolved, dailyGoal)}/${dailyGoal}</span>
                <div class="quest-pips" aria-label="Daily quest progress">
                  ${Array.from({ length: dailyGoal }, (_, i) => `
                    <span class="quest-pip ${i < dailySolved ? 'done' : ''}"></span>
                  `).join('')}
                </div>
              </div>
            </div>
          </div>

          <div class="flash-cta-box">
            <button class="btn btn-flash-practice" data-start-flash="${track.id}">
              <img class="ui-icon ui-icon-lg" src="./assets/sprites/icon-flash5.png?v=2" alt="" aria-hidden="true" /> 5-Min Flash Practice
            </button>
            <div class="small muted" style="text-align:center;">
              5 rapid ${track.shortName} Qs · 05:00 timer · +XP &amp; Streak
            </div>
          </div>
        </section>

        <section class="card qotd-card ${qotdDoneToday ? (qotdWasCorrect ? 'qotd-solved-correct' : 'qotd-solved-wrong') : ''}">
          <div class="qotd-head">
            <span class="chip qotd-topic-chip">✨ Question of the Day · ${qotd.topic}</span>
            <span class="small muted xp-mono">${qotdDoneToday ? `+${state.qotd?.xpAwarded || 0} XP earned` : '+25 XP if correct'}</span>
          </div>
          <div class="qotd-question">${renderRichText(qotd.question)}</div>
          <div class="qotd-options">
            ${qotd.options.map((opt, idx) => {
              const isCorrectOpt = idx === qotd.answerIdx;
              const isPicked = qotdPicked === idx;
              let cls = 'btn qotd-opt';
              if (qotdDoneToday) {
                if (isCorrectOpt) cls += ' qotd-opt-correct';
                else if (isPicked) cls += ' qotd-opt-wrong';
                else cls += ' qotd-opt-dim';
              }
              return `<button type="button" class="${cls}" data-qotd-opt="${idx}" ${qotdDoneToday ? 'disabled' : ''}>
                <span class="option-letter">${String.fromCharCode(65 + idx)}</span>
                <span class="qotd-opt-text">${renderRichText(opt)}</span>
              </button>`;
            }).join('')}
          </div>
          ${qotdDoneToday ? `
            <div class="qotd-feedback ${qotdWasCorrect ? 'good' : 'bad'}">
              <strong>${qotdWasCorrect ? 'Correct! +25 XP 🎉' : 'Not quite — good attempt! +5 XP'}</strong>
              <span>${renderRichText(qotd.explanation)}</span>
              <span class="small muted">Come back tomorrow for a new question. Check your league rank above! 🏆</span>
            </div>
          ` : ''}
        </section>

        <section class="card dragon-hero-card">
          <div class="dragon-stage dragon-stage-hero">
            ${renderDragonRoom(state.dragon, { featured: true, previewStage: state.dragon.previewStage })}
          </div>

          <div class="dragon-dock">
            <div class="dragon-dock-info">
              <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                <span class="h2">${escapeHtml(state.dragon.name)}</span>
                <span class="chip">Lv ${lvlInfo.level} · ${lvlInfo.stage.name}</span>
                <button type="button" class="chip league-pill league-pill-btn" data-nav="league" title="View league podium" style="border-color:${league.color}; display:inline-flex; align-items:center; gap:5px;"><img class="ui-icon-xs" src="./assets/sprites/icon-trophy.png?v=1" alt="" aria-hidden="true" /> ${league.name}</button>
                <span class="small muted">XP ${lvlInfo.currentInLevel}/${lvlInfo.nextStep}</span>
              </div>
              <div class="progress-track" style="margin-top:6px;"><div class="progress-fill" style="width:${lvlInfo.pct}%"></div></div>
              <div style="display:flex; gap:12px; margin-top:8px; font-size:0.84rem; flex-wrap:wrap; align-items:center;">
                <span style="display:inline-flex; align-items:center; gap:5px;"><img class="starberry-icon" src="./assets/sprites/icon-starberry.png?v=2" alt="" aria-hidden="true" /> Starberries <strong>${state.dragon.starberries}</strong></span>
                <span style="display:inline-flex; align-items:center; gap:5px;"><img class="ui-icon" src="./assets/sprites/icon-scales.png?v=2" alt="" aria-hidden="true" /> Essence <strong>${state.dragon.essence}</strong></span>
                <span class="streak-inline-pill">🔥 Run <strong>${state.dragon.streak}</strong></span>
                <button class="btn btn-sm" data-dragon-care="feed" ${state.dragon.starberries <= 0 ? 'disabled' : ''}><img class="starberry-icon" src="./assets/sprites/icon-starberry.png?v=2" alt="" aria-hidden="true" /> Feed Berry</button>
              </div>
            </div>

            <div class="dragon-dock-actions">
              <div class="small muted" style="margin-bottom:6px;">Active Track: <strong>${track.shortName}</strong></div>
              <button class="btn btn-hero-learn" data-nav="learn">
                <span class="material-symbols-outlined" aria-hidden="true">school</span> Learn ${track.shortName}
              </button>
              <div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:8px;">
                <button class="btn btn-primary" data-nav="learn">Study ${track.shortName} →</button>
                <button class="btn" data-nav="exam">Practice Exam</button>
                <button class="btn btn-accent" data-nav="sanctuary">Decorate Room</button>
                <button class="btn" data-nav="stats">Stats</button>
              </div>
            </div>
          </div>
        </section>
      `}

      ${crossUnlockId ? `
        <section class="cross-unlock-banner">
          <div class="small">
            ${crossUnlockId === 'cross-unlock-ib'
              ? '<strong>TOLC Taker?</strong> IB Math AA, AI, Physics &amp; GDC are locked. Add all IB exams from <strong>€12/mo</strong>.'
              : '<strong>IB Taker?</strong> TOLC-I, TOLC-S &amp; TOLC-MED are locked. Add all CISIA TOLC exams from <strong>€9/mo</strong>.'}
          </div>
          <button class="btn btn-sm btn-primary" data-open-billing="${crossUnlockId}">
            ${crossUnlockId === 'cross-unlock-ib' ? 'Unlock IB →' : 'Unlock TOLC →'}
          </button>
        </section>
      ` : ''}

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
                <span class="league-name">${escapeHtml(row.name)}</span>
                <span class="chip" style="font-size:0.68rem;">${row.badge}</span>
                <strong class="mono">${row.xp} XP</strong>
              </div>
            `).join('')}
          </div>
        </section>

        <section>
          <div class="section-header" style="margin-bottom:12px;">
            <h2 class="h2">Tracks</h2>
          </div>
        <div class="grid-5">
          ${EXAM_TRACKS.map(t => {
            const skills = getAllSkills(t.id);
            const done = skills.filter(s => state.mastery[s.id]?.level === 'mastered').length;
            const pct = skills.length ? Math.round((done / skills.length) * 100) : 0;
            const unlocked = isTrackUnlocked(state, t.id);
            const bundle = getTrackBundle(t.id);
            const unlockPlanId = bundle === 'ib' ? 'cross-unlock-ib' : 'cross-unlock-tolc';
            const isSel = unlocked && t.id === state.selectedTrackId;
            return `
              <div class="card track-card ${isSel ? 'selected' : ''} ${!unlocked ? 'locked' : ''}" ${unlocked ? `data-select-track="${t.id}"` : `data-open-billing="${unlockPlanId}"`}>
                <div>
                  <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
                    <span class="chip" style="border-color:${t.color}; color:${t.color};">${t.provider}</span>
                    <span class="small muted">${unlocked ? `${t.examSections.reduce((a, b) => a + b.questions, 0)} Qs` : '🔒 Locked'}</span>
                  </div>
                  <div class="h3">${t.shortName}</div>
                </div>
                <div>
                  <div style="display:flex; justify-content:space-between; font-size:0.76rem; margin-bottom:4px;">
                    <span class="muted">Mastery</span>
                    <strong>${pct}%</strong>
                  </div>
                  <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
                  <div style="display:flex; gap:6px; margin-top:12px;">
                    ${unlocked ? `
                      <button class="btn btn-sm btn-primary" style="flex:1;" data-track-learn="${t.id}">Learn</button>
                      <button class="btn btn-sm" style="flex:1;" data-track-exam="${t.id}">Exam</button>
                    ` : `
                      <button class="btn btn-sm btn-primary" style="flex:1;" data-open-billing="${unlockPlanId}">Unlock ${bundle.toUpperCase()}</button>
                    `}
                  </div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </section>

      ${state.examHistory.length > 0 ? `
        <section class="card">
          <div class="h3" style="margin-bottom:10px;">Recent Practice Exam Logs</div>
          <div style="overflow-x:auto;">
            <table style="width:100%; border-collapse:collapse; font-size:0.86rem;">
              <thead>
                <tr style="text-align:left; border-bottom:1px solid var(--border);">
                  <th style="padding:7px 8px;">Exam</th>
                  <th style="padding:7px 8px;">Net Score</th>
                  <th style="padding:7px 8px;">Correct / Wrong / Skipped</th>
                  <th style="padding:7px 8px;">Time Used</th>
                  <th style="padding:7px 8px;">Date</th>
                </tr>
              </thead>
              <tbody>
                ${state.examHistory.slice(0, 5).map(h => `
                  <tr style="border-bottom:1px solid var(--border);">
                    <td style="padding:7px 8px; font-weight:700;">${escapeHtml(h.trackName)}</td>
                    <td style="padding:7px 8px;" class="mono">${h.netScore} / ${h.maxScore}</td>
                    <td style="padding:7px 8px;">${h.correctCount} / ${h.wrongCount} / ${h.skippedCount}</td>
                    <td style="padding:7px 8px;" class="mono">${h.durationText}</td>
                    <td style="padding:7px 8px;" class="muted">${h.dateLabel}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </section>
      ` : ''}
    </div>
  `;
}

export function renderLearnView(state) {
  const track = getTrackById(state.selectedTrackId);
  const allSkills = getAllSkills(track.id);
  const activeSkill = allSkills.find(s => s.id === state.activeSkillId) || allSkills[0];
  if (practiceSession.skillId !== activeSkill.id) {
    stopAnimationTimer();
    practiceSession = {
      skillId: activeSkill.id,
      stage: 'concept',
      animStep: 0,
      isPlaying: false,
      exampleStepsRevealed: 1,
      quickCheckChoice: null,
      qIndex: 0,
      selectedOption: null,
      submitted: false,
      hintsShown: 0
    };
  }

  const questions = getQuestionsForSkill(activeSkill.id, state.customQuestions);
  const currentQ = questions[practiceSession.qIndex % Math.max(1, questions.length)];
  const skillMastery = state.mastery[activeSkill.id] || { attempts: 0, correct: 0, level: 'new', completedIds: [] };
  const isSerious = state.mode === 'serious';
  const trackUnlocked = isTrackUnlocked(state, track.id);
  const trackBundle = getTrackBundle(track.id);
  const unlockPlanId = trackBundle === 'ib' ? 'cross-unlock-ib' : 'cross-unlock-tolc';

  return `
    <div style="display:flex; flex-direction:column; gap:18px;">
      <!-- Track Bar -->
      <div class="card" style="padding:12px 16px;">
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          ${EXAM_TRACKS.map(t => {
            const u = isTrackUnlocked(state, t.id);
            return `<button class="btn btn-sm ${t.id === track.id ? 'btn-primary' : ''}" data-select-track="${t.id}">${u ? '' : '🔒 '}${t.shortName}</button>`;
          }).join('')}
        </div>
      </div>

      ${!trackUnlocked ? `
        <div class="card lock-gate-card">
          <span class="chip">🔒 ${trackBundle.toUpperCase()} EXAMS LOCKED</span>
          <h2 class="h1" style="margin-top:8px;">${track.name}</h2>
          <p class="small muted" style="margin:6px 0 16px;">
            ${trackBundle === 'ib'
              ? 'IB tracks (Math AA, Math AI, Physics) and the Exam GDC are locked for TOLC-only accounts.'
              : 'TOLC tracks (TOLC-I, TOLC-S, TOLC-MED) are locked for IB-only accounts.'}
          </p>
          <button class="btn btn-primary" data-open-billing="${unlockPlanId}">
            Unlock ${trackBundle.toUpperCase()} Exams →
          </button>
        </div>
      ` : `
      <div class="exam-layout learn-layout">
        <!-- Khan-Style Unit & Level Roadmap Sidebar -->
        <div class="card" style="padding:16px;">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:8px;">
            <div class="h3">${track.shortName} Roadmap</div>
          </div>
          <div class="mastery-legend small muted" aria-label="Mastery box legend">
            <span><i class="mastery-box box-new"></i>New</span>
            <span><i class="mastery-box box-familiar"></i>Half</span>
            <span><i class="mastery-box box-proficient"></i>Full</span>
            <span><i class="mastery-box box-mastered"></i>Mastered</span>
          </div>
          ${track.modules.map((mod, modIdx) => {
            const unitKey = `${track.id}:${mod.id}`;
            const unitReady = mod.skills.length > 0 && mod.skills.every(sk => {
              const lv = state.mastery[sk.id]?.level;
              return lv === 'proficient' || lv === 'mastered';
            });
            const unitClaimed = (state.claimedUnitRewards || []).includes(unitKey);
            return `
              <div class="roadmap-unit">
                <div class="roadmap-unit-head">
                  <span class="small" style="font-weight:800; color:var(--text-muted); text-transform:uppercase; font-size:0.72rem;">Unit ${modIdx + 1} · ${mod.title}</span>
                </div>
                <div class="path-list">
                  ${(() => {
                    const midIdx = Math.ceil(mod.skills.length / 2);
                    const hasMini = mod.skills.length >= 2;
                    const miniIds = mod.skills.slice(0, midIdx).map(s => s.id).join(',');
                    return mod.skills.map((sk, skIdx) => {
                      const m = state.mastery[sk.id]?.level || 'new';
                      const active = sk.id === activeSkill.id;
                      const nodeBtn = `
                        <button class="btn path-node level-${m} ${active ? 'active-node' : ''}" data-select-skill="${sk.id}">
                          <span style="display:inline-flex; align-items:center; gap:8px; min-width:0; text-align:left;">
                            <span class="mastery-box box-${m}" title="${m}" aria-hidden="true"></span>
                            <span style="font-size:0.83rem;">L${skIdx + 1} · ${sk.title}</span>
                          </span>
                        </button>
                      `;
                      const miniBtn = hasMini && skIdx === midIdx - 1
                        ? `<button type="button" class="btn btn-sm mini-quiz-divider" data-start-mini-quiz="${track.id}|${mod.id}|${miniIds}|${escapeHtml(mod.title)}">⚡ Mini Quiz (L1–L${midIdx})</button>`
                        : '';
                      return nodeBtn + miniBtn;
                    }).join('');
                  })()}
                </div>
                <div class="roadmap-unit-actions">
                  <button type="button" class="btn btn-sm" data-start-unit-quiz="${track.id}|${mod.id}|${escapeHtml(mod.title)}">Final Unit Test</button>
                  ${!isSerious ? `
                    <button type="button" class="btn btn-sm ${unitReady && !unitClaimed ? 'btn-accent' : ''}" data-claim-unit="${unitKey}|${escapeHtml(mod.title)}" ${!unitReady || unitClaimed ? 'disabled' : ''} title="Reward: +Tint, +4 Starberries, +3 Gems">
                      ${unitClaimed
                        ? '✓ Claimed'
                        : unitReady
                          ? '<img class="ui-icon-xs" src="./assets/sprites/icon-chest.png?v=1" alt="" aria-hidden="true" /> Claim (+Tint/4🍓)'
                          : '<img class="ui-icon-xs" src="./assets/sprites/icon-lock.png?v=1" alt="" aria-hidden="true" /> Chest (+Tint/4🍓)'}
                    </button>
                  ` : ''}
                </div>
              </div>
            `;
          }).join('')}
        </div>

        <!-- Sequential Learning Workspace -->
        <div style="display:flex; flex-direction:column; gap:16px;">
          <!-- 3-Step Breadcrumb -->
          <div class="learn-stepper">
            <button class="step-pill ${practiceSession.stage === 'concept' ? 'active' : ''}" data-learn-stage="concept">
              <span class="step-num">1</span>
              <span>Concept</span>
            </button>
            <button class="step-pill ${practiceSession.stage === 'practice' ? 'active' : ''}" data-learn-stage="practice">
              <span class="step-num">2</span>
              <span>Practice (${questions.length})</span>
            </button>
            <button class="step-pill" data-track-exam="${track.id}">
              <span class="step-num">3</span>
              <span>Exam</span>
            </button>
          </div>

          ${practiceSession.stage === 'concept' ? `
            <!-- STEP 1: CONCEPT & ANIMATION -->
            <div class="card" style="display:flex; flex-direction:column; gap:16px;">
              <div class="section-header" style="margin-bottom:0;">
                <div>
                  <span class="chip">${activeSkill.moduleTitle}</span>
                  <h2 class="h1" style="margin-top:6px; font-size:1.4rem;">${activeSkill.title}</h2>
                </div>
                <div style="text-align:right;">
                  <span class="chip chip-${skillMastery.level}" style="text-transform:capitalize;">${skillMastery.level}</span>
                  <div class="small muted" style="margin-top:4px;">${skillMastery.correct} / ${skillMastery.attempts} solved</div>
                </div>
              </div>

              <div class="pre-activity-bar">
                <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                  <span class="mastery-box box-${skillMastery.level}" aria-hidden="true"></span>
                  <span class="small"><strong>${questions.length} Questions</strong> · ~${Math.max(2, Math.ceil(questions.length * 1.2))} min</span>
                </div>
                <button class="btn btn-sm btn-primary" data-learn-stage="practice">Start Practice →</button>
              </div>

              <p style="margin:0;">${renderRichText(activeSkill.lesson.summary)}</p>

              ${renderConceptPlayer(activeSkill.lesson.diagramType, practiceSession.animStep, practiceSession.isPlaying)}

              <div class="grid-2" style="align-items:start;">
                <div class="formula-row" style="margin:0;">
                  <div class="small" style="font-weight:800; margin-bottom:8px;">Core Rules & Formulas</div>
                  <ul style="margin:0; padding-left:18px; display:flex; flex-direction:column; gap:8px; font-size:0.92rem;">
                    ${activeSkill.lesson.keyPoints.map(pt => `<li>${renderRichText(pt)}</li>`).join('')}
                  </ul>
                </div>

                <div class="formula-row" style="margin:0;">
                  <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
                    <span class="small" style="font-weight:800;">Worked Example</span>
                    ${practiceSession.exampleStepsRevealed < activeSkill.lesson.workedExample.steps.length ? `
                      <button class="btn btn-sm" data-example-action="next-step">Reveal Next Step</button>
                    ` : '<span class="chip chip-mastered">Complete</span>'}
                  </div>
                  <div style="font-weight:600; margin-bottom:8px;">${renderRichText(activeSkill.lesson.workedExample.problem)}</div>
                  <ol style="margin:0; padding-left:18px; font-size:0.88rem; display:flex; flex-direction:column; gap:6px;">
                    ${activeSkill.lesson.workedExample.steps
                      .slice(0, practiceSession.exampleStepsRevealed)
                      .map(st => `<li>${renderRichText(st)}</li>`).join('')}
                  </ol>
                </div>
              </div>

              ${questions[0] ? `
                <div class="quick-check-card">
                  <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:8px;">
                    <span class="small" style="font-weight:800;">Interactive Quick Check</span>
                    <span class="chip" style="font-size:0.7rem;">Warmup · +XP</span>
                  </div>
                  <div style="font-size:0.94rem; font-weight:600; margin-bottom:10px;">${renderRichText(questions[0].prompt)}</div>
                  <div class="quick-check-options">
                    ${questions[0].options.map((opt, idx) => {
                      const picked = practiceSession.quickCheckChoice !== null;
                      const isSel = practiceSession.quickCheckChoice === idx;
                      const isCorrectOpt = idx === questions[0].correctIndex;
                      const cls = picked
                        ? (isCorrectOpt ? 'correct' : isSel ? 'wrong' : '')
                        : '';
                      return `
                        <button type="button" class="btn btn-sm quick-check-opt ${cls}" data-quick-check-opt="${idx}">
                          <strong>${String.fromCharCode(65 + idx)}.</strong> ${renderRichText(opt)}
                        </button>
                      `;
                    }).join('')}
                  </div>
                  ${practiceSession.quickCheckChoice !== null ? `
                    <div class="small" style="margin-top:8px; color:${practiceSession.quickCheckChoice === questions[0].correctIndex ? 'var(--success)' : 'var(--accent)'};">
                      ${practiceSession.quickCheckChoice === questions[0].correctIndex
                        ? '<strong>Spot on!</strong> '
                        : `<strong>Almost!</strong> Answer is ${String.fromCharCode(65 + questions[0].correctIndex)}. `}
                      ${renderRichText(questions[0].explanation)}
                    </div>
                  ` : ''}
                </div>
              ` : ''}

              <div style="display:flex; justify-content:flex-end; align-items:center; padding-top:6px; border-top:1px solid var(--border);">
                <button class="btn btn-primary" data-learn-stage="practice">Start Practice (${questions.length}) →</button>
              </div>
            </div>
          ` : `
            <!-- STEP 2: PRACTICE QUESTIONS -->
            <div class="card question-box">
              <div class="section-header" style="margin-bottom:0;">
                <div>
                  <span class="chip">${activeSkill.title}</span>
                  <div class="h2" style="margin-top:6px;">Question ${(practiceSession.qIndex % Math.max(1, questions.length)) + 1} of ${questions.length}</div>
                </div>
                <div style="display:flex; gap:8px; align-items:center;">
                  <span class="chip">${currentQ ? currentQ.difficulty : 'N/A'}</span>
                  <button class="btn btn-sm" data-learn-stage="concept">← Review Concept</button>
                </div>
              </div>

              ${!currentQ ? '<p class="muted">No questions in this skill yet.</p>' : `
                ${currentQ.passage ? `<div class="passage-card"><strong>Passage:</strong> ${renderRichText(currentQ.passage)}</div>` : ''}
                <div style="font-size:1.08rem; font-weight:600; line-height:1.6;">${renderRichText(currentQ.prompt)}</div>

                <div class="option-list">
                  ${currentQ.options.map((opt, idx) => {
                    const letter = String.fromCharCode(65 + idx);
                    let cls = '';
                    if (practiceSession.submitted) {
                      if (idx === currentQ.correctIndex) cls = 'correct';
                      else if (idx === practiceSession.selectedOption) cls = 'wrong';
                    } else if (idx === practiceSession.selectedOption) {
                      cls = 'selected';
                    }
                    return `
                      <button class="option-btn ${cls}" data-practice-opt="${idx}" ${practiceSession.submitted ? 'disabled' : ''}>
                        <span class="option-letter">${letter}</span>
                        <span>${renderRichText(opt)}</span>
                      </button>
                    `;
                  }).join('')}
                </div>

                ${practiceSession.hintsShown > 0 && currentQ.hints ? `
                  <div class="formula-row" style="border-color: var(--accent);">
                    <div class="small" style="font-weight:800;">Hints (${practiceSession.hintsShown}/${currentQ.hints.length})</div>
                    ${currentQ.hints.slice(0, practiceSession.hintsShown).map(h => `<div class="small" style="margin-top:4px;">• ${renderRichText(h)}</div>`).join('')}
                  </div>
                ` : ''}

                ${practiceSession.submitted ? `
                  <div class="formula-row" style="border-color:${practiceSession.selectedOption === currentQ.correctIndex ? 'var(--success)' : 'var(--danger)'};">
                    <div class="small" style="font-weight:800; color:${practiceSession.selectedOption === currentQ.correctIndex ? 'var(--success)' : 'var(--danger)'};">
                      ${practiceSession.selectedOption === currentQ.correctIndex
                        ? (isSerious ? 'Correct.' : 'Correct! Your dragon gained focus XP!')
                        : `Incorrect. Correct answer: ${String.fromCharCode(65 + currentQ.correctIndex)}`}
                    </div>
                    <div class="small" style="margin-top:6px;"><strong>Step-by-step Solution:</strong> ${renderRichText(currentQ.explanation)}</div>
                  </div>
                ` : ''}

                <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap;">
                  <div style="display:flex; gap:8px; flex-wrap:wrap;">
                    ${!practiceSession.submitted && currentQ.hints && practiceSession.hintsShown < currentQ.hints.length ? `
                      <button class="btn btn-sm" data-practice-action="hint">Hint (${practiceSession.hintsShown}/${currentQ.hints.length})</button>
                    ` : ''}
                  </div>
                  <div style="display:flex; gap:8px;">
                    ${!practiceSession.submitted ? `
                      <button class="btn btn-primary" data-practice-action="submit" ${practiceSession.selectedOption === null ? 'disabled' : ''}>Check Answer</button>
                    ` : `
                      <button class="btn btn-primary" data-practice-action="next">Next Question →</button>
                      <button class="btn" data-track-exam="${track.id}">Try Timed Exam</button>
                    `}
                  </div>
                </div>
              `}
            </div>
          `}
        </div>
      </div>
      `}
    </div>
  `;
}

export function wireDashboardAndLearnEvents(root, rerender) {
  root.querySelectorAll('[data-select-track]').forEach(el => {
    el.addEventListener('click', e => {
      if (e.target.closest('button')) return;
      const tId = el.dataset.selectTrack;
      const skills = getAllSkills(tId);
      store.setState({ selectedTrackId: tId, activeSkillId: skills[0]?.id || null });
    });
  });

  root.querySelectorAll('button[data-select-track]').forEach(btn => {
    btn.addEventListener('click', () => {
      const tId = btn.dataset.selectTrack;
      const skills = getAllSkills(tId);
      store.setState({ selectedTrackId: tId, activeSkillId: skills[0]?.id || null });
    });
  });

  root.querySelectorAll('[data-track-learn]').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      const tId = btn.dataset.trackLearn;
      const skills = getAllSkills(tId);
      store.navigate('learn', { trackId: tId, skillId: skills[0]?.id });
    });
  });

  root.querySelectorAll('[data-track-exam]').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      stopAnimationTimer();
      store.navigate('exam', { trackId: btn.dataset.trackExam });
    });
  });

  root.querySelectorAll('[data-start-flash]').forEach(btn => {
    btn.addEventListener('click', () => {
      stopAnimationTimer();
      if (!startFlashPractice(btn.dataset.startFlash)) {
        store.navigate('billing');
      }
    });
  });

  root.querySelectorAll('[data-start-unit-quiz]').forEach(btn => {
    btn.addEventListener('click', () => {
      stopAnimationTimer();
      const [tId, modId, modTitle] = btn.dataset.startUnitQuiz.split('|');
      if (!startModuleQuiz(tId, modId, modTitle)) {
        store.navigate('billing');
      }
    });
  });

  root.querySelectorAll('[data-start-mini-quiz]').forEach(btn => {
    btn.addEventListener('click', () => {
      stopAnimationTimer();
      const [tId, modId, skillCsv, modTitle] = btn.dataset.startMiniQuiz.split('|');
      if (!startMiniQuiz(tId, modId, skillCsv, modTitle)) {
        store.navigate('billing');
      }
    });
  });

  root.querySelectorAll('[data-quick-check-opt]').forEach(btn => {
    btn.addEventListener('click', () => {
      practiceSession.quickCheckChoice = Number(btn.dataset.quickCheckOpt);
      rerender();
    });
  });

  root.querySelectorAll('[data-claim-unit]').forEach(btn => {
    btn.addEventListener('click', () => {
      const [unitKey, unitTitle] = btn.dataset.claimUnit.split('|');
      store.claimUnitReward(unitKey, unitTitle);
    });
  });

  root.querySelectorAll('[data-dragon-care]').forEach(btn => {
    btn.addEventListener('click', () => store.careForDragon(btn.dataset.dragonCare));
  });

  root.querySelectorAll('[data-qotd-opt]').forEach(btn => {
    btn.addEventListener('click', () => {
      const st = store.getState();
      if (qotdCompletedToday(st.qotd)) return;
      const q = getQuestionOfTheDay();
      const idx = Number(btn.dataset.qotdOpt);
      const correct = idx === q.answerIdx;
      store.markQotdChoice(idx);
      store.completeQuestionOfTheDay({ correct, xpAwarded: correct ? 25 : 5 });
      rerender();
    });
  });

  root.querySelectorAll('[data-select-skill]').forEach(btn => {
    btn.addEventListener('click', () => {
      stopAnimationTimer();
      practiceSession = {
        skillId: btn.dataset.selectSkill,
        stage: 'concept',
        animStep: 0,
        isPlaying: false,
        exampleStepsRevealed: 1,
        quickCheckChoice: null,
        qIndex: 0,
        selectedOption: null,
        submitted: false,
        hintsShown: 0
      };
      store.setState({ activeSkillId: btn.dataset.selectSkill });
    });
  });

  root.querySelectorAll('[data-learn-stage]').forEach(btn => {
    btn.addEventListener('click', () => {
      stopAnimationTimer();
      practiceSession.stage = btn.dataset.learnStage;
      rerender();
    });
  });

  root.querySelectorAll('[data-example-action="next-step"]').forEach(btn => {
    btn.addEventListener('click', () => {
      practiceSession.exampleStepsRevealed += 1;
      rerender();
    });
  });

  // Concept animation player controls
  root.querySelectorAll('[data-player-action]').forEach(btn => {
    btn.addEventListener('click', () => {
      const action = btn.dataset.playerAction;
      const state = store.getState();
      const activeSkill = getAllSkills(state.selectedTrackId).find(s => s.id === practiceSession.skillId);
      const total = getAnimationSteps(activeSkill?.lesson?.diagramType).length;

      if (action === 'prev') {
        stopAnimationTimer();
        practiceSession.animStep = Math.max(0, practiceSession.animStep - 1);
        rerender();
      } else if (action === 'next') {
        stopAnimationTimer();
        practiceSession.animStep = (practiceSession.animStep + 1) % total;
        rerender();
      } else if (action === 'toggle-play') {
        if (practiceSession.isPlaying) {
          stopAnimationTimer();
          rerender();
        } else {
          practiceSession.isPlaying = true;
          rerender();
          animTimer = setInterval(() => {
            if (store.getState().activeView !== 'learn' || practiceSession.stage !== 'concept') {
              stopAnimationTimer();
              return;
            }
            practiceSession.animStep = (practiceSession.animStep + 1) % total;
            rerender();
          }, 2600);
        }
      }
    });
  });

  root.querySelectorAll('[data-player-dot]').forEach(btn => {
    btn.addEventListener('click', () => {
      stopAnimationTimer();
      practiceSession.animStep = Number(btn.dataset.playerDot);
      rerender();
    });
  });

  root.querySelectorAll('[data-practice-opt]').forEach(btn => {
    btn.addEventListener('click', () => {
      practiceSession.selectedOption = Number(btn.dataset.practiceOpt);
      rerender();
    });
  });

  root.querySelectorAll('[data-practice-action]').forEach(btn => {
    btn.addEventListener('click', () => {
      const action = btn.dataset.practiceAction;
      const state = store.getState();
      const questions = getQuestionsForSkill(practiceSession.skillId, state.customQuestions);
      const q = questions[practiceSession.qIndex % Math.max(1, questions.length)];
      if (action === 'hint') {
        practiceSession.hintsShown += 1;
        rerender();
      } else if (action === 'submit' && q && practiceSession.selectedOption !== null) {
        practiceSession.submitted = true;
        store.recordPracticeAttempt({
          skillId: q.skillId,
          questionId: q.id,
          trackId: q.trackId,
          isCorrect: practiceSession.selectedOption === q.correctIndex,
          usedHints: practiceSession.hintsShown
        });
      } else if (action === 'next') {
        practiceSession.qIndex = (practiceSession.qIndex + 1) % Math.max(1, questions.length);
        practiceSession.selectedOption = null;
        practiceSession.submitted = false;
        practiceSession.hintsShown = 0;
        rerender();
      }
    });
  });
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
