import { useRef, useState } from 'react';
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
  const [shopTab, setShopTab] = useState('buy'); // 'buy' | 'owned' | 'all'
  const [zoneFilter, setZoneFilter] = useState('all'); // 'all' | 'floor' | 'ceiling'
  const [previewPalettes, setPreviewPalettes] = useState({});
  const [justToggledId, setJustToggledId] = useState(null);
  const toggleTimer = useRef(null);
  const [confirmBuyId, setConfirmBuyId] = useState(null);
  const care = (action) => careForDragon(action);

  const unlockedSet = new Set(d.room.unlockedItems || []);
  const placedSet = new Set(d.room.placedItems || []);
  const unownedCount = ROOM_DECOR_ITEMS.filter((i) => !unlockedSet.has(i.id)).length;
  const ownedCount = ROOM_DECOR_ITEMS.length - unownedCount;
  const shopItems = ROOM_DECOR_ITEMS.filter((item) => {
    const owned = unlockedSet.has(item.id);
    if (shopTab === 'buy' && owned) return false;
    if (shopTab === 'owned' && !owned) return false;
    if (zoneFilter !== 'all' && item.zone !== zoneFilter) return false;
    return true;
  });
  const flashItem = (id) => {
    setJustToggledId(id);
    clearTimeout(toggleTimer.current);
    toggleTimer.current = setTimeout(() => setJustToggledId(null), 1800);
  };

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
        <span title="Starberries — earned from correct answers, spent on food and decor">🍓 {d.starberries} Starberries</span> ·{' '}
        <span title="Essence — earned from daily quests and streaks, spent on training">◆ {d.essence} Essence</span> ·{' '}
        <span title="Consecutive correct answers">Answer streak {d.streak} (best {d.bestStreak})</span> · Studied {day.days} day{day.days === 1 ? '' : 's'} in a row ·
        Daily quest {d.daily?.solved ?? 0}/{d.daily?.goal ?? 5}
      </p>
      <p className="muted-sm">{d.lastActionText}</p>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', margin: '10px 0' }}>
        <button type="button" className="btn btn-sm" onClick={() => care('feed')} disabled={d.starberries < 1} title={d.starberries < 1 ? 'Feed needs 1 Starberry — correct answers earn Starberries' : '−1 Starberry · +18 energy · +15 XP'}>Feed</button>
        <button type="button" className="btn btn-sm" onClick={() => care('treat')} disabled={d.starberries < 2} title={d.starberries < 2 ? 'Honey Tea needs 2 Starberries' : '−2 Starberries · +35 energy'}>Honey Tea</button>
        <button type="button" className="btn btn-sm" onClick={() => care('train')} disabled={d.essence < 1} title={d.essence < 1 ? 'Train needs 1 Essence — daily quests and streaks earn Essence' : '−1 Essence · +45 XP · −8 energy'}>Train</button>
        <button type="button" className="btn btn-sm" onClick={() => care('pet')} title="Free · +Bond">Pet</button>
        <button type="button" className="btn btn-sm" onClick={() => care('sleep')} title="+20% energy">{d.isSleeping ? 'Wake up' : 'Sleep'}</button>
      </div>
      {(d.starberries < 2 || d.essence < 1) && (
        <p className="muted-sm" style={{ margin: '0 0 8px' }}>
          {d.starberries < 1 && 'Feed needs 1 Starberry — earn Starberries from correct answers. '}
          {d.starberries === 1 && 'Honey Tea needs 2 Starberries. '}
          {d.essence < 1 && 'Train needs 1 Essence — daily quests and streaks earn Essence.'}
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
          <label className="muted-sm">Element <select className="lp-select" value={d.element} onChange={(e) => updateDragonProfile({ element: e.target.value })}>
            {DRAGON_ELEMENTS.filter((el) => !el.chapterOnly || d.unlockedTints?.includes(el.id)).map((el) => <option key={el.id} value={el.id}>{el.name}</option>)}
          </select></label>
          <label className="muted-sm">Rug <select className="lp-select" value={d.room.rug} onChange={(e) => setRoomStyle({ rug: e.target.value })}>
            {ROOM_RUGS.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
          </select></label>
          <label className="muted-sm">Rug colour <select className="lp-select" value={d.room.rugPalette} onChange={(e) => setRoomStyle({ rugPalette: e.target.value })}>
            {ROOM_CARPET_PALETTES.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
          </select></label>
        </div>
      </details>

      {showShop && (
        <section className="shop-panel" aria-label="Room Shop">
          <div id="sanctuary-shop" className="shop-head" style={{ scrollMarginTop: 90 }}>
            <div className="shop-title-row">
              <h3 style={{ margin: 0 }}>Room Shop</h3>
              <div className="shop-balances" aria-label="Your currencies">
                <span className="tool-pill" title="Starberries">{d.starberries} 🍓</span>
                <span className="tool-pill" title="Essence">{d.essence} ◆</span>
              </div>
            </div>
            <div className="shop-controls">
              <div className="shop-seg" role="group" aria-label="Shop filter">
                <button type="button" className={`btn btn-sm${shopTab === 'buy' ? ' btn-primary' : ''}`} aria-pressed={shopTab === 'buy'} onClick={() => setShopTab('buy')}>Shop ({unownedCount})</button>
                <button type="button" className={`btn btn-sm${shopTab === 'owned' ? ' btn-primary' : ''}`} aria-pressed={shopTab === 'owned'} onClick={() => setShopTab('owned')}>Owned ({ownedCount})</button>
                <button type="button" className={`btn btn-sm${shopTab === 'all' ? ' btn-primary' : ''}`} aria-pressed={shopTab === 'all'} onClick={() => setShopTab('all')}>All ({ROOM_DECOR_ITEMS.length})</button>
              </div>
              <div className="shop-seg" role="group" aria-label="Placement zone">
                {[['all', 'All zones'], ['floor', 'Floor'], ['ceiling', 'Ceiling']].map(([z, label]) => (
                  <button key={z} type="button" className={`btn btn-sm${zoneFilter === z ? ' btn-primary' : ''}`} aria-pressed={zoneFilter === z} onClick={() => setZoneFilter(z)}>{label}</button>
                ))}
              </div>
            </div>
          </div>

          {shopItems.length === 0 ? (
            <div className="shop-empty">
              <span className="muted-sm">
                {shopTab === 'buy' && unownedCount === 0
                  ? 'You own every item in the sanctuary shop!'
                  : 'No items match this filter.'}
              </span>
              {shopTab === 'buy' && unownedCount === 0 ? (
                <button type="button" className="btn btn-sm btn-primary" onClick={() => { setShopTab('owned'); setZoneFilter('all'); }}>Browse Owned</button>
              ) : (
                <button type="button" className="btn btn-sm" onClick={() => setZoneFilter('all')}>Show all zones</button>
              )}
            </div>
          ) : (
            <div className="shop-grid">
              {shopItems.map((item) => {
                const owned = unlockedSet.has(item.id);
                const placed = placedSet.has(item.id);
                const canAfford = d.starberries >= item.costBerries && d.essence >= item.costEssence;
                const activePalId = previewPalettes[item.id] || d.room.palettes?.[item.id] || 'default';
                const activePal = OBJECT_PALETTES.find((p) => p.id === activePalId) || OBJECT_PALETTES[0];
                const justUpdated = justToggledId === item.id;
                return (
                  <article
                    key={item.id}
                    className={`shop-item${placed ? ' is-placed' : ''}${!owned && !canAfford ? ' is-locked' : ''}`}
                    title={item.desc}
                  >
                    <div className="shop-item-stage">
                      <img src={item.sprite} alt="" width="64" height="64" style={{ filter: activePal.filter }} />
                      <span className={`shop-badge${owned ? (placed ? ' is-placed' : ' is-stored') : ''}`}>
                        {owned ? (justUpdated ? 'Updated!' : placed ? 'In room' : 'Stored') : (item.zone === 'ceiling' ? 'Ceiling' : 'Floor')}
                      </span>
                    </div>

                    <div className="shop-item-body">
                      <strong className="shop-item-name">{item.name}</strong>
                      <p className="shop-item-desc muted-sm">{item.desc}</p>
                    </div>

                    {placed && (
                      <div className="shop-swatches" role="group" aria-label={`Colour palette for ${item.name}`}>
                        {OBJECT_PALETTES.map((p) => {
                          const savedPal = d.room.palettes?.[item.id] || 'default';
                          const active = savedPal === p.id;
                          return (
                            <button
                              key={p.id}
                              type="button"
                              className={`shop-swatch${active ? ' is-active' : ''}`}
                              style={{ background: p.swatch }}
                              aria-label={`${p.name} colour for ${item.name}`}
                              aria-pressed={active}
                              title={p.name}
                              onMouseEnter={() => setPreviewPalettes((prev) => ({ ...prev, [item.id]: p.id }))}
                              onMouseLeave={() => setPreviewPalettes((prev) => {
                                const next = { ...prev };
                                delete next[item.id];
                                return next;
                              })}
                              onClick={() => setRoomItemPalette(item.id, p.id)}
                            />
                          );
                        })}
                      </div>
                    )}

                    <div className="shop-item-foot">
                      {!owned ? (
                        confirmBuyId === item.id ? (
                          <div className="shop-confirm-row">
                            <button
                              type="button"
                              className="btn btn-sm btn-primary"
                              onClick={() => {
                                buyOrToggleRoomItem(item.id);
                                setConfirmBuyId(null);
                                flashItem(item.id);
                              }}
                            >
                              Confirm ({d.starberries - item.costBerries} 🍓 left)
                            </button>
                            <button type="button" className="btn btn-sm" onClick={() => setConfirmBuyId(null)}>Cancel</button>
                          </div>
                        ) : (
                          <>
                            <span className="shop-price">
                              {item.costBerries} 🍓{item.costEssence ? ` + ${item.costEssence} ◆` : ''}
                            </span>
                            <button
                              type="button"
                              className="btn btn-sm btn-primary"
                              disabled={!canAfford}
                              title={!canAfford ? `Needs ${item.costBerries} Starberries${item.costEssence ? ` + ${item.costEssence} Essence` : ''}` : `Buy & place ${item.name}`}
                              onClick={() => setConfirmBuyId(item.id)}
                            >
                              Buy
                            </button>
                          </>
                        )
                      ) : (
                        <>
                          <button
                            type="button"
                            className={`btn btn-sm${placed ? '' : ' btn-primary'}`}
                            onClick={() => {
                              buyOrToggleRoomItem(item.id);
                              flashItem(item.id);
                            }}
                          >
                            {placed ? 'Tuck away' : 'Place in room'}
                          </button>
                          {(justUpdated || placed) && (
                            <button
                              type="button"
                              className="btn btn-sm shop-view-btn"
                              title="Scroll up to view in room"
                              onClick={() => document.querySelector('.sanctuary-stage-frame')?.scrollIntoView({ behavior: 'smooth', block: 'center' })}
                            >
                              View ↑
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
