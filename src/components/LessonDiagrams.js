const STEPS_BY_TYPE = {
  'logs-exp': [
    { label: '1. Express numbers in a common base (e.g. 32 = 2^5)', caption: 'Pull powers out with log_a(b^k) = k log_a(b).' },
    { label: '2. Transform fractional base exponents', caption: 'log_{a^(1/2)}(x) = 2 log_a(x) via change of base.' },
    { label: '3. Check domain x > 0 & discriminant Δ = 0', caption: 'Reject extraneous roots violating log arguments.' }
  ],
  'complex-argand': [
    { label: '1. Plot modulus r and argument θ on the Argand plane', caption: 'Convert z^n = w into polar form r(cos θ + i sin θ).' },
    { label: '2. Apply de Moivre for n evenly spaced roots', caption: 'Rotate by 2π/n around radius r^(1/n).' },
    { label: '3. Compute inscribed polygon area', caption: 'Sum n congruent triangles: n · ½ R² sin(2π/n).' }
  ],
  'voronoi': [
    { label: '1. Find midpoint M and gradient m_AB between two sites', caption: 'The Voronoi edge is the perpendicular bisector of AB.' },
    { label: '2. Use negative reciprocal slope m_⊥ = -1/m_AB', caption: 'Solve y - y_M = m_⊥(x - x_M).' },
    { label: '3. Intersect edges to locate vertex V', caption: 'Compare Euclidean distances V to nearest sites for optimal placement.' }
  ],
  'financial-tvm': [
    { label: '1. Identify PV, FV, r%, k compounding periods/yr, n years', caption: 'Set P/Y and C/Y carefully for monthly vs annual compounding.' },
    { label: '2. Compare compound curve against linear growth', caption: 'Solve PV(1 + r/100k)^(kn) > PV + c·n by GDC intersect.' },
    { label: '3. Round cleanly per IB prompt rule', caption: 'Nearest dollar/integer year vs 2 d.p. currency.' }
  ],
  'shm-wave': [
    { label: '1. Verify SHM from a-x graph', caption: 'Straight line through origin with negative slope confirms a ∝ -x.' },
    { label: '2. Relate slope to spring constant k', caption: 'F = -kx and F = ma ⇒ a/x = -k/m.' },
    { label: '3. Propagate fractional uncertainties / ratios', caption: 'For T = 2π√(L/g), a 16% rise in L yields √1.16 − 1 ≈ 7.7% ≈ 8%.' }
  ],
  'incline-forces': [
    { label: '1. Resolve weight along and perpendicular to the plane', caption: 'W_∥ = mg sin θ, normal reaction R = mg cos θ.' },
    { label: '2. Distinguish static (μ_s) vs dynamic (μ_d) friction', caption: 'Static friction matches net pull up to μ_s R before slipping.' },
    { label: '3. Find acceleration or final speed', caption: 'Use F_net = ma with SUVAT or ΔE_p = ΔE_k + work against friction.' }
  ],
  'quantum-photo': [
    { label: '1. Threshold frequency defines work function φ = h f_c', caption: 'Below f_c, zero photoelectrons are emitted regardless of intensity.' },
    { label: '2. Excess photon energy becomes kinetic energy', caption: 'E_k,max = hf - φ = eV_s (watch eV ↔ J conversion!).' },
    { label: '3. Connect energy to de Broglie wavelength', caption: 'λ = h / √(2mE) and Bohr angular momentum mvr = nh/(2π).' }
  ]
};

export function getAnimationSteps(diagramType) {
  return STEPS_BY_TYPE[diagramType] || STEPS_BY_TYPE['logs-exp'];
}

