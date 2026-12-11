// Option-shuffle regression check: deterministic per question id, correct
// position de-biased across the bank, permutation integrity preserved.
import { QUESTION_BANK } from '../src/data/questions.js';
import { QOTD_BANK } from '../src/data/qotd.js';
import { shuffleOptions } from '../src/utils/shuffleOptions.js';

const dist = [0, 0, 0, 0, 0, 0];
for (const q of QUESTION_BANK) {
  const s = shuffleOptions(q.options, q.correctIndex, q.id);
  // permutation integrity
  const sorted = (a) => [...a].sort().join('|');
  if (sorted(s.options) !== sorted(q.options)) throw new Error(`not a permutation: ${q.id}`);
  if (s.options[s.correctIndex] !== q.options[q.correctIndex]) throw new Error(`correct option lost: ${q.id}`);
  // determinism
  const again = shuffleOptions(q.options, q.correctIndex, q.id);
  if (again.correctIndex !== s.correctIndex || again.options.join('|') !== s.options.join('|')) throw new Error(`non-deterministic: ${q.id}`);
  dist[s.correctIndex] = (dist[s.correctIndex] || 0) + 1;
}
const total = QUESTION_BANK.length;
const maxShare = Math.max(...dist.slice(0, 4)) / total;
console.log('bank correct-position distribution after shuffle:', dist.slice(0, 4).join(' / '), '| max share:', maxShare.toFixed(2));
if (maxShare > 0.45) throw new Error('still position-biased');

const qdist = [0, 0, 0, 0];
for (const q of QOTD_BANK) {
  const s = shuffleOptions(q.options.map(String), q.answerIdx, `qotd:${q.id || q.question}`);
  if (s.options[s.correctIndex] !== String(q.options[q.answerIdx])) throw new Error(`qotd correct lost: ${q.id}`);
  qdist[s.correctIndex]++;
}
console.log('qotd correct-position distribution after shuffle:', qdist.join(' / '));
console.log('SHUFFLE OK');
