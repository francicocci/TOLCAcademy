---
name: prepdragon-art
description: Token-efficient Warm Painted-Pixel HD-2D art generator for PrepDragon dragons, props, isometric carpets, and sanctuary rooms locked to docs/art/anchor-style.png and docs/art/room-blueprint.png.
---

# PrepDragon Art Pipeline

Never code-draw rooms, sprites, or carpets (`habboIsoEngine.js` is math only), and never downsample approved sprites.

## Visual Anchors
- `Image 1`: `docs/art/anchor-style.png` (style, `#24110A` stepped sepia outlines, 4–5 tone warm shading)
- `Image 2`: `docs/art/room-blueprint.png` (exact `580×440` 6×6 isometric room, chimney `(0,1)–(0,2)`, window, center 3×3 rug zone)

## Micro-Prompts (Attach Anchors Instead of Long Prose)
1. **Room / Chimney** (`580×440`, pass `Image 1` + `Image 2`):
   > Repaint Image 2's exact isometric room layout, wall edges, 6×6 floor diamond, left-wall brick chimney, and right-wall arched moonlit window using the exact Warm Painted-Pixel HD-2D style, `#24110A` stepped sepia outlines, and warm 4–5 tone painterly shading of Image 1. Empty floor (no furniture/dragon). Solid `#1C1518` outside room.
2. **Dragon / Prop** (`#FF00FF` cutout, pass `Image 1`):
   > Paint `[SUBJECT]` in the exact Warm Painted-Pixel HD-2D style of Image 1: `#24110A` stepped sepia outlines, 4–5 tone warm curved shading, ~30° 2:1 isometric view, scaled to `[1×1 tile / 2×1 wall]` relative to the cushion/dragon in Image 1. Centered on flat solid `#FF00FF` background, soft dark contact shadow only, zero text.
3. **Isometric Carpet** (`#FF00FF` cutout, pass `Image 1` + `Image 2`):
   > Paint a flat `[oval / woven / star]` woven tapestry rug fitting the center 3×3 diamond of Image 2's floor in Image 1's Warm Painted-Pixel HD-2D style (`#24110A` sepia pixel border, `#F29F2E` gold + `#1B7D6E` teal accents). Isolated on flat solid `#FF00FF` background, zero room walls/floor.

## Model & Agent Routing
- **Batch runs:** Delegate to a `flash` subagent reading only this skill.
- **Image backends (strictly AI-painted):**
  1. Built-in `image-generator` (free quota; attach both anchors for rooms/carpets, `anchor-style.png` for sprites).
  2. `gemini-api image` (`-m gemini-3-pro-image` hero rooms/dragons; `-m gemini-nano-banana-2.1` props/carpets; `-m gemini-3.1-flash-lite-image` drafts). Cache refs 48h with `gemini-api files upload <path> --wait` and pass `-i <uri>`.
  3. **Hard Stop:** If all AI backends hit quota/auth limits, pause and report — never fall back to Canvas/PowerShell/SVG art.

## Post-Process & QA
Sizes: `320×320` (egg/hatchling), `360×360` (wyvern+), `260×260`–`320×260` (props), `580×440` (rooms/carpets; pass `-KeepOpaque` for rooms).
```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .agents/skills/prepdragon-art/scripts/key-sprite.ps1 -In <raw.png> -Out <dest.png> -Width <W> -Height <H>
```
Inspect final PNG side-by-side with `docs/art/anchor-style.png`; for rooms/carpets, check alignment against `docs/art/room-blueprint.png` (max 1 retry).
