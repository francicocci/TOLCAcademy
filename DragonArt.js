import { DRAGON_ELEMENTS, computeLevelInfo } from '../state/store.js';

export function renderDragonSvg(dragon, { compact = false } = {}) {
  const { stage } = computeLevelInfo(dragon.xp);
  const el = DRAGON_ELEMENTS.find(e => e.id === dragon.element) || DRAGON_ELEMENTS[0];
  const p = el.primary;
  const s = el.secondary;
  const sleepy = dragon.energy < 30;
  const cls = compact ? 'dragon-svg compact' : 'dragon-svg';

  if (stage.id === 'egg') {
    return `
      <svg class="${cls}" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" aria-label="Ember Egg Dragon">
        <defs>
          <radialGradient id="eggGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="${s}" stop-opacity="0.55"/>
            <stop offset="100%" stop-color="${p}" stop-opacity="0"/>
          </radialGradient>
          <linearGradient id="eggShell" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="${s}"/>
            <stop offset="100%" stop-color="${p}"/>
          </linearGradient>
        </defs>
        <circle cx="100" cy="108" r="76" fill="url(#eggGlow)"/>
        <ellipse cx="100" cy="166" rx="52" ry="12" fill="rgba(0,0,0,0.28)"/>
        <path d="M100 38 C136 38, 152 92, 148 130 C145 154, 126 164, 100 164 C74 164, 55 154, 52 130 C48 92, 64 38, 100 38 Z" fill="url(#eggShell)" stroke="#fff" stroke-opacity="0.35" stroke-width="2.5"/>
        <path d="M74 96 L92 108 L84 124 L106 116 L124 128" fill="none" stroke="#fff7ed" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" opacity="0.85"/>
        <circle cx="80" cy="72" r="6" fill="#fff" opacity="0.35"/>
        <circle cx="128" cy="70" r="4" fill="#fff" opacity="0.6"/>
      </svg>
    `;
  }

  if (stage.id === 'hatchling') {
    return `
      <svg class="${cls}" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" aria-label="Spark Hatchling Dragon">
        <defs>
          <radialGradient id="auraH" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="${s}" stop-opacity="0.4"/>
            <stop offset="100%" stop-color="${p}" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <circle cx="100" cy="105" r="78" fill="url(#auraH)"/>
        <ellipse cx="100" cy="168" rx="48" ry="10" fill="rgba(0,0,0,0.3)"/>
        <!-- Tail & Wings -->
        <path d="M130 132 Q166 128 164 102 Q154 114 134 118 Z" fill="${p}"/>
        <path d="M62 105 Q32 80 42 58 Q62 72 74 92 Z" fill="${s}" opacity="0.9"/>
        <path d="M138 105 Q168 80 158 58 Q138 72 126 92 Z" fill="${s}" opacity="0.9"/>
        <!-- Body -->
        <ellipse cx="100" cy="128" rx="34" ry="32" fill="${p}"/>
        <ellipse cx="100" cy="133" rx="20" ry="22" fill="${s}" opacity="0.7"/>
        <!-- Head -->
        <circle cx="100" cy="84" r="28" fill="${p}"/>
        <polygon points="82,62 72,42 90,56" fill="${s}"/>
        <polygon points="118,62 128,42 110,56" fill="${s}"/>
        <!-- Eyes -->
        ${sleepy
          ? '<path d="M84 82 Q90 87 96 82" stroke="#0f172a" stroke-width="3" fill="none"/><path d="M104 82 Q110 87 116 82" stroke="#0f172a" stroke-width="3" fill="none"/>'
          : '<circle cx="89" cy="81" r="5.5" fill="#0f172a"/><circle cx="111" cy="81" r="5.5" fill="#0f172a"/><circle cx="91" cy="79" r="2" fill="#fff"/><circle cx="113" cy="79" r="2" fill="#fff"/>'}
        <path d="M92 94 Q100 101 108 94" stroke="#0f172a" stroke-width="2.5" fill="none" stroke-linecap="round"/>
      </svg>
    `;
  }

  // Wyvern, Drake, Sovereign — increasingly majestic wings, horns, and crest
  const wingSpan = stage.id === 'wyvern' ? 14 : stage.id === 'drake' ? 24 : 32;
  const hasCrown = stage.id === 'drake' || stage.id === 'sovereign';
  const hasHalo = stage.id === 'sovereign';

  return `
    <svg class="${cls}" viewBox="0 0 220 200" xmlns="http://www.w3.org/2000/svg" aria-label="${stage.name}">
      <defs>
        <radialGradient id="auraM" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="${s}" stop-opacity="0.45"/>
          <stop offset="100%" stop-color="${p}" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <circle cx="110" cy="100" r="88" fill="url(#auraM)"/>
      ${hasHalo ? `<circle cx="110" cy="54" r="34" fill="none" stroke="${s}" stroke-width="2" stroke-dasharray="5 4" opacity="0.8"/>` : ''}
      <ellipse cx="110" cy="174" rx="58" ry="10" fill="rgba(0,0,0,0.32)"/>
      <!-- Wings -->
      <path d="M84 102 L${28 - wingSpan * 0.3} 48 L44 88 L30 112 L76 122 Z" fill="${p}" stroke="${s}" stroke-width="2"/>
      <path d="M136 102 L${192 + wingSpan * 0.3} 48 L176 88 L190 112 L144 122 Z" fill="${p}" stroke="${s}" stroke-width="2"/>
      <!-- Tail -->
      <path d="M126 144 Q176 150 184 116 L194 122 L176 138 Q154 164 118 158 Z" fill="${p}"/>
      <!-- Torso -->
      <ellipse cx="110" cy="132" rx="34" ry="34" fill="${p}"/>
      <ellipse cx="110" cy="136" rx="19" ry="25" fill="${s}" opacity="0.75"/>
      <!-- Neck & Head -->
      <path d="M96 104 L100 76 L120 76 L124 104 Z" fill="${p}"/>
      <ellipse cx="110" cy="68" rx="25" ry="21" fill="${p}"/>
      <!-- Horns -->
      <path d="M94 52 L74 26 L98 44 Z" fill="${s}"/>
      <path d="M126 52 L146 26 L122 44 Z" fill="${s}"/>
      ${hasCrown ? `<polygon points="103,47 110,30 117,47" fill="#fef08a"/>` : ''}
      <!-- Eyes -->
      ${sleepy
        ? '<path d="M94 68 Q100 73 105 68" stroke="#0f172a" stroke-width="2.6" fill="none"/><path d="M115 68 Q121 73 126 68" stroke="#0f172a" stroke-width="2.6" fill="none"/>'
        : '<polygon points="94,65 104,68 96,72" fill="#fef08a"/><polygon points="126,65 116,68 124,72" fill="#fef08a"/>'}
      <!-- Flame Breath Accent -->
      <circle cx="110" cy="80" r="3" fill="${s}"/>
    </svg>
  `;
}
