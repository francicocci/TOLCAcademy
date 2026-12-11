# Khan Academy — Extracted Design System

> Extracted with the **firecrawl-website-design-clone** skill (`npx skills find "website design clone"` → 33.9K installs, `firecrawl/firecrawl-workflows`) in **design-system mode**.
> This document records *observed* values only. Labels: **[branding]** = Firecrawl `branding` format · **[css-var]** = HTML/CSS variables in the scraped page · **[pixel]** = sampled from the downloaded screenshot (visual estimate, not a CSS token) · **[visual]** = layout read from the screenshot.
> No rights to Khan Academy logos, images, trademarks or copy are implied; asset URLs are references, not downloaded assets (screenshot excepted).

## 1. Capture context

| Field | Value |
|---|---|
| Source URL | <https://www.khanacademy.org/> (marketing homepage, desktop) |
| Date | 2026-12-11 |
| Tool | `firecrawl-cli` v1.30.0, unauthenticated (status: *Not authenticated*; scrape still returned 1 credit used) |
| Branding scrape | `firecrawl scrape "https://www.khanacademy.org" --format branding,markdown,images --full-page-screenshot --json` — Scrape ID `01a2641e-3236-73cc-a927-9d853530bc8c`, `statusCode 200`, `creditsUsed 1` |
| HTML scrape (token evidence) | `firecrawl scrape … --format html --json` — Scrape ID `01a2641e-ece1-70f9-bb7d-a8c9493fe5be` |
| Evidence kept (this folder) | `design-reference.json` (branding/markdown/images/screenshot URL), `design-reference.png` (1920×6853, inspected before writing §4–5) |
| Overall branding confidence | 0.935 [branding] |

**Scope limits:** desktop marketing homepage only. The logged-in learner dashboard, unit/course pages, mastery UI, exercise player, hover states and mobile layout were **not** captured here (§8) — the public unit/exercise/article/video surfaces are extracted separately in [`../learning-environment/KHAN_LEARNING_ENVIRONMENT.md`](../learning-environment/KHAN_LEARNING_ENVIRONMENT.md).

## 2. Color tokens

### 2.1 Semantic roles [branding]

| Role | Value |
|---|---|
| primary / accent / link | `#5753FA` |
| secondary (surface) | `#EBF1FD` |
| background | `#FFFFFF` |
| textPrimary | `#151521` |

### 2.2 CSS variables [css-var] (page-level `--hrt-*` set in HTML)

`--hrt-color-surface-brand` / `--hrt-color-button-primary-surface` = `rgb(87 83 250)` (≡ `#5753FA` ✓ cross-check), hover = same mixed 92% with black, pressed = 90% with black; medium surface = 60% white mix; `--hrt-color-button-primary-text` = `#FFFFFF`; `--hrt-color-border-brand-subtle` = `#6F6F6F`; gradient `--hrt-gradient-progress` is a conic brand gradient.

### 2.3 Pixel-sampled section colors [pixel] (dominant-color pass over the 1920×6853 screenshot)

| Color | Share | Where it appears |
|---|---|---|
| `#FFFFFF` | 44.5% | Page background |
| `#000000` | 13.9% | "Built for learning" card, closing CTA + footer bands |
| `#EBF1FD` | 9.1% | Pale lavender bands (matches `secondary` ✓) |
| `#252368` | 6.8% | Dark-navy donor-match promo band at top |
| `#151521` | 1.1% | Text/near-black card (matches `textPrimary` ✓) |
| `#72BB82`, `#F97B4F`, `#FCC539`, `#A9DAFD` | ≤1.3% each | Testimonial cards (green / orange / yellow) and sky-blue video card |

Interpretation: the system is **white-first with a single saturated brand violet**, reserving black/navy for donor/CTA/footer moments and flat pastel fills for story/testimonial cards. **[visual]**

## 3. Typography [branding]

| Role | Family | Stack |
|---|---|---|
| heading & primary/body | Plus Jakarta Sans | `"Plus Jakarta Sans", "Noto Sans", sans-serif` |
| paragraph (alternate stack reported) | — | `"Helvetica Neue", Arial, Helvetica` |

Sizes reported by the extractor: `h1 42px`, `h2 18px`, `body 14px`. ⚠️ Treat `h2` as an extractor approximation — the screenshot shows large bold section headings (e.g. "Turn big learning goals into *real results.*", "Every skill counts.") well above 18px; do not use 18px as an exact heading token. **[visual gap]**
Styling note: hero/section headings are bold, tight, sentence-case with italic emphasis on one phrase ("*real results.*", "*how* students learn"). **[visual]**

