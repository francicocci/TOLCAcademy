import {
  BADGE_DEFS,
  DRAGON_ELEMENTS,
  DRAGON_SPECIES,
  OBJECT_ORIENTATIONS,
  OBJECT_PALETTES,
  ROOM_CARPET_PALETTES,
  ROOM_DECOR_ITEMS,
  ROOM_RUGS,
  ROOM_THEMES,
  computeLevelInfo,
  getDragonSpecies,
  isSpeciesUnlocked,
  store
} from '../state/store.js';
import { renderDragonRoom } from './DragonArt.js?v=20';

let editGridMode = false;
let selectedDecorId = null;
let carouselIndex = 0;

const STARBERRY_ICON = '<img class="starberry-icon" src="./assets/sprites/icon-starberry.png?v=1" alt="" aria-hidden="true" />';

export function renderSanctuaryView(state) {
  const d = state.dragon;
  const species = getDragonSpecies(d.species);
  const lvlInfo = computeLevelInfo(d.xp, species.id);
  const room = d.room || {
    wallpaper: 'hearth',
    rug: 'none',
    unlockedItems: ['lantern', 'bookshelf', 'cushion'],
    placedItems: ['lantern', 'bookshelf', 'cushion'],
    placements: {},
    orientations: {},
    palettes: {}
  };
  if (selectedDecorId && !room.unlockedItems.includes(selectedDecorId)) {
    selectedDecorId = null;
  }
  const activeStageId = d.previewStage || lvlInfo.stage.id;
  const selectedDef = ROOM_DECOR_ITEMS.find(i => i.id === selectedDecorId);
  const selectedOrient = selectedDef ? (room.orientations?.[selectedDef.id] || 'se') : 'se';
  const selectedPalette = selectedDef ? (room.palettes?.[selectedDef.id] || 'default') : 'default';

  return `
    <div style="display:flex; flex-direction:column; gap:20px;">
      <div class="card">
        <div class="section-header">
          <div>
            <h1 class="h1">${escapeHtml(d.name)} · ${lvlInfo.stage.name}</h1>
            <div class="small muted">Lv ${lvlInfo.level} · ${d.xp} XP</div>
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button class="btn btn-primary" data-nav="learn">Practice for Berries</button>
            <button class="btn" data-nav="stats">Stats</button>
          </div>
        </div>

        <div class="sanctuary-center-stage">
          <div class="dragon-stage dragon-stage-hero">
            ${renderDragonRoom(d, { sanctuary: true, previewStage: d.previewStage, editGrid: editGridMode, selectedItemId: selectedDecorId })}
            <div class="anim-test-bar">
              <div style="display:flex; gap:6px; flex-wrap:wrap; justify-content:center;">
                <button class="btn btn-sm" type="button" data-dragon-anim="walk">Walk / Hop</button>
                <button class="btn btn-sm" type="button" data-dragon-anim="blink"><img class="ui-icon" src="./assets/sprites/icon-sanctuary.png?v=1" alt="" aria-hidden="true" /> Nap</button>
                <button class="btn btn-sm btn-accent" type="button" data-dragon-anim="breath">${species.breathLabel}</button>
                <button class="btn btn-sm ${editGridMode ? 'btn-primary' : ''}" type="button" id="toggle-room-grid-btn">
                  Room Grid: ${editGridMode ? 'ON' : 'OFF'}
                </button>
              </div>
              <div style="display:flex; gap:6px; flex-wrap:wrap; justify-content:center; align-items:center;">
                <span class="small muted">Stage:</span>
                ${species.stages
                  .filter(st => st.id !== 'sovereign')
                  .map(st => `
                  <button class="btn btn-sm ${activeStageId === st.id ? 'btn-primary' : ''}" type="button" data-preview-stage="${st.id}">${st.name}</button>
                `).join('')}
              </div>
              ${editGridMode || selectedDef ? `
                <div class="object-editor-bar">
                  <div class="small muted">
                    ${selectedDef
                      ? `Editing <strong>${selectedDef.name}</strong> (${selectedDef.zone === 'ceiling' ? 'click ceiling hook' : selectedDef.wallHugging ? 'click wall tile matching direction' : 'click open floor tile'})`
                      : 'Click any item in the room or click Edit / Move below to rotate, recolor, or move it.'}
                  </div>
                  ${selectedDef ? `
                    <div style="display:flex; gap:6px; flex-wrap:wrap; justify-content:center; align-items:center;">
                      <span class="small muted">Direction:</span>
                      ${OBJECT_ORIENTATIONS.map(o => `
                        <button class="btn btn-sm ${selectedOrient === o.id ? 'btn-primary' : ''}" type="button" data-item-orient="${o.id}">${o.label}</button>
                      `).join('')}
                    </div>
                    <div style="display:flex; gap:5px; flex-wrap:wrap; justify-content:center; align-items:center;">
                      <span class="small muted">Palette:</span>
                      ${OBJECT_PALETTES.map(p => `
                        <button class="btn btn-sm palette-swatch-btn ${selectedPalette === p.id ? 'btn-primary' : ''}" type="button" data-item-palette="${p.id}">
                          <span style="width:9px; height:9px; border-radius:50%; background:${p.swatch}; border:1px solid #fff6; display:inline-block;"></span>
                          ${p.name}
                        </button>
                      `).join('')}
                    </div>
                  ` : ''}
                </div>
              ` : ''}
            </div>
            <div class="small muted" style="margin-top:8px; text-align:center;">${escapeHtml(d.lastActionText)}</div>
          </div>

          <div class="sanctuary-stats-dock">
            <div class="grid-3">
              <div>
                <div style="display:flex; justify-content:space-between; font-size:0.84rem; margin-bottom:4px;">
                  <span>Level ${lvlInfo.level} XP</span>
                  <strong>${lvlInfo.currentInLevel} / ${lvlInfo.nextStep}</strong>
                </div>
                <div class="progress-track"><div class="progress-fill" style="width:${lvlInfo.pct}%"></div></div>
              </div>

              <div>
                <div style="display:flex; justify-content:space-between; font-size:0.84rem; margin-bottom:4px;">
                  <span>Flame Energy</span>
                  <strong>${d.energy}%</strong>
                </div>
                <div class="progress-track"><div class="progress-fill" style="width:${d.energy}%; background:#f29f2e;"></div></div>
              </div>

              <div>
                <div style="display:flex; justify-content:space-between; font-size:0.84rem; margin-bottom:4px;">
                  <span>Scholar Bond</span>
                  <strong>${d.bond}%</strong>
                </div>
                <div class="progress-track"><div class="progress-fill" style="width:${d.bond}%; background:#4e9a36;"></div></div>
              </div>
            </div>

            <div class="sanctuary-care-bar">
              <div style="display:flex; gap:14px; flex-wrap:wrap; font-size:0.88rem; align-items:center;">
                <span style="display:inline-flex; align-items:center; gap:5px;">${STARBERRY_ICON} Starberries <strong>${d.starberries}</strong></span>
                <span style="display:inline-flex; align-items:center; gap:5px;"><img class="ui-icon" src="./assets/sprites/icon-scales.png?v=1" alt="" aria-hidden="true" /> Essence <strong>${d.essence}</strong></span>
                <span>Best Streak <strong>${d.bestStreak}🔥</strong></span>
              </div>
              <div style="display:flex; gap:8px; flex-wrap:wrap;">
                <button class="btn btn-accent btn-sm" data-dragon-care="feed" ${d.starberries <= 0 ? 'disabled' : ''}>${STARBERRY_ICON} Feed Starberry (+18% Energy)</button>
                <button class="btn btn-primary btn-sm" data-dragon-care="train" ${d.essence <= 0 ? 'disabled' : ''}><img class="ui-icon" src="./assets/sprites/icon-scales.png?v=1" alt="" aria-hidden="true" /> Essence Training (+45 XP)</button>
                <button class="btn btn-sm" data-dragon-care="pet">Encourage (+6% Bond)</button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="grid-2">
        <div class="card">
          <div class="h3" style="margin-bottom:12px;">Customize Companion</div>
          <div class="small muted" style="margin-bottom:6px;">Select Dragon (unlock new species by leveling up)</div>
          ${(() => {
            const safeIdx = ((carouselIndex % DRAGON_SPECIES.length) + DRAGON_SPECIES.length) % DRAGON_SPECIES.length;
            const viewSp = DRAGON_SPECIES[safeIdx];
            const spUnlocked = isSpeciesUnlocked(viewSp.id, d.xp);
            const isActive = species.id === viewSp.id;
            const lvlsNeeded = Math.max(0, (viewSp.unlockLevel || 1) - lvlInfo.level);
            return `
              <div class="dragon-carousel" style="margin-bottom:12px;">
                <button type="button" class="dragon-carousel-nav" data-carousel-step="-1" aria-label="Previous dragon">‹</button>
                <div class="dragon-carousel-stage">
                  <div style="position:relative;">
                    <img class="dragon-carousel-img ${spUnlocked ? '' : 'is-locked'}" src="${viewSp.previewSprite}" alt="${viewSp.name}" />
                  </div>
                  <div style="flex:1; min-width:0;">
                    <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
                      <strong style="font-size:0.95rem;">${viewSp.name}</strong>
                      ${isActive
                        ? '<span class="chip chip-mastered" style="font-size:0.7rem;">✓ Active</span>'
                        : spUnlocked
                          ? '<span class="chip" style="font-size:0.7rem;">Unlocked</span>'
                          : `<span class="chip" style="font-size:0.7rem;">🔒 Lv ${viewSp.unlockLevel}</span>`}
                    </div>
                    <div class="small muted" style="margin-top:2px;">${viewSp.type} · ${viewSp.breathLabel}</div>
                    <div style="margin-top:8px; display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                      ${isActive
                        ? '<button type="button" class="btn btn-sm" disabled>Selected</button>'
                        : spUnlocked
                          ? `<button type="button" class="btn btn-sm btn-primary" data-dragon-species="${viewSp.id}">Select ${viewSp.name}</button>`
                          : `<button type="button" class="btn btn-sm" disabled>Locked · ${lvlsNeeded} level${lvlsNeeded === 1 ? '' : 's'} to go</button>`}
                    </div>
                  </div>
                </div>
                <button type="button" class="dragon-carousel-nav" data-carousel-step="1" aria-label="Next dragon">›</button>
              </div>
              <div class="dragon-carousel-dots" style="margin-bottom:12px;">
                ${DRAGON_SPECIES.map((sp, idx) => `
                  <button type="button" class="dragon-carousel-dot ${idx === safeIdx ? 'active' : ''}" data-carousel-goto="${idx}" aria-label="Show ${sp.name}"></button>
                `).join('')}
              </div>
            `;
          })()}
          <div class="form-field" style="margin-bottom:12px;">
            <label class="small muted" for="dragon-name-input">Dragon Name</label>
            <div style="display:flex; gap:8px;">
              <input id="dragon-name-input" class="input" type="text" value="${escapeHtml(d.name)}" maxlength="18" />
              <button class="btn btn-primary" id="save-dragon-name">Save</button>
            </div>
          </div>
          <div class="small muted" style="margin-bottom:6px;">Color Tint</div>
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
            ${DRAGON_ELEMENTS.map(el => `
              <button class="btn ${d.element === el.id ? 'btn-primary' : ''}" data-dragon-element="${el.id}">
                <span style="width:10px; height:10px; border-radius:50%; background:${el.primary}; display:inline-block;"></span>
                ${species.id === 'volt' && el.id === 'pyro' ? 'Natural (Storm Teal & Gold)' : el.name}
              </button>
            `).join('')}
          </div>
        </div>

        <div class="card">
          <div class="h3" style="margin-bottom:12px; display:flex; align-items:center; gap:8px;"><img class="ui-icon ui-icon-title" src="./assets/sprites/icon-egg.png?v=1" alt="" aria-hidden="true" /> ${species.name} Evolution Roadmap</div>
          <div style="display:flex; flex-direction:column; gap:8px;">
            ${species.stages.map(st => {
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
        <div class="section-header" style="margin-bottom:12px;">
          <div>
            <span class="chip">COZY ROOM DECORATOR</span>
            <h2 class="h2" style="margin-top:6px;">Decorate ${escapeHtml(d.name)}'s Study Room</h2>
            <p class="small muted" style="margin:4px 0 0;">
              Spend ${STARBERRY_ICON} Starberries (${d.starberries}) and Focus Essence (${d.essence}) earned from practice to unlock &amp; arrange cozy furniture.
            </p>
          </div>
        </div>

        <div class="grid-2" style="margin-bottom:14px;">
          <div>
            <div class="small" style="font-weight:700; margin-bottom:6px;">Room Atmosphere (Free)</div>
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
              ${ROOM_THEMES.map(th => `
                <button class="btn btn-sm ${room.wallpaper === th.id ? 'btn-primary' : ''}" data-room-wallpaper="${th.id}">
                  <span style="width:10px; height:10px; border-radius:3px; background:${th.wallBot}; border:1px solid #fff4; display:inline-block;"></span>
                  ${th.name}
                </button>
              `).join('')}
            </div>
          </div>

          <div>
            <div class="small" style="font-weight:700; margin-bottom:6px;">Personalize Carpet</div>
            <div style="display:flex; gap:6px; flex-wrap:wrap; margin-bottom:6px;">
              ${ROOM_RUGS.map(rg => `
                <button class="btn btn-sm ${room.rug === rg.id ? 'btn-primary' : ''}" data-room-rug="${rg.id}">
                  ${rg.name}
                </button>
              `).join('')}
            </div>
            <div style="display:flex; gap:5px; flex-wrap:wrap; align-items:center;">
              <span class="small muted">Palette:</span>
              ${ROOM_CARPET_PALETTES.map(cp => `
                <button class="btn btn-sm palette-swatch-btn ${(room.rugPalette || 'crimson') === cp.id ? 'btn-primary' : ''}" type="button" data-room-rug-palette="${cp.id}" ${room.rug === 'none' ? 'disabled' : ''}>
                  <span style="width:9px; height:9px; border-radius:50%; background:${cp.swatch}; border:1px solid #fff6; display:inline-block;"></span>
                  ${cp.name}
                </button>
              `).join('')}
            </div>
          </div>
        </div>

        <div class="decor-grid">
          ${ROOM_DECOR_ITEMS.map(item => {
            const unlocked = room.unlockedItems.includes(item.id);
            const placed = room.placedItems.includes(item.id);
            const canAfford = d.starberries >= item.costBerries && d.essence >= item.costEssence;
            const costLabel = [
              item.costBerries > 0 ? `${item.costBerries} Berries` : '',
              item.costEssence > 0 ? `${item.costEssence} Essence` : ''
            ].filter(Boolean).join(' + ') || 'Starter';
            return `
              <div class="decor-card ${placed ? 'placed' : ''}">
                <div style="display:flex; gap:10px; align-items:center;">
                  <img class="decor-thumb" src="${item.sprite}" alt="${item.name}" />
                  <div style="flex:1; min-width:0;">
                    <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap;">
                      <strong style="font-size:0.88rem;">${item.name}</strong>
                      <span class="chip ${placed ? 'chip-mastered' : ''}" style="font-size:0.68rem;">
                        ${placed ? 'Placed' : unlocked ? 'Owned' : costLabel}
                      </span>
                    </div>
                    <div class="small muted" style="margin-top:4px; font-size:0.78rem;">${item.desc}</div>
                  </div>
                </div>
                <div style="display:flex; gap:6px;">
                  <button class="btn btn-sm ${placed ? '' : unlocked || canAfford ? 'btn-primary' : ''}" style="flex:1;" data-room-item="${item.id}" ${!unlocked && !canAfford ? 'disabled' : ''}>
                    ${placed ? 'Put Away' : unlocked ? 'Place in Room' : `Unlock (${costLabel})`}
                  </button>
                  ${placed ? `
                    <button class="btn btn-sm ${selectedDecorId === item.id ? 'btn-accent' : ''}" type="button" data-pick-decor="${item.id}">
                      ${selectedDecorId === item.id ? 'Editing' : 'Edit / Move'}
                    </button>
                  ` : ''}
                </div>
              </div>
            `;
          }).join('')}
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

export function wireSanctuaryEvents(root, rerender) {
  root.querySelectorAll('[data-dragon-care]').forEach(btn => {
    btn.addEventListener('click', () => store.careForDragon(btn.dataset.dragonCare));
  });
  root.querySelectorAll('[data-carousel-step]').forEach(btn => {
    btn.addEventListener('click', () => {
      carouselIndex = ((carouselIndex + Number(btn.dataset.carouselStep)) % DRAGON_SPECIES.length + DRAGON_SPECIES.length) % DRAGON_SPECIES.length;
      if (rerender) rerender();
    });
  });
  root.querySelectorAll('[data-carousel-goto]').forEach(btn => {
    btn.addEventListener('click', () => {
      carouselIndex = Number(btn.dataset.carouselGoto) || 0;
      if (rerender) rerender();
    });
  });
  root.querySelectorAll('[data-dragon-species]').forEach(btn => {
    btn.addEventListener('click', () => store.updateDragonProfile({ species: btn.dataset.dragonSpecies }));
  });
  root.querySelectorAll('[data-dragon-element]').forEach(btn => {
    btn.addEventListener('click', () => store.updateDragonProfile({ element: btn.dataset.dragonElement }));
  });
  const saveBtn = root.querySelector('#save-dragon-name');
  const nameInput = root.querySelector('#dragon-name-input');
  if (saveBtn && nameInput) {
    saveBtn.addEventListener('click', () => store.updateDragonProfile({ name: nameInput.value }));
  }
  root.querySelectorAll('[data-room-wallpaper]').forEach(btn => {
    btn.addEventListener('click', () => store.setRoomStyle({ wallpaper: btn.dataset.roomWallpaper }));
  });
  root.querySelectorAll('[data-room-rug]').forEach(btn => {
    btn.addEventListener('click', () => store.setRoomStyle({ rug: btn.dataset.roomRug }));
  });
  root.querySelectorAll('[data-room-rug-palette]').forEach(btn => {
    btn.addEventListener('click', () => store.setRoomStyle({ rugPalette: btn.dataset.roomRugPalette }));
  });
  root.querySelectorAll('[data-room-item]').forEach(btn => {
    btn.addEventListener('click', () => {
      if (selectedDecorId === btn.dataset.roomItem) selectedDecorId = null;
      store.buyOrToggleRoomItem(btn.dataset.roomItem);
    });
  });
  root.querySelectorAll('[data-preview-stage]').forEach(btn => {
    btn.addEventListener('click', () => store.setPreviewStage(btn.dataset.previewStage));
  });

  const gridBtn = root.querySelector('#toggle-room-grid-btn');
  if (gridBtn) {
    gridBtn.addEventListener('click', () => {
      editGridMode = !editGridMode;
      if (!editGridMode) selectedDecorId = null;
      if (rerender) rerender();
    });
  }

  root.querySelectorAll('[data-pick-decor]').forEach(btn => {
    btn.addEventListener('click', () => {
      editGridMode = true;
      selectedDecorId = btn.dataset.pickDecor;
      if (rerender) rerender();
    });
  });

  root.querySelectorAll('[data-select-room-item]').forEach(img => {
    img.addEventListener('click', e => {
      e.stopPropagation();
      selectedDecorId = img.dataset.selectRoomItem;
      if (rerender) rerender();
    });
  });

  root.querySelectorAll('[data-grid-floor]').forEach(poly => {
    poly.addEventListener('click', () => {
      if (!selectedDecorId) return;
      const [col, row] = poly.dataset.gridFloor.split(',').map(Number);
      store.moveRoomItem(selectedDecorId, { zone: 'floor', col, row });
    });
  });

  root.querySelectorAll('[data-grid-ceiling]').forEach(hookEl => {
    hookEl.addEventListener('click', () => {
      if (!selectedDecorId) return;
      store.moveRoomItem(selectedDecorId, { zone: 'ceiling', hook: hookEl.dataset.gridCeiling });
    });
  });

  root.querySelectorAll('[data-item-orient]').forEach(btn => {
    btn.addEventListener('click', () => {
      if (!selectedDecorId) return;
      store.setRoomItemOrientation(selectedDecorId, btn.dataset.itemOrient);
    });
  });

  root.querySelectorAll('[data-item-palette]').forEach(btn => {
    btn.addEventListener('click', () => {
      if (!selectedDecorId) return;
      store.setRoomItemPalette(selectedDecorId, btn.dataset.itemPalette);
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
