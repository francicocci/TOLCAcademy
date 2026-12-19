# Project Rules (`TOLCAcademy`)

## 3-Tier Website Reading & Crawling Filter

When reading, searching, or crawling websites (e.g. syllabus/past-paper sources), escalate through these three tiers in order to minimize token waste:

1. **Tier 1 — Keenable (Default):** Use `search_web_pages` and `fetch_page_content` to get clean Markdown. Pass `prompt` or `max_chars` when you only need specific sections or links.
2. **Tier 2 — Headroom (Compression):** When fetched pages, multi-page results, or raw outputs are still large, pass them through `headroom_compress` before reasoning over them, and use `headroom_retrieve` only if exact omitted lines are needed.
3. **Tier 3 — Browser Subagent (Fallback Only):** Use the `browser` subagent only if Tier 1 fails or returns incomplete content (e.g. JS-rendered SPAs, interactive filters/downloads, or pages requiring login). Never open the browser first for static or readable pages.

## Locked Art Style Reference

For any sprite, dragon, furniture prop, carpet, or sanctuary room scene:

1. **Read [`.agents/skills/prepdragon-art/SKILL.md`](.agents/skills/prepdragon-art/SKILL.md)** and attach [`docs/art/anchor-style.png`](docs/art/anchor-style.png) (plus [`docs/art/room-blueprint.png`](docs/art/room-blueprint.png) for rooms/carpets).
2. **Never** replace illustrated scenes with procedural code-drawn canvas rooms (`src/utils/habboIsoEngine.js` is projection math only), **never** downsample or overwrite approved HD-pixel sprites, and **never** use code-drawn/procedural art (Canvas `ImageData`, PowerShell GDI+, SVG/script drawing) for rooms, chimneys, carpets, or sprites unless the user explicitly asks for code-drawn art. Always use Antigravity's `image-generator` or `gemini-api image` anchored to `docs/art/anchor-style.png`; if all AI image generators hit quota or auth limits, pause and report instead of falling back to code drawing.

## Visual-First & Progressive-Disclosure UI Rule

Every screen, overlay, and component in PrepDragon must be visual-oriented, clean, and easy to scan:

1. **Visuals over prose:** Communicate state with approved sprites, crisp icons, colour swatches, progress bars, and tactile 3D button states instead of subtitles, helper sentences, or micro-badges.
2. **No super-small text:** Never introduce permanent visible UI text below `0.85rem` (`~14px`). Delete redundant captions under icons, avatars, and roadmap nodes rather than shrinking text to fit (`aria-label` / `title` carry accessible names).
3. **Collapsible details by default:** Keep topic names on visual paths, rules breakdowns, detailed skill lists, worked lessons, and secondary settings inside tap-to-expand popovers or `<details>` disclosures so screens open uncluttered.
4. **Box-free overlays:** Prefer open spotlight carousels, underline tabs, and generous spacing over nested bordered cards or stacked text boxes.
