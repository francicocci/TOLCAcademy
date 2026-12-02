import { BADGE_DEFS, DRAGON_ELEMENTS, DRAGON_STAGES, computeLevelInfo, store } from '../state/store.js';
import { renderDragonSvg } from './DragonArt.js';

export function renderSanctuaryView(state) {
  const d = state.dragon;
  const lvlInfo = computeLevelInfo(d.xp);

  return `
    <div style="display:flex; flex-direction:column; gap:20px;">
      <div class="card">
        <div class="section-header">
          <div>
            <span class="chip">DRAGON SANCTUARY</span>
            <h1 class="h1" style="margin-top:6px;">${escapeHtml(d.name)} · ${lvlInfo.stage.name}</h1>
            <div class="small muted">${lvlInfo.stage.title} · Level ${lvlInfo.level} (${d.xp} Total XP)</div>
          </div>
          <button class="btn btn-primary" data-nav="learn">Practice to Earn XP & Berries</button>
        </div>

        <div class="grid-2" style="align-items:center;">
          <div class="dragon-stage">
            ${renderDragonSvg(d)}
            <div class="small muted" style="margin-top:10px; text-align:center;">${escapeHtml(d.lastActionText)}</div>
          </div>

          <div style="display:flex; flex-direction:column; gap:14px;">
            <div>
              <div style="display:flex; justify-content:space-between; font-size:0.85rem; margin-bottom:4px;">
                <span>Level ${lvlInfo.level} Progress</span>
                <strong>${lvlInfo.currentInLevel} / ${lvlInfo.nextStep} XP</strong>
              </div>
              <div class="progress-track"><div class="progress-fill" style="width:${lvlInfo.pct}%"></div></div>
            </div>

            <div>
              <div style="display:flex; justify-content:space-between; font-size:0.85rem; margin-bottom:4px;">
                <span>Flame Energy (Hunger)</span>
                <strong>${d.energy}%</strong>
              </div>
              <div class="progress-track"><div class="progress-fill" style="width:${d.energy}%; background:#f59e0b;"></div></div>
            </div>

            <div>
              <div style="display:flex; justify-content:space-between; font-size:0.85rem; margin-bottom:4px;">
                <span>Scholar Bond (Focus)</span>
                <strong>${d.bond}%</strong>
              </div>
              <div class="progress-track"><div class="progress-fill" style="width:${d.bond}%; background:#10b981;"></div></div>
            </div>

            <div class="grid-3">
              <div class="formula-row" style="text-align:center;">
                <div class="small muted">Starberries</div>
                <div class="h2">${d.starberries}</div>
              </div>
              <div class="formula-row" style="text-align:center;">
                <div class="small muted">Focus Essence</div>
                <div class="h2">${d.essence}</div>
              </div>
              <div class="formula-row" style="text-align:center;">
                <div class="small muted">Best Streak</div>
                <div class="h2">${d.bestStreak}🔥</div>
              </div>
            </div>

            <div style="display:flex; gap:8px; flex-wrap:wrap;">
              <button class="btn btn-accent" data-dragon-care="feed" ${d.starberries <= 0 ? 'disabled' : ''}>Feed Starberry (+18% Energy, +15 XP)</button>
              <button class="btn btn-primary" data-dragon-care="train" ${d.essence <= 0 ? 'disabled' : ''}>Essence Training (+45 XP)</button>
              <button class="btn" data-dragon-care="pet">Encourage (+6% Bond)</button>
            </div>
          </div>
        </div>
      </div>

      <div class="grid-2">
        <div class="card">
          <div class="h3" style="margin-bottom:12px;">Customize Companion</div>
          <div class="form-field" style="margin-bottom:12px;">
            <label class="small muted" for="dragon-name-input">Dragon Name</label>
            <div style="display:flex; gap:8px;">
              <input id="dragon-name-input" class="input" type="text" value="${escapeHtml(d.name)}" maxlength="18" />
              <button class="btn btn-primary" id="save-dragon-name">Save</button>
            </div>
          </div>
          <div class="small muted" style="margin-bottom:6px;">Dragon Element</div>
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
            ${DRAGON_ELEMENTS.map(el => `
              <button class="btn ${d.element === el.id ? 'btn-primary' : ''}" data-dragon-element="${el.id}">
                <span style="width:10px; height:10px; border-radius:50%; background:${el.primary}; display:inline-block;"></span>
                ${el.name}
              </button>
            `).join('')}
          </div>
        </div>

        <div class="card">
          <div class="h3" style="margin-bottom:12px;">Evolution Roadmap</div>
          <div style="display:flex; flex-direction:column; gap:8px;">
            ${DRAGON_STAGES.map(st => {
              const unlocked = lvlInfo.level >= st.minLevel;
              return `
                <div class="formula-row" style="display:flex; justify-content:space-between; align-items:center; opacity:${unlocked ? '1' : '0.55'};">
                  <div>
                    <strong>${st.name}</strong>
                    <div class="small muted">${st.title}</div>
                  </div>
                  <span class="chip ${unlocked ? 'chip-mastered' : ''}">Lv ${st.minLevel}+ ${unlocked ? 'Unlocked' : 'Locked'}</span>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      </div>

      <div class="card">
        <div class="h3" style="margin-bottom:12px;">Scholar Badges (${state.badges.length} / ${BADGE_DEFS.length})</div>
        <div class="grid-3">
          ${BADGE_DEFS.map(b => {
            const unlocked = state.badges.includes(b.id);
            return `
              <div class="formula-row" style="opacity:${unlocked ? '1' : '0.45'};">
                <div style="display:flex; justify-content:space-between; align-items:center;">
                  <strong>${b.title}</strong>
                  <span class="chip ${unlocked ? 'chip-mastered' : ''}">${unlocked ? 'Earned' : 'Locked'}</span>
                </div>
                <div class="small muted" style="margin-top:4px;">${b.desc}</div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    </div>
  `;
}

export function wireSanctuaryEvents(root) {
  root.querySelectorAll('[data-dragon-care]').forEach(btn => {
    btn.addEventListener('click', () => store.careForDragon(btn.dataset.dragonCare));
  });
  root.querySelectorAll('[data-dragon-element]').forEach(btn => {
    btn.addEventListener('click', () => store.updateDragonProfile({ element: btn.dataset.dragonElement }));
  });
  const saveBtn = root.querySelector('#save-dragon-name');
  const nameInput = root.querySelector('#dragon-name-input');
  if (saveBtn && nameInput) {
    saveBtn.addEventListener('click', () => store.updateDragonProfile({ name: nameInput.value }));
  }
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
