// Question of the Day bank + unlockable pixel-art banner themes.
// getUnlockedBannerThemes is imported by store.js; it imports computeLeagueInfo
// back from store.js. Both are hoisted function declarations called only at
// runtime, so this circular ESM import is safe.
import { computeLeagueInfo } from '../state/store.js';

export const QOTD_BANK = [
  {
    id: 'qotd-01',
    topic: 'Math',
    question: 'If 3x + 7 = 22, what is x?',
    options: ['3', '5', '7', '15'],
    answerIdx: 1,
    explanation: 'Subtract 7 from both sides: 3x = 15, so x = 5.'
  },
  {
    id: 'qotd-02',
    topic: 'Logic',
    question: 'Which word does NOT belong: Triangle, Square, Circle, Pentagon?',
    options: ['Triangle', 'Square', 'Circle', 'Pentagon'],
    answerIdx: 2,
    explanation: 'A circle has no corners or straight edges — the others are polygons.'
  },
  {
    id: 'qotd-03',
    topic: 'Math',
    question: 'What is 15% of 240?',
    options: ['24', '30', '36', '42'],
    answerIdx: 2,
    explanation: '10% is 24 and 5% is 12, so 15% = 24 + 12 = 36.'
  },
  {
    id: 'qotd-04',
    topic: 'Science',
    question: 'What gas do plants primarily absorb for photosynthesis?',
    options: ['Oxygen', 'Nitrogen', 'Carbon dioxide', 'Hydrogen'],
    answerIdx: 2,
    explanation: 'Plants take in CO₂ and release oxygen during photosynthesis.'
  },
  {
    id: 'qotd-05',
    topic: 'Math',
    question: 'A train travels 180 km in 2 hours. What is its average speed?',
    options: ['70 km/h', '80 km/h', '90 km/h', '100 km/h'],
    answerIdx: 2,
    explanation: 'Speed = distance ÷ time = 180 ÷ 2 = 90 km/h.'
  },
  {
    id: 'qotd-06',
    topic: 'Logic',
    question: 'Complete the sequence: 2, 6, 12, 20, …',
    options: ['24', '28', '30', '32'],
    answerIdx: 2,
    explanation: 'Gaps grow by 2 each step (+4, +6, +8, +10), so next is 20 + 10 = 30.'
  },
  {
    id: 'qotd-07',
    topic: 'Reading',
    question: 'An author ends a passage with bright, celebratory word choice. Her tone is best described as…',
    options: ['Ominous', 'Triumphant', 'Nostalgic', 'Indifferent'],
    answerIdx: 1,
    explanation: 'Look for confident, celebratory word choice — that signals a triumphant tone.'
  },
  {
    id: 'qotd-08',
    topic: 'Science',
    question: 'What is the chemical symbol for gold?',
    options: ['Go', 'Gd', 'Au', 'Ag'],
    answerIdx: 2,
    explanation: 'Au comes from the Latin "aurum". Ag is silver.'
  },
  {
    id: 'qotd-09',
    topic: 'Math',
    question: 'If a shirt costs €40 after a 20% discount, what was the original price?',
    options: ['€48', '€50', '€52', '€60'],
    answerIdx: 1,
    explanation: '€40 is 80% of the original, so original = 40 ÷ 0.8 = €50.'
  },
  {
    id: 'qotd-10',
    topic: 'Logic',
    question: 'All Zorbs are Blips. No Blips are Red. Therefore…',
    options: ['Some Zorbs are Red', 'No Zorbs are Red', 'All Red things are Zorbs', 'Nothing valid follows'],
    answerIdx: 1,
    explanation: 'Zorbs ⊂ Blips and Blips exclude Red, so no Zorb can be Red.'
  },
  {
    id: 'qotd-11',
    topic: 'Math',
    question: 'What is the value of 2⁶?',
    options: ['12', '32', '64', '128'],
    answerIdx: 2,
    explanation: '2⁶ = 2×2×2×2×2×2 = 64.'
  },
  {
    id: 'qotd-12',
    topic: 'Science',
    question: 'Which planet has the most moons (as of recent counts)?',
    options: ['Jupiter', 'Saturn', 'Uranus', 'Neptune'],
    answerIdx: 1,
    explanation: 'Saturn currently holds the record with well over 100 confirmed moons.'
  },
  {
    id: 'qotd-13',
    topic: 'Math',
    question: 'A rectangle has perimeter 36 cm and length twice its width. What is its area?',
    options: ['36 cm²', '72 cm²', '80 cm²', '108 cm²'],
    answerIdx: 2,
    explanation: 'Width w, length 2w: 2(3w) = 36 → w = 6, l = 12, so area = 72 cm².'
  },
  {
    id: 'qotd-14',
    topic: 'General',
    question: 'Which of these is a run-on sentence?',
    options: ['I studied, so I passed.', 'I studied hard I passed the exam.', 'Because I studied, I passed.', 'I studied; I passed.'],
    answerIdx: 1,
    explanation: 'Two independent clauses joined with no punctuation or conjunction is a run-on.'
  },
  {
    id: 'qotd-15',
    topic: 'Math',
    question: 'What is the next prime number after 29?',
    options: ['31', '33', '35', '37'],
    answerIdx: 0,
    explanation: '31 is prime; 33 = 3×11 and 35 = 5×7 are not.'
  },
  {
    id: 'qotd-16',
    topic: 'Science',
    question: 'Water boils at 100 °C at which pressure?',
    options: ['Vacuum', 'Standard atmospheric pressure', 'High pressure', 'Zero pressure'],
    answerIdx: 1,
    explanation: 'At 1 atm, water boils at exactly 100 °C.'
  },
  {
    id: 'qotd-17',
    topic: 'Logic',
    question: 'If some days are rainy and all rainy days are gray, then…',
    options: ['All days are gray', 'Some days are gray', 'No day is gray', 'All gray days are rainy'],
    answerIdx: 1,
    explanation: 'Only the rainy subset is guaranteed gray — so "some days are gray".'
  },
  {
    id: 'qotd-18',
    topic: 'Math',
    question: 'Simplify: (x² · x³) ÷ x⁴',
    options: ['x', 'x²', 'x³', '1'],
    answerIdx: 0,
    explanation: 'x² · x³ = x⁵, and x⁵ ÷ x⁴ = x.'
  },
  {
    id: 'qotd-19',
    topic: 'General',
    question: 'What does "et cetera" mean in Latin?',
    options: ['And others', 'And so forth', 'And the rest', 'It has no Latin meaning'],
    answerIdx: 0,
    explanation: '"Et cetera" literally means "and the rest / and others".'
  },
  {
    id: 'qotd-20',
    topic: 'Science',
    question: 'How many bones are in the adult human body?',
    options: ['106', '206', '306', '256'],
    answerIdx: 1,
    explanation: 'Adults have 206 bones; babies are born with around 300.'
  },
  {
    id: 'qotd-21',
    topic: 'Math',
    question: 'A bag has 4 red and 6 blue marbles. Probability of drawing red?',
    options: ['2/5', '1/3', '1/2', '4/6'],
    answerIdx: 0,
    explanation: '4 out of 10 = 2/5.'
  },
  {
    id: 'qotd-22',
    topic: 'Reading',
    question: 'A "metaphor" differs from a "simile" because a metaphor…',
    options: ['Uses "like" or "as"', 'Directly equates two things', 'Is always longer', 'Describes sounds'],
    answerIdx: 1,
    explanation: 'Metaphors say one thing IS another; similes use like/as.'
  },
  {
    id: 'qotd-23',
    topic: 'General',
    question: 'Which country gifted the Statue of Liberty to the USA?',
    options: ['United Kingdom', 'France', 'Spain', 'Netherlands'],
    answerIdx: 1,
    explanation: 'France gifted it in 1886.'
  },
  {
    id: 'qotd-24',
    topic: 'Math',
    question: 'What is the median of {3, 8, 6, 5, 9}?',
    options: ['5', '6', '6.4', '8'],
    answerIdx: 1,
    explanation: 'Sorted: 3, 5, 6, 8, 9 — the middle value is 6.'
  }
];

