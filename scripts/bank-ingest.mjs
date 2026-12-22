#!/usr/bin/env node
/**
 * Zero-token local CLI for PrepDragon question-bank ingestion:
 *   node scripts/bank-ingest.mjs slice <input.txt> [--chunk 25] [--out <dir>]
 *   node scripts/bank-ingest.mjs validate <pack.json>
 *   node scripts/bank-ingest.mjs merge <pack.json> [--write]
 */
import fs from 'node:fs';
import path from 'node:path';
import { EXAM_TRACKS } from '../src/data/curriculum.js';
import { QUESTION_BANK } from '../src/data/questions.js';
import { renderRichText } from '../src/utils/mathRender.js';

const ROOT = path.resolve(new URL('..', import.meta.url).pathname);
const QUESTIONS_PATH = path.join(ROOT, 'src/data/questions.js');
const LANDING_PATH = path.join(ROOT, 'src/pages/LandingPage.jsx');
const VALID_DIFF = new Set(['Easy', 'Medium', 'Hard']);
const VISUAL_RE = /\b(figure|diagram|graph|shown|table|shaded|below|above|chart|sketch|plot)\b|\ufffd/i;
const QUESTION_START_RE = /^\s*(?:Q(?:uestion)?\s*)?(\d{1,3})[.)]\s+/;

function parseArgs(argv) {
  const pos = [];
  const flags = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const k = a.slice(2);
      const next = argv[i + 1];
      if (next !== undefined && !next.startsWith('--')) {
        flags[k] = next;
        i++;
      } else {
        flags[k] = true;
      }
    } else {
      pos.push(a);
    }
  }
  return { pos, flags };
}

function normPrompt(s) {
  return String(s || '').toLowerCase().replace(/\s+/g, ' ').replace(/[^a-z0-9]/g, '');
}

function buildCurriculumIndex() {
  const tracks = new Map(EXAM_TRACKS.map((t) => [t.id, t]));
  const skills = new Map();
  for (const t of EXAM_TRACKS) {
    for (const m of t.modules) {
      for (const s of m.skills) {
        skills.set(s.id, { trackId: t.id, moduleId: m.id, sectionId: s.sectionId });
      }
    }
  }
  return { tracks, skills };
}

function stripRepeatedLines(raw) {
  const lines = raw.replace(/\r\n/g, '\n').split('\n');
  const freq = new Map();
  for (const l of lines) {
    const t = l.trim();
    if (t.length > 0 && t.length <= 100) freq.set(t, (freq.get(t) || 0) + 1);
  }
  return lines
    .filter((l) => {
      const t = l.trim();
      if (!t) return true;
      if (/^(page\s*)?\d+(\s*(of|\/)\s*\d+)?$/i.test(t)) return false;
      if ((freq.get(t) || 0) >= 4 && !QUESTION_START_RE.test(l) && !/^[A-E][.)]\s+/.test(t)) return false;
      return true;
    })
    .join('\n');
}

function cmdSlice(inputPath, flags) {
  if (!inputPath || !fs.existsSync(inputPath)) {
    console.error(`ERR: missing input file: ${inputPath || '(none)'}`);
    process.exit(1);
  }
  const chunkSize = Math.max(1, parseInt(flags.chunk || '25', 10) || 25);
  const outDir = path.resolve(flags.out || path.join(ROOT, 'docs/question-banks/_chunks'));
  fs.mkdirSync(outDir, { recursive: true });

  const cleaned = stripRepeatedLines(fs.readFileSync(inputPath, 'utf8'));
  const lines = cleaned.split('\n');
  const blocks = [];
  let cur = null;

  for (const line of lines) {
    const m = line.match(QUESTION_START_RE);
    if (m) {
      if (cur) blocks.push(cur);
      cur = { num: m[1], lines: [line.trimEnd()] };
    } else if (cur) {
      cur.lines.push(line.trimEnd());
    }
  }
  if (cur) blocks.push(cur);

  const items = blocks.map((b) => {
    const text = b.lines.join('\n').replace(/\n{3,}/g, '\n\n').trim();
    const flagReason = VISUAL_RE.test(text)
      ? (text.includes('\ufffd') ? 'garbled-glyph' : 'visual-ref')
      : null;
    return { num: b.num, text, flagReason };
  });

  const flagged = [];
  let chunkCount = 0;
  for (let i = 0; i < items.length; i += chunkSize) {
    chunkCount++;
    const slice = items.slice(i, i + chunkSize);
    const chunkName = `chunk-${String(chunkCount).padStart(2, '0')}.txt`;
    fs.writeFileSync(path.join(outDir, chunkName), `${slice.map((x) => x.text).join('\n\n---\n\n')}\n`);
    for (const x of slice) {
      if (x.flagReason) flagged.push({ num: x.num, chunk: chunkName, reason: x.flagReason });
    }
  }
  fs.writeFileSync(path.join(outDir, 'flagged.json'), `${JSON.stringify(flagged, null, 2)}\n`);
  console.log(`SLICED: ${items.length} items -> ${chunkCount} chunks (${flagged.length} flagged for visual check)`);
}

