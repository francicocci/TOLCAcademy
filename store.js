const STORAGE_KEY = 'scholaris_prep_state_v1';

export const DRAGON_STAGES = [
  { minLevel: 1, id: 'egg', name: 'Ember Egg', title: 'Dormant Spark' },
  { minLevel: 3, id: 'hatchling', name: 'Spark Hatchling', title: 'Curious Scholar' },
  { minLevel: 6, id: 'wyvern', name: 'Sky Wyvern', title: 'Adept Tactician' },
  { minLevel: 10, id: 'drake', name: 'Astral Drake', title: 'Exam Vanguard' },
  { minLevel: 15, id: 'sovereign', name: 'Elder Sovereign', title: 'Grandmaster Dragon' }
];

export const DRAGON_ELEMENTS = [
  { id: 'pyro', name: 'Pyro (Solar Flame)', primary: '#f97316', secondary: '#fbbf24', glow: 'rgba(249, 115, 22, 0.35)' },
  { id: 'aero', name: 'Aero (Storm Wind)', primary: '#06b6d4', secondary: '#38bdf8', glow: 'rgba(6, 182, 212, 0.35)' },
  { id: 'crystal', name: 'Crystal (Verdant Quartz)', primary: '#10b981', secondary: '#6ee7b7', glow: 'rgba(16, 185, 129, 0.35)' },
  { id: 'void', name: 'Astral (Nebula Violet)', primary: '#8b5cf6', secondary: '#c084fc', glow: 'rgba(139, 92, 246, 0.35)' }
];

export const BADGE_DEFS = [
  { id: 'first-step', title: 'First Spark', desc: 'Answer your first practice question correctly.' },
  { id: 'streak-5', title: 'Hot Streak (5)', desc: 'Reach 5 correct answers in a row.' },
  { id: 'mastery-1', title: 'Skill Master', desc: 'Reach Mastered status on any syllabus skill.' },
  { id: 'exam-finisher', title: 'Simulation Finisher', desc: 'Complete a timed practice exam simulation.' },
  { id: 'strategist', title: 'CISIA Strategist', desc: 'Finish a TOLC exam with ≥ 75% accuracy on attempted items.' },
  { id: 'dragon-bond', title: 'Dragon Keeper', desc: 'Raise your dragon bond to 90%+ and level 3+.' }
];

export function computeLevelInfo(xp) {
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
  const stage = [...DRAGON_STAGES].reverse().find(s => level >= s.minLevel) || DRAGON_STAGES[0];
  return { level, currentInLevel, nextStep: step, pct, stage };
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
      element: 'pyro',
      xp: 45,
      energy: 78,
      bond: 72,
      starberries: 3,
      essence: 2,
      streak: 0,
      bestStreak: 0,
      lastActionText: 'Ignis is ready to study TOLC & IB modules with you!'
    },
    mastery: {},
    examHistory: [],
    activeExam: null,
    customQuestions: [],
    badges: []
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw);
    const base = defaultState();
    return {
      ...base,
      ...parsed,
      dragon: { ...base.dragon, ...(parsed.dragon || {}) },
      mastery: parsed.mastery || {},
      examHistory: Array.isArray(parsed.examHistory) ? parsed.examHistory : [],
      customQuestions: Array.isArray(parsed.customQuestions) ? parsed.customQuestions : [],
      badges: Array.isArray(parsed.badges) ? parsed.badges : []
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

  recordPracticeAttempt({ skillId, questionId, isCorrect, usedHints = 0 }) {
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

    if (isCorrect) {
      const xpGain = Math.max(10, 25 - usedHints * 5) + Math.min(15, dragon.streak * 3);
      dragon.xp += xpGain;
      dragon.streak += 1;
      dragon.bestStreak = Math.max(dragon.bestStreak, dragon.streak);
      dragon.energy = Math.min(100, dragon.energy + 4);
      dragon.bond = Math.min(100, dragon.bond + 3);
      dragon.starberries += 1;
      if (dragon.streak % 3 === 0) dragon.essence += 1;
      dragon.lastActionText = `+${xpGain} XP! ${dragon.name} absorbed your focus (+1 Starberry).`;

      badges.add('first-step');
      if (dragon.streak >= 5) badges.add('streak-5');
      if (level === 'mastered') badges.add('mastery-1');
    } else {
      dragon.xp += 5; // effort XP
      dragon.streak = 0;
      dragon.energy = Math.max(15, dragon.energy - 3);
      dragon.lastActionText = `+5 Effort XP. Review the worked steps and try again!`;
    }

    const lvlInfo = computeLevelInfo(dragon.xp);
    if (lvlInfo.level >= 3 && dragon.bond >= 90) badges.add('dragon-bond');

    this.state = {
      ...this.state,
      mastery,
      dragon,
      badges: Array.from(badges)
    };
    this._commit();
  }

  careForDragon(action) {
    const dragon = { ...this.state.dragon };
    const badges = new Set(this.state.badges);
    if (action === 'feed') {
      if (dragon.starberries <= 0) return false;
      dragon.starberries -= 1;
      dragon.energy = Math.min(100, dragon.energy + 18);
      dragon.xp += 15;
      dragon.bond = Math.min(100, dragon.bond + 4);
      dragon.lastActionText = `${dragon.name} happily munched a Starberry! (+18% Energy, +15 XP)`;
    } else if (action === 'train') {
      if (dragon.essence <= 0) return false;
      dragon.essence -= 1;
      dragon.xp += 45;
      dragon.energy = Math.max(10, dragon.energy - 8);
      dragon.bond = Math.min(100, dragon.bond + 8);
      dragon.lastActionText = `Essence Focus Training complete! (+45 XP, +8% Bond)`;
    } else if (action === 'pet') {
      dragon.bond = Math.min(100, dragon.bond + 6);
      dragon.xp += 5;
      dragon.lastActionText = `${dragon.name} purrs warmly at your encouragement! (+6% Bond)`;
    }
    const lvlInfo = computeLevelInfo(dragon.xp);
    if (lvlInfo.level >= 3 && dragon.bond >= 90) badges.add('dragon-bond');
    this.state = { ...this.state, dragon, badges: Array.from(badges) };
    this._commit();
    return true;
  }

  updateDragonProfile({ name, element }) {
    this.state = {
      ...this.state,
      dragon: {
        ...this.state.dragon,
        ...(name ? { name: name.trim().slice(0, 18) || 'Ignis' } : {}),
        ...(element ? { element } : {})
      }
    };
    this._commit();
  }

  completeExam(summary) {
    const dragon = { ...this.state.dragon };
    const badges = new Set(this.state.badges);
    const xpGain = Math.max(20, Math.round(summary.correctCount * 20 + summary.totalQuestions * 3));
    dragon.xp += xpGain;
    dragon.starberries += Math.max(1, Math.floor(summary.correctCount / 2));
    dragon.essence += 1;
    dragon.lastActionText = `Completed ${summary.trackName} simulation! Earned +${xpGain} XP.`;

    badges.add('exam-finisher');
    if (summary.trackId.startsWith('tolc') && summary.attemptedAccuracy >= 0.75) {
      badges.add('strategist');
    }

    this.state = {
      ...this.state,
      dragon,
      badges: Array.from(badges),
      activeExam: null,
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

  resetDemoProgress() {
    this.state = defaultState();
    this._commit();
  }
}

export const store = new Store();
