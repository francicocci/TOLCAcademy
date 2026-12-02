import { EXAM_TRACKS, getTrackById } from '../data/curriculum.js';
import { getQuestionsForTrack } from '../data/questions.js';
import { store } from '../state/store.js';
import { renderRichText } from '../utils/mathRender.js';

let setupConfig = {
  sectionId: 'all',
  autoSerious: true,
  enforceNoCalc: true
};

let lastExamReport = null;
let timerHandle = null;

export function ensureExamTimer(onTick, onExpire) {
  const state = store.getState();
  if (!state.activeExam) {
    if (timerHandle) {
      clearInterval(timerHandle);
      timerHandle = null;
    }
    return;
  }
  if (timerHandle) return;
  timerHandle = setInterval(() => {
    const s = store.getState();
    if (!s.activeExam) {
      clearInterval(timerHandle);
      timerHandle = null;
      return;
    }
    const elapsed = Math.floor((Date.now() - s.activeExam.startedAt) / 1000);
    const remaining = Math.max(0, s.activeExam.durationSeconds - elapsed);
    const pill = document.querySelector('#exam-timer-pill');
    if (pill) {
      pill.textContent = formatMMSS(remaining);
      if (remaining <= 120) pill.classList.add('warning');
    }
    if (remaining <= 0) {
      clearInterval(timerHandle);
      timerHandle = null;
      onExpire();
    } else if (onTick) {
      onTick(remaining);
    }
  }, 1000);
}

export function renderExamView(state) {
  if (state.activeExam) {
    return renderLiveExam(state);
  }
  if (lastExamReport) {
    return renderExamReport(lastExamReport, state);
  }
  return renderExamSetup(state);
}

