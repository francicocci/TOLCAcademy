// Ported from AventusM/habbo-pixel-agents
// (isometricMath.ts, isoTypes.ts, isoWallRenderer.ts, isoTileRenderer.ts)

export const TILE_W = 84;
export const TILE_H = 42;
export const TILE_W_HALF = 42;
export const TILE_H_HALF = 21;
export const WALL_HEIGHT = 160;
export const FLOOR_THICKNESS = 10;
export const WALL_THICKNESS = 12;

export const ROOM_W = 580;
export const ROOM_H = 440;
export const ROOM_CAMERA_ORIGIN = { x: 290, y: 174 };

export const STUDY_HEIGHTMAP = [
  '000000',
  '000000',
  '000000',
  '000000',
  '000000',
  '000000'
].join('\n');

export function tileToScreen(tileX, tileY, tileZ = 0) {
  return {
    x: (tileX - tileY) * TILE_W_HALF,
    y: (tileX + tileY) * TILE_H_HALF - tileZ * TILE_H_HALF
  };
}

export function screenToTile(screenX, screenY) {
  return {
    x: screenX / TILE_W + screenY / TILE_H,
    y: screenY / TILE_H - screenX / TILE_W
  };
}

export function parseHeightmap(heightmap) {
  const rows = heightmap.split(/\r?\n/);
  const width = Math.max(...rows.map(row => row.length));
  const height = rows.length;
  const tiles = [];

  for (let y = 0; y < height; y++) {
    const row = [];
    const rowStr = rows[y];
    for (let x = 0; x < width; x++) {
      const ch = rowStr[x];
      if (ch !== undefined && ch >= '0' && ch <= '9') {
        row.push({ height: parseInt(ch, 10) });
      } else {
        row.push(null);
      }
    }
    tiles.push(row);
  }
  return { tiles, width, height };
}

export function hsbToHsl({ h, s, b }) {
  const sNorm = s / 100;
  const bNorm = b / 100;
  const lNorm = (bNorm * (2 - sNorm)) / 2;
  let sHslNorm = 0;
  if (lNorm > 0 && lNorm < 1) {
    sHslNorm = (bNorm - lNorm) / Math.min(lNorm, 1 - lNorm);
  }
  return {
    h,
    s: Math.round(sHslNorm * 100),
    l: Math.round(lNorm * 100)
  };
}

export function tileColors(hsb) {
  const { h, s, l } = hsbToHsl(hsb);
  return {
    top: `hsl(${h}, ${s}%, ${l}%)`,
    left: `hsl(${h}, ${s}%, ${Math.max(0, l - 10)}%)`,
    right: `hsl(${h}, ${s}%, ${Math.max(0, l - 20)}%)`
  };
}

export function depthSort(renderables) {
  return [...renderables].sort((a, b) => {
    const depthA = a.tileX + a.tileY + a.tileZ * 0.001;
    const depthB = b.tileX + b.tileY + b.tileZ * 0.001;
    if (depthA !== depthB) return depthA - depthB;
    return a.tileX - b.tileX;
  });
}

export function computeCameraOrigin(grid, viewW = ROOM_W, viewH = ROOM_H) {
  let minSx = Infinity;
  let maxSx = -Infinity;
  let minSy = Infinity;
  let maxSy = -Infinity;
  let hasNonVoid = false;

  for (let ty = 0; ty < grid.height; ty++) {
    for (let tx = 0; tx < grid.width; tx++) {
      if (grid.tiles[ty][tx] == null) continue;
      hasNonVoid = true;
      const { x: sx, y: sy } = tileToScreen(tx, ty, 0);
      minSx = Math.min(minSx, sx - TILE_W_HALF);
      maxSx = Math.max(maxSx, sx + TILE_W_HALF);
      minSy = Math.min(minSy, sy);
      maxSy = Math.max(maxSy, sy + TILE_H);
    }
  }
  if (!hasNonVoid) return { x: 0, y: 0 };

  const roomW = maxSx - minSx;
  const roomH = (maxSy - minSy) + WALL_HEIGHT;
  return {
    x: Math.floor((viewW - roomW) / 2) - minSx,
    y: Math.floor((viewH - roomH) / 2) - (minSy - WALL_HEIGHT)
  };
}

