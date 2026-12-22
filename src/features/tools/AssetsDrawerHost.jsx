import 'katex/dist/katex.min.css';
import { useEffect, useMemo, useRef, useState } from 'react';
import usePrepStore from '../../state/usePrepStore.js';
import { renderAssetsDrawer, wireAssetsEvents } from '../../components/AssetsDrawer.js';

export default function AssetsDrawerHost() {
  const state = usePrepStore((s) => s.state);
  const ref = useRef(null);
  const [tick, setTick] = useState(0);
  const html = useMemo(() => { try { return renderAssetsDrawer(state); } catch { return ''; } }, [state, tick]);
  useEffect(() => {
    if (ref.current && state.assetsDrawerOpen) wireAssetsEvents(ref.current, () => setTick((n) => n + 1));
  }, [html, state.assetsDrawerOpen]);
  if (!state.assetsDrawerOpen) return null;
  return (
    <div
      className="assets-drawer-host"
      ref={ref}
      onClick={(e) => {
        if (e.target.closest?.('[data-action="close-assets"]')) usePrepStore.getState().toggleAssetsDrawer(false);
      }}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
