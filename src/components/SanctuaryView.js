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
import { renderDragonRoom } from './DragonArt.js?v=32';

let editGridMode = false;
let selectedDecorId = null;
let carouselIndex = 0;
let sanctuaryTab = 'food'; // 'food' | 'care' | 'sleep' | 'room' | 'dragons'

const STARBERRY_ICON = '<img class="starberry-icon" src="./assets/sprites/icon-starberry.png?v=2" alt="" aria-hidden="true" />';
const SCALES_ICON = '<img class="ui-icon" src="./assets/sprites/icon-scales.png?v=2" alt="" aria-hidden="true" />';

// --- Immersive room focus mode (scroll-up) ---
let roomFocusMode = false;
let roomFocusWired = false;
let lastRoomScrollY = null;

function setRoomFocus(on) {
  if (roomFocusMode === on) return;
  roomFocusMode = on;
  const stage = document.getElementById('sanctuary-stage');
  if (stage) stage.classList.toggle('focus-mode', on);
}

function handleRoomScrollY(y) {
  const stage = document.getElementById('sanctuary-stage');
  if (!stage) { lastRoomScrollY = null; return; }
  if (lastRoomScrollY === null) { lastRoomScrollY = y; return; }
  if (y < lastRoomScrollY - 6) setRoomFocus(true);
  else if (y > lastRoomScrollY + 30) setRoomFocus(false);
  lastRoomScrollY = y;
}

function wireRoomFocusScroll() {
  if (roomFocusWired) return;
  roomFocusWired = true;
  let ticking = false;
  window.addEventListener('scroll', (e) => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      const t = e && e.target;
      const y = (t && t !== window && t.nodeType === 1 && typeof t.scrollTop === 'number') ? t.scrollTop : (window.scrollY || 0);
      handleRoomScrollY(y);
    });
  }, { passive: true, capture: true });
  window.addEventListener('wheel', (e) => {
    const stage = document.getElementById('sanctuary-stage');
    if (!stage || !stage.contains(e.target)) return;
    if (e.deltaY < -4) setRoomFocus(true);
    else if (e.deltaY > 24) setRoomFocus(false);
  }, { passive: true, capture: true });
}

function spawnStageReaction(e, text) {
  const el = document.createElement('div');
  el.className = 'stage-reaction-pill';
  el.textContent = text;
  const x = (e && e.clientX) || (window.innerWidth / 2);
  const y = (e && e.clientY) || (window.innerHeight / 2);
  el.style.left = `${x}px`;
  el.style.top = `${y}px`;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 1200);
}

