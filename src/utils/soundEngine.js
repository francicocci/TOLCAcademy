const MUTE_KEY = 'prepdragon_sound_muted_v1';

export const SOUND_NAMES = [
  'tap',
  'select',
  'correct',
  'wrong',
  'complete',
  'reward',
  'levelUp',
  'buy',
  'dragonPet',
  'dragonEat',
  'dragonTrain',
  'dragonSleep',
  'dragonWake',
];

// C-major pentatonic climb for rewarding Duolingo-style answer streaks
const STREAK_SCALE = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];

const DRAGON_SFX = new Set(['dragonPet', 'dragonEat', 'dragonTrain', 'dragonSleep', 'dragonWake']);

let cachedCtx = null;
let cachedBus = null;
let noiseBuf = null;
let ctxFactory = null;
let muted = readMuted();
const muteListeners = new Set();

function readMuted() {
  try {
    return typeof localStorage !== 'undefined' && localStorage.getItem(MUTE_KEY) === '1';
  } catch {
    return false;
  }
}

export function isSoundMuted() {
  return muted;
}

export function setSoundMuted(next) {
  const val = Boolean(next);
  if (val === muted) return muted;
  muted = val;
  try {
    if (typeof localStorage !== 'undefined') localStorage.setItem(MUTE_KEY, val ? '1' : '0');
  } catch { /* private mode */ }
  muteListeners.forEach((fn) => fn(muted));
  return muted;
}

export function toggleSoundMuted() {
  return setSoundMuted(!muted);
}

export function subscribeSoundMuted(listener) {
  muteListeners.add(listener);
  return () => muteListeners.delete(listener);
}

/** Test hook for injecting a mock AudioContext in Node. */
export function setAudioContextFactory(fn) {
  ctxFactory = typeof fn === 'function' ? fn : null;
  cachedCtx = null;
  cachedBus = null;
  noiseBuf = null;
}

function defaultContext() {
  if (typeof window === 'undefined') return null;
  const Ctor = window.AudioContext || window.webkitAudioContext;
  return Ctor ? new Ctor() : null;
}

function getContextAndBus() {
  if (cachedCtx && cachedCtx.state === 'closed') {
    cachedCtx = null;
    cachedBus = null;
    noiseBuf = null;
  }
  if (!cachedCtx) {
    cachedCtx = ctxFactory ? ctxFactory() : defaultContext();
    if (!cachedCtx) return null;
    const master = cachedCtx.createGain();
    master.gain.setValueAtTime(0.9, cachedCtx.currentTime || 0);
    if (typeof cachedCtx.createDynamicsCompressor === 'function') {
      const comp = cachedCtx.createDynamicsCompressor();
      comp.threshold?.setValueAtTime(-16, cachedCtx.currentTime || 0);
      comp.knee?.setValueAtTime(18, cachedCtx.currentTime || 0);
      comp.ratio?.setValueAtTime(4, cachedCtx.currentTime || 0);
      comp.attack?.setValueAtTime(0.004, cachedCtx.currentTime || 0);
      comp.release?.setValueAtTime(0.12, cachedCtx.currentTime || 0);
      master.connect(comp);
      comp.connect(cachedCtx.destination);
    } else {
      master.connect(cachedCtx.destination);
    }
    cachedBus = master;
  }
  if (cachedCtx.state === 'suspended' && typeof cachedCtx.resume === 'function') {
    Promise.resolve(cachedCtx.resume()).catch(() => {});
  }
  return { ctx: cachedCtx, bus: cachedBus };
}

function cleanupOnEnd(source, nodes) {
  source.onended = () => {
    for (const node of nodes) {
      try { node.disconnect(); } catch { /* already disconnected */ }
    }
  };
}

function tone(ctx, bus, {
  freq = 440,
  endFreq = null,
  type = 'triangle',
  gain = 0.12,
  delay = 0,
  attack = 0.004,
  dur = 0.12,
  filterFreq = null,
  filterType = 'lowpass',
  detune = 0,
} = {}) {
  const now = (ctx.currentTime || 0) + delay;
  const peak = Math.max(0.0002, gain);
  const osc = ctx.createOscillator();
  const env = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(Math.max(40, freq), now);
  if (endFreq !== null && endFreq > 0) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + dur);
  }
  if (detune && osc.detune) osc.detune.setValueAtTime(detune, now);

  env.gain.setValueAtTime(0.0001, now);
  env.gain.exponentialRampToValueAtTime(peak, now + Math.max(0.002, attack));
  env.gain.exponentialRampToValueAtTime(0.0001, now + Math.max(attack + 0.01, dur));

  const nodes = [osc, env];
  if (filterFreq && typeof ctx.createBiquadFilter === 'function') {
    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(filterFreq, now);
    osc.connect(filter);
    filter.connect(env);
    nodes.push(filter);
  } else {
    osc.connect(env);
  }
  env.connect(bus);
  cleanupOnEnd(osc, nodes);
  osc.start(now);
  osc.stop(now + dur + 0.02);
}