/** Deterministic per-day pick so everyone gets the same question. */
export function getQuestionOfTheDay() {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  const dayOfYear = Math.floor((now - start) / 86400000);
  const idx = dayOfYear % QOTD_BANK.length;
  return { ...QOTD_BANK[idx], index: idx };
}

export function qotdCompletedToday(qotdState) {
  return qotdState?.date === new Date().toDateString();
}

// ---------------------------------------------------------------------------
// Unlockable pixel-art banner themes for the Stats header.
// ---------------------------------------------------------------------------
export const BANNER_THEMES = [
  {
    id: 'ember-hearth',
    name: 'Ember Hearth',
    tagline: 'Your cozy starting haven',
    unlockHint: 'Unlocked from the start',
    sky: ['#2a1420', '#4a1f22', '#7a2f1f'],
    accent: '#f29f2e',
    silhouette: '#160c10',
    stars: true,
    requires: null
  },
  {
    id: 'solar-citadel',
    name: 'Solar Citadel',
    tagline: 'Reach Bronze Ember or better',
    unlockHint: 'Reach Bronze Ember league',
    sky: ['#3b1d4e', '#8a3f6b', '#f2a65a'],
    accent: '#ffd166',
    silhouette: '#241130',
    stars: false,
    requires: { minTier: 1 }
  },
  {
    id: 'scholar-observatory',
    name: 'Scholar Observatory',
    tagline: 'Reach Silver Wing or better',
    unlockHint: 'Reach Silver Wing league',
    sky: ['#0b1b3a', '#1d3461', '#3e5c96'],
    accent: '#9fc5ff',
    silhouette: '#060d1f',
    stars: true,
    requires: { minTier: 2 }
  },
  {
    id: 'celestial-summit',
    name: 'Celestial Summit',
    tagline: 'Reach Sapphire Storm or ace 3 exams',
    unlockHint: 'Sapphire Storm league or 3 finished exams',
    sky: ['#12081f', '#2b1a4e', '#5e3a87'],
    accent: '#e0c3fc',
    silhouette: '#0a0514',
    stars: true,
    requires: { minTier: 4, examsAlt: 3 }
  }
];

