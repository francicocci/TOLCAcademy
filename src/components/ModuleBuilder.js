import { EXAM_TRACKS, getAllSkills, getTrackById } from '../data/curriculum.js';
import { store } from '../state/store.js';

let builderTrackId = 'ib-math-aa';
let builderStatusMsg = '';
let sourceUrlValue = '';
let sourceNotesValue = '';

export function renderBuilderView(state) {
  const track = getTrackById(builderTrackId);
  const skills = getAllSkills(track.id);

  return `
    <div style="display:flex; flex-direction:column; gap:18px;">
      <div class="card">
        <div class="section-header">
          <h1 class="h1">Add Questions</h1>
          <button class="btn btn-danger btn-sm" id="reset-demo-btn">Reset Progress</button>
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
        <div class="section-header" style="margin-bottom:10px;">
          <h2 class="h2">Import from URL, File, or JSON</h2>
        </div>

        <div class="grid-2" style="align-items:start;">
          <div style="display:flex; flex-direction:column; gap:10px;">
            <div class="form-field">
              <label class="small" style="font-weight:700;" for="src-url-input">Webpage URL</label>
              <div style="display:flex; gap:8px;">
                <input id="src-url-input" class="input" type="url" value="${escapeHtml(sourceUrlValue)}" placeholder="https://..." />
                <button class="btn" type="button" id="src-fetch-btn">Fetch URL</button>
              </div>
            </div>
            <div class="form-field">
              <label class="small" style="font-weight:700;" for="src-file-input">Upload .pdf, .txt, .md, or .json Pack</label>
              <input id="src-file-input" class="input" type="file" accept=".pdf,.txt,.md,.json" />
            </div>
          </div>

          <div style="display:flex; flex-direction:column; gap:10px;">
            <div class="form-field">
              <label class="small" style="font-weight:700;" for="src-notes-input">Extracted Source Text or Question JSON Array</label>
              <textarea id="src-notes-input" class="textarea" rows="4" placeholder="Paste exercise text to load into the prompt, or paste a JSON array of questions...">${escapeHtml(sourceNotesValue)}</textarea>
            </div>
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
              <button class="btn btn-primary" type="button" id="src-import-json-btn">Import JSON Questions</button>
              <button class="btn" type="button" id="src-parse-text-btn">Parse Text MCQs → JSON</button>
              <button class="btn" type="button" id="src-fill-prompt-btn">Send Text to Prompt Draft</button>
            </div>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="section-header" style="margin-bottom:10px;">
          <h3 class="h3">Your Custom Questions (${state.customQuestions.length})</h3>
          ${state.customQuestions.length > 0 ? '<button class="btn btn-sm" type="button" id="export-cq-btn">Export JSON Pack</button>' : ''}
        </div>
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

  const urlInput = root.querySelector('#src-url-input');
  if (urlInput) urlInput.addEventListener('input', e => { sourceUrlValue = e.target.value; });

  const notesInput = root.querySelector('#src-notes-input');
  if (notesInput) notesInput.addEventListener('input', e => { sourceNotesValue = e.target.value; });

  const fetchBtn = root.querySelector('#src-fetch-btn');
  if (fetchBtn) {
    fetchBtn.addEventListener('click', async () => {
      const targetUrl = (root.querySelector('#src-url-input')?.value || '').trim();
      if (!targetUrl) return;
      sourceUrlValue = targetUrl;
      try {
        const res = await fetch(targetUrl);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const text = await res.text();
        const plain = text.replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
        sourceNotesValue = plain.slice(0, 6000);
        builderStatusMsg = `Fetched ${plain.length} chars from ${targetUrl}. Review extracted text below.`;
      } catch (err) {
        builderStatusMsg = `Blocked direct fetch (${err.message}). Upload or paste a JSON question pack below.`;
      }
      rerender();
    });
  }

  const fileInput = root.querySelector('#src-file-input');
  if (fileInput) {
    fileInput.addEventListener('change', async e => {
      const file = e.target.files?.[0];
      if (!file) return;
      if (file.name.toLowerCase().endsWith('.pdf')) {
        const buf = await file.arrayBuffer();
        const raw = new TextDecoder('latin1').decode(buf);
        const matches = [...raw.matchAll(/\(([^()\\]{3,200})\)/g)].map(m => m[1]).join(' ');
        sourceNotesValue = matches.replace(/\s+/g, ' ').trim().slice(0, 6000) ||
          'Compressed PDF streams detected; paste plain text or JSON below.';
        builderStatusMsg = `Read ${file.name} (${Math.round(file.size / 1024)} KB).`;
      } else {
        sourceNotesValue = (await file.text()).slice(0, 20000);
        builderStatusMsg = `Loaded ${file.name}. Click "Import JSON Questions" if it is a question pack.`;
      }
      rerender();
    });
  }

  const importJsonBtn = root.querySelector('#src-import-json-btn');
  if (importJsonBtn) {
    importJsonBtn.addEventListener('click', () => {
      try {
        const parsed = JSON.parse(sourceNotesValue);
        const items = Array.isArray(parsed) ? parsed : [parsed];
        const trackId = root.querySelector('#cq-track')?.value || builderTrackId;
        const skills = getAllSkills(trackId);
        const fallbackSkill = skills[0];
        let added = 0;
        for (const item of items) {
          if (!item?.prompt || !Array.isArray(item.options) || item.options.length < 2) continue;
          store.addCustomQuestion({
            id: item.id || `q-import-${Date.now()}-${added}`,
            trackId: item.trackId || trackId,
            moduleId: item.moduleId || fallbackSkill.moduleId,
            skillId: item.skillId || fallbackSkill.id,
            sectionId: item.sectionId || fallbackSkill.sectionId,
            difficulty: item.difficulty || 'Medium',
            estSeconds: item.estSeconds || 110,
            prompt: String(item.prompt),
            options: item.options.slice(0, 4).map(String),
            correctIndex: Number(item.correctIndex) || 0,
            hints: Array.isArray(item.hints) ? item.hints : [],
            explanation: String(item.explanation || 'Imported question.')
          });
          added += 1;
        }
        builderStatusMsg = added > 0 ? `Imported ${added} question(s) into the module!` : 'No valid question objects found in JSON.';
      } catch (err) {
        builderStatusMsg = `Invalid JSON: ${err.message}`;
      }
      rerender();
    });
  }

  const parseTextBtn = root.querySelector('#src-parse-text-btn');
  if (parseTextBtn) {
    parseTextBtn.addEventListener('click', () => {
      const trackId = root.querySelector('#cq-track')?.value || builderTrackId;
      const skillId = root.querySelector('#cq-skill')?.value;
      const skills = getAllSkills(trackId);
      const skillObj = skills.find(s => s.id === skillId) || skills[0];
      const parsedItems = parsePlainMcqs(sourceNotesValue, skillObj);
      if (parsedItems.length === 0) {
        builderStatusMsg = 'No MCQs detected. Use numbered questions with A) B) C) D) options and optional Answer: X lines.';
      } else {
        sourceNotesValue = JSON.stringify(parsedItems, null, 2);
        builderStatusMsg = `Parsed ${parsedItems.length} MCQ(s) into JSON. Review and click "Import JSON Questions".`;
      }
      rerender();
    });
  }

  const exportBtn = root.querySelector('#export-cq-btn');
  if (exportBtn) {
    exportBtn.addEventListener('click', () => {
      const qs = store.getState().customQuestions || [];
      if (!qs.length) return;
      const blob = new Blob([JSON.stringify(qs, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `prepdragon-custom-pack-${Date.now()}.json`;
      a.click();
      URL.revokeObjectURL(url);
    });
  }

  const fillPromptBtn = root.querySelector('#src-fill-prompt-btn');
  if (fillPromptBtn) {
    fillPromptBtn.addEventListener('click', () => {
      const promptEl = root.querySelector('#cq-prompt');
      if (promptEl && sourceNotesValue) {
        promptEl.value = sourceNotesValue.slice(0, 800);
        promptEl.focus();
      }
    });
  }
}

function parsePlainMcqs(rawText, skillObj) {
  const blocks = String(rawText || '')
    .split(/(?=(?:^|\n)\s*(?:Q(?:uestion)?\s*)?\d+[\.\)]\s+)/i)
    .map(b => b.trim())
    .filter(Boolean);
  const out = [];
  for (const blk of blocks) {
    const optRegex = /(?:^|\n)\s*([A-D])[\)\.\:]\s+(.+)/gi;
    const matches = [...blk.matchAll(optRegex)];
    if (matches.length < 2) continue;
    const prompt = blk.slice(0, matches[0].index).replace(/^(?:Q(?:uestion)?\s*)?\d+[\.\)]\s*/i, '').trim();
    const options = matches.slice(0, 4).map(m => m[2].trim());
    const ansMatch = blk.match(/(?:Answer|Ans|Correct|Solution)\s*[:\-]?\s*([A-D])/i);
    const expMatch = blk.match(/(?:Explanation|Reason|Markscheme)\s*[:\-]\s*(.+)/i);
    const correctIndex = ansMatch ? Math.max(0, Math.min(options.length - 1, ansMatch[1].toUpperCase().charCodeAt(0) - 65)) : 0;
    if (!prompt) continue;
    out.push({
      id: `q-parsed-${Date.now()}-${out.length}`,
      trackId: skillObj?.trackId || 'tolc-i',
      moduleId: skillObj?.moduleId || 'general',
      skillId: skillObj?.id || 'general',
      sectionId: skillObj?.sectionId || 'math',
      difficulty: 'Medium',
      estSeconds: 95,
      prompt,
      options,
      correctIndex,
      hints: [],
      explanation: expMatch ? expMatch[1].trim() : 'Imported from source exercises.'
    });
  }
  return out;
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