function noiseBurst(ctx, bus, {
  delay = 0,
  dur = 0.14,
  gain = 0.08,
  startFreq = 700,
  endFreq = 2200,
  filterType = 'bandpass',
} = {}) {
  if (typeof ctx.createBuffer !== 'function' || typeof ctx.createBufferSource !== 'function') return;
  if (!noiseBuf) {
    const len = Math.floor((ctx.sampleRate || 44100) * 0.25);
    noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate || 44100);
    const data = noiseBuf.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = Math.random() * 2 - 1;
  }
  const now = (ctx.currentTime || 0) + delay;
  const src = ctx.createBufferSource();
  src.buffer = noiseBuf;
  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, now);
  env.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), now + 0.012);
  env.gain.exponentialRampToValueAtTime(0.0001, now + dur);

  const nodes = [src, env];
  if (typeof ctx.createBiquadFilter === 'function') {
    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(startFreq, now);
    filter.frequency.exponentialRampToValueAtTime(Math.max(80, endFreq), now + dur);
    if (filter.Q) filter.Q.setValueAtTime(1.8, now);
    src.connect(filter);
    filter.connect(env);
    nodes.push(filter);
  } else {
    src.connect(env);
  }
  env.connect(bus);
  cleanupOnEnd(src, nodes);
  src.start(now);
  src.stop(now + dur + 0.02);
}

function jitterCents(span = 18) {
  return (Math.random() * 2 - 1) * span;
}

function playSerious(ctx, bus, name) {
  if (DRAGON_SFX.has(name)) return;
  switch (name) {
    case 'tap':
    case 'select':
    case 'buy':
      tone(ctx, bus, { freq: 680, endFreq: 440, type: 'sine', gain: 0.036, attack: 0.002, dur: 0.032 });
      break;
    case 'correct':
      tone(ctx, bus, { freq: 523.25, type: 'sine', gain: 0.06, attack: 0.005, dur: 0.11, filterFreq: 1600 });
      tone(ctx, bus, { freq: 659.25, type: 'sine', gain: 0.052, delay: 0.075, attack: 0.005, dur: 0.16, filterFreq: 1600 });
      break;
    case 'wrong':
      tone(ctx, bus, { freq: 246.94, endFreq: 220, type: 'triangle', gain: 0.052, attack: 0.005, dur: 0.14, filterFreq: 700 });
      break;
    case 'complete':
    case 'reward':
    case 'levelUp':
      tone(ctx, bus, { freq: 440, type: 'sine', gain: 0.06, attack: 0.006, dur: 0.13, filterFreq: 1500 });
      tone(ctx, bus, { freq: 587.33, type: 'sine', gain: 0.055, delay: 0.09, attack: 0.006, dur: 0.24, filterFreq: 1500 });
      break;
    default:
      break;
  }
}