function validatePack(packPath) {
  if (!packPath || !fs.existsSync(packPath)) {
    return { items: [], errors: [`file: not found (${packPath || 'none'})`], dupes: 0 };
  }
  let items;
  try {
    items = JSON.parse(fs.readFileSync(packPath, 'utf8'));
  } catch (err) {
    return { items: [], errors: [`file: invalid JSON (${err.message})`], dupes: 0 };
  }
  if (!Array.isArray(items)) {
    return { items: [], errors: ['file: root must be a JSON array'], dupes: 0 };
  }

  const { tracks, skills } = buildCurriculumIndex();
  const existingIds = new Set(QUESTION_BANK.map((q) => q.id));
  const existingPrompts = new Set(QUESTION_BANK.map((q) => normPrompt(q.prompt)));
  const seenIds = new Set();
  const seenPrompts = new Set();
  const errors = [];
  let dupes = 0;

  for (let i = 0; i < items.length; i++) {
    const q = items[i];
    const id = q?.id || `index[${i}]`;
    const err = (msg) => errors.push(`${id}: ${msg}`);

    if (!q || typeof q !== 'object') { err('entry must be an object'); continue; }
    if (!q.id || typeof q.id !== 'string') err('missing string id');
    else if (existingIds.has(q.id) || seenIds.has(q.id)) { err('duplicate id'); dupes++; }
    else seenIds.add(q.id);

    if (!tracks.has(q.trackId)) err(`unknown trackId ${q.trackId}`);
    const sk = skills.get(q.skillId);
    if (!sk) err(`orphaned skillId ${q.skillId}`);
    else {
      if (q.trackId !== sk.trackId) err(`trackId mismatch (${q.trackId} != ${sk.trackId})`);
      if (q.moduleId !== sk.moduleId) err(`moduleId mismatch (${q.moduleId} != ${sk.moduleId})`);
      if (q.sectionId !== sk.sectionId) err(`sectionId mismatch (${q.sectionId} != ${sk.sectionId})`);
    }

    if (!VALID_DIFF.has(q.difficulty)) err(`invalid difficulty ${q.difficulty}`);
    if (typeof q.prompt !== 'string' || !q.prompt.trim()) err('empty prompt');
    else {
      const np = normPrompt(q.prompt);
      if (existingPrompts.has(np) || seenPrompts.has(np)) { err('duplicate prompt'); dupes++; }
      else seenPrompts.add(np);
    }

    const isSpr = q.type === 'spr';
    if (isSpr) {
      if (!Array.isArray(q.answers) || !q.answers.length || !q.answers.every((a) => String(a || '').trim())) err('SPR missing valid answers array');
    } else {
      if (!Array.isArray(q.options) || q.options.length !== 4) err('options must have length 4');
      else if (new Set(q.options.map((o) => String(o).trim())).size !== 4) err('options must be 4 unique strings');
      if (!Number.isInteger(q.correctIndex) || q.correctIndex < 0 || q.correctIndex > 3) err('correctIndex must be 0..3');
    }
    if (!Array.isArray(q.hints) || !q.hints.length || !String(q.hints[0] || '').trim()) err('missing hints[0]');
    if (typeof q.explanation !== 'string' || !q.explanation.trim()) err('missing explanation');

    const fields = [['prompt', q.prompt], ['explanation', q.explanation]];
    if (!isSpr && Array.isArray(q.options)) q.options.forEach((o, oi) => fields.push([`option[${oi}]`, o]));
    for (const [label, val] of fields) {
      const s = String(val || '');
      if ((s.match(/\$/g) || []).length % 2 !== 0) err(`${label} has unbalanced $`);
      else if (s && !renderRichText(s)) err(`${label} failed renderRichText`);
    }
  }
  return { items, errors, dupes };
}

