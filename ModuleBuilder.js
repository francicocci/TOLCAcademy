import { EXAM_TRACKS, getAllSkills, getTrackById } from '../data/curriculum.js';
import { store } from '../state/store.js';

let builderTrackId = 'tolc-i';
let builderStatusMsg = '';

export function renderBuilderView(state) {
  const track = getTrackById(builderTrackId);
  const skills = getAllSkills(track.id);

  return `
    <div style="display:flex; flex-direction:column; gap:18px;">
      <div class="card">
        <div class="section-header">
          <div>
            <span class="chip">INSTRUCTOR STUDIO · EXPANDABLE MODULES</span>
            <h1 class="h1" style="margin-top:8px;">Add Custom Questions & Practice Sets</h1>
            <p class="small muted" style="margin:4px 0 0;">
              Add new questions to TOLC-I, TOLC-S, TOLC-MED, IB Math, or IB Physics—available immediately in both Khan-style practice and Timed Exam mode.
            </p>
          </div>
          <button class="btn btn-danger btn-sm" id="reset-demo-btn">Reset All Student Progress</button>
        </div>

        ${builderStatusMsg ? `<div class="formula-row" style="border-color:var(--success); margin-bottom:14px;"><strong>${escapeHtml(builderStatusMsg)}</strong></div>` : ''}

        <form id="custom-q-form" class="grid-2" style="align-items:start;">
          <div style="display:flex; flex-direction:column; gap:12px;">
            <div class="form-field">
              <label class="small" style="font-weight:700;" for="cq-track">Exam Track</label>
              <select id="cq-track" class="select">
                ${EXAM_TRACKS.map(t => `<option value="${t.id}" ${t.id === track.id ? 'selected' : ''}>${t.name}</option>`).join('')}
              </select>
            </div>
            <div class="form-field">
              <label class="small" style="font-weight:700;" for="cq-skill">Target Skill</label>
              <select id="cq-skill" class="select">
                ${skills.map(s => `<option value="${s.id}">${s.moduleTitle} → ${s.title}</option>`).join('')}
              </select>
            </div>
            <div class="form-field">
              <label class="small" style="font-weight:700;" for="cq-prompt">Question Prompt</label>
              <textarea id="cq-prompt" class="textarea" rows="3" required placeholder="Enter the problem statement..."></textarea>
            </div>
            <div class="form-field">
              <label class="small" style="font-weight:700;" for="cq-explanation">Worked Solution / Explanation</label>
              <textarea id="cq-explanation" class="textarea" rows="3" required placeholder="Step-by-step solution shown after answering..."></textarea>
            </div>
          </div>

          <div style="display:flex; flex-direction:column; gap:10px;">
            <div class="form-field">
              <label class="small" style="font-weight:700;">Answer Options (select which is correct)</label>
              ${[0, 1, 2, 3].map(i => `
                <div style="display:flex; align-items:center; gap:8px;">
                  <input type="radio" name="cq-correct" value="${i}" ${i === 0 ? 'checked' : ''} />
                  <input id="cq-opt-${i}" class="input" type="text" required placeholder="Option ${String.fromCharCode(65 + i)}" />
                </div>
              `).join('')}
            </div>
            <div class="form-field">
              <label class="small" style="font-weight:700;" for="cq-hint">Optional Hint</label>
              <input id="cq-hint" class="input" type="text" placeholder="Concept nudge for students..." />
            </div>
            <div class="form-field">
              <label class="small" style="font-weight:700;" for="cq-diff">Difficulty</label>
              <select id="cq-diff" class="select">
                <option value="Easy">Easy</option>
                <option value="Medium" selected>Medium</option>
                <option value="Hard">Hard</option>
              </select>
            </div>
            <button class="btn btn-primary" type="submit" style="margin-top:6px;">Add Question to Module</button>
          </div>
        </form>
      </div>

      <div class="card">
        <div class="h3" style="margin-bottom:10px;">Your Custom Questions (${state.customQuestions.length})</div>
        ${state.customQuestions.length === 0 ? '<p class="small muted">No custom questions added yet.</p>' : `
          <div style="display:flex; flex-direction:column; gap:8px;">
            ${state.customQuestions.map(q => `
              <div class="formula-row" style="display:flex; justify-content:space-between; align-items:center; gap:12px;">
                <div>
                  <span class="chip">${q.trackId.toUpperCase()}</span>
                  <strong style="margin-left:6px;">${escapeHtml(q.prompt)}</strong>
                  <div class="small muted" style="margin-top:2px;">Answer: ${escapeHtml(q.options[q.correctIndex])}</div>
                </div>
                <button class="btn btn-danger btn-sm" data-del-cq="${q.id}">Delete</button>
              </div>
            `).join('')}
          </div>
        `}
      </div>
    </div>
  `;
}

export function wireBuilderEvents(root, rerender) {
  const trackSel = root.querySelector('#cq-track');
  if (trackSel) {
    trackSel.addEventListener('change', e => {
      builderTrackId = e.target.value;
      rerender();
    });
  }

  const form = root.querySelector('#custom-q-form');
  if (form) {
    form.addEventListener('submit', e => {
      e.preventDefault();
      const trackId = root.querySelector('#cq-track').value;
      const skillId = root.querySelector('#cq-skill').value;
      const skills = getAllSkills(trackId);
      const skillObj = skills.find(s => s.id === skillId) || skills[0];
      const prompt = root.querySelector('#cq-prompt').value.trim();
      const explanation = root.querySelector('#cq-explanation').value.trim();
      const hint = root.querySelector('#cq-hint').value.trim();
      const difficulty = root.querySelector('#cq-diff').value;
      const options = [0, 1, 2, 3].map(i => root.querySelector(`#cq-opt-${i}`).value.trim());
      const correctIndex = Number(root.querySelector('input[name="cq-correct"]:checked').value);

      store.addCustomQuestion({
        id: `q-custom-${Date.now()}`,
        trackId,
        moduleId: skillObj.moduleId,
        skillId: skillObj.id,
        sectionId: skillObj.sectionId,
        difficulty,
        estSeconds: 95,
        prompt,
        options,
        correctIndex,
        hints: hint ? [hint] : [],
        explanation
      });
      builderStatusMsg = `Added custom question to ${skillObj.trackName} → ${skillObj.title}!`;
      rerender();
    });
  }

  root.querySelectorAll('[data-del-cq]').forEach(btn => {
    btn.addEventListener('click', () => store.deleteCustomQuestion(btn.dataset.delCq));
  });

  const resetBtn = root.querySelector('#reset-demo-btn');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      builderStatusMsg = '';
      store.resetDemoProgress();
    });
  }
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
