import { EXAM_TRACKS, getTrackById, getAllSkills } from '../data/curriculum.js';
import { getQuestionsForSkill } from '../data/questions.js';
import { computeLevelInfo, store } from '../state/store.js';
import { renderDragonSvg } from './DragonArt.js';
import { renderConceptPlayer, getAnimationSteps } from './LessonDiagrams.js';
import { renderRichText } from '../utils/mathRender.js';

let practiceSession = {
  skillId: null,
  stage: 'concept', // 'concept' | 'practice'
  animStep: 0,
  isPlaying: false,
  exampleStepsRevealed: 1,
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
  const lvlInfo = computeLevelInfo(state.dragon.xp);

  return `
    <div style="display:flex; flex-direction:column; gap:24px;">
      ${isSerious ? `
        <section class="card" style="padding:26px;">
          <div class="section-header" style="margin-bottom:16px;">
            <div>
              <span class="chip">EXAM ENVIRONMENT ACTIVE · GAMIFICATION OFF</span>
              <h1 class="h1" style="margin-top:10px; font-size:1.75rem;">${track.name}</h1>
              <p class="muted" style="margin:6px 0 0;">
                ${track.scoring.label} · Calculator: <strong>${track.calculatorAllowed ? 'Permitted (Paper 2)' : 'Prohibited (Strict CISIA)'}</strong>
              </p>
            </div>
            <div style="display:flex; gap:10px; flex-wrap:wrap;">
              <button class="btn btn-primary" data-nav="exam">Launch Timed Exam</button>
              <button class="btn" data-nav="learn">Step-by-Step Topic Drills</button>
              <button class="btn" data-open-asset="formulas">Toggle Formula Booklet</button>
            </div>
          </div>

          <div class="grid-3">
            <div class="formula-row">
              <div class="small muted">Syllabus Mastery</div>
              <div class="h2">${masteredCount} / ${allSkills.length} Skills Mastered</div>
            </div>
            <div class="formula-row">
              <div class="small muted">Completed Mock Exams</div>
              <div class="h2">${state.examHistory.length} Simulations</div>
            </div>
            <div class="formula-row">
              <div class="small muted">Latest Exam Score</div>
              <div class="h2">${state.examHistory[0] ? `${state.examHistory[0].netScore} / ${state.examHistory[0].maxScore} (${state.examHistory[0].trackName})` : 'No simulations yet'}</div>
            </div>
          </div>
        </section>
      ` : `
        <section class="card" style="padding:26px;">
          <div class="grid-2" style="align-items:center; gap:24px;">
            <div>
              <span class="chip" style="color:#fcd34d; border-color:rgba(245,158,11,0.4);">DRAGON ACADEMY MODE</span>
              <h1 class="h1" style="margin-top:10px; font-size:1.8rem;">Master ${track.shortName}. Level Up ${escapeHtml(state.dragon.name)}.</h1>
              <p class="muted" style="margin:10px 0 18px; font-size:0.98rem;">
                Learn step-by-step with animated concept walkthroughs first, then earn XP & Starberries in practice—or switch to <strong>Serious Exam Mode</strong> above anytime.
              </p>
              <div style="display:flex; gap:10px; flex-wrap:wrap;">
                <button class="btn btn-primary" data-nav="learn">Start Lesson: ${track.shortName} →</button>
                <button class="btn" data-nav="exam">Timed Practice Exam</button>
                <button class="btn" data-nav="sanctuary">Dragon Sanctuary</button>
              </div>
            </div>

            <div class="dragon-stage">
              <div style="display:flex; align-items:center; gap:18px; width:100%; flex-wrap:wrap; justify-content:center;">
                ${renderDragonSvg(state.dragon, { compact: true })}
                <div style="flex:1; min-width:190px;">
                  <div style="display:flex; justify-content:space-between; align-items:center;">
                    <span class="h2">${escapeHtml(state.dragon.name)}</span>
                    <span class="chip">Lv ${lvlInfo.level} · ${lvlInfo.stage.name}</span>
                  </div>
                  <div class="small muted" style="margin:4px 0 8px;">${lvlInfo.currentInLevel} / ${lvlInfo.nextStep} XP to Level ${lvlInfo.level + 1}</div>
                  <div class="progress-track"><div class="progress-fill" style="width:${lvlInfo.pct}%"></div></div>
                  <div style="display:flex; gap:14px; margin-top:10px; font-size:0.84rem;">
                    <span>Energy <strong>${state.dragon.energy}%</strong></span>
                    <span>Bond <strong>${state.dragon.bond}%</strong></span>
                    <span>Streak <strong>${state.dragon.streak}🔥</strong></span>
                  </div>
                  <div style="display:flex; gap:8px; margin-top:10px; flex-wrap:wrap;">
                    <button class="btn btn-sm" data-dragon-care="feed" ${state.dragon.starberries <= 0 ? 'disabled' : ''}>Feed Berry (${state.dragon.starberries})</button>
                    <button class="btn btn-sm" data-dragon-care="pet">Encourage</button>
                  </div>
                </div>
              </div>
              <div class="small muted" style="margin-top:8px; text-align:center;">${escapeHtml(state.dragon.lastActionText)}</div>
            </div>
          </div>
        </section>
      `}

      <section>
        <div class="section-header" style="margin-bottom:12px;">
          <div>
            <h2 class="h2">Exam Modules & Tracks</h2>
            <p class="small muted" style="margin:2px 0 0;">Pick a syllabus track to watch concept walkthroughs or launch a timed exam.</p>
          </div>
        </div>
        <div class="grid-5">
          ${EXAM_TRACKS.map(t => {
            const skills = getAllSkills(t.id);
            const done = skills.filter(s => state.mastery[s.id]?.level === 'mastered').length;
            const pct = skills.length ? Math.round((done / skills.length) * 100) : 0;
            const isSel = t.id === state.selectedTrackId;
            return `
              <div class="card track-card ${isSel ? 'selected' : ''}" data-select-track="${t.id}">
                <div>
                  <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
                    <span class="chip" style="border-color:${t.color}; color:${t.color};">${t.provider}</span>
                    <span class="small muted">${t.examSections.reduce((a, b) => a + b.questions, 0)} Qs</span>
                  </div>
                  <div class="h3">${t.shortName}</div>
                  <div class="small muted" style="margin-top:4px; font-size:0.82rem;">${t.name}</div>
                </div>
                <div>
                  <div style="display:flex; justify-content:space-between; font-size:0.76rem; margin-bottom:4px;">
                    <span class="muted">Mastery</span>
                    <strong>${pct}%</strong>
                  </div>
                  <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
                  <div style="display:flex; gap:6px; margin-top:12px;">
                    <button class="btn btn-sm btn-primary" style="flex:1;" data-track-learn="${t.id}">Learn</button>
                    <button class="btn btn-sm" style="flex:1;" data-track-exam="${t.id}">Exam</button>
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

  return `
    <div style="display:flex; flex-direction:column; gap:18px;">
      <!-- Track Bar + Formula Booklet Toggle -->
      <div class="card" style="padding:12px 16px;">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:12px; flex-wrap:wrap;">
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            ${EXAM_TRACKS.map(t => `
              <button class="btn btn-sm ${t.id === track.id ? 'btn-primary' : ''}" data-select-track="${t.id}">${t.shortName}</button>
            `).join('')}
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button class="btn btn-sm ${state.assetsDrawerOpen && state.activeAssetTab === 'formulas' ? 'btn-primary' : ''}" data-toggle-booklet>
              ${state.assetsDrawerOpen && state.activeAssetTab === 'formulas' ? 'Hide Formula Booklet' : 'Show Formula Booklet'}
            </button>
            <button class="btn btn-sm" data-open-asset="periodic">Periodic Table</button>
            <button class="btn btn-sm" data-open-asset="scratchpad">Scratchpad</button>
          </div>
        </div>
      </div>

      <div class="exam-layout" style="grid-template-columns: 270px minmax(0, 1fr);">
        <!-- Skill Tree Sidebar -->
        <div class="card" style="padding:16px;">
          <div class="h3" style="margin-bottom:4px;">${track.shortName} Modules</div>
          <div class="small muted" style="margin-bottom:14px;">Select a skill to begin</div>
          ${track.modules.map(mod => `
            <div style="margin-bottom:14px;">
              <div class="small" style="font-weight:800; margin-bottom:6px; color:var(--text-muted); text-transform:uppercase; font-size:0.72rem;">${mod.title}</div>
              <div style="display:flex; flex-direction:column; gap:6px;">
                ${mod.skills.map(sk => {
                  const m = state.mastery[sk.id]?.level || 'new';
                  const active = sk.id === activeSkill.id;
                  return `
                    <button class="btn" style="justify-content:space-between; text-align:left; ${active ? 'border-color:var(--primary); background:var(--accent-soft);' : ''}" data-select-skill="${sk.id}">
                      <span style="font-size:0.83rem;">${sk.title}</span>
                      <span class="chip chip-${m}" style="font-size:0.68rem; text-transform:capitalize;">${m}</span>
                    </button>
                  `;
                }).join('')}
              </div>
            </div>
          `).join('')}
        </div>

        <!-- Sequential Learning Workspace -->
        <div style="display:flex; flex-direction:column; gap:16px;">
          <!-- 3-Step Sequential Breadcrumb -->
          <div class="learn-stepper">
            <button class="step-pill ${practiceSession.stage === 'concept' ? 'active' : ''}" data-learn-stage="concept">
              <span class="step-num">1</span>
              <div>
                <div>Concept & Animation</div>
                <div class="small muted" style="font-weight:500; font-size:0.74rem;">Watch walkthrough first</div>
              </div>
            </button>
            <button class="step-pill ${practiceSession.stage === 'practice' ? 'active' : ''}" data-learn-stage="practice">
              <span class="step-num">2</span>
              <div>
                <div>Practice Mastery</div>
                <div class="small muted" style="font-weight:500; font-size:0.74rem;">${questions.length} guided questions</div>
              </div>
            </button>
            <button class="step-pill" data-track-exam="${track.id}">
              <span class="step-num">3</span>
              <div>
                <div>Timed Exam Check</div>
                <div class="small muted" style="font-weight:500; font-size:0.74rem;">Apply under exam rules</div>
              </div>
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

              <div style="display:flex; justify-content:space-between; align-items:center; gap:12px; flex-wrap:wrap; padding-top:6px; border-top:1px solid var(--border);">
                <button class="btn" data-toggle-booklet>Open Formula Booklet</button>
                <button class="btn btn-primary" data-learn-stage="practice">I Understand — Start Practice Questions (${questions.length}) →</button>
              </div>
            </div>
          ` : `
            <!-- STEP 2: CONSEQUENTIAL PRACTICE QUESTIONS -->
            <div class="card question-box">
              <div class="section-header" style="margin-bottom:0;">
                <div>
                  <span class="chip">${activeSkill.title}</span>
                  <div class="h2" style="margin-top:6px;">Question ${(practiceSession.qIndex % Math.max(1, questions.length)) + 1} of ${questions.length}</div>
                  <div class="small muted">
                    ${isSerious ? 'Focused Drill Mode (Gamification OFF)' : 'Earn XP & Starberries by applying the concept you just reviewed'}
                  </div>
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
                      <button class="btn btn-sm" data-practice-action="hint">Show Hint (${practiceSession.hintsShown}/${currentQ.hints.length})</button>
                    ` : ''}
                    <button class="btn btn-sm" data-toggle-booklet>Toggle Formula Booklet</button>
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

  root.querySelectorAll('[data-dragon-care]').forEach(btn => {
    btn.addEventListener('click', () => store.careForDragon(btn.dataset.dragonCare));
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