const THEME_PALETTES = {
  hearth: {
    bgTop: '#331d14',
    bgBot: '#180c08',
    plasterLeft: '#dfc39a',
    plasterRight: '#c7aa82',
    plasterDither: 'rgba(130, 88, 52, 0.14)',
    wainscotLeft: '#703f24',
    wainscotRight: '#5a311c',
    beam: '#3c2113',
    beamHi: '#5a3520',
    ink: '#21100a',
    capTop: '#bfa07e',
    floorA: { h: 24, s: 56, b: 64 },
    floorB: { h: 23, s: 58, b: 59 },
    skyTop: '#0f172a',
    skyBot: '#1e3a5f'
  },
  library: {
    bgTop: '#261a30',
    bgBot: '#130b19',
    plasterLeft: '#d5c1c8',
    plasterRight: '#baa3ae',
    plasterDither: 'rgba(82, 54, 78, 0.14)',
    wainscotLeft: '#4f303c',
    wainscotRight: '#3e232e',
    beam: '#2d1a24',
    beamHi: '#4a2e3d',
    ink: '#1a0c12',
    capTop: '#b09aa4',
    floorA: { h: 22, s: 46, b: 54 },
    floorB: { h: 22, s: 48, b: 49 },
    skyTop: '#0c1026',
    skyBot: '#252652'
  },
  conservatory: {
    bgTop: '#1a2c22',
    bgBot: '#0d1812',
    plasterLeft: '#ced9bd',
    plasterRight: '#b3c1a2',
    plasterDither: 'rgba(64, 92, 58, 0.14)',
    wainscotLeft: '#4e4128',
    wainscotRight: '#3e331f',
    beam: '#2d2416',
    beamHi: '#493c26',
    ink: '#16110a',
    capTop: '#a9b798',
    floorA: { h: 28, s: 44, b: 58 },
    floorB: { h: 28, s: 46, b: 53 },
    skyTop: '#0d1f26',
    skyBot: '#193d42'
  },
  observatory: {
    bgTop: '#171c36',
    bgBot: '#090b1a',
    plasterLeft: '#c5cce0',
    plasterRight: '#aab2c9',
    plasterDither: 'rgba(54, 62, 102, 0.14)',
    wainscotLeft: '#3b334e',
    wainscotRight: '#2d263d',
    beam: '#231c30',
    beamHi: '#3d3354',
    ink: '#100c1a',
    capTop: '#9da5bc',
    floorA: { h: 242, s: 24, b: 48 },
    floorB: { h: 242, s: 26, b: 43 },
    skyTop: '#060918',
    skyBot: '#152047'
  }
};

const CARPET_COLORS = {
  crimson: { main: '#9b222c', inner: '#7a1922', gold: '#e3b35c', trim: '#28110b', fringe: '#ead5ac' },
  amber:   { main: '#b86214', inner: '#8f470c', gold: '#fbe088', trim: '#381f09', fringe: '#f5e4bc' },
  sage:    { main: '#166e4e', inner: '#105239', gold: '#d8c57c', trim: '#0d261c', fringe: '#e5e8d0' },
  indigo:  { main: '#31378f', inner: '#23276b', gold: '#e2c478', trim: '#131538', fringe: '#dde2f4' },
  plum:    { main: '#642478', inner: '#4a1859', gold: '#e7bd78', trim: '#240c2c', fringe: '#ead9ee' }
};

