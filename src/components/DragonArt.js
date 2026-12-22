import {
  DRAGON_ACCESSORIES,
  DRAGON_ELEMENTS,
  OBJECT_PALETTES,
  ROOM_CARPET_PALETTES,
  ROOM_DECOR_ITEMS,
  ROOM_RUGS,
  ROOM_THEMES,
  computeLevelInfo,
  getDragonSpecies
} from '../state/store.js';
import {
  ROOM_H,
  ROOM_W
} from '../utils/habboIsoEngine.js';
import {
  CEILING_HOOKS,
  GRID_COLS,
  GRID_ROWS,
  getFloorCellCenter,
  getFloorCellPolygon,
  getWalkableTiles,
  isFloorTileBlocked
} from '../utils/roomGrid.js';
import { isWallSlotValid } from '../state/store.js';

const SPECIES_SPRITES = {
  ember: {
    egg: { idle: './assets/sprites/egg-idle.webp?v=4', blink: './assets/sprites/egg-idle.webp?v=4', breath: './assets/sprites/egg-idle.webp?v=4', sizeClass: 'size-egg', mouthX: 50, mouthY: 32 },
    hatchling: { idle: './assets/sprites/hatchling-idle.webp?v=4', blink: './assets/sprites/hatchling-blink.webp?v=4', breath: './assets/sprites/hatchling-breath.webp?v=10', sizeClass: 'size-hatchling', mouthX: 84, mouthY: 48 },
    wyvern: { idle: './assets/sprites/wyvern-idle.webp?v=4', blink: './assets/sprites/wyvern-blink.webp?v=1', breath: './assets/sprites/wyvern-breath.webp?v=15', sizeClass: 'size-wyvern', mouthX: 70, mouthY: 54 },
    drake: { idle: './assets/sprites/drake-idle.webp?v=12', blink: './assets/sprites/drake-blink.webp?v=1', breath: './assets/sprites/drake-breath.webp?v=14', sizeClass: 'size-drake', mouthX: 82, mouthY: 38 },
    sovereign: { idle: './assets/sprites/drake-idle.webp?v=12', blink: './assets/sprites/drake-blink.webp?v=1', breath: './assets/sprites/drake-breath.webp?v=14', sizeClass: 'size-drake', mouthX: 82, mouthY: 38 }
  },
  volt: {
    egg: { idle: './assets/sprites/volt-egg-idle.webp?v=11', blink: './assets/sprites/volt-egg-idle.webp?v=11', breath: './assets/sprites/volt-egg-idle.webp?v=11', sizeClass: 'size-egg', mouthX: 50, mouthY: 38 },
    hatchling: { idle: './assets/sprites/volt-hatchling-idle.webp?v=11', blink: './assets/sprites/volt-hatchling-blink.webp?v=11', breath: './assets/sprites/volt-hatchling-breath.webp?v=11', sizeClass: 'size-hatchling', mouthX: 83, mouthY: 50 },
    wyvern: { idle: './assets/sprites/volt-wyvern-idle.webp?v=11', blink: './assets/sprites/volt-wyvern-blink.webp?v=1', breath: './assets/sprites/volt-wyvern-breath.webp?v=11', sizeClass: 'size-wyvern', mouthX: 76, mouthY: 45 },
    drake: { idle: './assets/sprites/volt-drake-idle.webp?v=11', blink: './assets/sprites/volt-drake-blink.webp?v=1', breath: './assets/sprites/volt-drake-breath.webp?v=11', sizeClass: 'size-drake', mouthX: 72, mouthY: 44 },
    sovereign: { idle: './assets/sprites/volt-drake-idle.webp?v=11', blink: './assets/sprites/volt-drake-blink.webp?v=1', breath: './assets/sprites/volt-drake-breath.webp?v=11', sizeClass: 'size-drake', mouthX: 72, mouthY: 44 }
  }
};

