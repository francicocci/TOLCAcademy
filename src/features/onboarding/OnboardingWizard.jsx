import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { EXAM_TRACKS, getAllSkills } from '../../data/curriculum.js';
import SageMascot from '../../components/SageMascot.jsx';
import usePrepStore from '../../state/usePrepStore.js';
import useFocusTrap from '../../utils/useFocusTrap.js';

/**
 * First-run placement wizard (Duolingo grammar, PrepDragon content):
 * track → reason → level → daily goal → where to start, then straight into
 * the first practice question. Optional ("Skip for now"), shown once
 * (localStorage `onboarding-completed:v1`), never blocks the app.
 */
const DONE_KEY = 'onboarding-completed:v1:prepdragon';
const LEVEL_ORDER = { new: 0, familiar: 1, proficient: 2, mastered: 3 };

const REASONS = ['An exam is coming up', 'School coursework', 'Catch up on weak topics', 'Just for fun'];
const LEVELS = [
  { id: 'scratch', label: 'Start from scratch', hint: 'Start with the basics.' },
  { id: 'basics', label: 'I know the basics', hint: 'Some practice under your belt.' },
  { id: 'confident', label: 'I am fairly confident', hint: 'Skip ahead to harder material.' },
];
const GOALS = [
  { goal: 5, label: '5 questions a day', hint: 'Casual' },
  { goal: 10, label: '10 questions a day', hint: 'Regular' },
  { goal: 15, label: '15 questions a day', hint: 'Serious' },
  { goal: 20, label: '20 questions a day', hint: 'Intense' },
];
const STARTS = [
  { id: 'scratch', label: 'Start from the beginning', hint: 'First skill in your track.' },
  { id: 'recommended', label: 'Recommended for me', hint: 'The first skill you have not mastered yet.' },
  { id: 'challenge', label: 'Challenge me', hint: 'Jump straight to a harder skill.' },
];

function readDone() {
  try { return !!localStorage.getItem(DONE_KEY); } catch { return true; }
}

