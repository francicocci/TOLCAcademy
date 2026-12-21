import usePrepStore from '../state/usePrepStore.js';

export default function ExamModeSwitch() {
  const mode = usePrepStore((s) => s.state.mode);
  const setMode = usePrepStore((s) => s.setMode);
  const serious = mode === 'serious';
  return (
    <div className="lp-mode-toggle" role="group" aria-label="Exam mode">
      <button type="button" className={`lp-mode-seg${!serious ? ' is-active' : ''}`} aria-pressed={!serious} title="Dragon Mode (Alt+M)" onClick={() => setMode('gamified')}>Dragon</button>
      <button type="button" className={`lp-mode-seg${serious ? ' is-active' : ''}`} aria-pressed={serious} title="Serious Exam Mode (Alt+M)" onClick={() => setMode('serious')}>Serious</button>
    </div>
  );
}