function renderExamSetup(state) {
  const track = getTrackById(state.selectedTrackId);
  const allTrackQs = getQuestionsForTrack(track.id, state.customQuestions);
  const filteredQs = setupConfig.sectionId === 'all'
    ? allTrackQs
    : allTrackQs.filter(q => q.sectionId === setupConfig.sectionId);
  const estMins = Math.max(5, Math.round(filteredQs.reduce((a, q) => a + (q.estSeconds || 90), 0) / 60));

  return `
    <div style="display:flex; flex-direction:column; gap:18px;">
      <div class="card">
        <div class="section-header">
          <div>
            <span class="chip">${state.mode === 'serious' ? 'SERIOUS EXAM ENVIRONMENT' : 'EXAM SIMULATOR'}</span>
            <h1 class="h1" style="margin-top:8px;">Configure Practice Exam</h1>
            <p class="small muted" style="margin:4px 0 0;">
              Simulate official CISIA TOLC or IB Paper conditions with authentic scoring, timer, and full reference assets.
            </p>
          </div>
          ${state.mode === 'gamified' ? `
            <button class="btn" data-action="switch-serious">Switch to Serious Mode Now</button>
          ` : ''}
        </div>

        <div class="grid-2">
          <div style="display:flex; flex-direction:column; gap:12px;">
            <div class="form-field">
              <label class="small" style="font-weight:700;" for="exam-track-select">Exam Track</label>
              <select id="exam-track-select" class="select">
                ${EXAM_TRACKS.map(t => `<option value="${t.id}" ${t.id === track.id ? 'selected' : ''}>${t.name}</option>`).join('')}
              </select>
            </div>

            <div class="form-field">
              <label class="small" style="font-weight:700;" for="exam-section-select">Exam Scope / Section</label>
              <select id="exam-section-select" class="select">
                <option value="all" ${setupConfig.sectionId === 'all' ? 'selected' : ''}>Full Track Set (${allTrackQs.length} questions)</option>
                ${track.examSections.map(sec => {
                  const cnt = allTrackQs.filter(q => q.sectionId === sec.id).length;
                  return `<option value="${sec.id}" ${setupConfig.sectionId === sec.id ? 'selected' : ''}>${sec.name} (${cnt} available)</option>`;
                }).join('')}
              </select>
            </div>

            <label style="display:flex; align-items:center; gap:8px; font-size:0.88rem; cursor:pointer;">
              <input type="checkbox" id="opt-auto-serious" ${setupConfig.autoSerious ? 'checked' : ''} />
              <span>Automatically enter <strong>Serious Exam Mode</strong> (turn off gamification) when starting</span>
            </label>

            <label style="display:flex; align-items:center; gap:8px; font-size:0.88rem; cursor:pointer;">
              <input type="checkbox" id="opt-strict-calc" ${setupConfig.enforceNoCalc ? 'checked' : ''} />
              <span>Enforce official calculator policy (${track.calculatorAllowed ? 'Permitted in Paper 2' : 'Calculator locked for TOLC / Paper 1'})</span>
            </label>
          </div>

          <div class="card" style="background:var(--bg-subtle);">
            <div class="h3">${track.name} · Official Rules</div>
            <div class="small muted" style="margin:6px 0 12px;">${track.tagline}</div>
            <div class="formula-row">
              <div class="small"><strong>Scoring:</strong> ${track.scoring.label}</div>
              <div class="small" style="margin-top:4px;"><strong>Items in this simulation:</strong> ${filteredQs.length} questions · <strong>Timer:</strong> ${estMins} min</div>
            </div>
            <div class="small" style="font-weight:700; margin:10px 0 6px;">Included Reference Assets</div>
            <div style="display:flex; gap:6px; flex-wrap:wrap;">
              <button class="btn btn-sm" data-open-asset="formulas">Formula & Data Booklet</button>
              <button class="btn btn-sm" data-open-asset="periodic">Periodic Table</button>
              <button class="btn btn-sm" data-open-asset="scratchpad">Scratchpad</button>
            </div>
            <button class="btn btn-primary" id="start-exam-btn" style="width:100%; margin-top:16px;" ${filteredQs.length === 0 ? 'disabled' : ''}>
              Start Timed Simulation (${filteredQs.length} Qs · ${estMins} min)
            </button>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderLiveExam(state) {
  const exam = state.activeExam;
  const track = getTrackById(exam.trackId);
  const q = exam.questions[exam.currentIndex];
  const elapsed = Math.floor((Date.now() - exam.startedAt) / 1000);
  const remaining = Math.max(0, exam.durationSeconds - elapsed);
  const selected = exam.answers[q.id];
  const isFlagged = Boolean(exam.flags[q.id]);
  const answeredCount = Object.keys(exam.answers).length;

  return `
    <div style="display:flex; flex-direction:column; gap:16px;">
      <div class="card" style="padding:12px 18px;">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:12px; flex-wrap:wrap;">
          <div>
            <div class="h3">${track.name} · Timed Simulation</div>
            <div class="small muted">${track.scoring.label} · ${answeredCount}/${exam.questions.length} answered</div>
          </div>
          <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
            <span id="exam-timer-pill" class="timer-pill ${remaining <= 120 ? 'warning' : ''}">${formatMMSS(remaining)}</span>
            <button class="btn btn-sm ${state.assetsDrawerOpen && state.activeAssetTab === 'formulas' ? 'btn-primary' : ''}" data-toggle-booklet>Formula Booklet</button>
            <button class="btn btn-sm" data-open-asset="periodic">Periodic Table</button>
            <button class="btn btn-sm" data-open-asset="calculator">Calculator</button>
            <button class="btn btn-sm" data-open-asset="scratchpad">Scratchpad</button>
            <button class="btn btn-danger btn-sm" id="finish-exam-btn">Submit Exam</button>
          </div>
        </div>
      </div>

      <div class="exam-layout">
        <div class="card question-box">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:10px;">
            <div>
              <span class="chip">Question ${exam.currentIndex + 1} of ${exam.questions.length}</span>
              <span class="chip">${q.difficulty}</span>
            </div>
            <button class="btn btn-sm ${isFlagged ? 'btn-accent' : ''}" id="flag-q-btn">
              ${isFlagged ? 'Flagged for Review' : 'Flag Question'}
            </button>
          </div>

          ${q.passage ? `<div class="passage-card"><strong>Passage:</strong> ${renderRichText(q.passage)}</div>` : ''}
          <div style="font-size:1.08rem; font-weight:600; line-height:1.6;">${renderRichText(q.prompt)}</div>

          <div class="option-list">
            ${q.options.map((opt, idx) => {
              const letter = String.fromCharCode(65 + idx);
              const isSel = selected === idx;
              return `
                <button class="option-btn ${isSel ? 'selected' : ''}" data-exam-opt="${idx}">
                  <span class="option-letter">${letter}</span>
                  <span>${renderRichText(opt)}</span>
                </button>
              `;
            }).join('')}
          </div>

          <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap; margin-top:4px;">
            <div style="display:flex; gap:8px;">
              <button class="btn btn-sm" id="clear-answer-btn" ${selected === undefined ? 'disabled' : ''}>Leave Blank (Skip · 0 pts)</button>
            </div>
            <div style="display:flex; gap:8px;">
              <button class="btn" id="prev-exam-q" ${exam.currentIndex === 0 ? 'disabled' : ''}>← Previous</button>
              ${exam.currentIndex < exam.questions.length - 1 ? `
                <button class="btn btn-primary" id="next-exam-q">Next →</button>
              ` : `
                <button class="btn btn-primary" id="finish-exam-bottom">Finish & Grade Exam</button>
              `}
            </div>
          </div>
        </div>

        <div class="card" style="padding:16px;">
          <div class="h3" style="margin-bottom:8px;">Question Navigator</div>
          <div class="q-grid">
            ${exam.questions.map((item, idx) => {
              const cls = [
                'q-nav-cell',
                idx === exam.currentIndex ? 'current' : '',
                exam.answers[item.id] !== undefined ? 'answered' : '',
                exam.flags[item.id] ? 'flagged' : ''
              ].join(' ');
              return `<button class="${cls}" data-jump-q="${idx}">${idx + 1}</button>`;
            }).join('')}
          </div>
          <div class="small muted" style="margin-top:12px; display:flex; flex-direction:column; gap:4px;">
            <span>• Blue: Answered</span>
            <span>• Amber dot: Flagged</span>
            <span>• Blank: Skipped (0 penalty)</span>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderExamReport(report, state) {
  const isTolc = report.trackId.startsWith('tolc');
  return `
    <div style="display:flex; flex-direction:column; gap:18px;">
      <div class="card">
        <div class="section-header">
          <div>
            <span class="chip">EXAM DIAGNOSTIC REPORT</span>
            <h1 class="h1" style="margin-top:8px;">${escapeHtml(report.trackName)} — Results</h1>
            <div class="small muted">Completed in ${report.durationText} · ${report.dateLabel}</div>
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button class="btn btn-primary" id="new-exam-btn">New Exam Simulation</button>
            <button class="btn" data-nav="learn">Review Weak Skills</button>
          </div>
        </div>

        <div class="grid-3">
          <div class="formula-row">
            <div class="small muted">Net Score</div>
            <div class="h1 mono">${report.netScore} / ${report.maxScore}</div>
            <div class="small muted">${isTolc ? '+1 correct · -0.25 wrong · 0 skip' : `Estimated IB Grade: ${report.ibGrade} / 7`}</div>
          </div>
          <div class="formula-row">
            <div class="small muted">Breakdown</div>
            <div class="h2">${report.correctCount} Correct · ${report.wrongCount} Wrong · ${report.skippedCount} Skipped</div>
            <div class="small muted">Attempted accuracy: ${Math.round(report.attemptedAccuracy * 100)}%</div>
          </div>
          <div class="formula-row">
            <div class="small muted">${isTolc ? 'CISIA Skip Strategy Analysis' : 'Performance Summary'}</div>
            <div class="small" style="margin-top:4px; font-weight:600;">${escapeHtml(report.strategyNote)}</div>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="h2" style="margin-bottom:12px;">Question-by-Question Worked Review</div>
        <div style="display:flex; flex-direction:column; gap:12px;">
          ${report.items.map((item, idx) => {
            const statusColor = item.status === 'correct' ? 'var(--success)' : item.status === 'wrong' ? 'var(--danger)' : 'var(--text-muted)';
            const label = item.status === 'correct' ? 'Correct (+1)' : item.status === 'wrong' ? `Wrong (${isTolc ? '-0.25' : '0'})` : 'Skipped (0)';
            return `
              <div class="formula-row" style="border-left:4px solid ${statusColor};">
                <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
                  <strong>Q${idx + 1}. ${renderRichText(item.prompt)}</strong>
                  <span class="chip" style="color:${statusColor}; border-color:${statusColor};">${label}</span>
                </div>
                <div class="small" style="margin-top:6px;">
                  Your answer: <strong>${item.selected !== undefined ? `${String.fromCharCode(65 + item.selected)} (${renderRichText(item.options[item.selected])})` : 'Blank (Skipped)'}</strong>
                  · Correct: <strong>${String.fromCharCode(65 + item.correctIndex)} (${renderRichText(item.options[item.correctIndex])})</strong>
                </div>
                <div class="small muted" style="margin-top:4px;">${renderRichText(item.explanation)}</div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    </div>
  `;
}

export function wireExamEvents(root, rerender) {
  const trackSel = root.querySelector('#exam-track-select');
  if (trackSel) {
    trackSel.addEventListener('change', e => {
      setupConfig.sectionId = 'all';
      store.setState({ selectedTrackId: e.target.value });
    });
  }

  const secSel = root.querySelector('#exam-section-select');
  if (secSel) {
    secSel.addEventListener('change', e => {
      setupConfig.sectionId = e.target.value;
      rerender();
    });
  }

  const autoSerious = root.querySelector('#opt-auto-serious');
  if (autoSerious) {
    autoSerious.addEventListener('change', e => {
      setupConfig.autoSerious = e.target.checked;
    });
  }

  const strictCalc = root.querySelector('#opt-strict-calc');
  if (strictCalc) {
    strictCalc.addEventListener('change', e => {
      setupConfig.enforceNoCalc = e.target.checked;
    });
  }

  const switchBtn = root.querySelector('[data-action="switch-serious"]');
  if (switchBtn) {
    switchBtn.addEventListener('click', () => store.setMode('serious'));
  }

  const startBtn = root.querySelector('#start-exam-btn');
  if (startBtn) {
    startBtn.addEventListener('click', () => {
      const state = store.getState();
      const track = getTrackById(state.selectedTrackId);
      const allQs = getQuestionsForTrack(track.id, state.customQuestions);
      const qs = setupConfig.sectionId === 'all' ? allQs : allQs.filter(q => q.sectionId === setupConfig.sectionId);
      if (qs.length === 0) return;

      const durationSeconds = Math.max(300, qs.reduce((a, q) => a + (q.estSeconds || 90), 0));
      const secObj = track.examSections.find(s => s.id === setupConfig.sectionId);
      const calcAllowed = !setupConfig.enforceNoCalc || (secObj?.calculator !== undefined ? secObj.calculator : track.calculatorAllowed);

      lastExamReport = null;
      if (setupConfig.autoSerious && state.mode !== 'serious') {
        store.setMode('serious');
      }
      store.setState({
        selectedTrackId: track.id,
        activeExam: {
          trackId: track.id,
          sectionId: setupConfig.sectionId,
          questions: qs,
          answers: {},
          flags: {},
          currentIndex: 0,
          startedAt: Date.now(),
          durationSeconds,
          calculatorAllowed: calcAllowed
        }
      });
    });
  }

  root.querySelectorAll('[data-exam-opt]').forEach(btn => {
    btn.addEventListener('click', () => {
      const state = store.getState();
      const exam = state.activeExam;
      if (!exam) return;
      const q = exam.questions[exam.currentIndex];
      store.setState({
        activeExam: {
          ...exam,
          answers: { ...exam.answers, [q.id]: Number(btn.dataset.examOpt) }
        }
      });
    });
  });

  const clearBtn = root.querySelector('#clear-answer-btn');
  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      const exam = store.getState().activeExam;
      const q = exam.questions[exam.currentIndex];
      const nextAns = { ...exam.answers };
      delete nextAns[q.id];
      store.setState({ activeExam: { ...exam, answers: nextAns } });
    });
  }

  const flagBtn = root.querySelector('#flag-q-btn');
  if (flagBtn) {
    flagBtn.addEventListener('click', () => {
      const exam = store.getState().activeExam;
      const q = exam.questions[exam.currentIndex];
      store.setState({
        activeExam: { ...exam, flags: { ...exam.flags, [q.id]: !exam.flags[q.id] } }
      });
    });
  }

  const prevBtn = root.querySelector('#prev-exam-q');
  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      const exam = store.getState().activeExam;
      store.setState({ activeExam: { ...exam, currentIndex: Math.max(0, exam.currentIndex - 1) } });
    });
  }

  const nextBtn = root.querySelector('#next-exam-q');
  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      const exam = store.getState().activeExam;
      store.setState({ activeExam: { ...exam, currentIndex: Math.min(exam.questions.length - 1, exam.currentIndex + 1) } });
    });
  }

  root.querySelectorAll('[data-jump-q]').forEach(btn => {
    btn.addEventListener('click', () => {
      const exam = store.getState().activeExam;
      store.setState({ activeExam: { ...exam, currentIndex: Number(btn.dataset.jumpQ) } });
    });
  });

  const finishTop = root.querySelector('#finish-exam-btn');
  const finishBottom = root.querySelector('#finish-exam-bottom');
  [finishTop, finishBottom].forEach(btn => {
    if (btn) btn.addEventListener('click', () => gradeAndFinishExam());
  });

  const newExamBtn = root.querySelector('#new-exam-btn');
  if (newExamBtn) {
    newExamBtn.addEventListener('click', () => {
      lastExamReport = null;
      rerender();
    });
  }

  ensureExamTimer(null, () => gradeAndFinishExam());
}

export function gradeAndFinishExam() {
  const state = store.getState();
  const exam = state.activeExam;
  if (!exam) return;

  if (timerHandle) {
    clearInterval(timerHandle);
    timerHandle = null;
  }

  const track = getTrackById(exam.trackId);
  let correctCount = 0;
  let wrongCount = 0;
  let skippedCount = 0;

  const items = exam.questions.map(q => {
    const selected = exam.answers[q.id];
    let status = 'skipped';
    if (selected === undefined) {
      skippedCount += 1;
    } else if (selected === q.correctIndex) {
      correctCount += 1;
      status = 'correct';
    } else {
      wrongCount += 1;
      status = 'wrong';
    }
    return { ...q, selected, status };
  });

  const rawScore = correctCount * track.scoring.correct + wrongCount * track.scoring.wrong;
  const netScore = Number(rawScore.toFixed(2));
  const maxScore = exam.questions.length;
  const attempted = correctCount + wrongCount;
  const attemptedAccuracy = attempted > 0 ? correctCount / attempted : 0;
  const elapsedSec = Math.max(1, Math.min(exam.durationSeconds, Math.floor((Date.now() - exam.startedAt) / 1000)));
  const pct = maxScore > 0 ? netScore / maxScore : 0;
  const ibGrade = pct >= 0.85 ? 7 : pct >= 0.72 ? 6 : pct >= 0.60 ? 5 : pct >= 0.48 ? 4 : pct >= 0.35 ? 3 : pct >= 0.22 ? 2 : 1;

  let strategyNote = '';
  if (track.id.startsWith('tolc')) {
    const penaltySaved = (skippedCount * 0.2).toFixed(2);
    strategyNote = wrongCount > skippedCount && attemptedAccuracy < 0.65
      ? `Watch -0.25 penalties: ${wrongCount} wrong answers cost ${(wrongCount * 0.25).toFixed(2)} pts. Skip pure guesses.`
      : `Solid risk discipline: ${skippedCount} strategic skips protected ~${penaltySaved} expected pts.`;
  } else {
    strategyNote = `Scored ${Math.round(pct * 100)}% (Estimated IB Band ${ibGrade}/7). Focus on missed worked solutions below.`;
  }

  const report = {
    trackId: track.id,
    trackName: track.shortName,
    totalQuestions: exam.questions.length,
    maxScore,
    netScore,
    correctCount,
    wrongCount,
    skippedCount,
    attemptedAccuracy,
    ibGrade,
    strategyNote,
    durationText: formatMMSS(elapsedSec),
    dateLabel: new Date().toLocaleDateString(),
    items
  };

  lastExamReport = report;
  store.completeExam(report);
}

function formatMMSS(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
