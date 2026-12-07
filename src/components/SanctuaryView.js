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
import { renderDragonRoom } from './DragonArt.js?v=21';

let editGridMode = false;
let selectedDecorId = null;
let carouselIndex = 0;
let sanctuaryTab = 'dragons'; // 'dragons' | 'room' | 'tints' | 'badges'

const STARBERRY_ICON = '<img class="starberry-icon" src="./assets/sprites/icon-starberry.png?v=1" alt="" aria-hidden="true" />';
const SCALES_ICON = '<img class="ui-icon" src="./assets/sprites/icon-scales.png?v=1" alt="" aria-hidden="true" />';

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

  const safeIdx = ((carouselIndex % DRAGON_SPECIES.length) + DRAGON_SPECIES.length) % DRAGON_SPECIES.length;
  const viewSp = DRAGON_SPECIES[safeIdx];
  const spUnlocked = isSpeciesUnlocked(viewSp.id, d.xp);
  const isActiveSp = species.id === viewSp.id;
  const lvlsNeeded = Math.max(0, (viewSp.unlockLevel || 1) - lvlInfo.level);

  return `
    <div class="sanctuary-hud-shell">
      <div class="card sanctuary-stage-card">
        <div class="sanctuary-top-bar">
          <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
            <h1 class="h2" style="margin:0;">${escapeHtml(d.name)}</h1>
            <span class="chip">Lv ${lvlInfo.level} · ${lvlInfo.stage.name}</span>
          </div>
          <div class="sanctuary-currency-bar">
            <span class="sanctuary-pill">${STARBERRY_ICON} <strong>${d.starberries}</strong></span>
            <span class="sanctuary-pill">${SCALES_ICON} <strong>${d.essence}</strong></span>
            <button class="btn btn-sm btn-primary" data-nav="learn"><img class="ui-icon" src="./assets/sprites/icon-books-pi.png?v=1" alt="" aria-hidden="true" /> Earn</button>
          </div>
        </div>

        <div class="sanctuary-center-stage">
          <div class="dragon-stage dragon-stage-hero">
            ${renderDragonRoom(d, { sanctuary: true, previewStage: d.previewStage, editGrid: editGridMode, selectedItemId: selectedDecorId })}

            <!-- Game-like Icon Action Dock -->
            <div class="sanctuary-action-dock">
              <button class="btn btn-sm btn-accent" data-dragon-care="feed" ${d.starberries <= 0 ? 'disabled' : ''} title="Feed Starberry (+18% Energy)">
                ${STARBERRY_ICON} Feed
              </button>
              <button class="btn btn-sm btn-primary" data-dragon-care="train" ${d.essence <= 0 ? 'disabled' : ''} title="Essence Training (+45 XP)">
                ${SCALES_ICON} Train
              </button>
              <button class="btn btn-sm" data-dragon-care="pet" title="Encourage (+6% Bond)">
                ♥ Pet
              </button>
              <button class="btn btn-sm" type="button" data-dragon-anim="walk">Hop</button>
              <button class="btn btn-sm" type="button" data-dragon-anim="blink">
                <img class="ui-icon" src="./assets/sprites/icon-sanctuary.png?v=1" alt="" aria-hidden="true" /> Nap
              </button>
              <button class="btn btn-sm btn-accent" type="button" data-dragon-anim="breath">${species.breathLabel}</button>
              <button class="btn btn-sm ${editGridMode ? 'btn-primary' : ''}" type="button" id="toggle-room-grid-btn">
                ${editGridMode ? '✓ Done Editing' : 'Edit Room'}
              </button>
            </div>

            ${editGridMode || selectedDef ? `
              <div class="object-editor-bar" style="margin-top:8px;">
                <div class="small muted">
                  ${selectedDef
                    ? `<strong>${selectedDef.name}</strong> — tap a glowing tile to move`
                    : 'Tap any room item to move, rotate, or recolor'}
                </div>
                ${selectedDef ? `
                  <div style="display:flex; gap:6px; flex-wrap:wrap; justify-content:center; align-items:center;">
                    ${OBJECT_ORIENTATIONS.map(o => `
                      <button class="btn btn-sm ${selectedOrient === o.id ? 'btn-primary' : ''}" type="button" data-item-orient="${o.id}">${o.label}</button>
                    `).join('')}
                  </div>
                  <div style="display:flex; gap:5px; flex-wrap:wrap; justify-content:center; align-items:center;">
                    ${OBJECT_PALETTES.map(p => `
                      <button class="btn btn-sm palette-swatch-btn ${selectedPalette === p.id ? 'btn-primary' : ''}" type="button" data-item-palette="${p.id}">
                        <span style="width:10px; height:10px; border-radius:50%; background:${p.swatch}; border:1px solid #fff6; display:inline-block;"></span>
                        ${p.name}
                      </button>
                    `).join('')}
                  </div>
                ` : ''}
              </div>
            ` : ''}

            <div class="sanctuary-bars-row">
              <div class="sanctuary-mini-bar">
                <div class="sanctuary-mini-label"><span>XP</span><strong>${lvlInfo.currentInLevel}/${lvlInfo.nextStep}</strong></div>
                <div class="progress-track"><div class="progress-fill" style="width:${lvlInfo.pct}%"></div></div>
              </div>
              <div class="sanctuary-mini-bar">
                <div class="sanctuary-mini-label"><span>Energy</span><strong>${d.energy}%</strong></div>
                <div class="progress-track"><div class="progress-fill" style="width:${d.energy}%; background:#f29f2e;"></div></div>
              </div>
              <div class="sanctuary-mini-bar">
                <div class="sanctuary-mini-label"><span>Bond</span><strong>${d.bond}%</strong></div>
                <div class="progress-track"><div class="progress-fill" style="width:${d.bond}%; background:#4e9a36;"></div></div>
              </div>
            </div>

            <div class="small muted" style="margin-top:6px; text-align:center;">${escapeHtml(d.lastActionText)}</div>
          </div>
        </div>
      </div>

      <!-- Single Icon-Tabbed Game Drawer -->
      <div class="card sanctuary-drawer-card">
        <div class="sanctuary-tab-bar" role="tablist">
          <button type="button" class="sanctuary-tab-btn ${sanctuaryTab === 'dragons' ? 'active' : ''}" data-sanctuary-tab="dragons">
            <img class="ui-icon" src="./assets/sprites/icon-egg.png?v=1" alt="" aria-hidden="true" /> Dragons
          </button>
          <button type="button" class="sanctuary-tab-btn ${sanctuaryTab === 'room' ? 'active' : ''}" data-sanctuary-tab="room">
            <img class="ui-icon" src="./assets/sprites/icon-sanctuary.png?v=1" alt="" aria-hidden="true" /> Room &amp; Shop
          </button>
          <button type="button" class="sanctuary-tab-btn ${sanctuaryTab === 'tints' ? 'active' : ''}" data-sanctuary-tab="tints">
            ${SCALES_ICON} Tints
          </button>
          <button type="button" class="sanctuary-tab-btn ${sanctuaryTab === 'badges' ? 'active' : ''}" data-sanctuary-tab="badges">
            <img class="ui-icon" src="./assets/sprites/icon-abacus.png?v=1" alt="" aria-hidden="true" /> Badges (${state.badges.length}/${BADGE_DEFS.length})
          </button>
        </div>

        ${sanctuaryTab === 'dragons' ? `
          <div class="sanctuary-tab-pane">
            <!-- Prominent Animated Dragon Carousel -->
            <div class="dragon-carousel dragon-carousel-featured">
              <button type="button" class="dragon-carousel-nav" data-carousel-step="-1" aria-label="Previous dragon">‹</button>
              <div class="dragon-carousel-stage">
                <div class="dragon-carousel-pedestal">
                  <img class="dragon-carousel-img dragon-carousel-img-lg ${spUnlocked ? 'is-alive' : 'is-locked'}" src="${viewSp.previewSprite}" alt="${viewSp.name}" />
                </div>
                <div style="flex:1; min-width:0;">
                  <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                    <strong style="font-size:1.15rem;">${viewSp.name}</strong>
                    ${isActiveSp
                      ? '<span class="chip chip-mastered">✓ Active</span>'
                      : spUnlocked
                        ? '<span class="chip">Unlocked</span>'
                        : `<span class="chip">🔒 Lv ${viewSp.unlockLevel}</span>`}
                  </div>
                  <div class="small muted" style="margin-top:4px;">${viewSp.type} · ${viewSp.breathLabel}</div>
                  <div style="margin-top:10px; display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                    ${isActiveSp
                      ? '<button type="button" class="btn btn-sm" disabled>Selected</button>'
                      : spUnlocked
                        ? `<button type="button" class="btn btn-sm btn-primary" data-dragon-species="${viewSp.id}">Choose ${viewSp.name}</button>`
                        : `<button type="button" class="btn btn-sm" disabled>Unlock at Lv ${viewSp.unlockLevel} (${lvlsNeeded} to go)</button>`}
                  </div>
                </div>
              </div>
              <button type="button" class="dragon-carousel-nav" data-carousel-step="1" aria-label="Next dragon">›</button>
            </div>

            <div class="dragon-carousel-dots" style="margin:10px 0 14px;">
              ${DRAGON_SPECIES.map((sp, idx) => `
                <button type="button" class="dragon-carousel-dot ${idx === safeIdx ? 'active' : ''}" data-carousel-goto="${idx}" aria-label="Show ${sp.name}"></button>
              `).join('')}
            </div>

            <div class="sanctuary-quick-row">
              <div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center;">
                <span class="small muted" style="font-weight:700;">Stage:</span>
                ${species.stages
                  .filter(st => st.id !== 'sovereign')
                  .map(st => `
                    <button class="btn btn-sm ${activeStageId === st.id ? 'btn-primary' : ''}" type="button" data-preview-stage="${st.id}">
                      ${st.name} <span class="small muted" style="opacity:0.8;">Lv${st.minLevel}</span>
                    </button>
                  `).join('')}
              </div>
              <div style="display:flex; gap:6px; align-items:center;">
                <input id="dragon-name-input" class="input" type="text" value="${escapeHtml(d.name)}" maxlength="18" aria-label="Dragon Name" style="max-width:150px; padding:6px 10px;" />
                <button class="btn btn-sm btn-primary" id="save-dragon-name">Rename</button>
              </div>
            </div>
          </div>
        ` : sanctuaryTab === 'room' ? `
          <div class="sanctuary-tab-pane">
            <div class="sanctuary-style-swatches">
              <div class="swatch-group">
                <span class="small muted" style="font-weight:700;">Walls</span>
                <div style="display:flex; gap:6px; flex-wrap:wrap;">
                  ${ROOM_THEMES.map(th => `
                    <button class="btn btn-sm ${room.wallpaper === th.id ? 'btn-primary' : ''}" data-room-wallpaper="${th.id}">
                      <span style="width:10px; height:10px; border-radius:3px; background:${th.wallBot}; border:1px solid #fff4; display:inline-block;"></span>
                      ${th.name}
                    </button>
                  `).join('')}
                </div>
              </div>
              <div class="swatch-group">
                <span class="small muted" style="font-weight:700;">Carpet</span>
                <div style="display:flex; gap:6px; flex-wrap:wrap;">
                  ${ROOM_RUGS.map(rg => `
                    <button class="btn btn-sm ${room.rug === rg.id ? 'btn-primary' : ''}" data-room-rug="${rg.id}">${rg.name}</button>
                  `).join('')}
                  ${ROOM_CARPET_PALETTES.map(cp => `
                    <button class="btn btn-sm palette-swatch-btn ${(room.rugPalette || 'crimson') === cp.id ? 'btn-primary' : ''}" type="button" data-room-rug-palette="${cp.id}" ${room.rug === 'none' ? 'disabled' : ''} title="${cp.name}">
                      <span style="width:11px; height:11px; border-radius:50%; background:${cp.swatch}; border:1px solid #fff6; display:inline-block;"></span>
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
                const costHtml = [
                  item.costBerries > 0 ? `${STARBERRY_ICON}${item.costBerries}` : '',
                  item.costEssence > 0 ? `${SCALES_ICON}${item.costEssence}` : ''
                ].filter(Boolean).join(' ');
                return `
                  <div class="decor-card decor-card-compact ${placed ? 'placed' : ''}">
                    <div style="display:flex; gap:10px; align-items:center;">
                      <img class="decor-thumb" src="${item.sprite}" alt="${item.name}" />
                      <div style="flex:1; min-width:0;">
                        <strong style="font-size:0.88rem; display:block;">${item.name}</strong>
                        <span class="chip ${placed ? 'chip-mastered' : ''}" style="font-size:0.72rem; margin-top:4px; display:inline-flex; align-items:center; gap:4px;">
                          ${placed ? '✓ Placed' : unlocked ? 'Owned' : (costHtml || 'Free')}
                        </span>
                      </div>
                    </div>
                    <div style="display:flex; gap:6px;">
                      <button class="btn btn-sm ${placed ? '' : unlocked || canAfford ? 'btn-primary' : ''}" style="flex:1;" data-room-item="${item.id}" ${!unlocked && !canAfford ? 'disabled' : ''}>
                        ${placed ? 'Hide' : unlocked ? 'Place' : 'Buy'}
                      </button>
                      ${placed ? `
                        <button class="btn btn-sm ${selectedDecorId === item.id ? 'btn-accent' : ''}" type="button" data-pick-decor="${item.id}">
                          ${selectedDecorId === item.id ? 'Moving' : 'Move'}
                        </button>
                      ` : ''}
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        ` : sanctuaryTab === 'tints' ? `
          <div class="sanctuary-tab-pane">
            <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(150px, 1fr)); gap:10px;">
              ${DRAGON_ELEMENTS.map(el => `
                <button class="btn ${d.element === el.id ? 'btn-primary' : ''}" data-dragon-element="${el.id}" style="padding:14px;">
                  <span style="width:14px; height:14px; border-radius:50%; background:${el.primary}; border:2px solid #fff8; display:inline-block;"></span>
                  ${species.id === 'volt' && el.id === 'pyro' ? 'Natural Teal' : el.name}
                </button>
              `).join('')}
            </div>
          </div>
        ` : `
          <div class="sanctuary-tab-pane">
            <div class="grid-3">
              ${BADGE_DEFS.map(b => {
                const unlocked = state.badges.includes(b.id);
                return `
                  <div class="formula-row" style="opacity:${unlocked ? '1' : '0.45'};">
                    <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
                      <strong>${b.title}</strong>
                      <span class="chip ${unlocked ? 'chip-mastered' : ''}">${unlocked ? '✓' : '🔒'}</span>
                    </div>
                    <div class="small muted" style="margin-top:4px;">${b.desc}</div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        `}
      </div>
    </div>
  `;
}

export function wireSanctuaryEvents(root, rerender) {
  root.querySelectorAll('[data-sanctuary-tab]').forEach(btn => {
    btn.addEventListener('click', () => {
      sanctuaryTab = btn.dataset.sanctuaryTab;
      if (rerender) rerender();
    });
  });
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
