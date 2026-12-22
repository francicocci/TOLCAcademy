import { useEffect } from 'react';

const MAX_SCALE = 3;
const SNAP_MS = 260;

function touchMetrics(touches) {
  const [a, b] = touches;
  const dx = b.clientX - a.clientX;
  const dy = b.clientY - a.clientY;
  return {
    dist: Math.hypot(dx, dy) || 1,
    x: (a.clientX + b.clientX) / 2,
    y: (a.clientY + b.clientY) / 2,
  };
}

/** Smooth 2-finger pinch zoom anywhere in the app that springs back to 1x on release. */
export default function useSpringPinchZoom() {
  useEffect(() => {
    const root = document.getElementById('root');
    if (!root) return undefined;

    let pinching = false;
    let moveBound = false;
    let startDist = 1;
    let rootLeft = 0;
    let rootTop = 0;
    let originX = 0;
    let originY = 0;
    let clearTimer = null;

    const resetInline = () => {
      clearTimeout(clearTimer);
      clearTimer = null;
      root.style.transform = '';
      root.style.transformOrigin = '';
      root.style.transition = '';
      root.style.willChange = '';
    };

    const unbindMove = () => {
      if (!moveBound) return;
      window.removeEventListener('touchmove', onTouchMove);
      moveBound = false;
    };

    const onGesture = (e) => {
      e.preventDefault();
    };

    const onTouchStart = (e) => {
      if (e.touches.length !== 2) return;
      if (e.target instanceof Element && e.target.closest('.scratch-canvas')) return;
      clearTimeout(clearTimer);
      clearTimer = null;
      const rect = root.getBoundingClientRect();
      const m = touchMetrics(e.touches);
      pinching = true;
      startDist = m.dist;
      rootLeft = rect.left;
      rootTop = rect.top;
      originX = m.x - rect.left;
      originY = m.y - rect.top;
      root.style.transition = 'none';
      root.style.transformOrigin = '0 0';
      root.style.willChange = 'transform';
      if (!moveBound) {
        window.addEventListener('touchmove', onTouchMove, { passive: false });
        moveBound = true;
      }
    };

    const onTouchMove = (e) => {
      if (!pinching || e.touches.length !== 2) return;
      e.preventDefault();
      const m = touchMetrics(e.touches);
      const scale = Math.min(MAX_SCALE, Math.max(1, m.dist / startDist));
      const tx = (m.x - rootLeft) - originX * scale;
      const ty = (m.y - rootTop) - originY * scale;
      root.style.transform = `translate3d(${tx}px, ${ty}px, 0) scale(${scale})`;
    };

    const release = (e) => {
      if (!pinching || (e.touches && e.touches.length >= 2)) return;
      pinching = false;
      unbindMove();
      const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      if (reduced) {
        resetInline();
        return;
      }
      root.style.transition = `transform ${SNAP_MS}ms cubic-bezier(0.22, 1, 0.36, 1)`;
      root.style.transform = 'translate3d(0, 0, 0) scale(1)';
      clearTimer = setTimeout(resetInline, SNAP_MS + 40);
    };

    const onTransitionEnd = (e) => {
      if (e.target === root && e.propertyName === 'transform' && !pinching) {
        resetInline();
      }
    };

    window.addEventListener('gesturestart', onGesture, { passive: false });
    window.addEventListener('gesturechange', onGesture, { passive: false });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchend', release, { passive: true });
    window.addEventListener('touchcancel', release, { passive: true });
    root.addEventListener('transitionend', onTransitionEnd);

    return () => {
      clearTimeout(clearTimer);
      unbindMove();
      window.removeEventListener('gesturestart', onGesture);
      window.removeEventListener('gesturechange', onGesture);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchend', release);
      window.removeEventListener('touchcancel', release);
      root.removeEventListener('transitionend', onTransitionEnd);
      resetInline();
    };
  }, []);
}
