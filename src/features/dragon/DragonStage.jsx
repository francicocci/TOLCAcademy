import { useEffect, useRef } from 'react';
import { renderDragonRoom, wireDragonRoomAnimations } from '../../components/DragonArt.js';
import { computeLevelInfo, ROOM_DECOR_ITEMS } from '../../state/store.js';

/**
 * Sanctuary stage. The isometric room renderer (habboIsoEngine projection +
 * DragonArt) is complex, battle-tested DOM/canvas code — it is reused verbatim
 * and mounted by React, then its animation loop is wired imperatively.
 * React owns everything around it (stats, care, shop); the room interior
 * migrates to pure JSX incrementally (see docs/MIGRATION.md parity list).
 */
export default function DragonStage({ dragon, mode = 'gamified', sanctuary = false, editGrid = false, selectedItemId = null, onSelectItem, onMoveFloor, onMoveCeiling }) {
  const ref = useRef(null);
  const lvl = computeLevelInfo(dragon.xp, dragon.species, dragon.everstoneEquipped ? dragon.everstoneStageId : null);
  const html = renderDragonRoom(dragon, { sanctuary, featured: !sanctuary, previewStage: dragon.previewStage, editGrid, selectedItemId });

  useEffect(() => {
    if (!ref.current || mode === 'serious') return undefined;
    wireDragonRoomAnimations(ref.current, { isSerious: mode === 'serious' });
    return undefined;
  }, [mode, dragon.xp, dragon.isSleeping, dragon.lastReaction?.ts, editGrid, selectedItemId]);

  // Edit-grid clicks (legacy data attributes): select furniture, then tap a tile to move it.
  const handleRoomClick = (e) => {
    if (!editGrid) return;
    const sel = e.target.closest?.('[data-select-room-item]');
    if (sel) { onSelectItem?.(sel.dataset.selectRoomItem); return; }
    const floor = e.target.closest?.('[data-grid-floor]');
    if (floor) {
      const [col, row] = floor.dataset.gridFloor.split(',').map(Number);
      onMoveFloor?.(col, row);
      return;
    }
    const ceil = e.target.closest?.('[data-grid-ceiling]');
    if (ceil) onMoveCeiling?.(ceil.dataset.gridCeiling);
  };

  if (mode === 'serious') return null; // Exam Mode hides all dragon visuals (legacy rule).
  const placedNames = (dragon.room?.placedItems || []).map((id) => ROOM_DECOR_ITEMS.find((i) => i.id === id)?.name).filter(Boolean);
  return (
    <div className="dragon-stage-root" onDragStart={(e) => e.preventDefault()} role={editGrid ? 'region' : 'img'} aria-label={`${dragon.name} the ${lvl.stage.name} dragon in its room. Bond ${Math.round(dragon.bond)} percent, energy ${Math.round(dragon.energy)} percent.${dragon.isSleeping ? ' Sleeping.' : ''}${placedNames.length ? ` Placed items: ${placedNames.join(', ')}.` : ''} ${dragon.lastActionText || ''}`}>
      <div ref={ref} onClick={handleRoomClick} dangerouslySetInnerHTML={{ __html: html }} />
    </div>
  );
}
