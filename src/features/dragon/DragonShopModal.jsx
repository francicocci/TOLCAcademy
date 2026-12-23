import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import usePrepStore from '../../state/usePrepStore.js';
import {
  computeLevelInfo,
  DRAGON_ACCESSORIES,
  DRAGON_ELEMENTS,
  DRAGON_FOOD_ITEMS,
  FOOD_PALETTES,
  OBJECT_PALETTES,
  ROOM_CARPET_PALETTES,
  ROOM_DECOR_ITEMS,
  ROOM_RUGS,
} from '../../state/store.js';
import AnimatedDragon from '../../components/AnimatedDragon.jsx';
import useFocusTrap from '../../utils/useFocusTrap.js';
import { playSfx } from '../../utils/soundEngine.js';

const SHOP_TABS = [
  ['food', 'Food'],
  ['furniture', 'Furniture'],
  ['accessories', 'Accessories'],
];

const RUG_THUMBS = {
  'hearth-woven': './assets/sprites/decor-carpet-woven.png',
  'plush-oval': './assets/sprites/decor-carpet-oval.png',
  'star-runner': './assets/sprites/decor-carpet-star.png',
};

function renderCost(berries, essence) {
  return (
    <>
      {berries > 0 && (
        <>
          <img src="./assets/sprites/icon-starberry.png" alt="" aria-hidden="true" className="shop2-cta-icon" />
          <span>{berries}</span>
        </>
      )}
      {berries > 0 && essence > 0 && <span aria-hidden="true">·</span>}
      {essence > 0 && <span>{essence} ◆</span>}
    </>
  );
}

function formatCostLabel(berries, essence) {
  const parts = [];
  if (berries > 0) parts.push(`${berries} ${berries === 1 ? 'Starberry' : 'Starberries'}`);
  if (essence > 0) parts.push(`${essence} Essence`);
  return parts.join(', ');
}

/**
 * Box-free Shop overlay (portaled like Profile): interactive spotlight carousel
 * with live colour palettes across Food, Furniture, and Accessories.
 */