function drawFloorTile(ctx, sx, sy, hsb, tx, ty, ink) {
  const { top, left, right } = tileColors(hsb);
  const d = FLOOR_THICKNESS;

  // Extruded front-left slab edge
  ctx.beginPath();
  ctx.moveTo(sx - TILE_W_HALF, sy + TILE_H_HALF);
  ctx.lineTo(sx, sy + TILE_H);
  ctx.lineTo(sx, sy + TILE_H + d);
  ctx.lineTo(sx - TILE_W_HALF, sy + TILE_H_HALF + d);
  ctx.closePath();
  ctx.fillStyle = left;
  ctx.fill();
  ctx.strokeStyle = ink;
  ctx.lineWidth = 0.9;
  ctx.stroke();

  // Extruded front-right slab edge
  ctx.beginPath();
  ctx.moveTo(sx, sy + TILE_H);
  ctx.lineTo(sx + TILE_W_HALF, sy + TILE_H_HALF);
  ctx.lineTo(sx + TILE_W_HALF, sy + TILE_H_HALF + d);
  ctx.lineTo(sx, sy + TILE_H + d);
  ctx.closePath();
  ctx.fillStyle = right;
  ctx.fill();
  ctx.strokeStyle = ink;
  ctx.lineWidth = 0.9;
  ctx.stroke();

  // Floor diamond top face
  ctx.beginPath();
  ctx.moveTo(sx, sy);
  ctx.lineTo(sx + TILE_W_HALF, sy + TILE_H_HALF);
  ctx.lineTo(sx, sy + TILE_H);
  ctx.lineTo(sx - TILE_W_HALF, sy + TILE_H_HALF);
  ctx.closePath();
  ctx.fillStyle = top;
  ctx.fill();

  // Crisp hardwood floorboards: 3 parallel planks along tileX axis
  ctx.strokeStyle = 'rgba(38, 17, 10, 0.34)';
  ctx.lineWidth = 1;
  for (const frac of [0.33, 0.67]) {
    const px0 = sx - TILE_W_HALF * frac;
    const py0 = sy + TILE_H_HALF * frac;
    const px1 = sx + TILE_W_HALF * (1 - frac);
    const py1 = sy + TILE_H_HALF * (1 + frac);
    ctx.beginPath();
    ctx.moveTo(px0, py0);
    ctx.lineTo(px1, py1);
    ctx.stroke();
  }

  // Subtle plank highlight line along top plank
  ctx.strokeStyle = 'rgba(255, 224, 176, 0.14)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(sx - TILE_W_HALF * 0.16, sy + TILE_H_HALF * 0.16 + 1);
  ctx.lineTo(sx + TILE_W_HALF * 0.84, sy + TILE_H_HALF * 1.16 + 1);
  ctx.stroke();

  // Subtle staggered plank end-joint notch
  ctx.strokeStyle = 'rgba(38, 17, 10, 0.25)';
  ctx.beginPath();
  if ((tx + ty) % 2 === 0) {
    ctx.moveTo(sx - 6, sy + TILE_H_HALF - 3);
    ctx.lineTo(sx + 6, sy + TILE_H_HALF + 3);
  } else {
    ctx.moveTo(sx - 15, sy + TILE_H_HALF + 1);
    ctx.lineTo(sx - 4, sy + TILE_H_HALF + 6.5);
  }
  ctx.stroke();

  // Soft diamond tile seam
  ctx.strokeStyle = 'rgba(33, 16, 10, 0.22)';
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(sx, sy);
  ctx.lineTo(sx + TILE_W_HALF, sy + TILE_H_HALF);
  ctx.lineTo(sx, sy + TILE_H);
  ctx.lineTo(sx - TILE_W_HALF, sy + TILE_H_HALF);
  ctx.closePath();
  ctx.stroke();
}

function drawQuad(ctx, p0, p1, p2, p3, fill, stroke = null, lw = 1) {
  ctx.beginPath();
  ctx.moveTo(p0.x, p0.y);
  ctx.lineTo(p1.x, p1.y);
  ctx.lineTo(p2.x, p2.y);
  ctx.lineTo(p3.x, p3.y);
  ctx.closePath();
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    ctx.stroke();
  }
}

function drawHalfTimberWallFace(ctx, a, b, height, wainscotH, plasterCol, wainscotCol, ditherCol, beamCol, ink, isLeft, spanTiles) {
  // Base cream plaster wall
  drawQuad(ctx, a, b, { x: b.x, y: b.y - height }, { x: a.x, y: a.y - height }, plasterCol, ink, 1.5);

  // Subtle plaster texture blocks inside clip
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(a.x, a.y - wainscotH);
  ctx.lineTo(b.x, b.y - wainscotH);
  ctx.lineTo(b.x, b.y - height);
  ctx.lineTo(a.x, a.y - height);
  ctx.closePath();
  ctx.clip();
  ctx.fillStyle = ditherCol;
  for (let i = 0; i < 24; i++) {
    const u = ((i * 37) % 97) / 97;
    const v = ((i * 53) % 89) / 89;
    const px = a.x + (b.x - a.x) * u;
    const py = a.y + (b.y - a.y) * u - wainscotH - v * (height - wainscotH - 14);
    ctx.fillRect(Math.floor(px), Math.floor(py), 6, 3);
  }
  ctx.restore();

  // Lower chestnut wood wainscoting + vertical tongue-and-groove slats
  drawQuad(ctx, a, b, { x: b.x, y: b.y - wainscotH }, { x: a.x, y: a.y - wainscotH }, wainscotCol, ink, 1.4);
  ctx.strokeStyle = 'rgba(26, 11, 6, 0.42)';
  ctx.lineWidth = 1;
  const slats = spanTiles * 4;
  for (let i = 1; i < slats; i++) {
    const f = i / slats;
    const sx = a.x + (b.x - a.x) * f;
    const sy = a.y + (b.y - a.y) * f;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx, sy - wainscotH);
    ctx.stroke();
  }

  // Horizontal oak chair rail at wainscotH & top oak header beam
  const drawSlantedBeam = (yOff, thick) => {
    drawQuad(
      ctx,
      { x: a.x, y: a.y - yOff },
      { x: b.x, y: b.y - yOff },
      { x: b.x, y: b.y - yOff - thick },
      { x: a.x, y: a.y - yOff - thick },
      beamCol,
      ink,
      1.2
    );
  };
  drawSlantedBeam(wainscotH, 6);
  drawSlantedBeam(height - 10, 10);

  // Vertical bay timber posts + upper diagonal knee braces
  for (let k = 0; k <= spanTiles; k += 2) {
    const f = k / spanTiles;
    const bx = a.x + (b.x - a.x) * f;
    const by = a.y + (b.y - a.y) * f;
    const halfPost = 3.5;
    ctx.fillStyle = beamCol;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.2;
    ctx.fillRect(bx - halfPost, by - height, halfPost * 2, height);
    ctx.strokeRect(bx - halfPost, by - height, halfPost * 2, height);
  }

  // Diagonal timber knee-braces in outer bays
  const bracePairs = isLeft ? [[0.04, 0.31], [0.69, 0.96]] : [[0.04, 0.31], [0.69, 0.96]];
  for (const [u0, u1] of bracePairs) {
    const mid = Math.abs(u0 - 0.04) < 0.05;
    const postU = mid ? 0.02 : 0.98;
    const topU = mid ? u1 : u0;
    const px = a.x + (b.x - a.x) * postU;
    const py = a.y + (b.y - a.y) * postU - (height - 32);
    const tx = a.x + (b.x - a.x) * topU;
    const ty = a.y + (b.y - a.y) * topU - (height - 10);
    drawQuad(
      ctx,
      { x: px, y: py },
      { x: tx, y: ty },
      { x: tx, y: ty + 6 },
      { x: px, y: py + 6 },
      beamCol,
      ink,
      1
    );
  }
}

