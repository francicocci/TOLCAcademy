function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const TEX_SYMBOLS = {
  '\\alpha': 'α', '\\beta': 'β', '\\gamma': 'γ', '\\delta': 'δ', '\\Delta': 'Δ',
  '\\theta': 'θ', '\\lambda': 'λ', '\\mu': 'μ', '\\pi': 'π', '\\sigma': 'σ',
  '\\phi': 'φ', '\\omega': 'ω', '\\Omega': 'Ω', '\\varepsilon': 'ε', '\\rho': 'ρ',
  '\\cdot': '·', '\\times': '×', '\\div': '÷', '\\pm': '±', '\\mp': '∓',
  '\\le': '≤', '\\leq': '≤', '\\ge': '≥', '\\geq': '≥', '\\neq': '≠',
  '\\approx': '≈', '\\equiv': '≡', '\\propto': '∝', '\\infty': '∞',
  '\\to': '→', '\\rightarrow': '→', '\\Rightarrow': '⇒', '\\implies': '⇒',
  '\\leftrightarrow': '↔', '\\in': '∈', '\\notin': '∉', '\\subset': '⊂',
  '\\cup': '∪', '\\cap': '∩', '\\forall': '∀', '\\exists': '∃',
  '\\int': '∫', '\\sum': '∑', '\\prod': '∏', '\\partial': '∂', '\\nabla': '∇',
  '\\circ': '°', '\\deg': '°', '\\checkmark': '✓', '\\mathbb{R}': 'ℝ',
  '\\mathbb{C}': 'ℂ', '\\mathbb{Z}': 'ℤ', '\\mathbb{N}': 'ℕ'
};

function readGroup(src, idx) {
  if (idx >= src.length) return ['', idx];
  if (src[idx] === '{') {
    let depth = 0;
    let i = idx;
    while (i < src.length) {
      if (src[i] === '{') depth++;
      else if (src[i] === '}') {
        depth--;
        if (depth === 0) return [src.slice(idx + 1, i), i + 1];
      }
      i++;
    }
    return [src.slice(idx + 1), src.length];
  }
  return [src[idx], idx + 1];
}

function texToHtml(tex) {
  let s = String(tex).trim();
  // Normalize common text wrappers first
  s = s.replace(/\\text\{([^}]*)\}/g, '<span style="font-style:normal;">$1</span>');
  s = s.replace(/\\mathbf\{([^}]*)\}/g, '<strong>$1</strong>');
  s = s.replace(/\\left([(\[{|])/g, '$1').replace(/\\right([)\]}|])/g, '$1');
  s = s.replace(/\\[,;:!]/g, ' ');

  // Handle \frac{a}{b} and \sqrt{a} iteratively (supports nesting)
  for (let pass = 0; pass < 4; pass++) {
    let out = '';
    for (let i = 0; i < s.length; ) {
      if (s.startsWith('\\frac', i)) {
        const [num, afterNum] = readGroup(s, i + 5);
        const [den, afterDen] = readGroup(s, afterNum);
        out += `<span style="display:inline-flex;flex-direction:column;align-items:center;vertical-align:middle;line-height:1.1;margin:0 2px;font-size:0.9em;"><span style="border-bottom:1px solid currentColor;padding:0 3px;">${num}</span><span style="padding:0 3px;">${den}</span></span>`;
        i = afterDen;
      } else if (s.startsWith('\\sqrt', i)) {
        const [inner, after] = readGroup(s, i + 5);
        out += `√(<span style="text-decoration:overline;">${inner}</span>)`;
        i = after;
      } else {
        out += s[i];
        i++;
      }
    }
    if (out === s) break;
    s = out;
  }

  for (const [cmd, glyph] of Object.entries(TEX_SYMBOLS)) {
    s = s.split(cmd).join(glyph);
  }
  s = s.replace(/\\(sin|cos|tan|log|ln|lim|max|min|Pr|det)(?![A-Za-z])/g, '$1');
  s = s.replace(/\^\{([^}]*)\}/g, '<sup>$1</sup>').replace(/\^([A-Za-z0-9\-+])/g, '<sup>$1</sup>');
  s = s.replace(/_\{([^}]*)\}/g, '<sub>$1</sub>').replace(/_([A-Za-z0-9])/g, '<sub>$1</sub>');
  s = s.replace(/[{}]/g, '');
  return s;
}

// Bundled KaTeX (React/Vite build) — replaces the legacy CDN <script> in app.html.
// KaTeX CSS is imported in view components (MathText, AssetsDrawerHost) so Node
// ESM tests can import this module without a CSS loader and initial bundles stay lean.
import katex from 'katex';

export function renderMath(tex, displayMode = false) {
  if (katex?.renderToString) {
    try {
      return katex.renderToString(String(tex), { displayMode, throwOnError: false });
    } catch {
      // Fallback to built-in HTML renderer
    }
  }
  const html = texToHtml(tex);
  if (displayMode) {
    return `<div class="mono" style="text-align:center;padding:6px 4px;font-size:0.98rem;overflow-x:auto;">${html}</div>`;
  }
  return `<span style="font-family:Georgia,'Times New Roman',serif;font-style:italic;">${html}</span>`;
}

function formatProse(str) {
  return escapeHtml(str)
    .replace(/`([^`]+)`/g, '<code style="padding:1px 5px;border-radius:4px;background:var(--bg-subtle);border:1px solid var(--border);font-size:0.85em;">$1</code>')
    .replace(/\n/g, '<br/>');
}

export function renderRichText(text) {
  if (!text) return '';
  const src = String(text);
  const parts = [];
  const regex = /\$\$([\s\S]+?)\$\$|\$([^$\n]+?)\$/g;
  let last = 0;
  let match;
  while ((match = regex.exec(src)) !== null) {
    if (match.index > last) {
      parts.push(formatProse(src.slice(last, match.index)));
    }
    if (match[1] !== undefined) {
      parts.push(renderMath(match[1], true));
    } else {
      parts.push(renderMath(match[2], false));
    }
    last = regex.lastIndex;
  }
  if (last < src.length) {
    parts.push(formatProse(src.slice(last)));
  }
  return parts.join('');
}