const BREATH_FX_FRAMES = {
  fire: [
    './assets/sprites/fx-fire-1.png?v=1',
    './assets/sprites/fx-fire-2.png?v=1',
    './assets/sprites/fx-fire-3.png?v=1',
    './assets/sprites/fx-fire-4.png?v=1'
  ],
  electric: [
    './assets/sprites/fx-volt-1.png?v=1',
    './assets/sprites/fx-volt-2.png?v=1',
    './assets/sprites/fx-volt-3.png?v=1',
    './assets/sprites/fx-volt-4.png?v=1'
  ]
};

let animCleanupFns = [];
const roomView = { zoom: 1, panX: 0, panY: 0 };

function clampRoomView(roomEl) {
  roomView.zoom = Math.max(1, Math.min(2.25, Number(roomView.zoom.toFixed(2))));
  if (roomView.zoom <= 1) {
    roomView.zoom = 1;
    roomView.panX = 0;
    roomView.panY = 0;
    return;
  }
  const w = roomEl?.clientWidth || 580;
  const h = roomEl?.clientHeight || 440;
  const maxX = ((roomView.zoom - 1) * w) / 2;
  const maxY = ((roomView.zoom - 1) * h) / 2;
  roomView.panX = Math.max(-maxX, Math.min(maxX, roomView.panX));
  roomView.panY = Math.max(-maxY, Math.min(maxY, roomView.panY));
}

export function renderDragonSvg(dragon, { compact = false } = {}) {
  const { stage } = computeLevelInfo(dragon.xp, dragon.species);
  const el = DRAGON_ELEMENTS.find(e => e.id === dragon.element) || DRAGON_ELEMENTS[0];
  const p = el.primary;
  const s = el.secondary;
  const sleepy = dragon.energy < 30;
  const cls = compact ? 'dragon-svg compact' : 'dragon-svg';

  if (stage.id === 'egg') {
    return `
      <svg class="${cls}" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" aria-label="Ember Egg Dragon">
        <circle cx="100" cy="108" r="76" fill="${s}" opacity="0.22"/>
        <ellipse cx="100" cy="166" rx="52" ry="12" fill="rgba(0,0,0,0.28)"/>
        <path d="M100 38 C136 38, 152 92, 148 130 C145 154, 126 164, 100 164 C74 164, 55 154, 52 130 C48 92, 64 38, 100 38 Z" fill="${p}" stroke="#fff" stroke-opacity="0.35" stroke-width="2.5"/>
      </svg>
    `;
  }

  return `
    <svg class="${cls}" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" aria-label="${stage.name}">
      <ellipse cx="100" cy="168" rx="48" ry="10" fill="rgba(0,0,0,0.3)"/>
      <ellipse cx="100" cy="128" rx="34" ry="32" fill="${p}"/>
      <circle cx="100" cy="84" r="28" fill="${p}"/>
      ${sleepy
        ? '<path d="M84 82 Q90 87 96 82" stroke="#0f172a" stroke-width="3" fill="none"/><path d="M104 82 Q110 87 116 82" stroke="#0f172a" stroke-width="3" fill="none"/>'
        : '<circle cx="89" cy="81" r="5.5" fill="#0f172a"/><circle cx="111" cy="81" r="5.5" fill="#0f172a"/>'}
    </svg>
  `;
}

