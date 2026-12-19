import { CEILING_HOOKS, isFloorTileBlocked } from '../utils/roomGrid.js';
import { getUnlockedBannerThemes } from '../data/qotd.js';

const STORAGE_KEY = 'scholaris_prep_state_v1';

export const DRAGON_SPECIES = [
  {
    id: 'ember',
    name: 'Ember Dragon',
    type: 'Fire',
    unlockLevel: 1,
    breathLabel: 'Fire Breath',
    breathType: 'fire',
    previewSprite: './assets/sprites/hatchling-idle.png?v=10',
    stages: [
      { minLevel: 1, id: 'egg', name: 'Ember Egg', title: 'Dormant Spark' },
      { minLevel: 3, id: 'hatchling', name: 'Flame Hatchling', title: 'Curious Scholar' },
      { minLevel: 6, id: 'wyvern', name: 'Solar Wyvern', title: 'Adept Tactician' },
      { minLevel: 10, id: 'drake', name: 'Inferno Drake', title: 'Exam Vanguard' },
      { minLevel: 15, id: 'sovereign', name: 'Elder Sovereign', title: 'Grandmaster Dragon' }
    ]
  },
  {
    id: 'volt',
    name: 'Volt Dragon',
    type: 'Electricity',
    unlockLevel: 5,
    breathLabel: 'Lightning Breath',
    breathType: 'electric',
    previewSprite: './assets/sprites/volt-hatchling-idle.png?v=11',
    stages: [
      { minLevel: 1, id: 'egg', name: 'Storm Egg', title: 'Charged Shell' },
      { minLevel: 3, id: 'hatchling', name: 'Sparkling Boltling', title: 'Static Hatchling' },
      { minLevel: 6, id: 'wyvern', name: 'Thunder Wyvern', title: 'Storm Tactician' },
      { minLevel: 10, id: 'drake', name: 'Tempest Drake', title: 'High-Voltage Vanguard' },
      { minLevel: 15, id: 'sovereign', name: 'Storm Sovereign', title: 'Grandmaster Volt Dragon' }
    ]
  }
];

export const DRAGON_STAGES = DRAGON_SPECIES[0].stages;

export function getDragonSpecies(speciesId = 'ember') {
  return DRAGON_SPECIES.find(sp => sp.id === speciesId) || DRAGON_SPECIES[0];
}

export function isSpeciesUnlocked(speciesId, xp) {
  const sp = getDragonSpecies(speciesId);
  const { level } = computeLevelInfo(xp, 'ember');
  return level >= (sp.unlockLevel || 1);
}

export const DRAGON_ELEMENTS = [
  { id: 'pyro', name: 'Pyro (Solar Flame)', primary: '#d66d18', secondary: '#f29f2e', glow: 'rgba(214, 109, 24, 0.35)' },
  { id: 'aero', name: 'Aero (Storm Teal)', primary: '#1b7d6e', secondary: '#38a394', glow: 'rgba(27, 125, 110, 0.35)' },
  { id: 'crystal', name: 'Crystal (Moss Leaf)', primary: '#4e9a36', secondary: '#84c940', glow: 'rgba(78, 154, 54, 0.35)' },
  { id: 'void', name: 'Astral (Nebula Violet)', primary: '#8b5cf6', secondary: '#c084fc', glow: 'rgba(139, 92, 246, 0.35)' },
  { id: 'gold', name: 'Solar Gold', primary: '#eab308', secondary: '#fde047', glow: 'rgba(234, 179, 8, 0.38)', chapterOnly: true },
  { id: 'rose', name: 'Rose Quartz', primary: '#f43f5e', secondary: '#fda4af', glow: 'rgba(244, 63, 94, 0.38)', chapterOnly: true }
];

export const ROOM_THEMES = [
  { id: 'hearth', name: 'Hearthwood Den', wallTop: '#33221c', wallBot: '#4a3025', floor: '#5c3d2e', windowSky: '#1e1b3a' },
  { id: 'library', name: 'Candlelit Study', wallTop: '#261e30', wallBot: '#382a45', floor: '#4b3629', windowSky: '#172542' },
  { id: 'conservatory', name: 'Moonlit Greenhouse', wallTop: '#1b2c26', wallBot: '#274036', floor: '#42382c', windowSky: '#102a38' },
  { id: 'observatory', name: 'Astral Loft', wallTop: '#1b1d36', wallBot: '#292c52', floor: '#3b3042', windowSky: '#090d24' }
];

export const ROOM_RUGS = [
  { id: 'none', name: 'Bare Wood', sprite: null },
  { id: 'hearth-woven', name: 'Woven Hearth', sprite: './assets/sprites/carpet-iso-woven.png?v=14' },
  { id: 'plush-oval', name: 'Braided Oval', sprite: './assets/sprites/carpet-iso-oval.png?v=14' },
  { id: 'star-runner', name: 'Celestial Study', sprite: './assets/sprites/carpet-iso-star.png?v=14' }
];

export const ROOM_CARPET_PALETTES = [
  { id: 'crimson', name: 'Hearth Umber', swatch: '#7d3410', filter: 'none' },
  { id: 'amber', name: 'Honey Gold', swatch: '#f29f2e', filter: 'hue-rotate(30deg) saturate(1.06) brightness(1.08)' },
  { id: 'sage', name: 'Botanical Moss', swatch: '#4e9a36', filter: 'hue-rotate(102deg) saturate(0.92) brightness(0.98)' },
  { id: 'indigo', name: 'Velvet Teal', swatch: '#1b7d6e', filter: 'hue-rotate(155deg) saturate(0.92) brightness(0.96)' },
  { id: 'plum', name: 'Hearth Plum', swatch: '#5b3342', filter: 'hue-rotate(305deg) saturate(0.72) brightness(0.9)' }
];

export const OBJECT_PALETTES = [
  { id: 'default', name: 'Original', swatch: '#f29f2e', filter: 'none' },
  { id: 'walnut', name: 'Midnight Walnut', swatch: '#6c462c', filter: 'saturate(0.75) brightness(0.8) contrast(1.12)' },
  { id: 'ember', name: 'Hearth Crimson', swatch: '#d66d18', filter: 'hue-rotate(-22deg) saturate(1.25)' },
  { id: 'sage', name: 'Storm Teal', swatch: '#1b7d6e', filter: 'hue-rotate(112deg) saturate(0.95)' },
  { id: 'moss', name: 'Botanical Moss', swatch: '#4e9a36', filter: 'hue-rotate(78deg) saturate(0.95)' },
  { id: 'astral', name: 'Astral Violet', swatch: '#8b5cf6', filter: 'hue-rotate(255deg) saturate(1.1)' }
];

export const OBJECT_ORIENTATIONS = [
  { id: 'se', label: 'Left Wall / Face Right' },
  { id: 'sw', label: 'Right Wall / Face Left' }
];

export const FOOD_PALETTES = [
  { id: 'classic', name: 'Classic', swatch: '#f29f2e', filter: 'none' },
  { id: 'berry', name: 'Ruby', swatch: '#f43f5e', filter: 'hue-rotate(-28deg) saturate(1.2)' },
  { id: 'mint', name: 'Matcha', swatch: '#4e9a36', filter: 'hue-rotate(85deg) saturate(0.98)' },
  { id: 'astral', name: 'Astral', swatch: '#8b5cf6', filter: 'hue-rotate(245deg) saturate(1.12)' }
];

export const DRAGON_FOOD_ITEMS = [
  { id: 'starberry', name: 'Starberry', sprite: './assets/sprites/icon-starberry.png', pixelIcon: true, costBerries: 1, costEssence: 0, energy: 18, xp: 15, bond: 4, tag: '+18% ⚡ · +15 XP' },
  { id: 'honey-tea', name: 'Honey Tea', sprite: './assets/sprites/icon-tea.png', pixelIcon: true, costBerries: 2, costEssence: 0, energy: 35, xp: 25, bond: 10, tag: '+35% ⚡ · +25 XP' },
  { id: 'berry-tart', name: 'Berry Heart', sprite: './assets/sprites/icon-heart.png', pixelIcon: true, costBerries: 3, costEssence: 0, energy: 50, xp: 30, bond: 18, tag: '+50% ⚡ · +18% ♥' },
  { id: 'tea-feast', name: 'Tea Feast', sprite: './assets/sprites/decor-tea.png?v=15', pixelIcon: false, costBerries: 4, costEssence: 0, energy: 75, xp: 45, bond: 15, tag: '+75% ⚡ · +45 XP' },
  { id: 'spark-nectar', name: 'Spark Nectar', sprite: './assets/sprites/icon-bolt.png', pixelIcon: true, costBerries: 0, costEssence: 1, energy: 25, xp: 55, bond: 10, tag: '+55 XP · +25% ⚡' }
];