export function isBannerThemeUnlocked(theme, state) {
  if (!theme.requires) return true;
  const tierIdx = Math.max(0, (computeLeagueInfo(state?.dragon?.xp || 0).rankIndex ?? 1) - 1);
  const examsDone = Array.isArray(state?.examHistory) ? state.examHistory.length : 0;
  const { minTier = 0, examsAlt = null } = theme.requires;
  if (tierIdx >= minTier) return true;
  if (examsAlt != null && examsDone >= examsAlt) return true;
  return false;
}

export function getUnlockedBannerThemes(state) {
  return BANNER_THEMES.filter(t => isBannerThemeUnlocked(t, state)).map(t => t.id);
}

// Daily leaderboard (same rivals as the League standings). Rival solve
// times are seeded by date+name so the board is stable all day and across
// reloads; correct = solved within 21s. `you` = { time, correct }.
const QOTD_RIVAL_NAMES = ['Lyra', 'Matteo', 'Sofia', 'Leo'];
function hashStr(s) {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i += 1) { h = Math.imul(h ^ s.charCodeAt(i), 0x01000193) >>> 0; }
  return h;
}
export function buildQotdBoard(dateStr, you) {
  const rivals = QOTD_RIVAL_NAMES.map((name) => {
    const time = +(6.5 + (hashStr(`${dateStr}:${name}`) % 180) / 10).toFixed(1);
    return { name, time, correct: time <= 21, isSelf: false };
  });
  return [...rivals, { name: 'You', time: you.time, correct: you.correct, isSelf: true }]
    .sort((a, b) => (Number(b.correct) - Number(a.correct)) || (a.time - b.time))
    .map((row, i) => ({ ...row, rank: i + 1 }));
}