import usePrepStore from '../../state/usePrepStore.js';
import { computeLevelInfo, computeDayStreak, DRAGON_ELEMENTS, ROOM_DECOR_ITEMS, ROOM_RUGS, ROOM_CARPET_PALETTES, OBJECT_PALETTES } from '../../state/store.js';

function StatBar({ label, value, color }) {
  return (
    <div className="progress-row">
      <div className="progress-meta"><span>{label}</span><strong>{Math.round(value)}%</strong></div>
      <div className="progress-track"><div className="progress-fill" style={{ width: `${Math.min(100, value)}%`, background: color }} /></div>
    </div>
  );
}

/** Dragon Tamagotchi panel: stats, care actions, shop/inventory — all via legacy engine actions. */
export default function DragonCarePanel({ showShop = true }) {
  const state = usePrepStore((s) => s.state);
  const { careForDragon, buyOrToggleRoomItem, toggleEverstone, setRoomStyle, setRoomItemPalette, updateDragonProfile } = usePrepStore.getState();
  const d = state.dragon;
  const lvl = computeLevelInfo(d.xp, d.species, d.everstoneEquipped ? d.everstoneStageId : null);
  const day = computeDayStreak(state);
  const care = (action) => careForDragon(action);

  return (
    <div className="card">
      <span className="card-tag">Dragon Companion · {d.species === 'volt' ? 'Volt Dragon' : 'Ember Dragon'}</span>
      <h3 style={{ marginTop: 0 }}>{d.name} — Lv {lvl.level} {lvl.stage.name}</h3>
      <div className="xp-row"><span>Level progress</span><strong>{lvl.currentInLevel} / {lvl.nextStep} XP</strong></div>
      <div className="xp-bar"><div className="xp-fill" style={{ width: `${lvl.pct}%` }} /></div>
      <StatBar label="Bond" value={d.bond} color="#f43f5e" />
      <StatBar label="Energy" value={d.energy} color="#f29f2e" />
      <p className="muted-sm">
        🍓 {d.starberries} Starberries · ◆ {d.essence} Essence · 🔥 {d.streak} streak (best {d.bestStreak}) · {day.days}-day study streak ·
        Daily quest {d.daily?.solved ?? 0}/{d.daily?.goal ?? 5}
      </p>
      <p className="muted-sm">{d.lastActionText}</p>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', margin: '10px 0' }}>
        <button type="button" className="btn btn-sm" onClick={() => care('feed')} disabled={d.starberries < 1}>Feed 🍓 (1)</button>
        <button type="button" className="btn btn-sm" onClick={() => care('treat')} disabled={d.starberries < 2}>Honey Tea (2)</button>
        <button type="button" className="btn btn-sm" onClick={() => care('train')} disabled={d.essence < 1}>Train ◆ (1)</button>
        <button type="button" className="btn btn-sm btn-primary" onClick={() => care('pet')}>Pet ♥</button>
        <button type="button" className="btn btn-sm" onClick={() => care('sleep')}>{d.isSleeping ? 'Wake up' : 'Sleep'}</button>
      </div>

      <label style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: '0.9rem' }}>
        <input type="checkbox" checked={d.everstoneOwned && d.everstoneEquipped} onChange={() => toggleEverstone()} />
        Everstone {d.everstoneOwned ? (d.everstoneEquipped ? `(equipped — stays ${lvl.stage.name})` : '(owned)') : '(5 🍓 to buy)'}
      </label>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
        <label className="muted-sm">Element <select className="lp-select" style={{ width: 'auto' }} value={d.element} onChange={(e) => updateDragonProfile({ element: e.target.value })}>
          {DRAGON_ELEMENTS.filter((el) => !el.chapterOnly || d.unlockedTints?.includes(el.id)).map((el) => <option key={el.id} value={el.id}>{el.name}</option>)}
        </select></label>
        <label className="muted-sm">Rug <select className="lp-select" style={{ width: 'auto' }} value={d.room.rug} onChange={(e) => setRoomStyle({ rug: e.target.value })}>
          {ROOM_RUGS.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
        </select></label>
        <label className="muted-sm">Rug colour <select className="lp-select" style={{ width: 'auto' }} value={d.room.rugPalette} onChange={(e) => setRoomStyle({ rugPalette: e.target.value })}>
          {ROOM_CARPET_PALETTES.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
        </select></label>
      </div>

      {showShop && (
        <>
          <h4 style={{ marginBottom: 6 }}>Room shop &amp; inventory</h4>
          <div style={{ display: 'grid', gap: 8 }}>
            {ROOM_DECOR_ITEMS.map((item) => {
              const owned = d.room.unlockedItems?.includes(item.id);
              const placed = d.room.placedItems?.includes(item.id);
              return (
                <div key={item.id} style={{ display: 'flex', gap: 10, alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <img src={item.sprite} alt="" width="36" height="36" style={{ objectFit: 'contain' }} />
                    <span><strong style={{ fontSize: '0.9rem' }}>{item.name}</strong><br /><span className="muted-sm">{item.desc} · {owned ? (placed ? 'Placed' : 'Owned') : `${item.costBerries}🍓 ${item.costEssence ? `· ${item.costEssence}◆` : ''}`}</span></span>
                  </span>
                  <span style={{ display: 'flex', gap: 6 }}>
                    {owned && <select aria-label={`Palette for ${item.name}`} className="lp-select" style={{ width: 'auto', padding: '4px 6px' }} value={d.room.palettes?.[item.id] || 'default'} onChange={(e) => setRoomItemPalette(item.id, e.target.value)}>
                      {OBJECT_PALETTES.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                    </select>}
                    <button type="button" className="btn btn-sm" onClick={() => buyOrToggleRoomItem(item.id)}>
                      {!owned ? 'Buy' : placed ? 'Tuck away' : 'Place'}
                    </button>
                  </span>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