export default function DragonShopModal({ onClose }) {
  const state = usePrepStore((s) => s.state);
  const {
    buyDragonFood,
    buyOrToggleRoomItem,
    setRoomItemPalette,
    setRoomStyle,
    buyOrToggleAccessory,
    setAccessoryPalette,
    unlockOrSelectElement,
  } = usePrepStore.getState();

  const d = state.dragon;
  const lvl = computeLevelInfo(d.xp, d.species, d.everstoneEquipped ? d.everstoneStageId : null);

  const [tab, setTab] = useState('food');
  const [idx, setIdx] = useState(0);
  const [draftPalettes, setDraftPalettes] = useState({});
  const [pulseMsg, setPulseMsg] = useState('');
  const pulseTimer = useRef(null);
  const touchStartX = useRef(null);
  const sheetRef = useRef(null);
  const closeBtnRef = useRef(null);
  useFocusTrap(true, sheetRef, { initialFocusRef: closeBtnRef });

  const items = useMemo(() => {
    if (tab === 'food') {
      return DRAGON_FOOD_ITEMS.map((f) => ({ ...f, _kind: 'food' }));
    }
    if (tab === 'furniture') {
      const decor = ROOM_DECOR_ITEMS.map((it) => ({ ...it, _kind: 'decor' }));
      const rugs = ROOM_RUGS.filter((r) => r.id !== 'none').map((r) => ({
        id: `rug:${r.id}`,
        rugId: r.id,
        name: r.name,
        sprite: RUG_THUMBS[r.id] || r.sprite,
        costBerries: 0,
        costEssence: 0,
        _kind: 'rug',
      }));
      return [...decor, ...rugs];
    }
    return DRAGON_ACCESSORIES.map((a) => ({ ...a, _kind: 'accessory' }));
  }, [tab]);

  const safeIdx = items.length ? ((idx % items.length) + items.length) % items.length : 0;
  const active = items[safeIdx];

  const unlockedDecor = useMemo(() => new Set(d.room?.unlockedItems || []), [d.room?.unlockedItems]);
  const placedDecor = useMemo(() => new Set(d.room?.placedItems || []), [d.room?.placedItems]);
  const ownedAcc = useMemo(() => new Set(d.ownedAccessories || []), [d.ownedAccessories]);
  const unlockedTints = useMemo(
    () => new Set(Array.isArray(d.unlockedTints) && d.unlockedTints.length ? d.unlockedTints : ['pyro', 'aero', 'crystal', 'void']),
    [d.unlockedTints],
  );

  const flash = (msg) => {
    setPulseMsg(msg);
    clearTimeout(pulseTimer.current);
    pulseTimer.current = setTimeout(() => setPulseMsg(''), 950);
  };

  useEffect(() => () => clearTimeout(pulseTimer.current), []);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') { e.preventDefault(); onClose(); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); setIdx((v) => v - 1); setPulseMsg(''); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); setIdx((v) => v + 1); setPulseMsg(''); }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  if (!active) return null;

  // Palette list & current selection for the spotlighted item
  let palettes = OBJECT_PALETTES;
  let currentPalId = draftPalettes[active.id] || 'default';

  if (active._kind === 'food') {
    palettes = FOOD_PALETTES;
    currentPalId = draftPalettes[active.id] || 'classic';
  } else if (active._kind === 'decor') {
    palettes = OBJECT_PALETTES;
    currentPalId = draftPalettes[active.id] || d.room?.palettes?.[active.id] || 'default';
  } else if (active._kind === 'rug') {
    palettes = ROOM_CARPET_PALETTES;
    currentPalId = draftPalettes[active.id] || d.room?.rugPalette || 'crimson';
  } else if (active._kind === 'accessory' && active.kind === 'scales') {
    palettes = DRAGON_ELEMENTS.map((el) => ({
      id: el.id,
      name: el.name,
      swatch: el.secondary || el.primary,
      filter: 'none',
      locked: !!el.chapterOnly && !unlockedTints.has(el.id),
    }));
    currentPalId = draftPalettes[active.id] || d.element || 'pyro';
  } else if (active._kind === 'accessory') {
    palettes = OBJECT_PALETTES;
    currentPalId = draftPalettes[active.id] || d.accessoryPalettes?.[active.id] || 'default';
  }

  const activePal = palettes.find((p) => p.id === currentPalId) || palettes[0];
  const glowColor = activePal?.swatch || '#f29f2e';

  const pickPalette = (palId) => {
    setDraftPalettes((prev) => ({ ...prev, [active.id]: palId }));
    if (active._kind === 'decor' && unlockedDecor.has(active.id)) {
      setRoomItemPalette(active.id, palId);
    } else if (active._kind === 'rug' && d.room?.rug === active.rugId) {
      setRoomStyle({ rugPalette: palId });
    } else if (active._kind === 'accessory' && active.kind === 'scales') {
      const elDef = DRAGON_ELEMENTS.find((e) => e.id === palId);
      if (!elDef?.chapterOnly || unlockedTints.has(palId)) {
        unlockOrSelectElement(palId);
      }
    } else if (active._kind === 'accessory') {
      const isOwned = active.kind === 'everstone' ? !!d.everstoneOwned : ownedAcc.has(active.id);
      if (isOwned) setAccessoryPalette(active.id, palId);
    }
  };

  // Status tag & primary action pill
  let statusTag = active.tag || '';
  let actionLabel = 'Buy';
  let actionAriaLabel = undefined;
  let actionDisabled = false;
  let actionActive = false;
  let onAction = () => {};

  if (active._kind === 'food') {
    const canAfford = d.starberries >= active.costBerries && d.essence >= active.costEssence;
    statusTag = pulseMsg || active.tag;
    actionLabel = <>Feed · {renderCost(active.costBerries, active.costEssence)}</>;
    actionAriaLabel = `Feed for ${formatCostLabel(active.costBerries, active.costEssence)}`;
    actionDisabled = !canAfford;
    onAction = () => {
      if (buyDragonFood(active.id)) {
        playSfx('buy');
        flash(`Yum! +${active.energy}% ⚡`);
      }
    };
  } else if (active._kind === 'decor') {
    const owned = unlockedDecor.has(active.id);
    const placed = placedDecor.has(active.id);
    const canAfford = d.starberries >= active.costBerries && d.essence >= active.costEssence;
    statusTag = owned ? (placed ? 'In room' : 'Stored') : (active.zone === 'ceiling' ? 'Ceiling' : 'Floor');
    if (!owned) {
      actionLabel = <>Buy · {renderCost(active.costBerries, active.costEssence)}</>;
      actionAriaLabel = `Buy for ${formatCostLabel(active.costBerries, active.costEssence)}`;
      actionDisabled = !canAfford;
      onAction = () => {
        if (buyOrToggleRoomItem(active.id, currentPalId)) {
          playSfx('buy');
          flash('Placed!');
        }
      };
    } else if (placed) {
      actionLabel = 'In room ✓';
      actionActive = true;
      onAction = () => buyOrToggleRoomItem(active.id, currentPalId);
    } else {
      actionLabel = 'Place';
      onAction = () => buyOrToggleRoomItem(active.id, currentPalId);
    }
  } else if (active._kind === 'rug') {
    const isActiveRug = d.room?.rug === active.rugId;
    statusTag = isActiveRug ? 'Active rug' : 'Rug';
    if (isActiveRug) {
      actionLabel = 'Active ✓';
      actionActive = true;
      onAction = () => setRoomStyle({ rug: 'none' });
    } else {
      actionLabel = 'Place rug';
      onAction = () => setRoomStyle({ rug: active.rugId, rugPalette: currentPalId });
    }
  } else if (active._kind === 'accessory' && active.kind === 'scales') {
    const elDef = DRAGON_ELEMENTS.find((e) => e.id === currentPalId) || DRAGON_ELEMENTS[0];
    const isUnlocked = !elDef.chapterOnly || unlockedTints.has(elDef.id);
    const isEquipped = d.element === elDef.id;
    statusTag = elDef.name;
    if (isEquipped) {
      actionLabel = 'Active ✓';
      actionActive = true;
      actionDisabled = true;
    } else if (isUnlocked) {
      actionLabel = 'Equip';
      onAction = () => unlockOrSelectElement(elDef.id);
    } else {
      actionLabel = 'Unlock · 2 ◆';
      actionAriaLabel = 'Unlock for 2 Essence';
      actionDisabled = d.essence < 2;
      onAction = () => {
        if (unlockOrSelectElement(elDef.id)) {
          playSfx('buy');
          flash('Unlocked!');
        }
      };
    }
  } else if (active._kind === 'accessory') {
    const isEverstone = active.kind === 'everstone';
    const owned = isEverstone ? !!d.everstoneOwned : ownedAcc.has(active.id);
    const equipped = isEverstone ? (!!d.everstoneOwned && !!d.everstoneEquipped) : d.equippedAccessory === active.id;
    const canAfford = d.starberries >= active.costBerries && d.essence >= active.costEssence;
    statusTag = owned ? (equipped ? 'Equipped' : 'Owned') : active.tag;
    if (!owned) {
      actionLabel = <>Buy · {renderCost(active.costBerries, active.costEssence)}</>;
      actionAriaLabel = `Buy for ${formatCostLabel(active.costBerries, active.costEssence)}`;
      actionDisabled = !canAfford;
      onAction = () => {
        if (buyOrToggleAccessory(active.id, currentPalId)) {
          playSfx('buy');
          flash('Equipped!');
        }
      };
    } else if (equipped) {
      actionLabel = 'Equipped ✓';
      actionActive = true;
      onAction = () => buyOrToggleAccessory(active.id, currentPalId);
    } else {
      actionLabel = 'Equip';
      onAction = () => buyOrToggleAccessory(active.id, currentPalId);
    }
  }

  const switchTab = (nextTab) => {
    setTab(nextTab);
    setIdx(0);
    setPulseMsg('');
  };

  const step = (delta) => {
    setIdx((v) => v + delta);
    setPulseMsg('');
  };

  const onTouchStart = (e) => { touchStartX.current = e.touches?.[0]?.clientX ?? null; };
  const onTouchEnd = (e) => {
    if (touchStartX.current === null) return;
    const dx = (e.changedTouches?.[0]?.clientX ?? touchStartX.current) - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(dx) > 36) step(dx < 0 ? 1 : -1);
  };

  const itemOwnedFlag = (it) => {
    if (it._kind === 'decor') return unlockedDecor.has(it.id);
    if (it._kind === 'rug') return d.room?.rug === it.rugId;
    if (it._kind === 'accessory' && it.kind === 'scales') return true;
    if (it._kind === 'accessory' && it.kind === 'everstone') return !!d.everstoneOwned;
    if (it._kind === 'accessory') return ownedAcc.has(it.id);
    return false;
  };

  const stageDragonTint = active._kind === 'accessory' && active.kind === 'scales'
    ? (d.species === 'volt' && currentPalId === 'pyro' ? '' : `el-${currentPalId}`)
    : (d.species === 'volt' && d.element === 'pyro' ? '' : `el-${d.element || 'pyro'}`);

  return createPortal(
    <div
      className="profile-overlay shop2-overlay"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div ref={sheetRef} tabIndex={-1} className="shop2-sheet" role="dialog" aria-modal="true" aria-label="Dragon Shop">
        <div className="shop2-top">
          <div className="shop2-currencies" aria-label="Your balance">
            <span className="shop2-bal" title="Starberries">
              <img src="./assets/sprites/icon-starberry.png" alt="" className="shop2-bal-icon" />
              {d.starberries}
            </span>
            <span className="shop2-bal" title="Essence">◆ {d.essence}</span>
            {tab === 'food' && (
              <span className="shop2-bal shop2-bal--energy" title="Dragon energy">⚡ {Math.round(d.energy)}%</span>
            )}
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            className="shop2-close"
            aria-label="Close shop"
            onClick={onClose}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </div>

        <nav className="shop2-tabs" role="tablist" aria-label="Shop categories">
          {SHOP_TABS.map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              className={`shop2-tab${tab === id ? ' is-active' : ''}`}
              onClick={() => switchTab(id)}
            >
              {label}
            </button>
          ))}
        </nav>

        <div
          className="shop2-carousel"
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
        >
          <button type="button" className="shop2-arrow" aria-label="Previous item" onClick={() => step(-1)}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="m15 18-6-6 6-6" />
            </svg>
          </button>

          <div className="shop2-spotlight" style={{ '--shop-glow': glowColor }}>
            <div className={`shop2-stage${pulseMsg ? ' is-pulsing' : ''}`}>
              {active._kind === 'accessory' && active.kind === 'scales' ? (
                <AnimatedDragon
                  species={d.species}
                  stageId={lvl.stage.id}
                  className={`shop2-dragon ${stageDragonTint}`}
                />
              ) : active._kind === 'accessory' ? (
                <div className="shop2-acc-preview">
                  <AnimatedDragon
                    species={d.species}
                    stageId={lvl.stage.id}
                    className={`shop2-dragon shop2-dragon--sm ${stageDragonTint}`}
                  />
                  <img
                    src={active.sprite}
                    alt=""
                    className={`shop2-acc-sprite${active.pixelIcon ? ' is-pixel-icon' : ''}`}
                    style={{ filter: activePal?.filter || 'none' }}
                  />
                </div>
              ) : (
                <img
                  src={active.sprite}
                  alt=""
                  className={`shop2-item-img${active.pixelIcon ? ' is-pixel-icon' : ''}${active._kind === 'rug' ? ' is-rug' : ''}`}
                  style={{ filter: activePal?.filter || 'none' }}
                />
              )}
            </div>

            <div className="shop2-meta">
              <h3 className="shop2-name">{active.name}</h3>
              <span className={`shop2-tag${pulseMsg ? ' is-flash' : ''}`}>{statusTag}</span>
            </div>
          </div>

          <button type="button" className="shop2-arrow" aria-label="Next item" onClick={() => step(1)}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="m9 18 6-6-6-6" />
            </svg>
          </button>
        </div>

        {active._kind !== 'food' && palettes.length > 1 && (
          <div className="shop2-palettes" role="group" aria-label={`Palette for ${active.name}`}>
            {palettes.map((p) => {
              const selected = currentPalId === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  className={`shop2-swatch${selected ? ' is-active' : ''}${p.locked ? ' is-locked' : ''}`}
                  style={{ '--swatch': p.swatch }}
                  aria-label={`${p.name}${p.locked ? ' (locked, 2 Essence)' : ''}`}
                  aria-pressed={selected}
                  title={`${p.name}${p.locked ? ' · 2 ◆' : ''}`}
                  onClick={() => pickPalette(p.id)}
                />
              );
            })}
          </div>
        )}

        <div className="shop2-action-wrap">
          <button
            type="button"
            data-sfx="buy"
            className={`shop2-cta${actionActive ? ' is-active' : ''}`}
            disabled={actionDisabled}
            aria-label={actionAriaLabel}
            onClick={onAction}
          >
            {actionLabel}
          </button>
          {actionDisabled && !actionActive && (
            <p className="shop2-disabled-hint">Answer questions to earn Starberries &amp; ◆.</p>
          )}
        </div>

        <div className="shop2-rail" role="listbox" aria-label={`${tab} items`}>
          {items.map((it, i) => {
            const isSel = i === safeIdx;
            const thumbSrc = it.thumb || it.sprite;
            const owned = itemOwnedFlag(it);
            return (
              <button
                key={it.id}
                type="button"
                role="option"
                aria-selected={isSel}
                aria-label={it.name}
                title={it.name}
                className={`shop2-thumb${isSel ? ' is-active' : ''}`}
                onClick={() => { setIdx(i); setPulseMsg(''); }}
              >
                <img src={thumbSrc} alt="" loading="lazy" decoding="async" />
                {owned && <span className="shop2-thumb-dot" aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      </div>
    </div>,
    document.body,
  );
}