## 4. Spacing, containers, shape

- Base spacing unit `4` [branding]; generic radius `8px` [branding].
- Content sections are full-bleed bands (white / pale `#EBF1FD` / navy / black) with a centered inner column; alternating 2-column text+illustration rows. **[visual]**
- Radii on the live page are larger than 8px for cards/pills — course chips are full pills, testimonial cards are large-radius rectangles. 8px is the *button* token (below), not a universal card radius. **[visual]**

## 5. Components

| Component | Extracted spec |
|---|---|
| Primary button | bg `#5753FA`, text `#FFFFFF`, radius `8px` (all corners), shadow `none` [branding] |
| Secondary button | bg `#EBF1FD`, text `#5753FA`, border `#BFCAFF`, radius `8px`, shadow `none` [branding] |
| Top bar [visual] | White; left: `Explore ▾` + search field; center: Khan Academy wordmark; right: `Donate ♡`, `Log in`, violet `Sign up` |
| Get-started card [visual] | White card, 3 stacked rows (`Student` / `Family` / `Teacher`, each with a one-line sublabel), then "Already have a Khan Academy account? Log in" |
| Course chips [visual] | Pill buttons with small color icons, 2–3 per row (`Math: Pre-K–8th grade`, `Math: High school & college`, `Test prep`, `Science`, `Computing`, `Economics`, `Life skills`, yellow `Partner courses`) |
| Stat strip [visual] | 4-up proof numbers on light grey (`180M+ registered users`, `638B+ minutes of learning`, `Free`, `15+ years`) |
| Testimonial/story cards [visual] | Sky-blue video card with play button + pull-quote; then 3 flat-fill cards (yellow/green/orange `[pixel]`) labelled Administrator / Teacher / Families |
| FAQ [visual] | Two-column: heading left, accordion rows (border-top dividers, chevron) right |
| Footer CTA + footer [visual] | Black band, centered headline + violet button over a large mascot/house illustration with floating subject icons; multi-column link footer, language selector, app badges |

## 6. Section order (homepage) [visual + markdown headings]

1. Donor-match promo band (navy `#252368`, photo + founder quote)
2. Hero: headline + mascot blob illustration (left) · Get-started role card (right)
3. Proof stat strip
4. "Explore our courses" chip cloud
5. "How Khan Academy works" / "Real progress starts with *how* students learn" (checklist + illustration)
6. "Learner results — Every skill counts." (mastery-points checklist + `See our impact` button)
7. Pale lavender band — ⚠️ renders almost empty in this capture (likely a carousel/video block that did not paint); pattern unresolved
8. "Stories from our community." (video testimonial + 3 role cards)
9. Black "Built for learning. Not for profit." card (`Donate`, `Learn about our mission`)
10. FAQ accordion
11. Black closing CTA "Strengthen every classroom." + footer

## 7. Imagery treatment

- Mascot is a rounded purple blob character with eyes, used large in the hero and footer; flat subject illustrations (laptop/flag, bar chart with flag, crown/gem icons) sit beside text rows — never full-bleed photos except the promo-band portrait and the testimonial video thumbnail. **[visual]**
- `images` inventory in `design-reference.json` (27 assets) includes the testimonial thumbnails and illustrations under `cdn.kastatic.org/khanacademy/images/…` (e.g. `every_skill_counts@2x.webp`, `real_progress_graphic.svg`, `testimonial_video_thumbnail@2x.webp`). Curated branding assets (`logo`, `favicon`, `ogImage`) are in the JSON; the logo is an inline SVG data URI there. These are **URLs only, not downloaded files**, except the screenshot.

## 8. Unresolved / gaps

- Logged-in surfaces (dashboard, mastery boxes, exercise player), mobile viewport, hover/focus/animation — not captured by a desktop homepage scrape.
- The pale band in §6.7 appears blank in the screenshot; do not infer its content.
- Exact heading scale and card radii are visual estimates; only button color/radius and the §2 tokens are extractor/CSS-backed.
- Prose font stack (`Helvetica Neue…`) vs UI stack (`Plus Jakarta Sans…`) discrepancy is reported as-is in the branding JSON.

## 9. Implementation guidance (for reference-based builds)

Use the violet `#5753FA` as the single CTA color on white, `#EBF1FD` as the tinted surface, `#151521` for text, black/navy only for high-emphasis closing bands, and flat pastel fills only for testimonial-style cards. Pair a bold geometric sans for headings/UI with sentence-case headlines and one italic emphasis word. Steal the *grammar* (role-picker card, course-chip cloud, proof strip, "every skill counts" checklist) — not Khan's brand assets.
