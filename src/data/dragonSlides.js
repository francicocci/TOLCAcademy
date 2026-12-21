export const SLIDES = [
  { name: 'Flame Hatchling', lineage: 'Fire Lineage', unlock: 'Starter · Lv 1', desc: 'Your starter companion. Earns Effort XP on every attempt and tracks daily streaks.', idle: './assets/sprites/hatchling-idle.png', blink: './assets/sprites/hatchling-blink.png' },
  { name: 'Solar Wyvern', lineage: 'Fire Lineage', unlock: 'Evolves at Lv 6', desc: 'Unlocks as your algebra, log, and geometry skills reach Proficient.', idle: './assets/sprites/wyvern-idle.png', blink: './assets/sprites/wyvern-blink.png' },
  { name: 'Inferno Drake', lineage: 'Fire Lineage', unlock: 'Evolves at Lv 10', desc: 'Final Fire stage, earned through unit tests and timed CISIA mocks.', idle: './assets/sprites/drake-idle.png', blink: './assets/sprites/drake-blink.png' },
  { name: 'Sparkling Boltling', lineage: 'Electro Lineage', unlock: 'Unlocks at Lv 5', desc: 'Second lineage at Level 5. Use an Everstone to freeze any stage you like.', idle: './assets/sprites/volt-hatchling-idle.png', blink: './assets/sprites/volt-hatchling-blink.png' },
  { name: 'Thunder Wyvern', lineage: 'Electro Lineage', unlock: 'Evolves at Lv 6', desc: 'Unlocks alongside timed IB Paper 1 drills and TOLC logic sets.', idle: './assets/sprites/volt-wyvern-idle.png', blink: './assets/sprites/volt-wyvern-blink.png' },
  { name: 'Tempest Drake', lineage: 'Electro Lineage', unlock: 'Evolves at Lv 10', desc: 'Final Electro stage for completing syllabus units and league climb.', idle: './assets/sprites/volt-drake-idle.png', blink: './assets/sprites/volt-drake-blink.png' },
];

/** Slide for a species+stage (ember 0-2, volt 3-5) — the equipped dragon's sprite set. */
export function dragonSlideFor(species, stageId) {
  const base = species === 'volt' ? 3 : 0;
  const stageIdx = stageId === 'wyvern' ? 1 : stageId === 'drake' ? 2 : 0;
  return SLIDES[base + stageIdx] || SLIDES[0];
}
