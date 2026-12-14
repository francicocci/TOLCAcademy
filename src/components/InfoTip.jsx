import { useState } from 'react';

/** Tap-to-reveal explanation: an ⓘ button that toggles a short visible note
 *  (works on touch, unlike hover-only title tooltips). Fine pointers also
 *  get the native title on the wrapper. */
export default function InfoTip({ text, label = 'About this section' }) {
  const [open, setOpen] = useState(false);
  return (
    <span className="info-tip" title={text}>
      <button
        type="button"
        className="info-tip-btn"
        aria-expanded={open}
        aria-label={label}
        onClick={() => setOpen((v) => !v)}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></svg>
      </button>
      {open && <span className="info-tip-text" role="note">{text}</span>}
    </span>
  );
}