function cmdValidate(packPath) {
  const { items, errors } = validatePack(packPath);
  if (errors.length) {
    console.error(errors.join('\n'));
    process.exit(1);
  }
  console.log(`VALID: ${items.length} items (0 errors, 0 dupes)`);
}

function formatEntry(q) {
  const qStr = (v) => JSON.stringify(v);
  const answerLine = q.type === 'spr'
    ? `    type: 'spr', answers: ${JSON.stringify(q.answers)},`
    : `    options: ${JSON.stringify(q.options)}, correctIndex: ${q.correctIndex},`;
  return [
    '  {',
    `    id: ${qStr(q.id)}, trackId: ${qStr(q.trackId)}, moduleId: ${qStr(q.moduleId)}, skillId: ${qStr(q.skillId)}, sectionId: ${qStr(q.sectionId)},`,
    `    difficulty: ${qStr(q.difficulty)}, estSeconds: ${Number.isFinite(q.estSeconds) ? q.estSeconds : 95},`,
    `    prompt: ${qStr(q.prompt)},`,
    answerLine,
    `    hints: ${JSON.stringify(q.hints)},`,
    `    explanation: ${qStr(q.explanation)}`,
    '  },',
  ].join('\n');
}

function cmdMerge(packPath, flags) {
  const { items, errors } = validatePack(packPath);
  if (errors.length) {
    console.error(errors.join('\n'));
    process.exit(1);
  }
  if (!flags.write) {
    console.log(`DRY-RUN VALID: ${items.length} items ready (pass --write to append to questions.js)`);
    return;
  }
  const src = fs.readFileSync(QUESTIONS_PATH, 'utf8');
  const marker = '\n];\n\nexport function getQuestionsForSkill';
  const idx = src.indexOf(marker);
  if (idx === -1) {
    console.error('ERR: could not locate end of QUESTION_BANK in src/data/questions.js');
    process.exit(1);
  }
  const block = items.map(formatEntry).join('\n');
  fs.writeFileSync(QUESTIONS_PATH, `${src.slice(0, idx)}\n${block}${src.slice(idx)}`);

  // Update TRACK_COUNTS in LandingPage.jsx
  const counts = {};
  for (const t of EXAM_TRACKS) counts[t.id] = 0;
  for (const q of [...QUESTION_BANK, ...items]) counts[q.trackId] = (counts[q.trackId] || 0) + 1;
  const landing = fs.readFileSync(LANDING_PATH, 'utf8');
  const nextObj = `{ ${Object.entries(counts).map(([k, v]) => `'${k}': ${v}`).join(', ')} }`;
  const nextLanding = landing.replace(/const TRACK_COUNTS = \{[^}]+\};/, `const TRACK_COUNTS = ${nextObj};`);
  fs.writeFileSync(LANDING_PATH, nextLanding);
  console.log(`MERGED: ${items.length} items into questions.js | counts=${JSON.stringify(counts)}`);
}

const { pos, flags } = parseArgs(process.argv.slice(2));
const [cmd, target] = pos;
if (cmd === 'slice') cmdSlice(target, flags);
else if (cmd === 'validate') cmdValidate(target);
else if (cmd === 'merge') cmdMerge(target, flags);
else {
  console.error('Usage: node scripts/bank-ingest.mjs <slice|validate|merge> <path> [--chunk 25] [--out <dir>] [--write]');
  process.exit(1);
}