function drawStudyWalls(ctx, grid, origin, theme) {
  const capD = WALL_THICKNESS;
  const topCorner = tileToScreen(0, 0, 0);
  const cx0 = topCorner.x + origin.x;
  const cy0 = topCorner.y + origin.y;

  const leftFront = tileToScreen(0, grid.height - 1, 0);
  const lfX = leftFront.x + origin.x - TILE_W_HALF;
  const lfY = leftFront.y + origin.y + TILE_H_HALF;

  const rightFront = tileToScreen(grid.width - 1, 0, 0);
  const rfX = rightFront.x + origin.x + TILE_W_HALF;
  const rfY = rightFront.y + origin.y + TILE_H_HALF;

  const lOut = { x: cx0 - capD, y: cy0 - capD / 2 };
  const lfOut = { x: lfX - capD, y: lfY - capD / 2 };
  const rOut = { x: cx0 + capD, y: cy0 - capD / 2 };
  const rfOut = { x: rfX + capD, y: rfY - capD / 2 };
  const cOut = { x: cx0, y: cy0 - capD };
  const wainscotH = 48;

  // --- LEFT WALL & RIGHT WALL ---
  drawHalfTimberWallFace(
    ctx, lOut, lfOut, WALL_HEIGHT, wainscotH,
    theme.plasterLeft, theme.wainscotLeft, theme.plasterDither,
    theme.beam, theme.ink, true, grid.height
  );
  drawHalfTimberWallFace(
    ctx, rOut, rfOut, WALL_HEIGHT, wainscotH,
    theme.plasterRight, theme.wainscotRight, theme.plasterDither,
    theme.beam, theme.ink, false, grid.width
  );

  // Wall top caps, outer slab thicknesses, baseboards & corner post
  drawQuad(ctx, { x: lOut.x, y: lOut.y - WALL_HEIGHT }, { x: lfOut.x, y: lfOut.y - WALL_HEIGHT }, { x: lfX, y: lfY - WALL_HEIGHT }, { x: cx0, y: cy0 - WALL_HEIGHT }, theme.capTop, theme.ink, 1.2);
  drawQuad(ctx, { x: rOut.x, y: rOut.y - WALL_HEIGHT }, { x: rfOut.x, y: rfOut.y - WALL_HEIGHT }, { x: rfX, y: rfY - WALL_HEIGHT }, { x: cx0, y: cy0 - WALL_HEIGHT }, theme.capTop, theme.ink, 1.2);
  drawQuad(ctx, { x: cOut.x, y: cOut.y - WALL_HEIGHT }, { x: rOut.x, y: rOut.y - WALL_HEIGHT }, { x: cx0, y: cy0 - WALL_HEIGHT }, { x: lOut.x, y: lOut.y - WALL_HEIGHT }, theme.capTop, theme.ink, 1.2);

  drawQuad(ctx, { x: lfOut.x, y: lfOut.y - WALL_HEIGHT }, { x: lfX, y: lfY - WALL_HEIGHT }, { x: lfX, y: lfY + FLOOR_THICKNESS }, { x: lfOut.x, y: lfOut.y + FLOOR_THICKNESS }, theme.beam, theme.ink, 1.4);
  drawQuad(ctx, { x: rfOut.x, y: rfOut.y - WALL_HEIGHT }, { x: rfX, y: rfY - WALL_HEIGHT }, { x: rfX, y: rfY + FLOOR_THICKNESS }, { x: rfOut.x, y: rfOut.y + FLOOR_THICKNESS }, theme.beam, theme.ink, 1.4);

  // Baseboards
  drawQuad(ctx, lOut, lfOut, { x: lfX, y: lfY }, { x: cx0, y: cy0 }, theme.beamHi, theme.ink, 1.1);
  drawQuad(ctx, rOut, rfOut, { x: rfX, y: rfY }, { x: cx0, y: cy0 }, theme.beam, theme.ink, 1.1);

  // Corner post bridging (0,0) seam
  drawQuad(ctx, { x: lOut.x, y: lOut.y - WALL_HEIGHT }, { x: cx0, y: cy0 - WALL_HEIGHT }, { x: cx0, y: cy0 }, lOut, theme.beam, theme.ink, 1.2);
  drawQuad(ctx, { x: rOut.x, y: rOut.y - WALL_HEIGHT }, { x: cx0, y: cy0 - WALL_HEIGHT }, { x: cx0, y: cy0 }, rOut, theme.beamHi, theme.ink, 1.2);

  // --- RIGHT WALL ARCHED MOONLIT WINDOW (ty = 0, tx = 2.45..4.15) ---
  const wL = tileToScreen(2.45, 0, 0);
  const wR = tileToScreen(4.15, 0, 0);
  const wx0 = origin.x + wL.x + capD * 0.45;
  const wy0 = origin.y + wL.y - capD * 0.22;
  const wx1 = origin.x + wR.x + capD * 0.45;
  const wy1 = origin.y + wR.y - capD * 0.22;
  const sillY = 46;
  const archTopY = 128;
  const midX = (wx0 + wx1) / 2;
  const midBaseY = (wy0 + wy1) / 2;

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(wx0, wy0 - sillY);
  ctx.lineTo(wx0, wy0 - archTopY + 18);
  ctx.quadraticCurveTo(midX, midBaseY - archTopY - 16, wx1, wy1 - archTopY + 18);
  ctx.lineTo(wx1, wy1 - sillY);
  ctx.closePath();
  const skyGrad = ctx.createLinearGradient(midX, midBaseY - archTopY, midX, midBaseY - sillY);
  skyGrad.addColorStop(0, theme.skyTop);
  skyGrad.addColorStop(1, theme.skyBot);
  ctx.fillStyle = skyGrad;
  ctx.fill();
  ctx.strokeStyle = theme.beam;
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.strokeStyle = theme.ink;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.clip();
  // Glowing crescent moon
  ctx.fillStyle = '#fef3c7';
  ctx.beginPath();
  ctx.arc(wx0 + 22, wy0 - 94, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = theme.skyTop;
  ctx.beginPath();
  ctx.arc(wx0 + 26, wy0 - 97, 8, 0, Math.PI * 2);
  ctx.fill();
  // Crisp starry dots
  ctx.fillStyle = '#fde68a';
  for (const [sxOff, syOff] of [[44, -104], [54, -78], [16, -66], [48, -58], [32, -72]]) {
    ctx.fillRect(Math.floor(wx0 + sxOff), Math.floor(wy0 + syOff), 2.5, 2.5);
  }
  // Wooden mullions
  ctx.strokeStyle = theme.beam;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(midX, midBaseY - sillY);
  ctx.lineTo(midX, midBaseY - archTopY - 6);
  ctx.moveTo(wx0, wy0 - 80);
  ctx.lineTo(wx1, wy1 - 80);
  ctx.stroke();
  ctx.restore();

  // Oak windowsill
  drawQuad(
    ctx,
    { x: wx0 - 5, y: wy0 - sillY },
    { x: wx1 + 5, y: wy1 - sillY },
    { x: wx1 + 5, y: wy1 - sillY + 7 },
    { x: wx0 - 5, y: wy0 - sillY + 7 },
    '#7c482b',
    theme.ink,
    1.5
  );

  // --- LEFT WALL BRICK HEARTH FIREPLACE (tx = 0, ty = 0.85..2.85) ---
  const fBack = tileToScreen(0, 0.85, 0);
  const fFront = tileToScreen(0, 2.85, 0);
  const bx0 = origin.x + fBack.x - 4;
  const by0 = origin.y + fBack.y - 2;
  const bx1 = origin.x + fFront.x - 4;
  const by1 = origin.y + fFront.y - 2;
  const jx = 16; // chimney breast projection along +tileX (slope +0.5)
  const jy = 8;
  const mantelH = 74;

  // Stone hearth apron on floor tiles (0,1)..(0,2)
  drawQuad(
    ctx,
    { x: bx0 + jx, y: by0 + jy },
    { x: bx1 + jx, y: by1 + jy },
    { x: bx1 + jx + 16, y: by1 + jy + 8 },
    { x: bx0 + jx + 16, y: by0 + jy + 8 },
    '#6b5a55',
    theme.ink,
    1.3
  );

  // Masonry side return
  drawQuad(
    ctx,
    { x: bx1 + jx, y: by1 + jy },
    { x: bx1, y: by1 },
    { x: bx1, y: by1 - WALL_HEIGHT },
    { x: bx1 + jx, y: by1 + jy - WALL_HEIGHT },
    '#663028',
    theme.ink,
    1.5
  );

  // Chimney breast front face with staggered terracotta bricks
  const f0 = { x: bx0 + jx, y: by0 + jy };
  const f1 = { x: bx1 + jx, y: by1 + jy };
  drawQuad(ctx, f0, f1, { x: f1.x, y: f1.y - WALL_HEIGHT }, { x: f0.x, y: f0.y - WALL_HEIGHT }, '#8b3b2f', theme.ink, 1.6);

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(f0.x, f0.y);
  ctx.lineTo(f1.x, f1.y);
  ctx.lineTo(f1.x, f1.y - WALL_HEIGHT);
  ctx.lineTo(f0.x, f0.y - WALL_HEIGHT);
  ctx.closePath();
  ctx.clip();

  const brickTones = ['#9d4434', '#863529', '#ad513e', '#7a3026'];
  const rows = 14;
  const rowH = WALL_HEIGHT / rows;
  for (let r = 0; r < rows; r++) {
    const cols = 4;
    const offset = (r % 2) * 0.14;
    for (let c = -1; c <= cols; c++) {
      const uA = Math.max(0, (c / cols) + offset);
      const uB = Math.min(1, ((c + 1) / cols) + offset);
      if (uB <= uA) continue;
      const pA = { x: f0.x + (f1.x - f0.x) * uA, y: f0.y + (f1.y - f0.y) * uA - r * rowH };
      const pB = { x: f0.x + (f1.x - f0.x) * uB, y: f0.y + (f1.y - f0.y) * uB - r * rowH };
      drawQuad(
        ctx,
        pA, pB,
        { x: pB.x, y: pB.y - rowH },
        { x: pA.x, y: pA.y - rowH },
        brickTones[(r * 3 + c + 4) % brickTones.length],
        'rgba(34, 15, 11, 0.55)',
        1
      );
    }
  }
  ctx.restore();

  // Arched dark firebox
  const fb0 = tileToScreen(0, 1.25, 0);
  const fb1 = tileToScreen(0, 2.45, 0);
  const fx0 = origin.x + fb0.x - 4 + jx;
  const fy0 = origin.y + fb0.y - 2 + jy;
  const fx1 = origin.x + fb1.x - 4 + jx;
  const fy1 = origin.y + fb1.y - 2 + jy;
  const fmX = (fx0 + fx1) / 2;
  const fmY = (fy0 + fy1) / 2;

  ctx.beginPath();
  ctx.moveTo(fx0, fy0 - 1);
  ctx.lineTo(fx0, fy0 - 38);
  ctx.quadraticCurveTo(fmX, fmY - 58, fx1, fy1 - 38);
  ctx.lineTo(fx1, fy1 - 1);
  ctx.closePath();
  ctx.fillStyle = '#180907';
  ctx.fill();
  ctx.strokeStyle = theme.ink;
  ctx.lineWidth = 2;
  ctx.stroke();

  // Logs + crackling amber/gold flames inside firebox
  ctx.fillStyle = '#5c2c16';
  ctx.fillRect(fmX - 16, fmY - 6, 32, 6);
  ctx.fillStyle = '#ea580c';
  ctx.beginPath();
  ctx.ellipse(fmX, fmY - 14, 14, 17, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f59e0b';
  ctx.beginPath();
  ctx.ellipse(fmX + 2, fmY - 12, 9, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.ellipse(fmX, fmY - 9, 4.5, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  // Oak mantel shelf + melting candle
  const mL = { x: f0.x + 6, y: f0.y - mantelH + 2 };
  const mR = { x: f1.x + 6, y: f1.y - mantelH + 2 };
  drawQuad(ctx, mL, mR, { x: mR.x - 8, y: mR.y - 8 }, { x: mL.x - 8, y: mL.y - 8 }, '#9a5a34', theme.ink, 1.4);
  drawQuad(ctx, mL, mR, { x: mR.x, y: mR.y + 7 }, { x: mL.x, y: mL.y + 7 }, '#6e3d21', theme.ink, 1.4);

  const cdlX = (mL.x + mR.x) / 2 + 12;
  const cdlY = (mL.y + mR.y) / 2 - 2;
  ctx.fillStyle = '#f5e6c8';
  ctx.strokeStyle = theme.ink;
  ctx.lineWidth = 1.2;
  ctx.fillRect(cdlX - 3, cdlY - 12, 6, 12);
  ctx.strokeRect(cdlX - 3, cdlY - 12, 6, 12);
  ctx.fillStyle = '#fde047';
  ctx.beginPath();
  ctx.ellipse(cdlX, cdlY - 16, 2.5, 4, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawIsometricCarpet(ctx, origin, rugId, rugPaletteId) {
  if (!rugId || rugId === 'none') return;
  const pal = CARPET_COLORS[rugPaletteId] || CARPET_COLORS.crimson;
  const pt = (tx, ty) => {
    const p = tileToScreen(tx, ty, 0.06);
    return { x: origin.x + p.x, y: origin.y + p.y };
  };

  const c0 = 1.45, c1 = 4.55;

  if (rugId === 'plush-oval') {
    const drawIsoEllipse = (rx, ry, fill, stroke, lw = 2) => {
      ctx.beginPath();
      for (let i = 0; i <= 48; i++) {
        const a = (i / 48) * Math.PI * 2;
        const q = pt(3.0 + Math.cos(a) * rx, 3.0 + Math.sin(a) * ry);
        if (i === 0) ctx.moveTo(q.x, q.y);
        else ctx.lineTo(q.x, q.y);
      }
      ctx.closePath();
      if (fill) {
        ctx.fillStyle = fill;
        ctx.fill();
      }
      if (stroke) {
        ctx.strokeStyle = stroke;
        ctx.lineWidth = lw;
        ctx.stroke();
      }
    };

    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.38)';
    ctx.shadowBlur = 4;
    ctx.shadowOffsetY = 2;
    drawIsoEllipse(1.68, 1.68, pal.gold, pal.trim, 2.2);
    ctx.restore();
    drawIsoEllipse(1.40, 1.40, pal.main, pal.trim, 1.2);
    drawIsoEllipse(1.10, 1.10, pal.gold, null);
    drawIsoEllipse(0.82, 0.82, pal.inner, null);
    drawIsoEllipse(0.54, 0.54, pal.gold, null);
    drawIsoEllipse(0.30, 0.30, pal.main, null);
    return;
  }

  ctx.save();
  ctx.beginPath();
  for (const [tx, ty, idx] of [[c0, c0, 0], [c1, c0, 1], [c1, c1, 2], [c0, c1, 3]]) {
    const q = pt(tx, ty);
    if (idx === 0) ctx.moveTo(q.x, q.y + 3);
    else ctx.lineTo(q.x, q.y + 3);
  }
  ctx.closePath();
  ctx.fillStyle = 'rgba(18, 7, 4, 0.42)';
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = pal.fringe;
  ctx.lineWidth = 2;
  for (let ty = c0 + 0.14; ty <= c1 - 0.14; ty += 0.18) {
    const aL = pt(c0, ty);
    const bL = pt(c0 - 0.15, ty);
    ctx.beginPath();
    ctx.moveTo(aL.x, aL.y);
    ctx.lineTo(bL.x, bL.y);
    ctx.stroke();

    const aR = pt(c1, ty);
    const bR = pt(c1 + 0.15, ty);
    ctx.beginPath();
    ctx.moveTo(aR.x, aR.y);
    ctx.lineTo(bR.x, bR.y);
    ctx.stroke();
  }

  const fillIsoQuad = (u0, v0, u1, v1, fill, stroke = null, lw = 1.6) => {
    const p0 = pt(u0, v0);
    const p1 = pt(u1, v0);
    const p2 = pt(u1, v1);
    const p3 = pt(u0, v1);
    drawQuad(ctx, p0, p1, p2, p3, fill, stroke, lw);
  };

  fillIsoQuad(c0, c0, c1, c1, pal.main, pal.trim, 2.2);
  fillIsoQuad(c0 + 0.16, c0 + 0.16, c1 - 0.16, c1 - 0.16, null, pal.gold, 3.6);
  fillIsoQuad(c0 + 0.34, c0 + 0.34, c1 - 0.34, c1 - 0.34, pal.inner, pal.trim, 1.4);

  if (rugId === 'star-runner') {
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      const rad = i % 2 === 0 ? 0.92 : 0.38;
      const q = pt(3.0 + Math.cos(a) * rad, 3.0 + Math.sin(a) * rad);
      if (i === 0) ctx.moveTo(q.x, q.y);
      else ctx.lineTo(q.x, q.y);
    }
    ctx.closePath();
    ctx.fillStyle = pal.gold;
    ctx.fill();
    ctx.strokeStyle = pal.trim;
    ctx.lineWidth = 1.2;
    ctx.stroke();
  } else {
    const center = pt(3.0, 3.0);
    const qN = pt(3.0, 2.35), qE = pt(3.65, 3.0), qS = pt(3.0, 3.65), qW = pt(2.35, 3.0);
    ctx.beginPath();
    ctx.moveTo(qN.x, qN.y);
    ctx.lineTo(qE.x, qE.y);
    ctx.lineTo(qS.x, qS.y);
    ctx.lineTo(qW.x, qW.y);
    ctx.closePath();
    ctx.strokeStyle = pal.gold;
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.beginPath();
    ctx.ellipse(center.x, center.y, 13, 6.5, 0, 0, Math.PI * 2);
    ctx.fillStyle = pal.gold;
    ctx.fill();
  }
}

export function renderHabboStudyRoom(canvas, { themeId = 'hearth', rugId = 'hearth-woven', rugPaletteId = 'crimson' } = {}) {
  if (!canvas) return;
  const dpr = Math.min(typeof window !== 'undefined' ? (window.devicePixelRatio || 1) : 1, 2);
  canvas.width = ROOM_W * dpr;
  canvas.height = ROOM_H * dpr;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.imageSmoothingEnabled = false;

  const theme = THEME_PALETTES[themeId] || THEME_PALETTES.hearth;
  const grid = parseHeightmap(STUDY_HEIGHTMAP);
  const origin = computeCameraOrigin(grid, ROOM_W, ROOM_H);

  // Warm shadowed surround
  const bg = ctx.createRadialGradient(ROOM_W * 0.5, ROOM_H * 0.45, 50, ROOM_W * 0.5, ROOM_H * 0.5, ROOM_W * 0.72);
  bg.addColorStop(0, theme.bgTop);
  bg.addColorStop(1, theme.bgBot);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, ROOM_W, ROOM_H);

  // 1. Walls first
  drawStudyWalls(ctx, grid, origin, theme);

  // 2. Floor tiles sorted back-to-front
  const renderables = [];
  for (let ty = 0; ty < grid.height; ty++) {
    for (let tx = 0; tx < grid.width; tx++) {
      const tile = grid.tiles[ty][tx];
      if (!tile) continue;
      renderables.push({
        tileX: tx,
        tileY: ty,
        tileZ: tile.height,
        draw: c => {
          const { x: sx, y: sy } = tileToScreen(tx, ty, tile.height);
          const hsb = (tx + ty) % 2 === 0 ? theme.floorA : theme.floorB;
          drawFloorTile(c, sx + origin.x, sy + origin.y, hsb, tx, ty, theme.ink);
        }
      });
    }
  }
  for (const r of depthSort(renderables)) {
    r.draw(ctx);
  }

  // 3. Soft fireplace floor glow & subtle window moonlight wash
  const fGlow = tileToScreen(0.4, 2.0, 0);
  const fGrad = ctx.createRadialGradient(origin.x + fGlow.x, origin.y + fGlow.y, 10, origin.x + fGlow.x, origin.y + fGlow.y, 130);
  fGrad.addColorStop(0, 'rgba(251, 146, 60, 0.28)');
  fGrad.addColorStop(1, 'rgba(251, 146, 60, 0)');
  ctx.fillStyle = fGrad;
  ctx.fillRect(0, 0, ROOM_W, ROOM_H);

  const mGlow = tileToScreen(3.3, 0.6, 0);
  const mGrad = ctx.createRadialGradient(origin.x + mGlow.x, origin.y + mGlow.y, 8, origin.x + mGlow.x, origin.y + mGlow.y, 105);
  mGrad.addColorStop(0, 'rgba(147, 197, 253, 0.14)');
  mGrad.addColorStop(1, 'rgba(147, 197, 253, 0)');
  ctx.fillStyle = mGrad;
  ctx.fillRect(0, 0, ROOM_W, ROOM_H);

  // 4. Personalizable 2:1 isometric carpet locked to the floor plane
  drawIsometricCarpet(ctx, origin, rugId, rugPaletteId);
}
