// Deterministic pseudorandom option shuffling.
//
// Why: the bundled bank is position-biased (28/54 correct answers sit at
// index 0). Shuffling at presentation time — seeded by question id — makes
// the correct position vary per question while staying stable across
// re-renders, reloads and autosave resumes, so grading stays consistent.

/** FNV-1a 32-bit hash of a string seed. */
export function hashSeed(str) {
  let h = 0x811c9dc5;
  const s = String(str ?? '');
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

/** mulberry32 PRNG — small, fast, seedable. */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Fisher–Yates shuffle of `options` seeded by `seedKey` (use the question id).
 * Returns { options, correctIndex } with correctIndex remapped to the new
 * position of the originally-correct option. Pure: same input → same output.
 */
export function shuffleOptions(options, correctIndex, seedKey) {
  const opts = Array.isArray(options) ? options : [];
  const order = opts.map((_, i) => i);
  const rand = mulberry32(hashSeed(seedKey));
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return {
    options: order.map((i) => opts[i]),
    correctIndex: order.indexOf(correctIndex),
  };
}