function playDragon(ctx, bus, name, opts) {
  const streak = Math.max(1, Number(opts.streak) || 1);
  const isVolt = opts.species === 'volt';
  switch (name) {
    case 'tap':
      tone(ctx, bus, {
        freq: 410,
        endFreq: 270,
        type: 'triangle',
        gain: 0.105,
        attack: 0.003,
        dur: 0.036,
        filterFreq: 1900,
        detune: jitterCents(16),
      });
      break;
    case 'select':
      tone(ctx, bus, {
        freq: 510,
        endFreq: 660,
        type: 'sine',
        gain: 0.1,
        attack: 0.003,
        dur: 0.044,
        detune: jitterCents(14),
      });
      break;
    case 'correct': {
      const root = STREAK_SCALE[Math.min(streak - 1, STREAK_SCALE.length - 1)];
      const top = root * 1.25; // warm major third
      tone(ctx, bus, { freq: root, type: 'triangle', gain: 0.15, attack: 0.004, dur: 0.16, filterFreq: 3200 });
      tone(ctx, bus, { freq: top, type: 'triangle', gain: 0.13, delay: 0.075, attack: 0.004, dur: 0.28, filterFreq: 3800 });
      tone(ctx, bus, { freq: top * 2, type: 'sine', gain: 0.045, delay: 0.075, attack: 0.006, dur: 0.22 });
      break;
    }
    case 'wrong':
      // Encouraging soft wooden dip (never harsh or punishing)
      tone(ctx, bus, { freq: 329.63, endFreq: 293.66, type: 'triangle', gain: 0.125, attack: 0.005, dur: 0.13, filterFreq: 920 });
      tone(ctx, bus, { freq: 261.63, endFreq: 233.08, type: 'triangle', gain: 0.11, delay: 0.09, attack: 0.005, dur: 0.19, filterFreq: 800 });
      break;
    case 'complete': {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((f, i) => {
        const last = i === notes.length - 1;
        tone(ctx, bus, {
          freq: f,
          type: 'triangle',
          gain: last ? 0.14 : 0.15 - i * 0.008,
          delay: i * 0.085,
          attack: 0.005,
          dur: last ? 0.42 : 0.18,
          filterFreq: 3600,
        });
        if (last) tone(ctx, bus, { freq: f * 2, type: 'sine', gain: 0.04, delay: i * 0.085, dur: 0.3 });
      });
      break;
    }
    case 'reward':
    case 'levelUp': {
      const notes = [783.99, 987.77, 1174.66, 1567.98];
      notes.forEach((f, i) => {
        const last = i === notes.length - 1;
        tone(ctx, bus, {
          freq: f,
          type: 'triangle',
          gain: last ? 0.15 : 0.14,
          delay: i * 0.075,
          attack: 0.004,
          dur: last ? 0.46 : 0.16,
          filterFreq: 4200,
        });
        tone(ctx, bus, { freq: f * 1.5, type: 'sine', gain: 0.035, delay: i * 0.075, dur: 0.18 });
      });
      break;
    }
    case 'buy':
      tone(ctx, bus, { freq: 987.77, type: 'sine', gain: 0.115, attack: 0.003, dur: 0.11 });
      tone(ctx, bus, { freq: 1318.51, type: 'sine', gain: 0.125, delay: 0.055, attack: 0.003, dur: 0.22 });
      break;
    case 'dragonPet':
      if (isVolt) {
        tone(ctx, bus, { freq: 880, endFreq: 1320, type: 'sine', gain: 0.1, attack: 0.004, dur: 0.09 });
        tone(ctx, bus, { freq: 1174.66, endFreq: 1567.98, type: 'triangle', gain: 0.095, delay: 0.075, attack: 0.004, dur: 0.15, filterFreq: 3400 });
      } else {
        tone(ctx, bus, { freq: 520, endFreq: 780, type: 'triangle', gain: 0.125, attack: 0.008, dur: 0.13, filterFreq: 2200 });
        tone(ctx, bus, { freq: 698.46, endFreq: 932.33, type: 'sine', gain: 0.1, delay: 0.095, attack: 0.008, dur: 0.17 });
      }
      break;
    case 'dragonEat':
      tone(ctx, bus, { freq: 290, endFreq: 180, type: 'triangle', gain: 0.12, attack: 0.003, dur: 0.07, filterFreq: 900 });
      tone(ctx, bus, { freq: 320, endFreq: 195, type: 'triangle', gain: 0.12, delay: 0.085, attack: 0.003, dur: 0.075, filterFreq: 980 });
      tone(ctx, bus, { freq: 783.99, endFreq: 987.77, type: 'sine', gain: 0.085, delay: 0.17, attack: 0.005, dur: 0.15 });
      break;
    case 'dragonTrain':
      if (isVolt) {
        tone(ctx, bus, { freq: 620, endFreq: 1680, type: 'sawtooth', gain: 0.065, attack: 0.004, dur: 0.14, filterFreq: 2400 });
        tone(ctx, bus, { freq: 1174.66, type: 'sine', gain: 0.1, delay: 0.11, attack: 0.003, dur: 0.18 });
      } else {
        noiseBurst(ctx, bus, { dur: 0.18, gain: 0.085, startFreq: 480, endFreq: 1850 });
        tone(ctx, bus, { freq: 523.25, endFreq: 783.99, type: 'triangle', gain: 0.1, delay: 0.09, attack: 0.006, dur: 0.18, filterFreq: 2600 });
      }
      break;
    case 'dragonSleep':
      tone(ctx, bus, { freq: 392.0, endFreq: 293.66, type: 'sine', gain: 0.1, attack: 0.015, dur: 0.28 });
      break;
    case 'dragonWake':
      tone(ctx, bus, { freq: 587.33, type: 'sine', gain: 0.095, attack: 0.006, dur: 0.1 });
      tone(ctx, bus, { freq: 783.99, type: 'sine', gain: 0.1, delay: 0.075, attack: 0.006, dur: 0.11 });
      tone(ctx, bus, { freq: 987.77, type: 'sine', gain: 0.095, delay: 0.15, attack: 0.006, dur: 0.2 });
      break;
    default:
      break;
  }
}

export function playSfx(name, opts = {}) {
  if (muted) return false;
  if (typeof document !== 'undefined' && document.hidden) return false;
  const mode = opts.mode
    || (typeof document !== 'undefined' ? document.body?.dataset?.mode : 'gamified')
    || 'gamified';
  if (mode === 'serious' && DRAGON_SFX.has(name)) return false;
  const res = getContextAndBus();
  if (!res) return false;
  const { ctx, bus } = res;
  if (mode === 'serious') playSerious(ctx, bus, name);
  else playDragon(ctx, bus, name, opts);
  return true;
}

/** Single delegated listener so buttons across the app give subtle tactile feedback. */
export function attachButtonSounds() {
  if (typeof document === 'undefined') return () => {};
  const onClick = (e) => {
    const el = e.target?.closest?.('button:not(:disabled), [role="tab"], summary');
    if (!el) return;
    if (el.getAttribute('aria-disabled') === 'true') return;
    if (el.closest('[data-sfx]')) return;
    playSfx('tap');
  };
  document.addEventListener('click', onClick, true);
  return () => document.removeEventListener('click', onClick, true);
}
