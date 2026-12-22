import assert from 'node:assert/strict';
import fs from 'node:fs';
import { EXAM_TRACKS } from '../src/data/curriculum.js';
import { QUESTION_BANK } from '../src/data/questions.js';
import { SAT_QUESTION_BANK } from '../src/data/satBank.js';
import { renderRichText } from '../src/utils/mathRender.js';

const ALL_QUESTIONS = [...QUESTION_BANK, ...SAT_QUESTION_BANK];

const validDifficulties = new Set(['Easy', 'Medium', 'Hard']);
const tracksById = new Map(EXAM_TRACKS.map((t) => [t.id, t]));
const skillMap = new Map();
const sectionSkills = new Map();
const sectionQuestions = new Map();
const skillQuestions = new Map();
const trackCounts = new Map();

for (const track of EXAM_TRACKS) {
  trackCounts.set(track.id, 0);
  for (const sec of track.examSections) {
    sectionSkills.set(`${track.id}:${sec.id}`, 0);
    sectionQuestions.set(`${track.id}:${sec.id}`, 0);
  }
  for (const mod of track.modules) {
    for (const sk of mod.skills) {
      assert.ok(!skillMap.has(sk.id), `Duplicate skillId: ${sk.id}`);
      skillMap.set(sk.id, { trackId: track.id, moduleId: mod.id, sectionId: sk.sectionId });
      skillQuestions.set(sk.id, 0);
      const secKey = `${track.id}:${sk.sectionId}`;
      assert.ok(sectionSkills.has(secKey), `Skill ${sk.id} references unknown section ${secKey}`);
      sectionSkills.set(secKey, sectionSkills.get(secKey) + 1);
    }
  }
}

const seenIds = new Set();
const countUnescapedDollars = (str) => (String(str).match(/\$/g) || []).length;

for (const q of ALL_QUESTIONS) {
  assert.ok(q.id && !seenIds.has(q.id), `Duplicate or empty question id: ${q.id}`);
  seenIds.add(q.id);

  assert.ok(tracksById.has(q.trackId), `${q.id}: unknown trackId ${q.trackId}`);
  const sk = skillMap.get(q.skillId);
  assert.ok(sk, `${q.id}: orphaned skillId ${q.skillId}`);
  assert.equal(q.trackId, sk.trackId, `${q.id}: trackId mismatch`);
  assert.equal(q.moduleId, sk.moduleId, `${q.id}: moduleId mismatch (${q.moduleId} !== ${sk.moduleId})`);
  assert.equal(q.sectionId, sk.sectionId, `${q.id}: sectionId mismatch (${q.sectionId} !== ${sk.sectionId})`);

  assert.ok(validDifficulties.has(q.difficulty), `${q.id}: invalid difficulty ${q.difficulty}`);
  assert.ok(typeof q.prompt === 'string' && q.prompt.trim().length > 0, `${q.id}: empty prompt`);
  const isSpr = q.type === 'spr';
  if (isSpr) {
    assert.ok(Array.isArray(q.answers) && q.answers.length > 0 && q.answers.every((a) => String(a).trim().length > 0), `${q.id}: SPR must have non-empty answers array`);
  } else {
    assert.ok(Array.isArray(q.options) && q.options.length === 4, `${q.id}: must have 4 options`);
    const uniqueOpts = new Set(q.options.map((o) => String(o).trim()));
    assert.equal(uniqueOpts.size, 4, `${q.id}: options must be 4 unique strings`);
    assert.ok(Number.isInteger(q.correctIndex) && q.correctIndex >= 0 && q.correctIndex <= 3, `${q.id}: invalid correctIndex`);
  }
  assert.ok(Array.isArray(q.hints) && q.hints.length > 0 && q.hints[0].trim().length > 0, `${q.id}: missing hints`);
  assert.ok(typeof q.explanation === 'string' && q.explanation.trim().length > 0, `${q.id}: missing explanation`);

  const checkFields = [['prompt', q.prompt], ['explanation', q.explanation]];
  if (!isSpr) checkFields.push(...q.options.map((o, i) => [`option[${i}]`, o]));
  for (const [label, field] of checkFields) {
    assert.equal(countUnescapedDollars(field) % 2, 0, `${q.id} ${label}: unbalanced $ delimiter`);
    const rendered = renderRichText(field);
    assert.ok(rendered.length > 0, `${q.id} ${label}: renderRichText returned empty`);
  }

  trackCounts.set(q.trackId, trackCounts.get(q.trackId) + 1);
  skillQuestions.set(q.skillId, skillQuestions.get(q.skillId) + 1);
  const secKey = `${q.trackId}:${q.sectionId}`;
  sectionQuestions.set(secKey, sectionQuestions.get(secKey) + 1);
}

for (const [secKey, skCount] of sectionSkills) {
  assert.ok(skCount >= 1, `Section ${secKey} has no skills`);
  const qCount = sectionQuestions.get(secKey);
  assert.ok(qCount >= 4, `Section ${secKey} has only ${qCount} questions (need >= 4)`);
}
for (const [skId, qCount] of skillQuestions) {
  assert.ok(qCount >= 3, `Skill ${skId} has only ${qCount} questions (need >= 3)`);
}

// Verify LandingPage TRACK_COUNTS matches QUESTION_BANK exactly
const landing = fs.readFileSync(new URL('../src/pages/LandingPage.jsx', import.meta.url), 'utf8');
const match = landing.match(/const TRACK_COUNTS = (\{[^}]+\});/);
assert.ok(match, 'LandingPage.jsx must define TRACK_COUNTS');
const landingCounts = JSON.parse(match[1].replace(/'/g, '"'));
for (const [trackId, actual] of trackCounts) {
  assert.equal(landingCounts[trackId], actual, `LandingPage TRACK_COUNTS[${trackId}] = ${landingCounts[trackId]}, expected ${actual}`);
}

console.log('QUESTION BANK OK:', JSON.stringify(Object.fromEntries(trackCounts)), `| core=${QUESTION_BANK.length} | sat=${SAT_QUESTION_BANK.length} | total=${ALL_QUESTIONS.length}`);
