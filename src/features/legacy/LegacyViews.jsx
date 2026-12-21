import { useEffect, useMemo, useRef } from 'react';
import usePrepStore from '../../state/usePrepStore.js';
import { renderLeagueView } from '../../components/LeagueView.js';
import { renderBillingView, wireBillingEvents } from '../../components/BillingView.js';
import { renderBuilderView, wireBuilderEvents } from '../../components/ModuleBuilder.js';

function LegacyMount({ render, wire, label }) {
  const state = usePrepStore((s) => s.state);
  const ref = useRef(null);
  const html = useMemo(() => { try { return render(state); } catch { return ''; } }, [state, render]);
  useEffect(() => {
    if (ref.current) { try { wire(ref.current, () => {}); } catch { /* legacy wire best-effort */ } }
  }, [html, wire]);
  if (!html) return <p className="muted-sm">Couldn’t load this view. Reload to try again; progress is saved.</p>;
  return <section aria-label={label} ref={ref} dangerouslySetInnerHTML={{ __html: html }} />;
}

export function LeagueViewHost() {
  const state = usePrepStore((s) => s.state);
  const html = useMemo(() => { try { return renderLeagueView(state); } catch { return ''; } }, [state]);
  return <div dangerouslySetInnerHTML={{ __html: html }} />;
}

export function BillingViewHost() {
  return <LegacyMount render={renderBillingView} wire={wireBillingEvents} label="Plans and billing" />;
}

export function BuilderViewHost() {
  return <LegacyMount render={renderBuilderView} wire={wireBuilderEvents} label="Add questions" />;
}
