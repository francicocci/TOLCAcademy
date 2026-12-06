import {
  ROOM_CAMERA_ORIGIN,
  ROOM_H,
  ROOM_W,
  TILE_H,
  TILE_H_HALF,
  TILE_W_HALF,
  tileToScreen
} from './habboIsoEngine.js';

export const GRID_COLS = 6;
export const GRID_ROWS = 6;

// Built-in brick hearth occupies (0,1) and (0,2) along the Left Wall
export const BLOCKED_TILES = new Set(['0,1', '0,2']);

export const CEILING_HOOKS = [
  { id: 'ceil-left', label: 'Left Wall Beam', xPct: 28, topPct: 14 },
  { id: 'ceil-center', label: 'Center Beam', xPct: 50, topPct: 5 },
  { id: 'ceil-right', label: 'Right Wall Beam', xPct: 72, topPct: 14 }
];

export function projectFloorPoint(col, row) {
  const { x, y } = tileToScreen(col, row, 0);
  const sx = ROOM_CAMERA_ORIGIN.x + x;
  const sy = ROOM_CAMERA_ORIGIN.y + y + TILE_H * 0.85;
  const xPct = Number(((sx / ROOM_W) * 100).toFixed(2));
  const yPct = Number(((sy / ROOM_H) * 100).toFixed(2));
  const bottomPct = Number((100 - yPct).toFixed(2));
  const zIndex = 200 + Math.round((col + row) * 20 + col);
  return { xPct, yPct, bottomPct, scale: 1, zIndex };
}

export function getFloorCellCenter(col, row) {
  return projectFloorPoint(col, row);
}

export function getFloorCellPolygon(col, row) {
  const { x, y } = tileToScreen(col, row, 0);
  const cx = ROOM_CAMERA_ORIGIN.x + x;
  const topY = ROOM_CAMERA_ORIGIN.y + y;
  const pts = [
    [cx, topY],
    [cx + TILE_W_HALF, topY + TILE_H_HALF],
    [cx, topY + TILE_H],
    [cx - TILE_W_HALF, topY + TILE_H_HALF]
  ];
  return pts.map(([px, py]) => `${px.toFixed(1)},${py.toFixed(1)}`).join(' ');
}

export function isFloorTileBlocked(col, row) {
  if (!Number.isInteger(col) || !Number.isInteger(row)) return true;
  if (col < 0 || col >= GRID_COLS || row < 0 || row >= GRID_ROWS) return true;
  return BLOCKED_TILES.has(`${col},${row}`);
}

export function getWalkableTiles(solidOccupiedSet = new Set()) {
  const tiles = [];
  for (let row = 0; row < GRID_ROWS; row++) {
    for (let col = 0; col < GRID_COLS; col++) {
      const key = `${col},${row}`;
      if (!isFloorTileBlocked(col, row) && !solidOccupiedSet.has(key)) {
        tiles.push({ col, row, ...getFloorCellCenter(col, row) });
      }
    }
  }
  return tiles;
}