function renderInteractiveGridOverlay(placedItems, placements, orientations, selectedItemId) {
  const selectedDef = ROOM_DECOR_ITEMS.find(i => i.id === selectedItemId);
  const selectedSlot = selectedDef ? (placements[selectedDef.id] || selectedDef.defaultSlot) : null;
  const selectedOrient = selectedDef ? (orientations[selectedDef.id] || 'se') : 'se';

  const solidCells = new Set();
  const occupiedHooks = new Set();
  for (const id of placedItems) {
    const def = ROOM_DECOR_ITEMS.find(i => i.id === id);
    if (!def) continue;
    const slot = placements[id] || def.defaultSlot;
    if (slot.zone === 'floor' && def.layer === 'solid') {
      solidCells.add(`${slot.col},${slot.row}`);
    } else if (slot.zone === 'ceiling') {
      occupiedHooks.add(slot.hook);
    }
  }

  const polygons = [];
  for (let row = 0; row < GRID_ROWS; row++) {
    for (let col = 0; col < GRID_COLS; col++) {
      const key = `${col},${row}`;
      const blocked = isFloorTileBlocked(col, row);
      const occupied = solidCells.has(key);
      const isSelectedTile = selectedSlot?.zone === 'floor' && selectedSlot.col === col && selectedSlot.row === row;
      const wallValid = !selectedDef?.wallHugging || isWallSlotValid(col, row, selectedOrient);
      const canDrop = !blocked && wallValid && selectedDef?.zone === 'floor' && (!occupied || selectedDef.layer !== 'solid' || isSelectedTile);
      const cls = [
        'grid-tile',
        blocked ? 'blocked' : '',
        occupied ? 'occupied' : '',
        isSelectedTile ? 'selected-tile' : '',
        canDrop ? 'drop-ready' : ''
      ].filter(Boolean).join(' ');
      polygons.push(`<polygon class="${cls}" points="${getFloorCellPolygon(col, row)}" data-grid-floor="${key}" />`);
    }
  }

  const hooks = CEILING_HOOKS.map(h => {
    const occupied = occupiedHooks.has(h.id);
    const isSel = selectedSlot?.zone === 'ceiling' && selectedSlot.hook === h.id;
    const canDrop = selectedDef?.zone === 'ceiling' && (!occupied || isSel);
    const cls = ['grid-hook', occupied ? 'occupied' : '', isSel ? 'selected-tile' : '', canDrop ? 'drop-ready' : ''].filter(Boolean).join(' ');
    return `<circle class="${cls}" cx="${(h.xPct * (ROOM_W / 100)).toFixed(1)}" cy="${(h.topPct * (ROOM_H / 100)).toFixed(1)}" r="10" data-grid-ceiling="${h.id}" />`;
  }).join('');

  return `<svg class="pixel-grid-overlay" viewBox="0 0 ${ROOM_W} ${ROOM_H}" preserveAspectRatio="none" aria-label="Isometric room placement grid">${polygons.join('')}${hooks}</svg>`;
}