export const DRAGON_ACCESSORIES = [
  { id: 'scales', kind: 'scales', name: 'Element Scales', thumb: './assets/sprites/icon-scales.png', pixelIcon: true, costBerries: 0, costEssence: 0, tag: 'Dragon scales' },
  { id: 'everstone', kind: 'everstone', name: 'Everstone', sprite: './assets/sprites/icon-everstone.png', pixelIcon: true, costBerries: 5, costEssence: 0, tag: 'Pauses evolution' },
  { id: 'crown-charm', kind: 'charm', name: 'Trophy Charm', sprite: './assets/sprites/icon-trophy.png', pixelIcon: true, costBerries: 3, costEssence: 0, tag: 'Companion charm' },
  { id: 'pi-charm', kind: 'charm', name: 'Pi Emblem', sprite: './assets/sprites/ui-math-pi.png', pixelIcon: true, costBerries: 2, costEssence: 0, tag: 'Scholar charm' },
  { id: 'flame-wisp', kind: 'charm', name: 'Ember Wisp', sprite: './assets/sprites/fx-fire-2.png?v=1', pixelIcon: false, costBerries: 0, costEssence: 1, tag: 'Floating wisp' },
  { id: 'volt-wisp', kind: 'charm', name: 'Storm Wisp', sprite: './assets/sprites/fx-volt-2.png?v=1', pixelIcon: false, costBerries: 0, costEssence: 1, tag: 'Floating wisp' }
];

export const ROOM_DECOR_ITEMS = [
  { id: 'lantern', name: 'Warm Paper Lantern', desc: 'Soft amber glow above the hearth.', costBerries: 0, costEssence: 0, sprite: './assets/sprites/decor-lantern.png?v=4', zone: 'ceiling', layer: 'ceiling', baseW: 7.2, lightHalo: 'warm', animClass: 'decor-sway', defaultSlot: { zone: 'ceiling', hook: 'ceil-left' } },
  { id: 'bookshelf', name: "Scholar's Oak Library", desc: '2:1 isometric oak bookcase hugging the walls.', costBerries: 0, costEssence: 0, sprite: './assets/sprites/decor-bookshelf-iso.png?v=12', zone: 'floor', layer: 'solid', wallHugging: true, baseW: 20, animClass: '', defaultSlot: { zone: 'floor', col: 1, row: 0 } },
  { id: 'cushion', name: 'Plush Velvet Cushion', desc: 'Big fluffy tufted velvet cushion centered for your dragon.', costBerries: 2, costEssence: 0, sprite: './assets/sprites/decor-cushion.png?v=12', zone: 'floor', layer: 'floor-mat', baseW: 18.5, animClass: '', defaultSlot: { zone: 'floor', col: 2.5, row: 2.5 } },
  { id: 'tea', name: 'Steaming Honey Tea', desc: 'Isometric oak study table with velvet-teal teapot.', costBerries: 3, costEssence: 0, sprite: './assets/sprites/decor-tea.png?v=15', zone: 'floor', layer: 'solid', baseW: 11, animClass: '', defaultSlot: { zone: 'floor', col: 1, row: 4 } },
  { id: 'fern', name: 'Glowing Crystal Fern', desc: 'Spiky glowing emerald fern in a ribbed terracotta pot.', costBerries: 0, costEssence: 0, sprite: './assets/sprites/decor-fern.png?v=7', zone: 'floor', layer: 'solid', baseW: 10.5, lightHalo: 'emerald', animClass: 'decor-glow', defaultSlot: { zone: 'floor', col: 5, row: 0 } },
  { id: 'plant', name: 'Teal-Glazed Monstera', desc: 'Monstera & blossoms in a cozy glazed study pot.', costBerries: 0, costEssence: 0, sprite: './assets/sprites/decor-plant-bush.png?v=16', zone: 'floor', layer: 'solid', baseW: 11.5, animClass: '', defaultSlot: { zone: 'floor', col: 5, row: 3 } },
  { id: 'globe', name: 'Brass Celestial Globe', desc: 'Spins softly near the window.', costBerries: 3, costEssence: 1, sprite: './assets/sprites/decor-globe.png?v=12', zone: 'floor', layer: 'solid', baseW: 9.5, animClass: '', defaultSlot: { zone: 'floor', col: 4, row: 0 } },
  { id: 'chandelier', name: 'Floating Candle Ring', desc: 'Drifting academy candlelight.', costBerries: 0, costEssence: 0, sprite: './assets/sprites/decor-chandelier.png?v=12', zone: 'ceiling', layer: 'ceiling', baseW: 15.5, lightHalo: 'warm', animClass: 'decor-glow', defaultSlot: { zone: 'ceiling', hook: 'ceil-right' } },
  { id: 'telescope', name: 'Astral Brass Telescope', desc: 'Stargazing corner for Sovereign dragons.', costBerries: 6, costEssence: 2, sprite: './assets/sprites/decor-telescope.png?v=12', zone: 'floor', layer: 'solid', baseW: 12, animClass: '', defaultSlot: { zone: 'floor', col: 4, row: 1 } }
];

function defaultPlacements() {
  const map = {};
  for (const item of ROOM_DECOR_ITEMS) {
    map[item.id] = { ...item.defaultSlot };
  }
  return map;
}

export const BADGE_DEFS = [
  { id: 'first-step', title: 'First Spark', desc: 'Answer your first practice question correctly.' },
  { id: 'streak-5', title: 'Hot Streak (5)', desc: 'Reach 5 correct answers in a row.' },
  { id: 'mastery-1', title: 'Skill Master', desc: 'Reach Mastered status on any syllabus skill.' },
  { id: 'exam-finisher', title: 'Simulation Finisher', desc: 'Complete a timed practice exam simulation.' },
  { id: 'strategist', title: 'CISIA Strategist', desc: 'Finish a TOLC exam with ≥ 75% accuracy on attempted items.' },
  { id: 'dragon-bond', title: 'Dragon Keeper', desc: 'Raise your dragon bond to 90%+ and level 3+.' }
];

export const STAGE_TARGET_XP = {
  egg: 0,
  hatchling: 200,
  wyvern: 700,
  drake: 2150,
  sovereign: 7100
};

export function computeLevelInfo(xp, speciesId = 'ember', everstoneStageId = null) {
  let level = 1;
  let threshold = 0;
  let step = 80;
  while (xp >= threshold + step) {
    threshold += step;
    level += 1;
    step = Math.round(step * 1.25);
  }
  const currentInLevel = xp - threshold;
  const pct = Math.min(100, Math.round((currentInLevel / step) * 100));
  const stages = getDragonSpecies(speciesId).stages;
  const naturalStage = [...stages].reverse().find(s => level >= s.minLevel) || stages[0];
  const stage = everstoneStageId
    ? (stages.find(s => s.id === everstoneStageId) || naturalStage)
    : naturalStage;
  return { level, currentInLevel, nextStep: step, pct, stage, naturalStage };
}

function defaultState() {
  return {
    mode: 'gamified', // 'gamified' | 'serious'
    activeView: 'dashboard', // 'dashboard' | 'learn' | 'practice' | 'exam' | 'sanctuary' | 'builder'
    selectedTrackId: 'tolc-i',
    activeSkillId: 'ti-algebra-logs',
    assetsDrawerOpen: false,
    activeAssetTab: 'formulas', // 'formulas' | 'periodic' | 'calculator' | 'scratchpad'
    dragon: {
      name: 'Ignis',
      species: 'ember',
      element: 'pyro',
      xp: 200,
      energy: 78,
      bond: 72,
      starberries: 10,
      essence: 3,
      streak: 0,
      bestStreak: 0,
      previewStage: null,
      isSleeping: false,
      everstoneOwned: false,
      everstoneEquipped: false,
      everstoneStageId: null,
      ownedAccessories: [],
      equippedAccessory: null,
      accessoryPalettes: {},
      unlockedTints: ['pyro', 'aero', 'crystal', 'void'],
      lastReaction: null,
      lastActionText: 'Ignis is cozy by the hearth and ready to study with you!',
      lastCareText: 'Ignis is cozy by the hearth and ready to study with you!',
      daily: {
        date: new Date().toDateString(),
        solved: 0,
        goal: 5
      },
      room: {
        wallpaper: 'hearth',
        rug: 'hearth-woven',
        rugPalette: 'crimson',
        roomLayoutVersion: 7,
        unlockedItems: ['lantern', 'chandelier', 'bookshelf', 'cushion', 'fern', 'plant'],
        placedItems: ['lantern', 'chandelier', 'bookshelf', 'cushion', 'fern', 'plant'],
        placements: defaultPlacements(),
        orientations: { bookshelf: 'sw' },
        palettes: {}
      }
    },
    qotd: { date: null, answeredIdx: null, correct: null, xpAwarded: 0, solveSecs: null, rank: null, bonusBerries: 0, boostNext: false },
    bannerTheme: 'ember-hearth',
    mastery: {},
    examHistory: [],
    activityLog: [],
    activeExam: null,
    customQuestions: [],
    badges: [],
    claimedUnitRewards: [],
    billing: {
      primaryCohort: 'all',
      unlockedBundles: ['tolc', 'ib'],
      cycle: 'monthly',
      receipts: []
    }
  };
}