export default function OnboardingWizard({ onActiveChange }) {
  const state = usePrepStore((s) => s.state);
  const navigate = usePrepStore((s) => s.navigate);
  const setDailyGoal = usePrepStore((s) => s.setDailyGoal);
  const [done, setDone] = useState(readDone);
  const [step, setStep] = useState(0);
  const [trackId, setTrackId] = useState(null); // no preselection: an active tap chooses the track (F5)
  const [reason, setReason] = useState(null);
  const [level, setLevel] = useState(null);
  const [goal, setGoal] = useState(10);
  const [startMode, setStartMode] = useState('recommended');
  const modalRef = useRef(null);
  const headingRef = useRef(null);
  const [skipped, setSkipped] = useState(false); // Esc soft-skip: resumable, not permanently done
  const active = !done && !skipped && state.mode !== 'serious';
  useEffect(() => {
    onActiveChange?.(active);
    // Reset on unmount too: finishing navigates to Learn, which would
    // otherwise leave the app stuck thinking the wizard is still up.
    return () => onActiveChange?.(false);
  }, [active, onActiveChange]);
  useEffect(() => {
    if (!active) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prev; };
  }, [active]);
  useFocusTrap(active, modalRef, { initialFocusRef: headingRef });
  useEffect(() => {
    if (!active) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') setSkipped(true); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [active]);

  const skills = useMemo(() => getAllSkills(trackId), [trackId]);
  const trackGroups = useMemo(() => {
    const by = {};
    for (const t of EXAM_TRACKS) (by[t.provider || 'Other'] ??= []).push(t);
    const label = (k) => (k === 'IB' ? 'IB Diploma' : k === 'CISIA' ? 'TOLC exams (CISIA)' : k);
    const ordered = ['CISIA', 'IB'].filter((k) => by[k]);
    return [...ordered, ...Object.keys(by).filter((k) => !ordered.includes(k))].map((k) => [label(k), by[k]]);
  }, []);
  const startSkill = useMemo(() => {
    if (!skills.length) return null;
    if (startMode === 'scratch') return skills[0];
    if (startMode === 'challenge') return skills[Math.min(2, skills.length - 1)];
    return [...skills].sort((a, b) => (LEVEL_ORDER[state.mastery[a.id]?.level || 'new'] - LEVEL_ORDER[state.mastery[b.id]?.level || 'new']))[0];
  }, [skills, startMode, state.mastery]);

  if (done || state.mode === 'serious') return null;
  if (skipped) {
    return (
      <button type="button" className="btn btn-sm" onClick={() => setSkipped(false)}>
        Finish setting up →
      </button>
    );
  }

  const finish = (apply) => {
    try { localStorage.setItem(DONE_KEY, JSON.stringify({ trackId, reason, level, goal, startMode, ts: Date.now() })); } catch { /* private mode */ }
    setDone(true);
    if (apply) {
      setDailyGoal(goal);
      navigate('learn', { trackId, skillId: startSkill?.id });
      // Hand off to the kid navigation tour once setup is done.
      try { localStorage.setItem('prepdragon-nav-tour-pending', '1'); } catch { /* private mode */ }
      window.dispatchEvent(new Event('prepdragon:start-tour'));
    }
  };

  const steps = [
    {
      title: 'What are you preparing for?',
      body: 'Switch anytime in Learn.',
      content: (
        <div>
          {trackGroups.map(([label, tracks]) => (
            <div key={label}>
              <div className="onboard-group-label" title={label.includes('CISIA') ? 'CISIA — the consortium behind the TOLC admissions tests' : undefined}>{label}</div>
              <div className="onboard-options">
                {tracks.map((t) => (
                  <button key={t.id} type="button" className={`opt-chip onboard-option ${trackId === t.id ? 'selected' : ''}`} aria-pressed={trackId === t.id} onClick={() => setTrackId(t.id)}>
                    <span><strong>{t.name}</strong><br /><span className="muted-sm">{t.tagline.split('·')[0].trim()}</span></span>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      ),
      canContinue: trackId !== null,
    },
    {
      title: 'Why now?',
      body: 'So we can pace your daily goal around your deadline.',
      content: (
        <div className="onboard-options onboard-options--two">
          {REASONS.map((r) => (
            <button key={r} type="button" className={`opt-chip onboard-option ${reason === r ? 'selected' : ''}`} aria-pressed={reason === r} onClick={() => setReason(r)}>{r}</button>
          ))}
        </div>
      ),
      canContinue: reason !== null,
    },
    {
      title: 'How much do you know already?',
      body: 'This only sets your first topic.',
      content: (
        <div className="onboard-options">
          {LEVELS.map((l) => (
            <button key={l.id} type="button" className={`opt-chip onboard-option ${level === l.id ? 'selected' : ''}`} aria-pressed={level === l.id} onClick={() => { setLevel(l.id); setStartMode(l.id === 'scratch' ? 'scratch' : l.id === 'confident' ? 'challenge' : 'recommended'); }}>
              <span><strong>{l.label}</strong><br /><span className="muted-sm">{l.hint}</span></span>
            </button>
          ))}
        </div>
      ),
      canContinue: level !== null,
    },
    {
      title: 'Set a daily goal',
      body: 'Daily question target.',
      content: (
        <div className="onboard-options">
          {GOALS.map((g) => (
            <button key={g.goal} type="button" className={`opt-chip onboard-option onboard-option-row ${goal === g.goal ? 'selected' : ''}`} aria-pressed={goal === g.goal} onClick={() => setGoal(g.goal)}>
              <strong>{g.label}</strong><span className="muted-sm">{g.hint}</span>
            </button>
          ))}
        </div>
      ),
      canContinue: true,
    },
    {
      title: 'Where should we start?',
      body: startSkill ? `First up: ${startSkill.title}. You can change everything later.` : 'Pick a starting point.',
      content: (
        <div className="onboard-options">
          {STARTS.map((s) => (
            <button key={s.id} type="button" className={`opt-chip onboard-option ${startMode === s.id ? 'selected' : ''}`} aria-pressed={startMode === s.id} onClick={() => setStartMode(s.id)}>
              <span><strong>{s.label}</strong><br /><span className="muted-sm">{s.hint}</span></span>
            </button>
          ))}
        </div>
      ),
      canContinue: true,
    },
  ];

  const current = steps[step];
  const last = step === steps.length - 1;

  return createPortal((
    <div className="onboard-overlay">
    <div ref={modalRef} tabIndex={-1} className="card onboard-modal" role="dialog" aria-modal="true" aria-label="Welcome to PrepDragon — set up your path">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flex: 'none' }}>
        <span className="card-tag" style={{ margin: 0, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <img src="./assets/brand/prepdragon-mark.svg" alt="" width="24" height="24" style={{ display: 'block', flex: 'none' }} />
          Welcome to PrepDragon
        </span>
        <button type="button" className="btn btn-sm" style={{ whiteSpace: 'nowrap', flex: 'none' }} onClick={() => finish(false)}>Skip for now</button>
      </div>
      <div className="mq-progress-track" style={{ marginTop: 10, flex: 'none' }} role="progressbar" aria-label="Onboarding progress" aria-valuemin="0" aria-valuemax={steps.length} aria-valuenow={step + 1}>
        <div className="mq-progress-fill" style={{ width: `${((step + 1) / steps.length) * 100}%` }} />
      </div>
      <div className="onboard-scroll">
        <div className="mascot-banner" style={{ margin: '14px 0 10px' }}>
          <SageMascot pose={step === 0 ? 'idle' : last ? 'cheer' : 'explain'} className="mascot-sm" />
          <div style={{ minWidth: 0 }}>
            <h2 ref={headingRef} tabIndex={-1} style={{ margin: 0, outline: 'none' }}>{current.title}</h2>
            <p className="muted-sm" style={{ margin: '2px 0 0' }}>{current.body}</p>
          </div>
        </div>
        {current.content}
      </div>
      <div className="onboard-actions">
        {!current.canContinue && <span className="muted-sm">Pick an option first</span>}
        <span style={{ display: 'flex', gap: 8 }}>
          {step > 0 && <button type="button" className="btn btn-sm" onClick={() => setStep((s) => s - 1)}>Back</button>}
          {last ? (
            <button type="button" className="btn btn-primary btn-sm" onClick={() => finish(true)}>Start learning →</button>
          ) : (
            <span title={!current.canContinue ? 'Pick an option first' : undefined}><button type="button" className="btn btn-primary btn-sm" disabled={!current.canContinue} aria-label={!current.canContinue ? 'Continue (pick an option first)' : 'Continue'} onClick={() => setStep((s) => s + 1)}>Continue</button></span>
          )}
        </span>
      </div>
    </div>
    </div>
  ), document.body);
}
