import { useEffect, useMemo, useState } from 'react';
import { QUESTION_BANK } from './questions.js';

let satCache = null;
let satPromise = null;

function loadSatBank() {
  if (satCache) return Promise.resolve(satCache);
  if (!satPromise) {
    satPromise = import('./satBank.js').then((m) => {
      satCache = m.SAT_QUESTION_BANK || [];
      return satCache;
    });
  }
  return satPromise;
}

/**
 * Returns the questions available for the selected track (plus custom user items).
 * SAT Math lives in its own lazy Vite chunk so TOLC/IB/Landing routes pay 0 KB.
 */
export function useTrackQuestions(trackId, customQuestions = []) {
  const needsSat = trackId === 'sat-math';
  const [satQs, setSatQs] = useState(() => (satCache || []));

  useEffect(() => {
    if (!needsSat || satCache) return undefined;
    let alive = true;
    loadSatBank().then((loaded) => {
      if (alive) setSatQs(loaded);
    });
    return () => { alive = false; };
  }, [needsSat]);

  return useMemo(() => {
    const base = needsSat ? satQs : QUESTION_BANK;
    return [...base, ...(customQuestions || [])];
  }, [needsSat, satQs, customQuestions]);
}