function renderSvgVisual(diagramType, step) {
  const accent = '#f59e0b';
  const primary = '#6366f1';
  const success = '#10b981';

  if (diagramType === 'complex-argand') {
    const angles = [Math.PI / 3, Math.PI, (5 * Math.PI) / 3];
    const pts = angles.map(a => [150 + 54 * Math.cos(a), 85 - 54 * Math.sin(a)]);
    return `
      <svg viewBox="0 0 300 170" width="290" height="165" aria-label="Argand roots diagram">
        <line x1="30" y1="85" x2="270" y2="85" stroke="currentColor" stroke-opacity="0.3"/>
        <line x1="150" y1="12" x2="150" y2="158" stroke="currentColor" stroke-opacity="0.3"/>
        <circle cx="150" cy="85" r="54" fill="none" stroke="${primary}" stroke-dasharray="4 3"/>
        ${step >= 1 ? `<polygon points="${pts.map(p => p.join(',')).join(' ')}" fill="${primary}" fill-opacity="0.16" stroke="${accent}" stroke-width="2"/>` : ''}
        ${pts.map(([x, y], i) => `
          <line x1="150" y1="85" x2="${x}" y2="${y}" stroke="${success}" stroke-opacity="${step >= 2 ? 0.9 : 0.35}" stroke-width="1.5"/>
          <circle cx="${x}" cy="${y}" r="5" fill="${i === 0 || step >= 1 ? accent : primary}"/>
        `).join('')}
        <text x="242" y="80" font-size="11" fill="currentColor">Re</text>
        <text x="156" y="22" font-size="11" fill="currentColor">Im</text>
      </svg>`;
  }

  if (diagramType === 'voronoi') {
    return `
      <svg viewBox="0 0 300 170" width="290" height="165" aria-label="Voronoi bisector diagram">
        <line x1="75" y1="45" x2="225" y2="125" stroke="currentColor" stroke-dasharray="4 3" stroke-opacity="0.5"/>
        ${step >= 1 ? `<line x1="190" y1="20" x2="110" y2="150" stroke="${accent}" stroke-width="2.5"/>` : ''}
        ${step >= 2 ? `<line x1="65" y1="115" x2="245" y2="65" stroke="${primary}" stroke-width="2"/>
          <circle cx="145" cy="93" r="6" fill="${success}"/>
          <text x="154" y="108" font-size="11" fill="${success}" font-weight="bold">V₂</text>` : ''}
        <circle cx="75" cy="45" r="5" fill="${primary}"/><text x="60" y="38" font-size="11" fill="currentColor">C</text>
        <circle cx="225" cy="125" r="5" fill="${primary}"/><text x="232" y="130" font-size="11" fill="currentColor">D</text>
        <circle cx="150" cy="85" r="4" fill="${success}"/><text x="156" y="82" font-size="10" fill="currentColor">M</text>
      </svg>`;
  }

  if (diagramType === 'shm-wave') {
    return `
      <svg viewBox="0 0 300 170" width="290" height="165" aria-label="SHM acceleration vs displacement">
        <line x1="40" y1="85" x2="260" y2="85" stroke="currentColor" stroke-opacity="0.35"/>
        <line x1="150" y1="15" x2="150" y2="155" stroke="currentColor" stroke-opacity="0.35"/>
        <line x1="65" y1="28" x2="235" y2="142" stroke="${primary}" stroke-width="3"/>
        ${step >= 1 ? `<text x="172" y="42" font-size="11" fill="${accent}" font-weight="bold">slope = -k/m</text>` : ''}
        ${step >= 2 ? `<circle cx="210" cy="125" r="5" fill="${success}"/><text x="180" y="152" font-size="10" fill="${success}">a = -ω²x</text>` : ''}
        <text x="248" y="80" font-size="11" fill="currentColor">x</text>
        <text x="156" y="24" font-size="11" fill="currentColor">a</text>
      </svg>`;
  }

  if (diagramType === 'incline-forces') {
    return `
      <svg viewBox="0 0 300 170" width="290" height="165" aria-label="Forces on an inclined plane">
        <polygon points="40,145 250,145 250,55" fill="${primary}" fill-opacity="0.12" stroke="currentColor" stroke-opacity="0.4"/>
        <g transform="translate(155,95) rotate(-23)">
          <rect x="-22" y="-26" width="44" height="26" rx="4" fill="${primary}" fill-opacity="0.75"/>
          <line x1="0" y1="-13" x2="-48" y2="-13" stroke="${accent}" stroke-width="2.5"/>
          ${step >= 1 ? `<line x1="0" y1="-13" x2="48" y2="-13" stroke="${success}" stroke-width="2.5"/>` : ''}
        </g>
        <text x="65" y="138" font-size="11" fill="currentColor">30°</text>
        ${step >= 1 ? `<text x="188" y="64" font-size="11" fill="${success}">T / F_f</text>` : ''}
        <text x="88" y="108" font-size="11" fill="${accent}">mg sinθ</text>
      </svg>`;
  }

  if (diagramType === 'quantum-photo') {
    return `
      <svg viewBox="0 0 300 170" width="290" height="165" aria-label="Photoelectric kinetic energy graph">
        <line x1="45" y1="120" x2="265" y2="120" stroke="currentColor" stroke-opacity="0.4"/>
        <line x1="60" y1="18" x2="60" y2="155" stroke="currentColor" stroke-opacity="0.4"/>
        <line x1="120" y1="120" x2="235" y2="30" stroke="${primary}" stroke-width="3"/>
        ${step >= 1 ? `<line x1="60" y1="150" x2="120" y2="120" stroke="${accent}" stroke-dasharray="4 3" stroke-width="2"/>
          <text x="66" y="152" font-size="10" fill="${accent}">-φ</text>` : ''}
        <circle cx="120" cy="120" r="4.5" fill="${success}"/>
        <text x="115" y="136" font-size="11" fill="${success}">f_c</text>
        <text x="252" y="134" font-size="11" fill="currentColor">f</text>
        <text x="16" y="28" font-size="11" fill="currentColor">E_k,max</text>
      </svg>`;
  }

  // Default curve visual (logs-exp / financial-tvm / etc.)
  return `
    <svg viewBox="0 0 300 170" width="290" height="165" aria-label="Function growth and transformation diagram">
      <line x1="35" y1="140" x2="270" y2="140" stroke="currentColor" stroke-opacity="0.35"/>
      <line x1="55" y1="18" x2="55" y2="152" stroke="currentColor" stroke-opacity="0.35"/>
      <path d="M58 134 Q145 128 245 30" fill="none" stroke="${primary}" stroke-width="3"/>
      <text x="258" y="152" font-size="11" fill="currentColor">x</text>
      <text x="38" y="28" font-size="11" fill="currentColor">y</text>
      <text x="96" y="52" font-size="11" fill="${primary}" font-weight="bold">curve</text>
      ${step >= 1 ? `<line x1="55" y1="120" x2="245" y2="62" stroke="${accent}" stroke-width="2" stroke-dasharray="5 3"/><text x="120" y="112" font-size="10" fill="${accent}">compare</text>` : ''}
      ${step >= 2 ? `<circle cx="176" cy="83" r="5" fill="${success}"/><text x="184" y="88" font-size="11" fill="${success}">crossover</text>` : ''}
    </svg>`;
}

export function renderConceptPlayer(diagramType, animStep = 0, isPlaying = false) {
  const steps = getAnimationSteps(diagramType);
  const idx = Math.max(0, Math.min(steps.length - 1, animStep));
  const current = steps[idx];

  return `
    <div class="concept-player">
      <div class="player-stage">
        ${renderSvgVisual(diagramType, idx)}
        <div style="text-align:center;">
          <div style="font-weight:700; font-size:0.95rem;">${current.label}</div>
          <div class="small muted">${current.caption}</div>
        </div>
      </div>
      <div class="player-controls">
        <div style="display:flex; gap:6px;">
          <button class="btn btn-sm" data-player-action="prev">← Prev</button>
          <button class="btn btn-sm btn-primary" data-player-action="toggle-play">${isPlaying ? 'Pause' : 'Play Walkthrough'}</button>
          <button class="btn btn-sm" data-player-action="next">Next →</button>
        </div>
        <div class="step-dots" aria-label="Walkthrough steps">
          ${steps.map((_, i) => `<button class="step-dot ${i === idx ? 'active' : ''}" data-player-dot="${i}" aria-label="Step ${i + 1}"></button>`).join('')}
        </div>
      </div>
    </div>
  `;
}
