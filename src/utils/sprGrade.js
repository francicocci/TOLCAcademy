/**
 * Pure grader for Student-Produced Response (SPR / free-response numeric) questions.
 * Accepts integers, decimals, leading-dot decimals, fractions, commas, and Unicode minus.
 * Never uses eval / new Function.
 */
export function parseSprNumber(raw) {
  if (raw === null || raw === undefined) return null;
  const s = String(raw)
    .trim()
    .replace(/\u2212/g, '-')
    .replace(/,/g, '')
    .replace(/\s+/g, '');
  if (!s) return null;

  if (s.includes('/')) {
    const parts = s.split('/');
    if (parts.length !== 2) return null;
    const [numStr, denStr] = parts;
    if (!/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(numStr) || !/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(denStr)) return null;
    const num = Number(numStr);
    const den = Number(denStr);
    if (!Number.isFinite(num) || !Number.isFinite(den) || den === 0) return null;
    const val = num / den;
    return Number.isFinite(val) ? val : null;
  }

  if (!/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(s)) return null;
  const val = Number(s);
  return Number.isFinite(val) ? val : null;
}

export function isSprCorrect(userInput, acceptedAnswers = [], tolerance = 1e-6) {
  const norm = (v) => String(v ?? '').trim().replace(/\u2212/g, '-').replace(/,/g, '').replace(/\s+/g, '').toLowerCase();
  const uNorm = norm(userInput);
  if (!uNorm || !Array.isArray(acceptedAnswers) || acceptedAnswers.length === 0) return false;
  const uNum = parseSprNumber(uNorm);

  for (const ans of acceptedAnswers) {
    const aNorm = norm(ans);
    if (!aNorm) continue;
    if (uNorm === aNorm) return true;
    if (uNum !== null) {
      const aNum = parseSprNumber(aNorm);
      if (aNum !== null && Math.abs(uNum - aNum) <= tolerance) return true;
    }
  }
  return false;
}