export const LEAGUE_TIERS = [
  { id: 'spark', name: 'Spark League', minXp: 0, color: '#d97706' },
  { id: 'bronze', name: 'Bronze Ember', minXp: 150, color: '#cd7f32' },
  { id: 'silver', name: 'Silver Wing', minXp: 400, color: '#94a3b8' },
  { id: 'gold', name: 'Gold Flame', minXp: 800, color: '#f59e0b' },
  { id: 'sapphire', name: 'Sapphire Storm', minXp: 1400, color: '#38bdf8' },
  { id: 'sovereign', name: 'Obsidian Sovereign', minXp: 2200, color: '#c084fc' }
];

export function computeLeagueInfo(xp = 0) {
  let idx = 0;
  for (let i = 0; i < LEAGUE_TIERS.length; i++) {
    if (xp >= LEAGUE_TIERS[i].minXp) idx = i;
  }
  const current = LEAGUE_TIERS[idx];
  const next = LEAGUE_TIERS[idx + 1] || null;
  const pct = next
    ? Math.max(0, Math.min(100, Math.round(((xp - current.minXp) / (next.minXp - current.minXp)) * 100)))
    : 100;
  return { ...current, rankIndex: idx + 1, next, pct };
}

export function buildLeagueStandings(xp = 0, playerName = 'Ignis') {
  const league = computeLeagueInfo(xp);
  const floorXp = league.minXp;
  const span = league.next ? (league.next.minXp - floorXp) : 600;
  const rivals = [
    { name: 'Lyra · POLIMI Prep', xp: floorXp + Math.round(span * 0.85), badge: 'TOLC-I' },
    { name: 'Matteo · IB AA', xp: floorXp + Math.round(span * 0.62), badge: 'IB Math' },
    { name: 'Sofia · Med Track', xp: floorXp + Math.round(span * 0.38), badge: 'TOLC-MED' },
    { name: 'Leo · Physics HL', xp: floorXp + Math.round(span * 0.16), badge: 'Physics' }
  ];
  return [
    ...rivals,
    { name: `You (${playerName})`, xp, badge: league.name, isSelf: true }
  ]
    .sort((a, b) => b.xp - a.xp)
    .map((row, idx) => ({ ...row, rank: idx + 1 }));
}

function todayIso() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function isoOffset(daysAgo) {
  const dt = new Date();
  dt.setHours(12, 0, 0, 0);
  dt.setDate(dt.getDate() - daysAgo);
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  const d = String(dt.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function computeDayStreak(state) {
  const dates = new Set();
  for (const entry of state?.activityLog || []) {
    if (entry?.date) dates.add(entry.date);
  }
  if (state?.dragon?.daily?.date === new Date().toDateString() && (state.dragon.daily.solved || 0) > 0) {
    dates.add(todayIso());
  }

  const doneToday = dates.has(isoOffset(0));
  let days = 0;
  let offset = doneToday ? 0 : 1;
  while (dates.has(isoOffset(offset))) {
    days += 1;
    offset += 1;
  }

  const week = [];
  for (let daysAgo = 6; daysAgo >= 0; daysAgo--) {
    const dt = new Date();
    dt.setHours(12, 0, 0, 0);
    dt.setDate(dt.getDate() - daysAgo);
    const iso = isoOffset(daysAgo);
    const label = dt.toLocaleDateString('en-US', { weekday: 'narrow' });
    week.push({ label, active: dates.has(iso), isToday: daysAgo === 0 });
  }

  return { days, doneToday, week };
}

export function isWallSlotValid(col, row, orient = 'se') {
  if (isFloorTileBlocked(col, row)) return false;
  if (orient === 'sw') return row === 0;
  return col === 0;
}

function sanitizePlacements(raw, orientations = {}) {
  const merged = { ...defaultPlacements(), ...(raw || {}) };
  for (const item of ROOM_DECOR_ITEMS) {
    if (item.wallHugging) {
      const orient = orientations[item.id] || 'se';
      const cur = merged[item.id] || item.defaultSlot;
      if (!isWallSlotValid(cur.col, cur.row, orient)) {
        merged[item.id] = orient === 'sw'
          ? { zone: 'floor', col: 1, row: 0 }
          : { zone: 'floor', col: 0, row: 3 };
      }
    }
  }
  return merged;
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw);
    const base = defaultState();
    const parsedRoom = parsed.dragon?.room || {};
    const rawOrients = parsedRoom.orientations || {};
    const orientations = {};
    for (const [id, o] of Object.entries(rawOrients)) {
      if (o === 'side-left' || o === 'sw') orientations[id] = 'sw';
      else orientations[id] = 'se';
    }
    const palettes = parsedRoom.palettes || {};
    const starterItems = ['lantern', 'chandelier', 'bookshelf', 'cushion', 'fern', 'plant'];
    let unlockedItems = Array.isArray(parsedRoom.unlockedItems)
      ? parsedRoom.unlockedItems
      : base.dragon.room.unlockedItems;
    let placedItems = Array.isArray(parsedRoom.placedItems)
      ? parsedRoom.placedItems
      : base.dragon.room.placedItems;
    let placements = sanitizePlacements(parsedRoom.placements, orientations);
    let rug = parsedRoom.rug || 'hearth-woven';
    let rugPalette = parsedRoom.rugPalette || 'crimson';

    if ((parsedRoom.roomLayoutVersion || 0) < 7) {
      unlockedItems = Array.from(new Set([...unlockedItems, ...starterItems]));
      placedItems = Array.from(new Set([...placedItems, ...starterItems]));
      orientations.bookshelf = orientations.bookshelf || 'sw';
      placements = {
        ...placements,
        bookshelf: { zone: 'floor', col: 1, row: 0 },
        cushion: { zone: 'floor', col: 2.5, row: 2.5 },
        fern: { zone: 'floor', col: 5, row: 0 },
        plant: { zone: 'floor', col: 5, row: 3 },
        tea: { zone: 'floor', col: 1, row: 4 },
        lantern: { zone: 'ceiling', hook: 'ceil-left' },
        chandelier: { zone: 'ceiling', hook: 'ceil-right' }
      };
      const validRugs = new Set(['none', 'hearth-woven', 'plush-oval', 'star-runner']);
      if (!validRugs.has(rug)) rug = 'hearth-woven';
      const validPals = new Set(['crimson', 'amber', 'sage', 'indigo', 'plum']);
      if (!validPals.has(rugPalette)) rugPalette = 'crimson';
    }
    const mergedDragon = {
      ...base.dragon,
      ...(parsed.dragon || {}),
      daily: { ...base.dragon.daily, ...(parsed.dragon?.daily || {}) },
      room: {
        ...base.dragon.room,
        ...parsedRoom,
        rug,
        rugPalette,
        roomLayoutVersion: 7,
        unlockedItems,
        placedItems,
        orientations,
        palettes,
        placements
      }
    };
    if (!isSpeciesUnlocked(mergedDragon.species, mergedDragon.xp)) {
      mergedDragon.species = 'ember';
    }
    if (!Array.isArray(mergedDragon.unlockedTints) || mergedDragon.unlockedTints.length === 0) {
      mergedDragon.unlockedTints = [...base.dragon.unlockedTints];
    }
    if (!Array.isArray(mergedDragon.ownedAccessories)) {
      mergedDragon.ownedAccessories = [];
    }
    if (!mergedDragon.accessoryPalettes || typeof mergedDragon.accessoryPalettes !== 'object') {
      mergedDragon.accessoryPalettes = {};
    }
    return {
      ...base,
      ...parsed,
      dragon: mergedDragon,
      mastery: parsed.mastery || {},
      examHistory: Array.isArray(parsed.examHistory) ? parsed.examHistory : [],
      activityLog: Array.isArray(parsed.activityLog) ? parsed.activityLog : [],
      customQuestions: Array.isArray(parsed.customQuestions) ? parsed.customQuestions : [],
      badges: Array.isArray(parsed.badges) ? parsed.badges : [],
      claimedUnitRewards: Array.isArray(parsed.claimedUnitRewards) ? parsed.claimedUnitRewards : [],
      billing: {
        ...base.billing,
        ...(parsed.billing || {}),
        unlockedBundles: Array.isArray(parsed.billing?.unlockedBundles) && parsed.billing.unlockedBundles.length > 0
          ? parsed.billing.unlockedBundles
          : base.billing.unlockedBundles,
        receipts: Array.isArray(parsed.billing?.receipts) ? parsed.billing.receipts : []
      }
    };
  } catch {
    return defaultState();
  }
}

