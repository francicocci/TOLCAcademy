import assert from 'node:assert/strict';
import {
  SOUND_NAMES,
  isSoundMuted,
  playSfx,
  setAudioContextFactory,
  setSoundMuted,
  subscribeSoundMuted,
  toggleSoundMuted,
} from '../src/utils/soundEngine.js';

function createMockAudioContext() {
  const oscs = [];
  const gains = [];
  const buffers = [];
  const makeParam = (initial = 0) => {
    const events = [];
    return {
      value: initial,
      events,
      setValueAtTime(v, t) { this.value = v; events.push({ op: 'set', v, t }); },
      exponentialRampToValueAtTime(v, t) { this.value = v; events.push({ op: 'exp', v, t }); },
      linearRampToValueAtTime(v, t) { this.value = v; events.push({ op: 'lin', v, t }); },
    };
  };
  const makeNode = () => ({ connected: false, connect() { this.connected = true; }, disconnect() { this.connected = false; } });
  const ctx = {
    currentTime: 0,
    sampleRate: 44100,
    state: 'running',
    destination: makeNode(),
    oscs,
    gains,
    buffers,
    resume() { this.state = 'running'; return Promise.resolve(); },
    createGain() {
      const node = { ...makeNode(), gain: makeParam(1) };
      gains.push(node);
      return node;
    },
    createOscillator() {
      const osc = {
        ...makeNode(),
        type: 'sine',
        frequency: makeParam(440),
        detune: makeParam(0),
        onended: null,
        start() {},
        stop() {},
      };
      oscs.push(osc);
      return osc;
    },
    createBiquadFilter() {
      return { ...makeNode(), type: 'lowpass', frequency: makeParam(1000), Q: makeParam(1) };
    },
    createBuffer(channels, length) {
      return { getChannelData: () => new Float32Array(length) };
    },
    createBufferSource() {
      const src = { ...makeNode(), buffer: null, onended: null, start() {}, stop() {} };
      buffers.push(src);
      return src;
    },
    createDynamicsCompressor() {
      return {
        ...makeNode(),
        threshold: makeParam(-24),
        knee: makeParam(30),
        ratio: makeParam(12),
        attack: makeParam(0.003),
        release: makeParam(0.25),
      };
    },
  };
  return ctx;
}

// 1. Safe no-op in Node with no AudioContext
setSoundMuted(false);
setAudioContextFactory(null);
for (const name of SOUND_NAMES) {
  assert.equal(playSfx(name, { mode: 'gamified' }), false);
  assert.equal(playSfx(name, { mode: 'serious' }), false);
}

// 2. Mute state + subscription
const seen = [];
const unsub = subscribeSoundMuted((v) => seen.push(v));
assert.equal(isSoundMuted(), false);
assert.equal(toggleSoundMuted(), true);
assert.equal(isSoundMuted(), true);
assert.equal(setSoundMuted(false), false);
assert.deepEqual(seen, [true, false]);
unsub();

// 3. Mock AudioContext verification
const mock = createMockAudioContext();
setAudioContextFactory(() => mock);

// 3a. Correct chime scales upward with streak
const peakFreq = () => Math.max(...mock.oscs.map((o) => o.frequency.events[0]?.v || 0));
mock.oscs.length = 0;
assert.equal(playSfx('correct', { mode: 'gamified', streak: 1 }), true);
const f1 = peakFreq();
mock.oscs.length = 0;
playSfx('correct', { mode: 'gamified', streak: 3 });
const f3 = peakFreq();
mock.oscs.length = 0;
playSfx('correct', { mode: 'gamified', streak: 6 });
const f6 = peakFreq();
assert.ok(f1 < f3 && f3 < f6, `Expected streak pitch climb (${f1} < ${f3} < ${f6})`);

// 3b. Serious Mode: softer gains (<= 0.08) and dragon SFX strictly silent
const dragonNames = ['dragonPet', 'dragonEat', 'dragonTrain', 'dragonSleep', 'dragonWake'];
for (const name of dragonNames) {
  mock.oscs.length = 0;
  mock.buffers.length = 0;
  assert.equal(playSfx(name, { mode: 'serious' }), false);
  assert.equal(mock.oscs.length, 0, `${name} must not spawn oscillators in serious mode`);
  assert.equal(mock.buffers.length, 0, `${name} must not spawn noise buffers in serious mode`);
}

for (const name of SOUND_NAMES.filter((n) => !dragonNames.includes(n))) {
  mock.oscs.length = 0;
  mock.gains.length = 0;
  assert.equal(playSfx(name, { mode: 'serious' }), true);
  assert.ok(mock.oscs.length > 0, `${name} should play softly in serious mode`);
  const maxPeak = Math.max(
    ...mock.gains.flatMap((g) => g.gain.events.filter((e) => e.op === 'exp').map((e) => e.v)),
  );
  assert.ok(maxPeak <= 0.08, `${name} serious gain ${maxPeak} exceeds 0.08 ceiling`);
}

// 3c. Muted state spawns zero oscillators for every sound
setSoundMuted(true);
mock.oscs.length = 0;
mock.buffers.length = 0;
for (const name of SOUND_NAMES) {
  assert.equal(playSfx(name, { mode: 'gamified', streak: 4 }), false);
}
assert.equal(mock.oscs.length, 0, 'Muted mode must spawn 0 oscillators');
assert.equal(mock.buffers.length, 0, 'Muted mode must spawn 0 noise buffers');

// 3d. Envelope hygiene: zero exponential ramps to 0
setSoundMuted(false);
mock.gains.length = 0;
for (const name of SOUND_NAMES) {
  playSfx(name, { mode: 'gamified', species: 'ember' });
  playSfx(name, { mode: 'gamified', species: 'volt' });
}
const zeroExp = mock.gains.flatMap((g) => g.gain.events.filter((e) => e.op === 'exp' && e.v <= 0));
assert.equal(zeroExp.length, 0, 'Exponential ramps must never target <= 0');

console.log('SOUND OK');