export function renderDragonRoom(dragon, { compact = false, featured = false, sanctuary = false, previewStage = null, editGrid = false, selectedItemId = null } = {}) {
  const room = dragon.room || {
    wallpaper: 'hearth',
    rug: 'hearth-woven',
    rugPalette: 'crimson',
    placedItems: ['lantern', 'chandelier', 'bookshelf', 'cushion', 'fern', 'plant'],
    placements: {},
    orientations: {},
    palettes: {}
  };
  const theme = ROOM_THEMES.find(t => t.id === room.wallpaper) || ROOM_THEMES[0];
  const rugDef = ROOM_RUGS.find(r => r.id === room.rug) || ROOM_RUGS[0];
  const rugPaletteDef = ROOM_CARPET_PALETTES.find(p => p.id === (room.rugPalette || 'crimson')) || ROOM_CARPET_PALETTES[0];
  const placedIds = room.placedItems || [];
  const placements = room.placements || {};
  const orientations = room.orientations || {};
  const palettes = room.palettes || {};
  const speciesId = dragon.species || 'ember';
  const speciesDef = getDragonSpecies(speciesId);
  const speciesSprites = SPECIES_SPRITES[speciesId] || SPECIES_SPRITES.ember;
  const computedStage = computeLevelInfo(dragon.xp, speciesId, dragon.everstoneEquipped ? dragon.everstoneStageId : null).stage.id;
  const stageId = previewStage || dragon.previewStage || computedStage;
  const spriteInfo = speciesSprites[stageId] || speciesSprites.hatchling;
  const sleepy = Boolean(dragon.isSleeping || dragon.energy < 30);
  const recentReaction = dragon.lastReaction && (Date.now() - dragon.lastReaction.ts < 2000) ? dragon.lastReaction.type : '';
  const el = dragon.element || 'pyro';
  const tintClass = speciesId === 'volt' && el === 'pyro' ? '' : `el-${el}`;
  const equippedAcc = DRAGON_ACCESSORIES.find(a => a.id === dragon.equippedAccessory && a.kind === 'charm');
  const equippedAccPal = equippedAcc
    ? (OBJECT_PALETTES.find(p => p.id === (dragon.accessoryPalettes?.[equippedAcc.id] || 'default')) || OBJECT_PALETTES[0])
    : null;
  const accessoryHtml = equippedAcc
    ? `<img class="pixel-dragon-accessory" draggable="false" src="${equippedAcc.sprite}" alt="" style="filter:${equippedAccPal.filter};" aria-hidden="true" />`
    : '';

  const solidOccupied = new Set();
  const placedDecorHtml = ROOM_DECOR_ITEMS
    .filter(item => placedIds.includes(item.id))
    .map(item => {
      const slot = placements[item.id] || item.defaultSlot;
      const orient = orientations[item.id] || 'se';
      const pal = OBJECT_PALETTES.find(p => p.id === (palettes[item.id] || 'default')) || OBJECT_PALETTES[0];
      const spriteSrc = item.sprite;
      const flipX = orient === 'sw' ? -1 : 1;
      const isSelected = editGrid && selectedItemId === item.id;
      const selectAttr = editGrid ? `data-select-room-item="${item.id}"` : '';
      const interactiveCls = editGrid ? 'is-editable' : '';
      const selectedCls = isSelected ? 'is-selected' : '';
      const filterParts = [];
      if (pal.filter !== 'none') filterParts.push(pal.filter);
      if (isSelected) filterParts.push('drop-shadow(0 0 4px #84c940)');
      filterParts.push('drop-shadow(0 3px 0 rgba(20,10,8,0.42))');
      const filterStyle = filterParts.join(' ');

      if (slot.zone === 'ceiling') {
        const hook = CEILING_HOOKS.find(h => h.id === slot.hook) || CEILING_HOOKS[0];
        const haloHtml = item.lightHalo
          ? `<div class="pixel-light-halo halo-${item.lightHalo}" style="left:${hook.xPct}%; top:${hook.topPct + 7}%;" aria-hidden="true"></div>`
          : '';
        return `
          ${haloHtml}
          <img
            class="pixel-decor-item decor-ceiling ${item.animClass || ''} ${interactiveCls} ${selectedCls}"
            src="${spriteSrc}"
            alt="${item.name}"
            title="${item.name}"
            ${selectAttr}
            style="left:${hook.xPct}%; top:${hook.topPct}%; width:${item.baseW}%; transform:translateX(-50%); transform-origin:top center; z-index:980; filter:${filterStyle};"
          />
        `;
      }

      if (item.layer === 'solid') {
        solidOccupied.add(`${slot.col},${slot.row}`);
      }
      const pt = getFloorCellCenter(slot.col, slot.row);
      const zIdx = item.layer === 'floor-mat' ? 150 : pt.zIndex;
      const haloHtml = item.lightHalo
        ? `<div class="pixel-light-halo halo-${item.lightHalo} halo-floor" style="left:${pt.xPct}%; bottom:${pt.bottomPct + 2}%;" aria-hidden="true"></div>`
        : '';
      return `
        ${haloHtml}
        <img
          class="pixel-decor-item decor-floor ${item.animClass || ''} ${interactiveCls} ${selectedCls}"
          src="${spriteSrc}"
          alt="${item.name}"
          title="${item.name} (${orient})"
          ${selectAttr}
          style="left:${pt.xPct}%; bottom:${pt.bottomPct}%; width:${item.baseW}%; transform:translateX(-50%) scaleX(${flipX}) scale(${pt.scale}); transform-origin:bottom center; z-index:${zIdx}; filter:${filterStyle};"
        />
      `;
    }).join('');

  const walkable = getWalkableTiles(solidOccupied);
  const startTile = walkable.find(t => t.col === 2 && t.row === 3)
    || walkable.find(t => t.col === 3 && t.row === 2)
    || walkable.find(t => t.col === 2 && t.row === 2)
    || walkable[0]
    || { col: 2, row: 3, ...getFloorCellCenter(2, 3) };

  const rugFilter = rugPaletteDef.filter || 'none';

  const zoomPct = Math.round(roomView.zoom * 100);
  const vpTransform = compact ? 'none' : `translate(${roomView.panX.toFixed(1)}px, ${roomView.panY.toFixed(1)}px) scale(${roomView.zoom})`;

  return `
    <div class="pixel-room room-theme-${theme.id} ${compact ? 'pixel-room-compact' : ''} ${featured ? 'pixel-room-featured' : ''} ${sanctuary ? 'pixel-room-sanctuary' : ''} ${editGrid ? 'is-grid-editing' : ''} ${!compact && roomView.zoom > 1 ? 'is-zoomed' : ''}" data-dragon-room>
      <div class="pixel-room-viewport" data-room-viewport style="transform:${vpTransform};">
        <img class="habbo-room-img" draggable="false" src="./assets/scenes/room-habbo-25d.webp?v=14" alt="Cozy 2:1 Isometric Dragon Study Room" />
        <div class="pixel-hearth-glow" aria-hidden="true"></div>
        ${rugDef && rugDef.sprite ? `
          <img
            class="habbo-carpet-img"
            draggable="false"
            src="${rugDef.sprite}"
            alt="${rugDef.name} (${rugPaletteDef.name})"
            style="filter:${rugFilter};"
          />
        ` : ''}

        ${editGrid && !compact ? renderInteractiveGridOverlay(placedIds, placements, orientations, selectedItemId) : ''}

        ${placedDecorHtml}

        <div
          class="pixel-dragon-actor ${spriteInfo.sizeClass} ${sleepy ? 'is-napping' : ''}"
          data-dragon-species="${speciesId}"
          data-dragon-stage="${stageId}"
          data-dragon-element="${el}"
          data-breath-type="${speciesDef.breathType}"
          data-idle-src="${spriteInfo.idle}"
          data-blink-src="${spriteInfo.blink}"
          data-breath-src="${spriteInfo.breath}"
          data-sleepy="${sleepy ? '1' : '0'}"
          data-reaction="${recentReaction}"
          data-col="${startTile.col}"
          data-row="${startTile.row}"
          data-walkable-tiles='${JSON.stringify(walkable)}'
          title="Click ${dragon.name} for ${speciesDef.breathLabel}!"
          style="left:${startTile.xPct}%; bottom:${startTile.bottomPct}%; z-index:${startTile.zIndex}; --depth-scale:${startTile.scale};"
        >
          <div class="pixel-dragon-flip" style="--facing:1;">
            <div class="pixel-dragon-shadow" aria-hidden="true"></div>
            <img
              class="pixel-dragon-sprite ${tintClass}"
              draggable="false"
              src="${sleepy ? spriteInfo.blink : spriteInfo.idle}"
              alt="${dragon.name} (${stageId})"
            />
            ${accessoryHtml}
            ${stageId !== 'egg'
              ? `<div class="pixel-breath-fx-layer fx-stage-${stageId === 'sovereign' ? 'drake' : stageId}" style="left:${spriteInfo.mouthX}%; top:${spriteInfo.mouthY}%;" aria-hidden="true"></div>`
              : ''}
          </div>
          <div class="pixel-nap-zzz" aria-hidden="true"><span>z</span><span>Z</span><span>z</span></div>
          <div class="pixel-pet-hearts" aria-hidden="true">
            <img class="pet-heart-sprite" draggable="false" src="./assets/sprites/icon-heart.png?v=1" alt="" />
            <img class="pet-heart-sprite" draggable="false" src="./assets/sprites/icon-heart.png?v=1" alt="" />
            <img class="pet-heart-sprite" draggable="false" src="./assets/sprites/icon-heart.png?v=1" alt="" />
            <img class="pet-heart-sprite" draggable="false" src="./assets/sprites/icon-heart.png?v=1" alt="" />
          </div>
        </div>
      </div>

      ${!compact ? `
        <div class="room-zoom-controls" data-room-zoom-bar>
          <button type="button" class="room-zoom-btn" data-room-zoom="out" aria-label="Zoom out" title="Zoom out">−</button>
          <span class="room-zoom-label" data-room-zoom-label>${zoomPct}%</span>
          <button type="button" class="room-zoom-btn" data-room-zoom="in" aria-label="Zoom in" title="Zoom in">+</button>
          <button type="button" class="room-zoom-btn room-zoom-reset ${roomView.zoom <= 1 ? 'hidden' : ''}" data-room-zoom="reset" aria-label="Reset zoom" title="Reset zoom">Reset</button>
        </div>
      ` : ''}
    </div>
  `;
}

