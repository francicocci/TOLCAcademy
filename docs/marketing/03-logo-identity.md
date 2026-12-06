# Scholaris – Logo & Visual Identity (working name)
> SVGs in `logos/` are **code-drawn drafts** (hand-written, no image model); refine before shipping.

## Concepts
| | Concept | File | Mode | Idea |
|-|-|-|-|-|
| A | Egg + Book mark | `logos/concept-a-egg-book.svg` | Dragon (primary) | Dragon egg (scales + ember eye-glint) resting on open book: learning hatches growth. |
| B | Pixel dragon wordmark | `logos/concept-b-pixel-wordmark.svg` | Dragon, marketing/headers | Pixel dragon-head glyph + pixel type; matches sprite art. Draft uses Press Start 2P fallback to monospace. |
| C | Minimal "S" monogram | `logos/concept-c-monogram.svg` | Serious Exam | Slate tile, white S, tiny ember flame/horn as the only hint of dragon. |

Recommendation: A as master brand, C as Serious-mode variant, B for splash/social.

## Palette (from `src/styles/app.css`)
| Role | Hex |
|-|-|
| Ember (primary) | `#e07a38` |
| Ember dark (hover) | `#c96628` |
| Gold (accent) | `#f59e0b` |
| Night plum (bg) | `#1c1518` |
| Card plum | `#31242b` |
| Parchment (text) | `#fbf3e6` |
| Muted parchment | `#cbbba8` |
| Success / Danger | `#34d399` / `#fb7185` |
| Exam slate | `#0f172a` |
| Exam bg / border | `#f4f6f9` / `#cbd5e1` |

## Typography
- Dragon: **Press Start 2P** (logo/headings only, =16px, uppercase); UI body stays system sans.
- Serious: **Inter** (or system sans), semibold, tracking +2%, no pixel fonts.
- Wordmark case: "Scholaris" in Inter in Serious; "SCHOLARIS" in pixel in Dragon.

## Usage rules
- **Dragon mode:** A or B on `#1c1518`/`#31242b`; ember+parchment only; pixel art rendered with `image-rendering: pixelated`, integer scaling.
- **Serious mode:** C only, slate `#0f172a` on light, or white on slate. No ember except the flame dot, no mascot, no pixel type.
- Clear space = 1/2 mark height; min size 24px (mark), 96px (wordmark).
- Never recolor outside palette, stretch, add shadows/gradients, or put A/B on light backgrounds (use the slate tile).
- Mode switch swaps logo instantly with the theme.

## Favicon / app icon
- Favicon: concept A simplified to egg + 2-line book, 32×32 and 16×16 (drop eye glint at 16); also SVG favicon `<link rel="icon" type="image/svg+xml">` with C as `prefers-color-scheme: light` alternative is optional.
- App icon: 512×512 + 192×192 PWA, maskable with safe zone = central 80%; rounded tile `#1c1518` (Dragon) — single default icon; Serious icon only if home-screen variants are supported.
- Apple touch icon 180×180, opaque background, no transparency.
- Export PNGs from the SVG at 16/32/180/192/512.
