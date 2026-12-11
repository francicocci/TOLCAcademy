import { useState } from 'react';
import usePrepStore from '../../state/usePrepStore.js';
import { computeLevelInfo, computeDayStreak, DRAGON_ELEMENTS, ROOM_DECOR_ITEMS, ROOM_RUGS, ROOM_CARPET_PALETTES, OBJECT_PALETTES } from '../../state/store.js';

function StatBar({ label, value, color }) {
  const v = Math.round(Math.min(100, Math.max(0, value)));
  return (
    <div className="progress-row">
      <div className="progress-meta"><span>{label}</span><strong>{v}%</strong></div>
      <div className="progress-track" role="progressbar" aria-label={label} aria-valuemin="0" aria-valuemax="100" aria-valuenow={v}>
        <div className="progress-fill" style={{ width: `${v}%`, background: color }} />
      </div>
    </div>
  );
}

/** Dragon Tamagotchi panel: stats, care actions, shop/inventory — all via legacy engine actions. */
export default function DragonCarePanel({ showShop = true, showCare = true }) {
  const state = usePrepStore((s) => s.state);
  const { careForDragon, buyOrToggleRoomItem, toggleEverstone, setRoomStyle, setRoomItemPalette, updateDragonProfile } = usePrepStore.getState();
  const d = state.dragon;
  const lvl = computeLevelInfo(d.xp, d.species, d.everstoneEquipped ? d.everstoneStageId : null);
  const day = computeDayStreak(state);
  const [shopTab, setShopTab] = useState('buy'); // 'buy' | 'owned' (F29 sequencing)
  const showOwned = shopTab === 'owned';
  const [confirmBuyId, setConfirmBuyId] = useState(null);
  const care = (action) => careForDragon(action);

  return (
    <div className="card">
      <span className="card-tag">Dragon Companion · {d.species === 'volt' ? 'Volt Dragon' : 'Ember Dragon'}</span>
      <h2 style={{ marginTop: 0 }}>{d.name} — Lv {lvl.level} {lvl.stage.name}</h2>
      <div className="xp-row"><span>Level progress</span><strong>{lvl.currentInLevel} / {lvl.nextStep} XP</strong></div>
      <div className="xp-bar" role="progressbar" aria-label="Level progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow={lvl.pct}>
        <div className="xp-fill" style={{ width: `${lvl.pct}%` }} />
      </div>
      {showCare && <><StatBar label="Bond" value={d.bond} color="#f43f5e" />
      <StatBar label="Energy" value={d.energy} color="#f29f2e" />
      <p className="muted-sm" aria-label={`${d.starberries} Starberries, ${d.essence} Essence, ${d.streak} answer streak, ${day.days} day study streak, daily quest ${d.daily?.solved ?? 0} of ${d.daily?.goal ?? 5}`}>
        🍓 {d.starberries} Starberries · ◆ {d.essence} Essence · Answer streak {d.streak} (best {d.bestStreak}) · Studied {day.days} day{day.days === 1 ? '' : 's'} in a row ·
        Daily quest {d.daily?.solved ?? 0}/{d.daily?.goal ?? 5}
      </p>
      <p className="muted-sm">Starberries = earned from correct answers, spent on food &amp; decor · Essence = daily quests &amp; streaks, spent on training · Bond/Energy rise with care.</p>
      <p className="muted-sm">{d.lastActionText}</p>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', margin: '10px 0' }}>
        <button type="button" className="btn btn-sm" onClick={() => care('feed')} disabled={d.starberries < 1}>Feed · −1 berry · +18 energy · +15 XP</button>
        <button type="button" className="btn btn-sm" onClick={() => care('treat')} disabled={d.starberries < 2}>Honey Tea · −2 berries · +35 energy</button>
        <button type="button" className="btn btn-sm" onClick={() => care('train')} disabled={d.essence < 1}>Train · −1 essence · +45 XP · −8 energy</button>
        <button type="button" className="btn btn-sm" onClick={() => care('pet')}>Pet · free · +bond</button>
        <button type="button" className="btn btn-sm" onClick={() => care('sleep')}>{d.isSleeping ? 'Wake up' : 'Sleep · +20% energy'}</button>
      </div>
      {(d.starberries < 2 || d.essence < 1) && (
        <p className="muted-sm" style={{ margin: '0 0 8px' }}>
          {d.starberries < 1 && 'Feed needs 1 Starberry — earn berries by answering questions correctly. '}
          {d.starberries === 1 && 'Honey Tea needs 2 Starberries. '}
          {d.essence < 1 && 'Train needs 1 Essence — earn Essence from daily quests and streaks.'}
        </p>
      )}

      </>}

      <label style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: '0.9rem' }}>
        <input type="checkbox" checked={d.everstoneOwned && d.everstoneEquipped} onChange={() => toggleEverstone()} />
        Everstone {d.everstoneOwned ? (d.everstoneEquipped ? `(equipped — stays ${lvl.stage.name})` : '(owned)') : '(5 🍓 to buy)'}
      </label>

      <details style={{ marginTop: 12 }}>
        <summary className="muted-sm" style={{ cursor: 'pointer' }}>Customize room &amp; element</summary>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>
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
      </details>

      {showShop && (
        <>
          <div id="sanctuary-shop" style={{ display: 'flex', alignItems: 'center', gap: 10, margin: '14px 0 6px', flexWrap: 'wrap', scrollMarginTop: 90 }}>
            <h3 style={{ margin: 0 }}>Room shop</h3>
            <span role="group" aria-label="Shop filter" style={{ display: 'flex', gap: 6 }}>
              <button type="button" className={`btn btn-sm ${shopTab === 'buy' ? 'btn-primary' : ''}`} aria-pressed={shopTab === 'buy'} onClick={() => setShopTab('buy')}>Buy</button>
              <button type="button" className={`btn btn-sm ${shopTab === 'owned' ? 'btn-primary' : ''}`} aria-pressed={shopTab === 'owned'} onClick={() => setShopTab('owned')}>Owned</button>
            </span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 10 }}>
            {ROOM_DECOR_ITEMS.filter((item) => showOwned || !d.room.unlockedItems?.includes(item.id)).map((item) => {
              const owned = d.room.unlockedItems?.includes(item.id);
              const placed = d.room.placedItems?.includes(item.id);
              return (
                <div key={item.id} className="card" style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <img src={item.sprite} alt="" width="56" height="56" style={{ objectFit: 'contain' }} />
                  <strong style={{ fontSize: '0.92rem' }}>{item.name}</strong>
                  <span className="muted-sm clamp-2" title={item.desc}>{item.desc}</span>
                  <span className="muted-sm">
                    {owned ? (placed ? 'Placed in room' : 'Owned — tucked away')
                      : `Price: ${item.costBerries} berries${item.costEssence ? ` + ${item.costEssence} essence` : ''}`}
                  </span>
                  {placed && (
                    <label className="muted-sm">Colour{' '}
                      <select aria-label={`Palette for ${item.name}`} className="lp-select" style={{ width: 'auto', padding: '4px 6px' }} value={d.room.palettes?.[item.id] || 'default'} onChange={(e) => setRoomItemPalette(item.id, e.target.value)}>
                        {OBJECT_PALETTES.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                      </select>
                    </label>
                  )}
                  {!owned && confirmBuyId === item.id ? (
                    <span style={{ marginTop: 'auto', display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      <button type="button" className="btn btn-sm btn-primary"
                        onClick={() => { buyOrToggleRoomItem(item.id); setConfirmBuyId(null); }}>
                        Confirm · {d.starberries - item.costBerries} berries left
                      </button>
                      <button type="button" className="btn btn-sm" onClick={() => setConfirmBuyId(null)}>Cancel</button>
                    </span>
                  ) : (
                    <button type="button" className="btn btn-sm" style={{ marginTop: 'auto' }}
                      disabled={!owned && (d.starberries < item.costBerries || d.essence < item.costEssence)}
                      onClick={() => (owned ? buyOrToggleRoomItem(item.id) : setConfirmBuyId(item.id))}>
                      {!owned ? 'Buy & place' : placed ? 'Tuck away' : 'Place'}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
          {ROOM_DECOR_ITEMS.filter((i) => d.room.unlockedItems?.includes(i.id)).length > 0 && !showOwned && (
            <p className="muted-sm">Owned items live under the Owned tab.</p>
          )}
          {showOwned && ROOM_DECOR_ITEMS.filter((i) => d.room.unlockedItems?.includes(i.id)).length === 0 && (
            <p className="muted-sm">Nothing owned yet — correct answers earn Starberries for the Buy tab.</p>
          )}
        </>
      )}
    </div>
  );
}