export function renderSanctuaryView(state) {
  const d = state.dragon;
  const species = getDragonSpecies(d.species);
  const lvlInfo = computeLevelInfo(d.xp, species.id, d.everstoneEquipped ? d.everstoneStageId : null);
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
  const selectedDef = ROOM_DECOR_ITEMS.find(i => i.id === selectedDecorId);
  const selectedOrient = selectedDef ? (room.orientations?.[selectedDef.id] || 'se') : 'se';
  const selectedPalette = selectedDef ? (room.palettes?.[selectedDef.id] || 'default') : 'default';

  const safeIdx = ((carouselIndex % DRAGON_SPECIES.length) + DRAGON_SPECIES.length) % DRAGON_SPECIES.length;
  const viewSp = DRAGON_SPECIES[safeIdx];
  const spUnlocked = isSpeciesUnlocked(viewSp.id, d.xp);
  const isActiveSp = species.id === viewSp.id;
  const lvlsNeeded = Math.max(0, (viewSp.unlockLevel || 1) - lvlInfo.level);

  const litBolts = Math.max(0, Math.min(5, Math.round(d.energy / 20)));
  const nextStage = species.stages.find(st => st.minLevel > lvlInfo.level);
  const breathThumb = species.breathType === 'electric'
    ? './assets/sprites/fx-volt-2.png?v=1'
    : './assets/sprites/fx-fire-2.png?v=1';

  return `
    <div class="pet-sim-shell">
      <div class="card pet-sim-frame">
        <!-- Immersive Cozy Room Stage -->
        <div class="pet-sim-stage ${roomFocusMode ? 'focus-mode' : ''} ${d.isSleeping ? 'sleep-dim' : ''} ${editGridMode ? 'edit-active' : ''}" id="sanctuary-stage">
          ${renderDragonRoom(d, { sanctuary: true, editGrid: editGridMode, selectedItemId: selectedDecorId })}

          <!-- Atmospheric vignettes + night veil -->
          <div class="stage-vignette stage-vignette-top" aria-hidden="true"></div>
          <div class="stage-vignette stage-vignette-bottom" aria-hidden="true"></div>
          <div class="stage-night-veil" aria-hidden="true"></div>

          <!-- Overlay top row: MY DRAGONS pill + Exam toggle -->
          <div class="stage-overlay stage-overlay-top">
            <button type="button" class="stage-pill" data-sanctuary-tab="dragons" title="View your dragons">
              <img class="stage-pill-icon" src="./assets/sprites/icon-egg.png?v=2" alt="" aria-hidden="true" />
              <span>MY DRAGONS</span>
            </button>
            <button type="button" class="stage-pill stage-pill-exam" id="stage-exam-toggle" title="Switch to Exam Mode">
              <img class="stage-pill-icon" src="./assets/sprites/icon-books-pi.png?v=3" alt="" aria-hidden="true" />
              <span class="xp-mono">EXAM ${state.mode === 'serious' ? 'ON' : 'OFF'}</span>
            </button>
          </div>

          <!-- Overlay: centered dragon name + trait pills -->
          <div class="stage-overlay stage-overlay-title" aria-label="Dragon identity">
            <h2 class="stage-dragon-name">${escapeHtml(d.name)}</h2>
            <div class="stage-trait-row">
              <span class="stage-trait-pill">${escapeHtml(lvlInfo.stage.name)}</span>
              <span class="stage-trait-pill xp-mono">LV.${lvlInfo.level} · ${lvlInfo.currentInLevel}/${lvlInfo.nextStep} XP</span>
              <span class="stage-trait-pill stage-trait-mood">${d.isSleeping ? 'Sleeping' : d.energy >= 70 ? 'Cozy' : d.energy >= 35 ? 'Content' : 'Sleepy'}</span>
            </div>
          </div>

          <!-- Center tap zone: pet the dragon -->
          <button type="button" class="stage-tap-zone" id="stage-pet-zone" title="Pet ${escapeHtml(d.name)}" aria-label="Pet ${escapeHtml(d.name)}"></button>

          <!-- Scroll-up focus dock -->
          <div class="stage-focus-dock" role="group" aria-label="Quick care actions">
            <button type="button" class="stage-focus-btn" data-stage-focus-action="pet" title="Pet">
              <img class="stage-focus-icon" src="./assets/sprites/icon-pet.png?v=1" alt="" aria-hidden="true" />
              <span>Pet</span>
            </button>
            <button type="button" class="stage-focus-btn" data-stage-focus-action="sleep" title="Sleep">
              <img class="stage-focus-icon" src="./assets/sprites/icon-sleep.png?v=1" alt="" aria-hidden="true" />
              <span>Sleep</span>
            </button>
            <button type="button" class="stage-focus-btn" data-stage-focus-action="food" title="Food">
              <img class="stage-focus-icon" src="./assets/sprites/icon-starberry.png?v=2" alt="" aria-hidden="true" />
              <span>Food</span>
            </button>
          </div>

          <!-- Overlay: vitals pills along bottom edge -->
          <div class="stage-overlay stage-overlay-vitals">
            <span class="stage-vital-pill" title="Energy ${d.energy}%">
              <img class="stage-pill-icon" src="./assets/sprites/icon-bolt.png?v=1" alt="" aria-hidden="true" />
              <span class="xp-mono">${d.energy}%</span>
            </span>
            <span class="stage-vital-pill" title="Bond ${d.bond}%">
              <img class="stage-pill-icon" src="./assets/sprites/icon-heart.png?v=1" alt="" aria-hidden="true" />
              <span class="xp-mono">${d.bond}%</span>
            </span>
            <span class="stage-vital-pill" title="Focus Essence">
              <img class="stage-pill-icon" src="./assets/sprites/icon-scales.png?v=2" alt="" aria-hidden="true" />
              <span class="xp-mono">${d.essence}</span>
            </span>
          </div>

          <!-- Floating Speech Bubble -->
          <div class="pet-speech-bubble" role="status" aria-live="polite">
            ${escapeHtml(d.lastActionText)}
          </div>

          <!-- Floating Side Icon Controls -->
          <div class="pet-float-left">
            <button type="button" class="pet-float-btn ${editGridMode ? 'active' : ''}" id="toggle-room-grid-btn" title="Edit Room Layout">
              <img class="ui-icon" src="./assets/sprites/icon-cottage.png?v=1" alt="" aria-hidden="true" />
              <small>${editGridMode ? 'DONE' : 'EDIT'}</small>
            </button>
            ${d.everstoneEquipped ? `
              <button type="button" class="pet-float-btn active" data-sanctuary-tab="sleep" title="Everstone Active (Evolution Paused)">
                <img class="ui-icon" src="./assets/sprites/icon-everstone.png?v=1" alt="" aria-hidden="true" />
                <small>LOCK</small>
              </button>
            ` : ''}
          </div>

          <div class="pet-float-right">
            <button type="button" class="pet-float-btn" data-nav="learn" title="Study to Earn Berries">
              <img class="ui-icon" src="./assets/sprites/icon-books-pi.png?v=3" alt="" aria-hidden="true" />
              <small>EARN</small>
            </button>
          </div>
        </div>

        ${editGridMode || selectedDef ? `
          <div class="object-editor-bar pet-editor-strip">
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
                ${OBJECT_PALETTES.map(p => `
                  <button class="btn btn-sm palette-swatch-btn ${selectedPalette === p.id ? 'btn-primary' : ''}" type="button" data-item-palette="${p.id}" title="${p.name}">
                    <span style="width:10px; height:10px; border-radius:50%; background:${p.swatch}; border:1px solid #fff6; display:inline-block;"></span>
                  </button>
                `).join('')}
              </div>
            ` : ''}
          </div>
        ` : ''}

        <!-- Seamless 5-Icon Pet-Sim Tab Strip -->
        <div class="pet-tab-strip" role="tablist" aria-label="Sanctuary actions">
          <button type="button" class="pet-tab ${sanctuaryTab === 'food' ? 'active' : ''}" data-sanctuary-tab="food" title="Food & Treats">
            <img class="ui-icon" src="./assets/sprites/icon-starberry.png?v=2" alt="" aria-hidden="true" />
            <span>Food</span>
          </button>
          <button type="button" class="pet-tab ${sanctuaryTab === 'care' ? 'active' : ''}" data-sanctuary-tab="care" title="Pet & Play">
            <img class="ui-icon" src="./assets/sprites/icon-heart.png?v=1" alt="" aria-hidden="true" />
            <span>Pet</span>
          </button>
          <button type="button" class="pet-tab ${sanctuaryTab === 'sleep' ? 'active' : ''}" data-sanctuary-tab="sleep" title="Sleep & Everstone">
            <img class="ui-icon" src="./assets/sprites/icon-sleep.png?v=1" alt="" aria-hidden="true" />
            <span>Sleep</span>
          </button>
          <button type="button" class="pet-tab ${sanctuaryTab === 'room' ? 'active' : ''}" data-sanctuary-tab="room" title="Room & Shop">
            <img class="ui-icon" src="./assets/sprites/icon-cottage.png?v=1" alt="" aria-hidden="true" />
            <span>Room</span>
          </button>
          <button type="button" class="pet-tab ${sanctuaryTab === 'dragons' ? 'active' : ''}" data-sanctuary-tab="dragons" title="Dragons & Tints">
            <img class="ui-icon" src="./assets/sprites/icon-egg.png?v=2" alt="" aria-hidden="true" />
            <span>Dragons</span>
          </button>
        </div>

        <!-- Bottom Square-Tile Action Tray -->
        <div class="pet-tray">
          ${sanctuaryTab === 'food' ? `
            <div class="pet-tile-grid">
              <button type="button" class="pet-tile ${d.starberries > 0 ? '' : 'is-empty'}" data-dragon-care="feed" ${d.starberries <= 0 ? 'disabled' : ''}>
                <span class="pet-tile-tag">+18% ⚡</span>
                <img class="pet-tile-img" src="./assets/sprites/icon-starberry.png?v=2" alt="Starberry" />
                <span class="pet-tile-count">x${d.starberries}</span>
                <span class="pet-tile-name">Starberry</span>
              </button>

              <button type="button" class="pet-tile ${d.starberries >= 2 ? '' : 'is-empty'}" data-dragon-care="treat" ${d.starberries < 2 ? 'disabled' : ''}>
                <span class="pet-tile-tag">+35% ⚡</span>
                <img class="pet-tile-img" src="./assets/sprites/icon-tea.png?v=1" alt="Honey Tea" />
                <span class="pet-tile-count">2 Berries</span>
                <span class="pet-tile-name">Honey Tea</span>
              </button>

              <button type="button" class="pet-tile ${d.essence > 0 ? '' : 'is-empty'}" data-dragon-care="train" ${d.essence <= 0 ? 'disabled' : ''}>
                <span class="pet-tile-tag">+45 XP</span>
                <img class="pet-tile-img" src="./assets/sprites/icon-scales.png?v=2" alt="Focus Essence" />
                <span class="pet-tile-count">x${d.essence}</span>
                <span class="pet-tile-name">Essence Snack</span>
              </button>
            </div>
          ` : sanctuaryTab === 'care' ? `
            <div class="pet-tile-grid">
              <button type="button" class="pet-tile pet-tile-heart" data-dragon-care="pet">
                <span class="pet-tile-tag">+6% Bond</span>
                <img class="pet-tile-img" src="./assets/sprites/icon-pet.png?v=1" alt="Pet Dragon" />
                <span class="pet-tile-count">${d.bond}%</span>
                <span class="pet-tile-name">Pet Dragon</span>
              </button>

              <button type="button" class="pet-tile" data-dragon-anim="breath">
                <span class="pet-tile-tag">FX</span>
                <img class="pet-tile-img" src="${breathThumb}" alt="${species.breathLabel}" />
                <span class="pet-tile-count">Tap</span>
                <span class="pet-tile-name">${species.breathLabel}</span>
              </button>

              <button type="button" class="pet-tile" data-dragon-anim="walk">
                <span class="pet-tile-tag">PLAY</span>
                <img class="pet-tile-img" src="./assets/sprites/icon-flash5.png?v=2" alt="Play Hop" />
                <span class="pet-tile-count">Hop</span>
                <span class="pet-tile-name">Play / Hop</span>
              </button>
            </div>
          ` : sanctuaryTab === 'sleep' ? `
            <div class="pet-tile-grid">
              <button type="button" class="pet-tile ${d.isSleeping ? 'is-active' : ''}" data-dragon-care="sleep">
                <span class="pet-tile-tag">${d.isSleeping ? 'ZZZ' : '+20% ⚡'}</span>
                <img class="pet-tile-img" src="./assets/sprites/icon-sleep.png?v=1" alt="Sleep" />
                <span class="pet-tile-count">${d.isSleeping ? 'ON' : 'OFF'}</span>
                <span class="pet-tile-name">${d.isSleeping ? 'Wake Up' : 'Sleep / Nap'}</span>
              </button>

              <button type="button" class="pet-tile ${d.everstoneEquipped ? 'is-active' : ''} ${!d.everstoneOwned && d.starberries < 5 ? 'is-empty' : ''}" id="toggle-everstone-btn" ${!d.everstoneOwned && d.starberries < 5 ? 'disabled' : ''}>
                <span class="pet-tile-tag">${d.everstoneEquipped ? 'HOLDING' : 'STOP EVO'}</span>
                <img class="pet-tile-img" src="./assets/sprites/icon-everstone.png?v=1" alt="Everstone" />
                <span class="pet-tile-count">${d.everstoneOwned ? (d.everstoneEquipped ? 'ON' : 'OFF') : '5 Berries'}</span>
                <span class="pet-tile-name">Everstone</span>
              </button>

              <div class="pet-tile pet-tile-info">
                <span class="pet-tile-tag">EVO</span>
                <img class="pet-tile-img" src="./assets/sprites/icon-egg.png?v=2" alt="Evolution" />
                <span class="pet-tile-count">Lv ${lvlInfo.level}</span>
                <span class="pet-tile-name">${d.everstoneEquipped ? 'Paused (Everstone)' : nextStage ? `Next: Lv ${nextStage.minLevel}` : 'Max Stage'}</span>
              </div>
            </div>
          ` : sanctuaryTab === 'room' ? `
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

            <div class="pet-tile-grid pet-tile-grid-shop">
              ${ROOM_DECOR_ITEMS.map(item => {
                const unlocked = room.unlockedItems.includes(item.id);
                const placed = room.placedItems.includes(item.id);
                const canAfford = d.starberries >= item.costBerries && d.essence >= item.costEssence;
                const costText = [
                  item.costBerries > 0 ? `${item.costBerries}🍓` : '',
                  item.costEssence > 0 ? `${item.costEssence}✦` : ''
                ].filter(Boolean).join(' ') || 'Free';
                return `
                  <div class="pet-tile ${placed ? 'is-active' : ''} ${!unlocked && !canAfford ? 'is-empty' : ''}">
                    <span class="pet-tile-tag">${placed ? 'PLACED' : unlocked ? 'OWNED' : costText}</span>
                    <img class="pet-tile-img" src="${item.sprite}" alt="${item.name}" />
                    <span class="pet-tile-name">${item.name}</span>
                    <div style="display:flex; gap:4px; width:100%; margin-top:4px;">
                      <button class="btn btn-sm ${placed ? '' : unlocked || canAfford ? 'btn-primary' : ''}" style="flex:1; padding:4px 6px; font-size:0.74rem;" data-room-item="${item.id}" ${!unlocked && !canAfford ? 'disabled' : ''}>
                        ${placed ? 'Hide' : unlocked ? 'Place' : 'Buy'}
                      </button>
                      ${placed ? `
                        <button class="btn btn-sm ${selectedDecorId === item.id ? 'btn-accent' : ''}" style="padding:4px 6px; font-size:0.74rem;" type="button" data-pick-decor="${item.id}">
                          Move
                        </button>
                      ` : ''}
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          ` : `
            <!-- Prominent Animated Dragon Carousel (No Free Evolution Switcher) -->
            <div class="dragon-carousel dragon-carousel-featured">
              <button type="button" class="dragon-carousel-nav" data-carousel-step="-1" aria-label="Previous dragon">‹</button>
              <div class="dragon-carousel-stage">
                <div class="dragon-carousel-pedestal">
                  <img class="dragon-carousel-img dragon-carousel-img-lg ${spUnlocked ? 'is-alive' : 'is-locked'}" src="${viewSp.previewSprite}" alt="${viewSp.name}" />
                </div>
                <div style="flex:1; min-width:0;">
                  <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                    <strong style="font-size:1.1rem;">${viewSp.name}</strong>
                    ${isActiveSp
                      ? '<span class="chip chip-mastered">✓ Active</span>'
                      : spUnlocked
                        ? '<span class="chip">Unlocked</span>'
                        : `<span class="chip" style="display:inline-flex; align-items:center; gap:4px;"><img class="ui-icon-xs" src="./assets/sprites/icon-lock.png?v=1" alt="" aria-hidden="true" /> Lv ${viewSp.unlockLevel}</span>`}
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

            <div class="dragon-carousel-dots" style="margin:10px 0 12px;">
              ${DRAGON_SPECIES.map((sp, idx) => `
                <button type="button" class="dragon-carousel-dot ${idx === safeIdx ? 'active' : ''}" data-carousel-goto="${idx}" aria-label="Show ${sp.name}"></button>
              `).join('')}
            </div>

            <div class="sanctuary-quick-row">
              <div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center;">
                <span class="small muted" style="font-weight:700;">Tint:</span>
                ${DRAGON_ELEMENTS.map(el => {
                  const unlockedTints = Array.isArray(d.unlockedTints) ? d.unlockedTints : ['pyro', 'aero', 'crystal', 'void'];
                  const tintUnlocked = !el.chapterOnly || unlockedTints.includes(el.id);
                  return `
                    <button class="btn btn-sm ${d.element === el.id ? 'btn-primary' : ''}" data-dragon-element="${el.id}" ${!tintUnlocked ? 'disabled title="Unlock by completing a Chapter Unit Reward"' : ''}>
                      ${tintUnlocked
                        ? `<span style="width:10px; height:10px; border-radius:50%; background:${el.primary}; border:1px solid #fff8; display:inline-block;"></span>`
                        : '<img class="ui-icon-xs" src="./assets/sprites/icon-lock.png?v=1" alt="" aria-hidden="true" />'}
                      ${species.id === 'volt' && el.id === 'pyro' ? 'Natural' : el.name.split(' ')[0]}
                    </button>
                  `;
                }).join('')}
              </div>
              <div style="display:flex; gap:6px; align-items:center;">
                <input id="dragon-name-input" class="input" type="text" value="${escapeHtml(d.name)}" maxlength="18" aria-label="Dragon Name" style="max-width:140px; padding:6px 10px;" />
                <button class="btn btn-sm btn-primary" id="save-dragon-name">Rename</button>
              </div>
            </div>

            <div style="display:flex; gap:6px; flex-wrap:wrap; margin-top:12px;">
              ${BADGE_DEFS.map(b => {
                const unlocked = state.badges.includes(b.id);
                return `<span class="chip ${unlocked ? 'chip-mastered' : ''}" style="opacity:${unlocked ? '1' : '0.45'}; display:inline-flex; align-items:center; gap:4px;" title="${b.desc}">${unlocked ? '✓' : '<img class="ui-icon-xs" src="./assets/sprites/icon-lock.png?v=1" alt="" aria-hidden="true" />'} ${b.title}</span>`;
              }).join('')}
            </div>
          `}
        </div>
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
  const everstoneBtn = root.querySelector('#toggle-everstone-btn');
  if (everstoneBtn) {
    everstoneBtn.addEventListener('click', () => store.toggleEverstone());
  }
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

  // Immersive room: focus-mode scroll wiring + overlay actions
  wireRoomFocusScroll();
  const examToggle = root.querySelector('#stage-exam-toggle');
  if (examToggle) examToggle.addEventListener('click', () => store.toggleMode());
  const petZone = root.querySelector('#stage-pet-zone');
  if (petZone) {
    petZone.addEventListener('click', (e) => {
      store.careForDragon('pet');
      spawnStageReaction(e, '\u2665 +6 Bond');
    });
  }
  root.querySelectorAll('[data-stage-focus-action]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const action = btn.dataset.stageFocusAction;
      if (action === 'pet') {
        store.careForDragon('pet');
        spawnStageReaction(e, '\u2665 +6 Bond');
      } else if (action === 'sleep') {
        store.careForDragon('sleep');
        spawnStageReaction(e, 'Zzz...');
      } else if (action === 'food') {
        sanctuaryTab = 'food';
        if (rerender) rerender();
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
