# PrepDragon — Locked Art Style Bible

> **Mandatory authority for all sprite, prop, dragon, carpet, and room scene artists.**
> Before generating or editing any game art asset, inspect [`docs/art/style-reference-sheet.png`](./style-reference-sheet.png) and open the two Golden Anchor sprites below.

---

## 1. Golden Style Anchors (Non-Negotiable)

Every new room scene, chimney, carpet, prop, or dragon variant MUST look like it was painted by the same artist as:

1. **Dragon Anchor:** [`assets/sprites/hatchling-idle.png`](../../assets/sprites/hatchling-idle.png) (`320×320`)
2. **Furniture Anchor:** [`assets/sprites/decor-cushion.png`](../../assets/sprites/decor-cushion.png) (`320×260`)
3. **Visual Sheet:** [`docs/art/style-reference-sheet.png`](./style-reference-sheet.png) (`1200×760`)

---

## 2. Visual DNA — "Warm Painted-Pixel HD-2D"

- **Linework:** Crisp stepped pixel outlines in **warm dark-sepia (`#24110a`)** or deep espresso—never cold pure `#000000` black, and never blurry/lineless vector shapes.
- **Shading & Volume:** Rich **4–5 stop curved painterly pixel shading** with soft pillow-tufted highlights, warm ambient bounce, and gentle interior creases (see the velvet cushion's tufted folds and teal tassels, and Ignis's curved horn ridges and golden belly scales).
- **Textures:** Tactile surfaces—quilted/tufted fabric, carved oak grain, glazed ceramic sheen, weathered brick/cobblestone, warm brushed brass.
- **Unified Master Palette (Single Source of Truth):**
  - **Hearth & Parchment Neutrals:** Deep Hearth `#1C1518`, Smoked Oak `#261B1E`, Hearth Card `#312326`, Carved Oak Border `#6C462C`, Parchment Cream `#F6E4C1`, Aged Parchment `#CBBBA8`, Sepia Ink Outline `#24110A`
  - **Ember (Fire) Ramp:** Honey Gold `#F29F2E`, Saffron Ember `#D66D18`, Deep Saffron `#B85810`, Burnt Umber `#7D3410`, Ember Coral `#E56B4E`
  - **Storm-Teal (Electro/Volt) Ramp:** Spark Mint `#7CE0CC`, Arc Teal `#38A394`, Velvet Teal `#1B7D6E`, Deep Pine-Teal `#0F4F4A`, Lightning Gold `#FCE28B` / `#F29F2E`
  - **Botanical Vine Ramp:** Leaf Lime `#84C940`, Moss Green `#4E9A36`, Deep Pine `#1F4B24`, Sepia Ink Outline `#24110A`
- **Camera & Projection:** Elevated ~30° **2:1 Isometric** (`TILE_W = 84`, `TILE_H = 42`, `ROOM_W = 580`, `ROOM_H = 440`, `origin = (290, 174)`). Circular items (pots, cushions, round tables) show ~30° elliptical top rims and curved belly bands. Soft translucent ground contact shadows underneath floor items.

---

## 3. Strict Guardrails (What NEVER To Do)

- **DO NOT** use code-drawn or procedural art (Canvas `ImageData`, PowerShell GDI+, SVG/script drawing, or `codeart2d`) for rooms, chimneys, carpets, or sprites — neither as primary artwork nor as a quota fallback — unless the user explicitly asks for code-drawn art. `src/utils/habboIsoEngine.js` provides isometric projection math only.
- **DO NOT** downsample, quantize, or overwrite approved HD-pixel sprites (`hatchling-idle.png`, `decor-cushion.png`, `decor-bookshelf-iso.png`, etc.).
- **DO NOT** ship sterile Habbo-style flat beige cutaway walls or harsh rectilinear boxes. Rooms should feel like a lush, cozy storybook fantasy study illuminated by firelight and moonlight.
- **DO NOT** mix incompatible pixel resolutions (e.g., chunky 8-bit/NES blocks next to detailed HD-2D painted-pixel sprites).

---

## 4. Mandatory Prompt Contract (Copy-Paste Template)

Whenever generating props, dragon stages, or a new room/chimney backdrop (via `image-generator`, Kling AI Elements, Gemini API, or `.agents/skills/generate2dsprite` / `generate2dmap --reference`):

```text
Style reference: strictly match the Warm Painted-Pixel HD-2D style of docs/art/style-reference-sheet.png (specifically hatchling-idle.png and decor-cushion.png).
- Warm dark-sepia (#24110A) stepped pixel outlines, never pure #000000.
- Lush 4–5 tone curved painterly pixel shading with rich tactile surface detail (carved wood, plush fabric, warm stone/terracotta, brushed brass).
- Elevated ~30° 2:1 isometric angle compatible with a 580x440 study room (TILE_W=84, TILE_H=42).
- Palette: honey gold (#F29F2E), saffron ember (#D66D18), warm oak (#8F5127), parchment cream (#F6E4C1), velvet teal (#1B7D6E) accents, cozy hearth-lit warmth.
- Strictly avoid sterile Habbo flat walls, chunky 8-bit low-res blocks, or smooth vector gradients.
```

---

## 5. Vetted Plugins & Public Repos for Style-Locked Art

1. **Kling AI (Marketplace Plugin: `antigravity-plugins-partners/plugin/kling-ai`)** — Uses Kling Image 4.0 **Elements** to pin `hatchling-idle.png` and `decor-cushion.png` as reusable reference elements across new scenes and props.
2. **Gemini API (Marketplace Plugin: `antigravity-plugins-official/plugin/gemini-api`)** — Supports multi-image reference prompting directly against `docs/art/style-reference-sheet.png` for matching room/chimney paintings.
3. **[`DasDarki/PixelLabRat`](https://github.com/DasDarki/PixelLabRat)** — Project-scoped MCP server with `pixellab_project_style` and style-contract enforcement across every generated sprite and isometric tile.
4. **[`freema/pixelforge-mcp`](https://github.com/freema/pixelforge-mcp)** — Gemini-backed pixel-art MCP server for generating, cropping, and splitting consistent game assets.
5. **[`davidkim9/pixel-art-mcp`](https://github.com/davidkim9/pixel-art-mcp)** — Palette-locked pixel editor & seamless tile verifier.
6. **[`willibrandon/pixel-mcp`](https://github.com/willibrandon/pixel-mcp)** — Headless Aseprite MCP for fine pixel-level cleanup, dithering, and animation frames.
7. **Built-in Forge Skills:** `.agents/skills/generate2dsprite` and `.agents/skills/generate2dmap` (`route_media.py --reference <png>`).