export function wireDragonRoomAnimations(root, { isSerious = false } = {}) {
  for (const fn of animCleanupFns) fn();
  animCleanupFns = [];

  if (isSerious || !root) return;
  const actors = Array.from(root.querySelectorAll('.pixel-dragon-actor'));
  if (actors.length === 0) return;

  actors.forEach(actor => {
    const sprite = actor.querySelector('.pixel-dragon-sprite');
    if (!sprite) return;

    const fxLayer = actor.querySelector('.pixel-breath-fx-layer');
    const stage = actor.dataset.dragonStage || 'hatchling';
    const breathType = actor.dataset.breathType || 'fire';
    const allFxFrames = BREATH_FX_FRAMES[breathType] || BREATH_FX_FRAMES.fire;
    const fxPlan = stage === 'hatchling'
      ? { frames: [allFxFrames[0]], stepMs: 180, holdMs: 520 }
      : stage === 'wyvern'
        ? { frames: [allFxFrames[0], allFxFrames[1], allFxFrames[3]], stepMs: 175, holdMs: 620 }
        : { frames: allFxFrames, stepMs: 180, holdMs: 820 };
    const fxFrames = fxPlan.frames;
    const idleSrc = actor.dataset.idleSrc;
    const blinkSrc = actor.dataset.blinkSrc;
    const breathSrc = actor.dataset.breathSrc || idleSrc;

    // Preload blink, open-mouth, and breath FX frames for instant swaps
    [blinkSrc, breathSrc, ...(fxLayer ? fxFrames : [])].forEach(src => {
      if (src && src !== idleSrc) {
        const pre = new Image();
        pre.src = src;
      }
    });
    let walkableTiles = [];
    try {
      walkableTiles = JSON.parse(actor.dataset.walkableTiles || '[]');
    } catch {
      walkableTiles = [];
    }

    let isNapping = actor.dataset.sleepy === '1';
    let isBreathing = false;
    let currentCol = Number(actor.dataset.col ?? 2);
    let currentRow = Number(actor.dataset.row ?? 2);
    let currentLeft = parseFloat(actor.style.left) || 48;
    let facing = 1;
    const localTimers = [];

    const addTimer = (id, isInterval = false) => {
      localTimers.push({ id, isInterval });
      return id;
    };

    const triggerBlink = (holdMs = 230) => {
      if (isBreathing || isNapping) return;
      if (blinkSrc && blinkSrc !== idleSrc) {
        sprite.src = blinkSrc;
        addTimer(setTimeout(() => {
          if (!isNapping && !isBreathing) sprite.src = idleSrc;
        }, holdMs));
      } else {
        actor.classList.add('is-blinking');
        addTimer(setTimeout(() => actor.classList.remove('is-blinking'), holdMs));
      }
    };

    const toggleNap = () => {
      isNapping = !isNapping;
      actor.classList.toggle('is-napping', isNapping);
      if (isNapping) {
        if (blinkSrc && blinkSrc !== idleSrc) sprite.src = blinkSrc;
      } else {
        sprite.src = idleSrc;
      }
    };

    const triggerWalk = () => {
      if (stage === 'egg' || isNapping || isBreathing || walkableTiles.length < 2) return;
      const nearby = walkableTiles.filter(t =>
        (t.col !== currentCol || t.row !== currentRow) &&
        Math.abs(t.col - currentCol) <= 2 &&
        Math.abs(t.row - currentRow) <= 2
      );
      const pool = nearby.length > 0 ? nearby : walkableTiles.filter(t => t.col !== currentCol || t.row !== currentRow);
      if (pool.length === 0) return;

      const next = pool[Math.floor(Math.random() * pool.length)];
      facing = next.xPct >= currentLeft ? 1 : -1;
      currentCol = next.col;
      currentRow = next.row;
      currentLeft = next.xPct;

      actor.dataset.col = String(currentCol);
      actor.dataset.row = String(currentRow);
      const flipEl = actor.querySelector('.pixel-dragon-flip');
      if (flipEl) flipEl.style.setProperty('--facing', String(facing));
      actor.style.setProperty('--depth-scale', String(next.scale));
      actor.style.left = `${next.xPct}%`;
      actor.style.bottom = `${next.bottomPct}%`;
      actor.style.zIndex = String(next.zIndex);
      actor.classList.add('is-moving');
      addTimer(setTimeout(() => actor.classList.remove('is-moving'), 850));
    };

    const triggerBreath = () => {
      if (isBreathing || stage === 'egg') return;
      if (isNapping) {
        isNapping = false;
        actor.classList.remove('is-napping');
      }
      isBreathing = true;
      if (breathSrc && breathSrc !== idleSrc) {
        sprite.src = breathSrc;
      }

      let fxTimer = null;
      if (fxLayer && fxFrames.length > 0) {
        fxLayer.innerHTML = '';
        const fxImg = document.createElement('img');
        fxImg.className = 'pixel-breath-fx-sprite';
        fxImg.src = fxFrames[0];
        fxImg.alt = '';
        fxLayer.appendChild(fxImg);

        let frame = 0;
        fxTimer = addTimer(setInterval(() => {
          frame += 1;
          if (frame < fxFrames.length) {
            fxImg.src = fxFrames[frame];
          }
        }, fxPlan.stepMs), true);
      }

      addTimer(setTimeout(() => {
        if (fxTimer) clearInterval(fxTimer);
        if (fxLayer) fxLayer.innerHTML = '';
        isBreathing = false;
        sprite.src = isNapping && blinkSrc ? blinkSrc : idleSrc;
      }, fxPlan.holdMs));
    };

    const triggerPet = (durationMs = 1750) => {
      if (isNapping) {
        isNapping = false;
        actor.classList.remove('is-napping');
      }
      if (blinkSrc && blinkSrc !== idleSrc) {
        sprite.src = blinkSrc;
      }
      actor.classList.remove('is-petted');
      void actor.offsetWidth;
      actor.classList.add('is-petted');
      addTimer(setTimeout(() => {
        actor.classList.remove('is-petted');
        if (!isBreathing) {
          sprite.src = isNapping && blinkSrc ? blinkSrc : idleSrc;
        }
      }, durationMs));
    };

    actor.addEventListener('click', triggerBreath);
    actor._animHandlers = { triggerWalk, triggerBlink, toggleNap, triggerBreath, triggerPet };

    if (actor.dataset.reaction === 'pet' || actor.dataset.reaction === 'feed') {
      addTimer(setTimeout(() => triggerPet(1750), 60));
    }

    addTimer(setInterval(() => triggerBlink(230), 3200), true);
    addTimer(setInterval(() => triggerWalk(), 5400), true);
    addTimer(setInterval(() => {
      if (!isNapping) triggerBreath();
    }, 7500), true);

    animCleanupFns.push(() => {
      actor.removeEventListener('click', triggerBreath);
      for (const t of localTimers) {
        if (t.isInterval) clearInterval(t.id);
        else clearTimeout(t.id);
      }
    });
  });

  const primary = actors[0];
  root.querySelectorAll('[data-dragon-anim]').forEach(btn => {
    const handler = () => {
      const h = primary?._animHandlers;
      if (!h) return;
      const mode = btn.dataset.dragonAnim;
      if (mode === 'walk') h.triggerWalk();
      else if (mode === 'blink') h.toggleNap();
      else if (mode === 'breath') h.triggerBreath();
      else if (mode === 'pet') h.triggerPet();
    };
    btn.addEventListener('click', handler);
    animCleanupFns.push(() => btn.removeEventListener('click', handler));
  });

  // Interactive Room Zoom & Drag-to-Pan
  root.querySelectorAll('[data-dragon-room]').forEach(roomEl => {
    if (roomEl.classList.contains('pixel-room-compact')) return;
    const viewport = roomEl.querySelector('[data-room-viewport]');
    const label = roomEl.querySelector('[data-room-zoom-label]');
    const resetBtn = roomEl.querySelector('[data-room-zoom="reset"]');
    if (!viewport) return;

    const syncZoomDom = () => {
      clampRoomView(roomEl);
      viewport.style.transform = `translate(${roomView.panX.toFixed(1)}px, ${roomView.panY.toFixed(1)}px) scale(${roomView.zoom})`;
      roomEl.classList.toggle('is-zoomed', roomView.zoom > 1);
      if (label) label.textContent = `${Math.round(roomView.zoom * 100)}%`;
      if (resetBtn) resetBtn.classList.toggle('hidden', roomView.zoom <= 1);
    };

    roomEl.querySelectorAll('[data-room-zoom]').forEach(btn => {
      const onZoomBtn = e => {
        e.stopPropagation();
        const action = btn.dataset.roomZoom;
        if (action === 'in') roomView.zoom += 0.25;
        else if (action === 'out') roomView.zoom -= 0.25;
        else if (action === 'reset') {
          roomView.zoom = 1;
          roomView.panX = 0;
          roomView.panY = 0;
        }
        syncZoomDom();
      };
      btn.addEventListener('click', onZoomBtn);
      animCleanupFns.push(() => btn.removeEventListener('click', onZoomBtn));
    });

    let dragState = null;
    let suppressClick = false;

    const onPointerDown = e => {
      if (roomView.zoom <= 1) return;
      if (e.target.closest('[data-room-zoom-bar]')) return;
      dragState = {
        id: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        origPanX: roomView.panX,
        origPanY: roomView.panY,
        moved: false
      };
    };

    const onPointerMove = e => {
      if (!dragState || e.pointerId !== dragState.id) return;
      const dx = e.clientX - dragState.startX;
      const dy = e.clientY - dragState.startY;
      if (!dragState.moved && Math.hypot(dx, dy) > 5) {
        dragState.moved = true;
        roomEl.classList.add('is-panning');
      }
      if (dragState.moved) {
        roomView.panX = dragState.origPanX + dx;
        roomView.panY = dragState.origPanY + dy;
        syncZoomDom();
      }
    };

    const onPointerUp = e => {
      if (!dragState || e.pointerId !== dragState.id) return;
      if (dragState.moved) {
        suppressClick = true;
        setTimeout(() => { suppressClick = false; }, 50);
      }
      dragState = null;
      roomEl.classList.remove('is-panning');
    };

    const onClickCapture = e => {
      if (suppressClick) {
        e.stopPropagation();
        e.preventDefault();
      }
    };

    const onWheel = e => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      roomView.zoom += e.deltaY < 0 ? 0.15 : -0.15;
      syncZoomDom();
    };

    roomEl.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    roomEl.addEventListener('click', onClickCapture, true);
    roomEl.addEventListener('wheel', onWheel, { passive: false });

    animCleanupFns.push(() => {
      roomEl.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      roomEl.removeEventListener('click', onClickCapture, true);
      roomEl.removeEventListener('wheel', onWheel);
    });
  });
}
