import { useEffect } from 'react';

const FOCUSABLE = 'button:not(:disabled), [href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), summary, [tabindex]:not([tabindex="-1"])';

function getFocusable(root) {
  if (!root) return [];
  return [...root.querySelectorAll(FOCUSABLE)].filter((el) => {
    if (el.offsetParent === null && el.getClientRects().length === 0) return false;
    const cs = window.getComputedStyle(el);
    return cs.display !== 'none' && cs.visibility !== 'hidden';
  });
}

/** Keeps Tab/Shift+Tab inside an open dialog and restores trigger focus on close. */
export default function useFocusTrap(active, containerRef, { initialFocusRef } = {}) {
  useEffect(() => {
    if (!active) return undefined;
    const prev = document.activeElement;
    const root = containerRef.current;
    const firstTarget = initialFocusRef?.current || getFocusable(root)[0] || root;
    firstTarget?.focus?.({ preventScroll: true });

    const onKey = (e) => {
      if (e.key !== 'Tab') return;
      const el = containerRef.current;
      if (!el) return;
      const list = getFocusable(el);
      if (!list.length) { e.preventDefault(); el.focus?.(); return; }
      const first = list[0];
      const last = list[list.length - 1];
      if (e.shiftKey && (document.activeElement === first || !el.contains(document.activeElement))) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (document.activeElement === last || !el.contains(document.activeElement))) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      if (prev && prev.isConnected && typeof prev.focus === 'function') {
        prev.focus({ preventScroll: true });
      }
    };
  }, [active, containerRef, initialFocusRef]);
}