class Store {
  constructor() {
    this.state = loadState();
    this.listeners = new Set();
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  getState() {
    return this.state;
  }

  _commit() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    } catch {
      // Ignore storage quota issues
    }
    this.listeners.forEach(fn => fn(this.state));
  }

  setState(patch) {
    this.state = { ...this.state, ...patch };
    this._commit();
  }

  toggleMode() {
    const next = this.state.mode === 'gamified' ? 'serious' : 'gamified';
    this.state = {
      ...this.state,
      mode: next,
      // If leaving gamified while on Sanctuary, switch cleanly to Dashboard or Exam
      activeView: next === 'serious' && this.state.activeView === 'sanctuary' ? 'exam' : this.state.activeView
    };
    this._commit();
  }

  setMode(mode) {
    if (mode !== 'gamified' && mode !== 'serious') return;
    this.state = {
      ...this.state,
      mode,
      activeView: mode === 'serious' && this.state.activeView === 'sanctuary' ? 'exam' : this.state.activeView
    };
    this._commit();
  }

  navigate(view, opts = {}) {
    this.state = {
      ...this.state,
      activeView: view,
      ...(opts.trackId ? { selectedTrackId: opts.trackId } : {}),
      ...(opts.skillId ? { activeSkillId: opts.skillId } : {})
    };
    this._commit();
  }

  toggleAssetsDrawer(forceState = null, tab = null) {
    const open = forceState !== null ? forceState : !this.state.assetsDrawerOpen;
    this.state = {
      ...this.state,
      assetsDrawerOpen: open,
      activeAssetTab: tab || this.state.activeAssetTab
    };
    this._commit();
  }

  recordPracticeAttempt({ skillId, questionId, isCorrect, usedHints = 0, trackId = null }) {
    const prevSkill = this.state.mastery[skillId] || {
      attempts: 0,
      correct: 0,
      level: 'new',
      completedIds: []
    };

    const completedIds = isCorrect && !prevSkill.completedIds.includes(questionId)
      ? [...prevSkill.completedIds, questionId]
      : prevSkill.completedIds;

    const attempts = prevSkill.attempts + 1;
    const correct = prevSkill.correct + (isCorrect ? 1 : 0);
    const acc = correct / attempts;

    let level = 'familiar';
    if (completedIds.length >= 3 && acc >= 0.75) level = 'mastered';
    else if (completedIds.length >= 2 || correct >= 2) level = 'proficient';

    const mastery = {
      ...this.state.mastery,
      [skillId]: { attempts, correct, level, completedIds }
    };

    const dragon = { ...this.state.dragon };
    const badges = new Set(this.state.badges);
    const today = new Date().toDateString();
    const prevDaily = dragon.daily?.date === today ? dragon.daily : { date: today, solved: 0, goal: 5 };
    const nextSolved = prevDaily.solved + 1;
    dragon.daily = { ...prevDaily, solved: nextSolved };

    let xpGain = 5;
    if (isCorrect) {
      xpGain = Math.max(10, 25 - usedHints * 5) + Math.min(15, dragon.streak * 3);
      dragon.xp += xpGain;
      dragon.streak += 1;
      dragon.bestStreak = Math.max(dragon.bestStreak, dragon.streak);
      dragon.energy = Math.min(100, dragon.energy + 4);
      dragon.bond = Math.min(100, dragon.bond + 3);
      dragon.starberries += 1;
      if (nextSolved === dragon.daily.goal) {
        dragon.starberries += 2;
        dragon.essence += 1;
      }
      if (dragon.streak % 3 === 0) dragon.essence += 1;
      dragon.lastActionText = nextSolved === dragon.daily.goal
        ? `Daily Quest Complete! +${xpGain} XP, +3 Starberries & +1 Essence for ${dragon.name}'s room!`
        : `+${xpGain} XP! ${dragon.name} gathered +1 Starberry for room decor.`;

      badges.add('first-step');
      if (dragon.streak >= 5) badges.add('streak-5');
      if (level === 'mastered') badges.add('mastery-1');
    } else {
      dragon.xp += xpGain; // effort XP
      dragon.streak = 0;
      dragon.energy = Math.max(15, dragon.energy - 3);
      dragon.lastActionText = `+5 Effort XP. Review the worked steps and try again!`;
    }

    // QOTD first-place gift token: double this answer's XP exactly once.
    if (dragon.xpBoostNext) {
      dragon.xpBoostNext = false;
      dragon.xp += xpGain;
      dragon.lastActionText = `${dragon.lastActionText} 2× boost applied (+${xpGain} XP extra)!`;
    }

    const lvlInfo = computeLevelInfo(dragon.xp);
    if (lvlInfo.level >= 3 && dragon.bond >= 90) badges.add('dragon-bond');

    const logEntry = {
      date: todayIso(),
      ts: Date.now(),
      type: 'practice',
      trackId: trackId || this.state.selectedTrackId,
      skillId,
      correct: isCorrect ? 1 : 0,
      total: 1,
      xpGain
    };

    this.state = {
      ...this.state,
      mastery,
      dragon,
      activityLog: [...(this.state.activityLog || []), logEntry].slice(-120),
      badges: Array.from(badges)
    };
    this._commit();
  }

  careForDragon(action) {
    const dragon = { ...this.state.dragon };
    // Snapshot for one-step undo of care spends (sanctuary dock Undo).
    this._lastCareSnapshot = {
      starberries: dragon.starberries, essence: dragon.essence, xp: dragon.xp,
      bond: dragon.bond, energy: dragon.energy, isSleeping: dragon.isSleeping,
      lastActionText: dragon.lastActionText, lastCareText: dragon.lastCareText, lastReaction: dragon.lastReaction,
    };
    const badges = new Set(this.state.badges);
    if (action === 'feed') {
      if (dragon.starberries <= 0) return false;
      dragon.starberries -= 1;
      dragon.isSleeping = false;
      dragon.energy = Math.min(100, dragon.energy + 18);
      dragon.xp += 15;
      dragon.bond = Math.min(100, dragon.bond + 4);
      dragon.lastReaction = { type: 'feed', ts: Date.now() };
      dragon.lastActionText = `Yum! Starberry! (+18% Energy, +15 XP)`;
      dragon.lastCareText = dragon.lastActionText;
    } else if (action === 'treat') {
      if (dragon.starberries < 2) return false;
      dragon.starberries -= 2;
      dragon.isSleeping = false;
      dragon.energy = Math.min(100, dragon.energy + 35);
      dragon.xp += 25;
      dragon.bond = Math.min(100, dragon.bond + 10);
      dragon.lastReaction = { type: 'feed', ts: Date.now() };
      dragon.lastActionText = `Warm Honey Tea! (+35% Energy, +25 XP)`;
      dragon.lastCareText = dragon.lastActionText;
    } else if (action === 'train') {
      if (dragon.essence <= 0) return false;
      dragon.essence -= 1;
      dragon.isSleeping = false;
      dragon.xp += 45;
      dragon.energy = Math.max(10, dragon.energy - 8);
      dragon.bond = Math.min(100, dragon.bond + 8);
      dragon.lastReaction = { type: 'train', ts: Date.now() };
      dragon.lastActionText = `Essence Training! (+45 XP, +8% Bond)`;
      dragon.lastCareText = dragon.lastActionText;
    } else if (action === 'pet') {
      dragon.isSleeping = false;
      dragon.bond = Math.min(100, dragon.bond + 6);
      dragon.xp += 5;
      dragon.lastReaction = { type: 'pet', ts: Date.now() };
      dragon.lastActionText = `Purr~ I love studying with you! ♥`;
      dragon.lastCareText = dragon.lastActionText;
    } else if (action === 'sleep') {
      dragon.isSleeping = !dragon.isSleeping;
      if (dragon.isSleeping) {
        dragon.energy = Math.min(100, dragon.energy + 20);
        dragon.lastReaction = { type: 'sleep', ts: Date.now() };
        dragon.lastActionText = `Zzz... recharging my flames (+20% Energy)`;
      } else {
        dragon.lastReaction = null;
        dragon.lastActionText = `Good morning! Ready to study!`;
      }
      dragon.lastCareText = dragon.lastActionText;
    }
    const lvlInfo = computeLevelInfo(dragon.xp);
    if (lvlInfo.level >= 3 && dragon.bond >= 90) badges.add('dragon-bond');
    this.state = { ...this.state, dragon, badges: Array.from(badges) };
    this._commit();
    return true;
  }

  undoCare() {
    const s = this._lastCareSnapshot;
    if (!s) return false;
    this._lastCareSnapshot = null;
    this.state = {
      ...this.state,
      dragon: {
        ...this.state.dragon,
        starberries: s.starberries, essence: s.essence, xp: s.xp,
        bond: s.bond, energy: s.energy, isSleeping: s.isSleeping,
        lastReaction: s.lastReaction, lastActionText: 'Undone — costs refunded.', lastCareText: s.lastCareText || 'Undone — costs refunded.',
      },
    };
    this._commit();
    return true;
  }

  /**
   * Question of the Day — award XP exactly once per day.
   * Returns false if already answered today.
   */
  completeQuestionOfTheDay({ correct, xpAwarded, solveSecs = null, rank = null, bonusBerries = 0, boostNext = false }) {
    const today = new Date().toDateString();
    if (this.state.qotd?.date === today) return false;

    const dragon = { ...this.state.dragon };
    dragon.xp += xpAwarded;
    dragon.bond = Math.min(100, dragon.bond + 3);
    if (correct) dragon.energy = Math.min(100, dragon.energy + 5);
    if (bonusBerries) dragon.starberries = (dragon.starberries || 0) + bonusBerries;
    if (boostNext) dragon.xpBoostNext = true;
    dragon.lastReaction = { type: 'qotd', ts: Date.now() };
    dragon.lastActionText = correct
      ? `Question of the Day solved! (+${xpAwarded} XP)`
      : `Question of the Day done — I'll remember that one! (+${xpAwarded} XP)`;
    if (bonusBerries || boostNext) {
      dragon.lastActionText += ` First-place gift: +${bonusBerries} Starberries & 2× XP on your next Learn answer!`;
    }

    const prevDaily = dragon.daily?.date === today ? dragon.daily : { date: today, solved: 0, goal: 5 };
    dragon.daily = { ...prevDaily, solved: prevDaily.solved + 1 };

    this.state = {
      ...this.state,
      qotd: { date: today, answeredIdx: this.state.qotd?.answeredIdx ?? null, correct: !!correct, xpAwarded, solveSecs, rank, bonusBerries, boostNext },
      dragon
    };
    this._commit();
    return true;
  }

  /** Mark which option the user picked (local, pre-commit feedback only). */
  markQotdChoice(idx) {
    this.state = {
      ...this.state,
      qotd: { ...(this.state.qotd || {}), answeredIdx: idx }
    };
    this._commit();
  }

  setExamInProgress(inProgress) {
    const next = !!inProgress;
    if (this.state.examInProgress === next) return;
    this.state = { ...this.state, examInProgress: next };
    this._commit();
  }

  setExamCalcLocked(locked) {
    const next = !!locked;
    if (this.state.examCalcLocked === next) return;
    this.state = { ...this.state, examCalcLocked: next };
    this._commit();
  }

  setDailyGoal(goal) {
    const g = [5, 10, 15, 20].includes(goal) ? goal : 5;
    const today = new Date().toDateString();
    const prevDaily = this.state.dragon.daily?.date === today ? this.state.dragon.daily : { date: today, solved: 0, goal: g };
    this.state = { ...this.state, dragon: { ...this.state.dragon, daily: { ...prevDaily, goal: g } } };
    this._commit();
  }

  setBannerTheme(themeId) {
    const unlocked = getUnlockedBannerThemes(this.state);
    if (!unlocked.includes(themeId)) return false;
    this.state = { ...this.state, bannerTheme: themeId };
    this._commit();
    return true;
  }

  updateDragonProfile({ name, element, species }) {
    const unlockedTints = Array.isArray(this.state.dragon.unlockedTints) && this.state.dragon.unlockedTints.length > 0
      ? this.state.dragon.unlockedTints
      : ['pyro', 'aero', 'crystal', 'void'];
    const safeElement = element && (unlockedTints.includes(element) || !DRAGON_ELEMENTS.find(e => e.id === element)?.chapterOnly)
      ? element
      : null;
    const nextDragon = {
      ...this.state.dragon,
      ...(name ? { name: name.trim().slice(0, 18) || 'Ignis' } : {}),
      ...(safeElement ? { element: safeElement } : {})
    };
    if (species && DRAGON_SPECIES.some(sp => sp.id === species)) {
      if (!isSpeciesUnlocked(species, this.state.dragon.xp)) return;
      const spDef = getDragonSpecies(species);
      nextDragon.species = species;
      nextDragon.previewStage = null;
      if (species === 'volt') nextDragon.element = 'pyro';
      nextDragon.lastActionText = `${nextDragon.name} evolved as a ${spDef.name} (${spDef.type})!`;
    }
    this.state = {
      ...this.state,
      dragon: nextDragon
    };
    this._commit();
  }

  setRoomStyle({ wallpaper, rug, rugPalette }) {
    const room = { ...this.state.dragon.room };
    if (wallpaper) room.wallpaper = wallpaper;
    if (rug) room.rug = rug;
    if (rugPalette) room.rugPalette = rugPalette;
    this.state = {
      ...this.state,
      dragon: {
        ...this.state.dragon,
        room,
        lastActionText: `${this.state.dragon.name} admires the refreshed cozy room style!`,
        lastCareText: `${this.state.dragon.name} admires the refreshed cozy room style!`
      }
    };
    this._commit();
  }

  toggleEverstone() {
    const dragon = { ...this.state.dragon };
    const lvlInfo = computeLevelInfo(dragon.xp, dragon.species);
    if (!dragon.everstoneOwned) {
      if (dragon.starberries < 5) return false;
      dragon.starberries -= 5;
      dragon.everstoneOwned = true;
      dragon.everstoneEquipped = true;
      dragon.everstoneStageId = lvlInfo.stage.id;
      dragon.previewStage = null;
      dragon.lastActionText = `Everstone equipped! ${dragon.name} will stay a ${lvlInfo.stage.name}.`;
    } else if (dragon.everstoneEquipped) {
      dragon.everstoneEquipped = false;
      dragon.everstoneStageId = null;
      dragon.previewStage = null;
      const evolved = computeLevelInfo(dragon.xp, dragon.species);
      dragon.lastActionText = `Everstone removed! ${dragon.name} can evolve freely (${evolved.stage.name}).`;
    } else {
      dragon.everstoneEquipped = true;
      dragon.everstoneStageId = lvlInfo.stage.id;
      dragon.previewStage = null;
      dragon.lastActionText = `Everstone equipped! Evolution paused at ${lvlInfo.stage.name}.`;
    }
    this.state = { ...this.state, dragon };
    this._commit();
    return true;
  }

  setPreviewStage(stageId) {
    this.state = {
      ...this.state,
      dragon: {
        ...this.state.dragon,
        previewStage: stageId || null
      }
    };
    this._commit();
  }

  buyDragonFood(foodId) {
    const food = DRAGON_FOOD_ITEMS.find(f => f.id === foodId);
    if (!food) return false;
    const dragon = { ...this.state.dragon };
    if (dragon.starberries < food.costBerries || dragon.essence < food.costEssence) return false;
    const badges = new Set(this.state.badges);
    dragon.starberries -= food.costBerries;
    dragon.essence -= food.costEssence;
    dragon.isSleeping = false;
    dragon.energy = Math.min(100, dragon.energy + food.energy);
    dragon.xp += food.xp;
    dragon.bond = Math.min(100, dragon.bond + food.bond);
    dragon.lastReaction = { type: 'feed', ts: Date.now() };
    dragon.lastActionText = `Yum! ${food.name}! (${food.tag})`;
    dragon.lastCareText = dragon.lastActionText;
    const lvlInfo = computeLevelInfo(dragon.xp);
    if (lvlInfo.level >= 3 && dragon.bond >= 90) badges.add('dragon-bond');
    this.state = { ...this.state, dragon, badges: Array.from(badges) };
    this._commit();
    return true;
  }

  buyOrToggleAccessory(accId, paletteId = null) {
    const acc = DRAGON_ACCESSORIES.find(a => a.id === accId);
    if (!acc) return false;
    if (acc.kind === 'everstone') {
      if (paletteId && OBJECT_PALETTES.some(p => p.id === paletteId)) {
        const nextPals = { ...(this.state.dragon.accessoryPalettes || {}), everstone: paletteId };
        this.state = { ...this.state, dragon: { ...this.state.dragon, accessoryPalettes: nextPals } };
      }
      return this.toggleEverstone();
    }
    if (acc.kind !== 'charm') return false;
    const dragon = { ...this.state.dragon };
    const owned = Array.isArray(dragon.ownedAccessories) ? [...dragon.ownedAccessories] : [];
    const accessoryPalettes = { ...(dragon.accessoryPalettes || {}) };
    if (paletteId && OBJECT_PALETTES.some(p => p.id === paletteId)) {
      accessoryPalettes[accId] = paletteId;
    }
    if (!owned.includes(accId)) {
      if (dragon.starberries < acc.costBerries || dragon.essence < acc.costEssence) return false;
      dragon.starberries -= acc.costBerries;
      dragon.essence -= acc.costEssence;
      owned.push(accId);
      dragon.equippedAccessory = accId;
      dragon.bond = Math.min(100, dragon.bond + 5);
      dragon.lastActionText = `Unlocked & equipped ${acc.name}!`;
    } else if (dragon.equippedAccessory === accId) {
      dragon.equippedAccessory = null;
      dragon.lastActionText = `Unequipped ${acc.name}.`;
    } else {
      dragon.equippedAccessory = accId;
      dragon.lastActionText = `Equipped ${acc.name}!`;
    }
    dragon.ownedAccessories = owned;
    dragon.accessoryPalettes = accessoryPalettes;
    dragon.lastCareText = dragon.lastActionText;
    this.state = { ...this.state, dragon };
    this._commit();
    return true;
  }

  setAccessoryPalette(accId, paletteId) {
    if (!DRAGON_ACCESSORIES.some(a => a.id === accId)) return false;
    const pal = OBJECT_PALETTES.find(p => p.id === paletteId);
    if (!pal) return false;
    const accessoryPalettes = { ...(this.state.dragon.accessoryPalettes || {}), [accId]: paletteId };
    this.state = { ...this.state, dragon: { ...this.state.dragon, accessoryPalettes } };
    this._commit();
    return true;
  }

  unlockOrSelectElement(elementId) {
    const el = DRAGON_ELEMENTS.find(e => e.id === elementId);
    if (!el) return false;
    const dragon = { ...this.state.dragon };
    const unlockedTints = Array.isArray(dragon.unlockedTints) && dragon.unlockedTints.length > 0
      ? [...dragon.unlockedTints]
      : ['pyro', 'aero', 'crystal', 'void'];
    if (!unlockedTints.includes(elementId) && el.chapterOnly) {
      if (dragon.essence < 2) return false;
      dragon.essence -= 2;
      unlockedTints.push(elementId);
    }
    dragon.unlockedTints = unlockedTints;
    dragon.element = elementId;
    dragon.lastActionText = `Applied ${el.name} scales!`;
    dragon.lastCareText = dragon.lastActionText;
    this.state = { ...this.state, dragon };
    this._commit();
    return true;
  }

  buyOrToggleRoomItem(itemId, paletteId = null) {
    const def = ROOM_DECOR_ITEMS.find(i => i.id === itemId);
    if (!def) return false;
    const dragon = { ...this.state.dragon };
    const room = {
      ...dragon.room,
      unlockedItems: [...dragon.room.unlockedItems],
      placedItems: [...dragon.room.placedItems],
      palettes: { ...(dragon.room.palettes || {}) }
    };
    if (paletteId && OBJECT_PALETTES.some(p => p.id === paletteId)) {
      room.palettes[itemId] = paletteId;
    }

    if (!room.unlockedItems.includes(itemId)) {
      if (dragon.starberries < def.costBerries || dragon.essence < def.costEssence) {
        return false;
      }
      dragon.starberries -= def.costBerries;
      dragon.essence -= def.costEssence;
      room.unlockedItems.push(itemId);
      room.placedItems.push(itemId);
      dragon.bond = Math.min(100, dragon.bond + 5);
      dragon.lastActionText = `Unlocked & placed ${def.name} in ${dragon.name}'s room! (+5% Bond)`;
    } else if (room.placedItems.includes(itemId)) {
      room.placedItems = room.placedItems.filter(id => id !== itemId);
      dragon.lastActionText = `Tucked away ${def.name} for a tidier room.`;
    } else {
      room.placedItems.push(itemId);
      dragon.lastActionText = `Placed ${def.name} back in ${dragon.name}'s cozy room!`;
    }
    dragon.lastCareText = dragon.lastActionText;

    this.state = { ...this.state, dragon: { ...dragon, room } };
    this._commit();
    return true;
  }

  moveRoomItem(itemId, slot) {
    const def = ROOM_DECOR_ITEMS.find(i => i.id === itemId);
    if (!def || !slot || slot.zone !== def.zone) return false;
    const dragon = { ...this.state.dragon };
    const room = {
      ...dragon.room,
      unlockedItems: [...dragon.room.unlockedItems],
      placedItems: [...dragon.room.placedItems],
      orientations: { ...(dragon.room.orientations || {}) },
      palettes: { ...(dragon.room.palettes || {}) },
      placements: { ...defaultPlacements(), ...(dragon.room.placements || {}) }
    };
    if (!room.unlockedItems.includes(itemId)) return false;

    if (slot.zone === 'floor') {
      const col = Number(slot.col);
      const row = Number(slot.row);
      const orient = room.orientations[itemId] || 'se';
      if (isFloorTileBlocked(col, row)) return false;
      if (def.wallHugging && !isWallSlotValid(col, row, orient)) return false;
      const conflict = room.placedItems.some(otherId => {
        if (otherId === itemId) return false;
        const otherDef = ROOM_DECOR_ITEMS.find(i => i.id === otherId);
        const otherSlot = room.placements[otherId] || otherDef?.defaultSlot;
        return otherDef?.zone === 'floor' && otherDef.layer === 'solid' && def.layer === 'solid' &&
          otherSlot?.col === col && otherSlot?.row === row;
      });
      if (conflict) return false;
      room.placements[itemId] = { zone: 'floor', col, row };
    } else {
      if (!CEILING_HOOKS.some(h => h.id === slot.hook)) return false;
      const conflict = room.placedItems.some(otherId => {
        if (otherId === itemId) return false;
        const otherDef = ROOM_DECOR_ITEMS.find(i => i.id === otherId);
        const otherSlot = room.placements[otherId] || otherDef?.defaultSlot;
        return otherDef?.zone === 'ceiling' && otherSlot?.hook === slot.hook;
      });
      if (conflict) return false;
      room.placements[itemId] = { zone: 'ceiling', hook: slot.hook };
    }

    if (!room.placedItems.includes(itemId)) room.placedItems.push(itemId);
    dragon.lastActionText = `Moved ${def.name} on the room grid!`;
    dragon.lastCareText = dragon.lastActionText;
    this.state = { ...this.state, dragon: { ...dragon, room } };
    this._commit();
    return true;
  }

  setRoomItemOrientation(itemId, orientation) {
    const def = ROOM_DECOR_ITEMS.find(i => i.id === itemId);
    if (!def || !OBJECT_ORIENTATIONS.some(o => o.id === orientation)) return false;
    const dragon = { ...this.state.dragon };
    const room = {
      ...dragon.room,
      orientations: { ...(dragon.room.orientations || {}), [itemId]: orientation },
      placements: { ...defaultPlacements(), ...(dragon.room.placements || {}) }
    };
    if (def.wallHugging) {
      const cur = room.placements[itemId] || def.defaultSlot;
      if (!isWallSlotValid(cur.col, cur.row, orientation)) {
        const candidates = orientation === 'sw'
          ? [[1, 0], [2, 0], [3, 0], [4, 0], [5, 0], [0, 0]]
          : [[0, 3], [0, 4], [0, 5], [0, 0]];
        const occupied = new Set(
          (room.placedItems || [])
            .filter(id => id !== itemId)
            .map(id => room.placements[id])
            .filter(s => s?.zone === 'floor')
            .map(s => `${s.col},${s.row}`)
        );
        const pick = candidates.find(([c, r]) => !occupied.has(`${c},${r}`)) || candidates[0];
        room.placements[itemId] = { zone: 'floor', col: pick[0], row: pick[1] };
      }
    }
    const label = OBJECT_ORIENTATIONS.find(o => o.id === orientation)?.label || orientation;
    dragon.lastActionText = `Turned ${def.name} to ${label} view!`;
    dragon.lastCareText = dragon.lastActionText;
    this.state = { ...this.state, dragon: { ...dragon, room } };
    this._commit();
    return true;
  }

  setRoomItemPalette(itemId, paletteId) {
    const def = ROOM_DECOR_ITEMS.find(i => i.id === itemId);
    const pal = OBJECT_PALETTES.find(p => p.id === paletteId);
    if (!def || !pal) return false;
    const dragon = { ...this.state.dragon };
    const room = {
      ...dragon.room,
      palettes: { ...(dragon.room.palettes || {}), [itemId]: paletteId }
    };
    dragon.lastActionText = `Applied ${pal.name} palette to ${def.name}!`;
    dragon.lastCareText = dragon.lastActionText;
    this.state = { ...this.state, dragon: { ...dragon, room } };
    this._commit();
    return true;
  }

  claimUnitReward(unitKey, unitTitle = 'Unit') {
    const claimed = Array.isArray(this.state.claimedUnitRewards) ? this.state.claimedUnitRewards : [];
    if (claimed.includes(unitKey)) return false;
    const dragon = { ...this.state.dragon };
    const unlockedTints = Array.isArray(dragon.unlockedTints) ? [...dragon.unlockedTints] : ['pyro', 'aero', 'crystal', 'void'];
    const nextChapterTint = DRAGON_ELEMENTS.find(e => e.chapterOnly && !unlockedTints.includes(e.id));
    if (nextChapterTint) unlockedTints.push(nextChapterTint.id);
    dragon.unlockedTints = unlockedTints;
    dragon.starberries += 4;
    dragon.essence += 3;
    dragon.xp += 60;
    dragon.lastActionText = nextChapterTint
      ? `Chapter Clear (${unitTitle})! Unlocked ${nextChapterTint.name} Tint +4 Berries, +3 Gems & +60 XP!`
      : `Chapter Clear (${unitTitle})! +4 Starberries, +3 Furniture Gems & +60 XP!`;
    this.state = {
      ...this.state,
      dragon,
      claimedUnitRewards: [...claimed, unitKey]
    };
    this._commit();
    return true;
  }

  completeExam(summary) {
    const dragon = { ...this.state.dragon };
    const badges = new Set(this.state.badges);
    const mastery = { ...this.state.mastery };
    const skillTallies = {};
    for (const item of summary.items || []) {
      if (!item?.skillId || item.status === 'skipped') continue;
      if (!skillTallies[item.skillId]) skillTallies[item.skillId] = { correct: 0, wrong: 0 };
      if (item.status === 'correct') skillTallies[item.skillId].correct += 1;
      else if (item.status === 'wrong') skillTallies[item.skillId].wrong += 1;
    }
    for (const [skillId, tally] of Object.entries(skillTallies)) {
      const prev = mastery[skillId] || { attempts: 0, correct: 0, level: 'new', completedIds: [] };
      let nextLevel = prev.level;
      if (tally.wrong === 0 && tally.correct > 0) {
        nextLevel = prev.level === 'proficient' || prev.level === 'mastered' ? 'mastered' : 'proficient';
      } else if (tally.wrong > 0) {
        if (prev.level === 'mastered') nextLevel = 'proficient';
        else if (prev.level === 'proficient' || prev.level === 'new') nextLevel = 'familiar';
      }
      if (nextLevel === 'mastered') badges.add('mastery-1');
      mastery[skillId] = {
        ...prev,
        attempts: prev.attempts + tally.correct + tally.wrong,
        correct: prev.correct + tally.correct,
        level: nextLevel
      };
    }

    const xpGain = Math.max(20, Math.round(summary.correctCount * 20 + summary.totalQuestions * 3));
    dragon.xp += xpGain;
    dragon.starberries += Math.max(1, Math.floor(summary.correctCount / 2));
    dragon.essence += 1;
    const today = new Date().toDateString();
    const prevDaily = dragon.daily?.date === today ? dragon.daily : { date: today, solved: 0, goal: 5 };
    dragon.daily = {
      ...prevDaily,
      solved: (prevDaily.solved || 0) + Math.max(1, summary.correctCount || 1)
    };
    dragon.lastActionText = `Completed ${summary.trackName} simulation! Earned +${xpGain} XP.`;

    badges.add('exam-finisher');
    if (summary.trackId.startsWith('tolc') && summary.attemptedAccuracy >= 0.75) {
      badges.add('strategist');
    }

    const logEntry = {
      date: todayIso(),
      ts: Date.now(),
      type: 'exam',
      trackId: summary.trackId,
      correct: summary.correctCount,
      total: summary.totalQuestions,
      pct: summary.maxScore ? Math.round((summary.netScore / summary.maxScore) * 100) : 0,
      xpGain
    };

    this.state = {
      ...this.state,
      dragon,
      mastery,
      badges: Array.from(badges),
      activeExam: null,
      activityLog: [...(this.state.activityLog || []), logEntry].slice(-120),
      examHistory: [summary, ...this.state.examHistory].slice(0, 20)
    };
    this._commit();
  }

  addCustomQuestion(q) {
    this.state = {
      ...this.state,
      customQuestions: [q, ...this.state.customQuestions]
    };
    this._commit();
  }

  deleteCustomQuestion(id) {
    this.state = {
      ...this.state,
      customQuestions: this.state.customQuestions.filter(q => q.id !== id)
    };
    this._commit();
  }

  completePurchase({ planId, planName, bundlesToUnlock, amount, cycle, method, last4, email, receiptId }) {
    const prevBilling = this.state.billing || { primaryCohort: 'tolc', unlockedBundles: ['tolc'], cycle: 'monthly', receipts: [] };
    const mergedBundles = Array.from(new Set([...(prevBilling.unlockedBundles || []), ...(bundlesToUnlock || [])]));
    const receipt = {
      receiptId,
      date: new Date().toLocaleDateString(),
      planId,
      planName,
      amount,
      currency: 'EUR',
      cycle,
      method,
      last4,
      email
    };
    const dragon = {
      ...this.state.dragon,
      lastActionText: `Unlocked ${planName}! New exams and practice tracks are ready.`
    };
    this.state = {
      ...this.state,
      dragon,
      billing: {
        ...prevBilling,
        cycle: cycle || prevBilling.cycle,
        unlockedBundles: mergedBundles,
        receipts: [receipt, ...(prevBilling.receipts || [])].slice(0, 20)
      }
    };
    this._commit();
  }

  setBillingCohort(cohort) {
    const bundles = cohort === 'ib' ? ['ib'] : cohort === 'all' ? ['tolc', 'ib'] : ['tolc'];
    const prevBilling = this.state.billing || { primaryCohort: 'tolc', unlockedBundles: ['tolc'], cycle: 'monthly', receipts: [] };
    let selectedTrackId = this.state.selectedTrackId;
    let activeSkillId = this.state.activeSkillId;
    let activeExam = this.state.activeExam;

    const curBundle = String(selectedTrackId || '').startsWith('ib-') ? 'ib' : 'tolc';
    if (!bundles.includes(curBundle)) {
      if (bundles.includes('ib')) {
        selectedTrackId = 'ib-math-aa';
        activeSkillId = 'ib-aa-logs';
      } else {
        selectedTrackId = 'tolc-i';
        activeSkillId = 'ti-algebra-logs';
      }
    }
    if (activeExam) {
      const examBundle = String(activeExam.trackId || '').startsWith('ib-') ? 'ib' : 'tolc';
      if (!bundles.includes(examBundle)) activeExam = null;
    }

    this.state = {
      ...this.state,
      selectedTrackId,
      activeSkillId,
      activeExam,
      billing: {
        ...prevBilling,
        primaryCohort: cohort,
        unlockedBundles: bundles
      }
    };
    this._commit();
  }

  setDragonStage(stageId) {
    const xp = STAGE_TARGET_XP[stageId];
    if (xp === undefined) return;
    const speciesId = isSpeciesUnlocked(this.state.dragon.species, xp) ? this.state.dragon.species : 'ember';
    const info = computeLevelInfo(xp, speciesId);
    this.state = {
      ...this.state,
      dragon: {
        ...this.state.dragon,
        species: speciesId,
        xp,
        previewStage: null,
        lastActionText: `${this.state.dragon.name} evolved to Lv ${info.level} ${info.stage.name}!`
      }
    };
    this._commit();
  }

  applyTesterPreset(presetId) {
    const base = defaultState();
    const curMode = this.state.mode;
    const curView = this.state.activeView;
    const curSpecies = this.state.dragon.species;

    if (presetId === 'fresh') {
      this.state = { ...base, mode: curMode, activeView: curView };
      this._commit();
      return;
    }

    const makeItems = (skillIds, correctCount, wrongCount, skippedCount) => {
      const items = [];
      const diffs = ['Easy', 'Medium', 'Hard'];
      const total = correctCount + wrongCount + skippedCount;
      for (let i = 0; i < total; i++) {
        const status = i < correctCount ? 'correct' : i < correctCount + wrongCount ? 'wrong' : 'skipped';
        items.push({ skillId: skillIds[i % skillIds.length], difficulty: diffs[i % diffs.length], status });
      }
      return items;
    };

    const makeExam = ({ trackId, trackName, skillIds, correctCount, wrongCount, skippedCount, wrongPenalty, elapsedSec, daysAgo, strategyNote }) => {
      const totalQuestions = correctCount + wrongCount + skippedCount;
      const netScore = Number((correctCount - wrongCount * wrongPenalty).toFixed(2));
      const pct = totalQuestions > 0 ? netScore / totalQuestions : 0;
      const ibGrade = pct >= 0.85 ? 7 : pct >= 0.72 ? 6 : pct >= 0.60 ? 5 : pct >= 0.48 ? 4 : pct >= 0.35 ? 3 : pct >= 0.22 ? 2 : 1;
      const dt = new Date();
      dt.setDate(dt.getDate() - daysAgo);
      const mins = String(Math.floor(elapsedSec / 60)).padStart(2, '0');
      const secs = String(elapsedSec % 60).padStart(2, '0');
      return {
        trackId,
        trackName,
        totalQuestions,
        maxScore: totalQuestions,
        netScore,
        correctCount,
        wrongCount,
        skippedCount,
        attemptedAccuracy: correctCount + wrongCount > 0 ? correctCount / (correctCount + wrongCount) : 0,
        ibGrade,
        strategyNote,
        durationText: `${mins}:${secs}`,
        elapsedSec,
        timestamp: dt.getTime(),
        dateLabel: dt.toLocaleDateString(),
        items: makeItems(skillIds, correctCount, wrongCount, skippedCount)
      };
    };

    if (presetId === 'mid') {
      const unlockedItems = Array.from(new Set([...base.dragon.room.unlockedItems, 'tea', 'globe']));
      const placedItems = Array.from(new Set([...base.dragon.room.placedItems, 'tea', 'globe']));
      this.state = {
        ...base,
        mode: curMode,
        activeView: curView,
        dragon: {
          ...base.dragon,
          species: curSpecies,
          xp: 700,
          energy: 88,
          bond: 86,
          starberries: 18,
          essence: 6,
          streak: 4,
          bestStreak: 6,
          lastActionText: `Loaded mid-progress beta profile (Lv 6 Wyvern).`,
          daily: { date: new Date().toDateString(), solved: 4, goal: 5 },
          room: { ...base.dragon.room, unlockedItems, placedItems }
        },
        mastery: {
          'ti-algebra-logs': { attempts: 6, correct: 5, level: 'mastered', completedIds: ['q1', 'q2', 'q3'] },
          'ts-quadratics': { attempts: 5, correct: 4, level: 'mastered', completedIds: ['q1', 'q2', 'q3'] },
          'ib-aa-logs': { attempts: 4, correct: 3, level: 'proficient', completedIds: ['q1', 'q2'] },
          'ib-ai-finance': { attempts: 3, correct: 2, level: 'proficient', completedIds: ['q1', 'q2'] },
          'ib-phys-motion': { attempts: 4, correct: 2, level: 'familiar', completedIds: ['q1'] }
        },
        activityLog: [
          { date: isoOffset(4), ts: Date.now() - 4 * 86400000, type: 'practice', trackId: 'tolc-i', skillId: 'ti-algebra-logs', correct: 3, total: 4, xpGain: 60 },
          { date: isoOffset(3), ts: Date.now() - 3 * 86400000, type: 'practice', trackId: 'tolc-s', skillId: 'ts-quadratics', correct: 4, total: 5, xpGain: 75 },
          { date: isoOffset(2), ts: Date.now() - 2 * 86400000, type: 'exam', trackId: 'tolc-i', correct: 7, total: 10, pct: 65, xpGain: 170 },
          { date: isoOffset(1), ts: Date.now() - 86400000, type: 'practice', trackId: 'ib-math-aa', skillId: 'ib-aa-logs', correct: 3, total: 4, xpGain: 65 },
          { date: isoOffset(0), ts: Date.now(), type: 'exam', trackId: 'ib-math-aa', correct: 5, total: 6, pct: 83, xpGain: 118 }
        ],
        examHistory: [
          makeExam({
            trackId: 'ib-math-aa',
            trackName: 'IB Math AA',
            skillIds: ['ib-aa-logs', 'ib-aa-complex', 'ib-aa-calc'],
            correctCount: 5,
            wrongCount: 1,
            skippedCount: 0,
            wrongPenalty: 0,
            elapsedSec: 420,
            daysAgo: 0,
            strategyNote: 'Scored 83% (Estimated IB Band 6/7). Focus on missed worked solutions below.'
          }),
          makeExam({
            trackId: 'tolc-i',
            trackName: 'TOLC-I',
            skillIds: ['ti-algebra-logs'],
            correctCount: 7,
            wrongCount: 2,
            skippedCount: 1,
            wrongPenalty: 0.25,
            elapsedSec: 690,
            daysAgo: 2,
            strategyNote: 'Solid risk discipline: 1 strategic skip protected ~0.20 expected pts.'
          })
        ],
        badges: ['first-step', 'streak-5', 'mastery-1', 'exam-finisher']
      };
      this._commit();
      return;
    }

    if (presetId === 'max') {
      const allIds = ROOM_DECOR_ITEMS.map(i => i.id);
      this.state = {
        ...base,
        mode: curMode,
        activeView: curView,
        dragon: {
          ...base.dragon,
          species: curSpecies,
          xp: 7100,
          energy: 96,
          bond: 98,
          starberries: 40,
          essence: 15,
          streak: 9,
          bestStreak: 12,
          lastActionText: `Loaded Grandmaster beta profile (Lv 15 Sovereign).`,
          unlockedTints: DRAGON_ELEMENTS.map(e => e.id),
          daily: { date: new Date().toDateString(), solved: 6, goal: 5 },
          room: { ...base.dragon.room, unlockedItems: allIds, placedItems: allIds }
        },
        mastery: {
          'ti-algebra-logs': { attempts: 8, correct: 7, level: 'mastered', completedIds: ['q1', 'q2', 'q3'] },
          'ts-quadratics': { attempts: 7, correct: 6, level: 'mastered', completedIds: ['q1', 'q2', 'q3'] },
          'tm-ph-moles': { attempts: 6, correct: 5, level: 'mastered', completedIds: ['q1', 'q2', 'q3'] },
          'ib-aa-logs': { attempts: 7, correct: 6, level: 'mastered', completedIds: ['q1', 'q2', 'q3'] },
          'ib-aa-complex': { attempts: 6, correct: 5, level: 'mastered', completedIds: ['q1', 'q2', 'q3'] },
          'ib-aa-calc': { attempts: 5, correct: 4, level: 'mastered', completedIds: ['q1', 'q2', 'q3'] },
          'ib-ai-finance': { attempts: 6, correct: 5, level: 'mastered', completedIds: ['q1', 'q2', 'q3'] },
          'ib-ai-voronoi': { attempts: 4, correct: 3, level: 'proficient', completedIds: ['q1', 'q2'] },
          'ib-phys-motion': { attempts: 6, correct: 5, level: 'mastered', completedIds: ['q1', 'q2', 'q3'] },
          'ib-phys-quantum': { attempts: 5, correct: 4, level: 'mastered', completedIds: ['q1', 'q2', 'q3'] }
        },
        activityLog: [
          { date: isoOffset(6), ts: Date.now() - 6 * 86400000, type: 'practice', trackId: 'tolc-i', skillId: 'ti-algebra-logs', correct: 4, total: 5, xpGain: 80 },
          { date: isoOffset(5), ts: Date.now() - 5 * 86400000, type: 'exam', trackId: 'tolc-i', correct: 8, total: 10, pct: 78, xpGain: 190 },
          { date: isoOffset(4), ts: Date.now() - 4 * 86400000, type: 'practice', trackId: 'tolc-med', skillId: 'tm-ph-moles', correct: 5, total: 5, xpGain: 110 },
          { date: isoOffset(3), ts: Date.now() - 3 * 86400000, type: 'exam', trackId: 'tolc-med', correct: 8, total: 10, pct: 78, xpGain: 190 },
          { date: isoOffset(2), ts: Date.now() - 2 * 86400000, type: 'exam', trackId: 'ib-math-aa', correct: 5, total: 6, pct: 83, xpGain: 118 },
          { date: isoOffset(1), ts: Date.now() - 86400000, type: 'practice', trackId: 'ib-physics', skillId: 'ib-phys-quantum', correct: 4, total: 5, xpGain: 95 },
          { date: isoOffset(0), ts: Date.now(), type: 'exam', trackId: 'ib-physics', correct: 6, total: 6, pct: 100, xpGain: 138 }
        ],
        examHistory: [
          makeExam({
            trackId: 'ib-physics',
            trackName: 'IB Physics',
            skillIds: ['ib-phys-motion', 'ib-phys-gas', 'ib-phys-shm', 'ib-phys-fields', 'ib-phys-quantum'],
            correctCount: 6,
            wrongCount: 0,
            skippedCount: 0,
            wrongPenalty: 0,
            elapsedSec: 390,
            daysAgo: 0,
            strategyNote: 'Scored 100% (Estimated IB Band 7/7). Focus on missed worked solutions below.'
          }),
          makeExam({
            trackId: 'ib-math-aa',
            trackName: 'IB Math AA',
            skillIds: ['ib-aa-logs', 'ib-aa-complex', 'ib-aa-calc'],
            correctCount: 5,
            wrongCount: 1,
            skippedCount: 0,
            wrongPenalty: 0,
            elapsedSec: 410,
            daysAgo: 2,
            strategyNote: 'Scored 83% (Estimated IB Band 6/7). Focus on missed worked solutions below.'
          }),
          makeExam({
            trackId: 'tolc-med',
            trackName: 'TOLC-MED',
            skillIds: ['tm-ph-moles'],
            correctCount: 8,
            wrongCount: 1,
            skippedCount: 1,
            wrongPenalty: 0.25,
            elapsedSec: 640,
            daysAgo: 3,
            strategyNote: 'Solid risk discipline: 1 strategic skip protected ~0.20 expected pts.'
          }),
          makeExam({
            trackId: 'tolc-i',
            trackName: 'TOLC-I',
            skillIds: ['ti-algebra-logs'],
            correctCount: 8,
            wrongCount: 1,
            skippedCount: 1,
            wrongPenalty: 0.25,
            elapsedSec: 660,
            daysAgo: 5,
            strategyNote: 'Solid risk discipline: 1 strategic skip protected ~0.20 expected pts.'
          })
        ],
        badges: BADGE_DEFS.map(b => b.id)
      };
      this._commit();
    }
  }

  resetDemoProgress() {
    this.state = defaultState();
    this._commit();
  }
}

export const store = new Store();
