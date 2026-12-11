# Duolingo — Extracted Design System

> Extracted with the **firecrawl-website-design-clone** skill (`npx skills find "website design clone"` → 33.9K installs, `firecrawl/firecrawl-workflows`) in **design-system mode**.
> Labels: **[branding]** = Firecrawl `branding` format · **[css-var]** = `--color-*` variables in the scraped page HTML (RGB triplets converted to hex) · **[pixel]** = sampled from the downloaded screenshot (visual estimate, not a CSS token) · **[visual]** = layout read from the screenshot.
> No rights to Duolingo logos, characters, images, trademarks or copy are implied; asset URLs are references, not downloaded assets (screenshot excepted). `Duolingo-Sans` is a proprietary brand font — see §8.

## 1. Capture context

| Field | Value |
|---|---|
| Source URL | <https://www.duolingo.com/> (marketing homepage, desktop) |
| Date | 2026-12-11 |
| Tool | `firecrawl-cli` v1.30.0, unauthenticated (status: *Not authenticated*; scrape still returned 1 credit used) |
| Branding scrape | `firecrawl scrape "https://www.duolingo.com" --format branding,markdown,images --full-page-screenshot --json` — Scrape ID `01a2641e-7bfc-7499-a519-a872fd2ebef1`, `statusCode 200`, `creditsUsed 1` |
| HTML scrape (token evidence) | `firecrawl scrape … --format html --json` — Scrape ID `01a2641e-f08b-773e-819c-5087d2a2e50e` (2.4 MB HTML; ~302 `--color-*` variables) |
| Evidence kept (this folder) | `design-reference.json` (branding/markdown/images/screenshot URL), `design-reference.png` (1920×8223, inspected before writing §4–5) |
| Overall branding confidence | 0.90 [branding] |

**Scope limits:** desktop *marketing* homepage only. The logged-in app (learning path, streaks, leagues), mobile viewport and hover/animation (several assets are Lottie SVGs, §6) were **not** captured here (§8) — the course picker, onboarding wizard and anonymous first-lesson player are extracted in [`../learning-environment/DUOLINGO_LEARNING_ENVIRONMENT.md`](../learning-environment/DUOLINGO_LEARNING_ENVIRONMENT.md).

## 2. Color tokens

### 2.1 Semantic roles [branding]

| Role | Value |
|---|---|
| primary | `#58CC02` |
| secondary | `#1A73E8` |
| accent / link | `#1CB0F6` |
| background | `#FFFFFF` |
| textPrimary | `#4B4B4B` |

### 2.2 Named CSS variables [css-var] (values actually used by this page's sections)

| Token | Hex | Token | Hex |
|---|---|---|---|
| `--color-snow` | `#FFFFFF` | `--color-macaw` | `#1CB0F6` |
| `--color-owl` (primary green) | `#58CC02` | `--color-macaw-shadow` | `#0096DD` |
| `--color-tree-frog` (green, darker) | `#58A700` | `--color-fox` | `#FF9600` |
| `--color-eel` (text) | `#4B4B4B` | `--color-fox-shadow` | `#CD7900` |
| `--color-wolf` | `#777777` | `--color-cardinal` | `#FF4B4B` |
| `--color-hare` | `#AFAFAF` | `--color-bee` | `#FFC800` |
| `--color-swan` (hairline borders) | `#E5E5E5` | `--color-polar` | `#F7F7F7` |
| `--color-deep-martin` ("Super" band) | `#100F3E` | `--color-eclipse` | `#000437` |
| `--color-super-background-secondary` | `#1A1E4C` | `--color-peacock` | `#00CD9C` |

Dark-mode twins (`-always-dark`) exist for the core tokens (e.g. `--color-owl-always-dark #93D333`, `--color-eel-always-dark #F1F7FB` on `--color-snow-always-dark #131F24`) — the homepage capture is the light theme only. [css-var]

### 2.3 Pixel-sampled section colors [pixel]

| Color | Share | Where |
|---|---|---|
| `#FFFFFF` | 63.8% | Page background |
| `#58CC02` | 11.9% | Footer field (matches `--color-owl` ✓) + CTA buttons |
| `#100F3E` | 11.5% | "SUPER DUOLINGO" band (matches `--color-deep-martin` ✓) |

Interpretation: **white-first, one loud green** (`#58CC02`) doing the work of brand + CTA + footer; a single near-black navy band reserved for the premium upsell; all other hues live inside illustrations, not chrome. **[visual]**

## 3. Typography [branding]

| Role | Family | Stack |
|---|---|---|
| heading & primary | Duolingo-Sans | `"Duolingo-Sans", sans-serif` |
| body/paragraph | (extractor reported `sans-serif` / Duolingo-Sans) | — |

Sizes reported: `h1 32px`, `h2 48px`, `body 17px`. ⚠️ The h1/h2 assignment looks inverted vs the screenshot (the large display line is "learn anytime, anywhere"; green section heads are ~28–32px lowercase bold) — treat sizes as approximations, families as solid. Section headings on this page are **lowercase, bold, green** (`free. fun. effective.`, `backed by science`, `stay motivated`, `personalized learning`, `duolingo english test`); centered dark-navy headings are sentence-case (`learn anytime, anywhere`). Body copy is small mid-grey on white. **[visual]**

## 4. Spacing, containers, shape

- Base spacing unit `4` [branding]; generic `borderRadius 3px` reported [branding], but the *button* token is `12px` (below) and cards/illustration tiles on the page use larger radii — 3px is not the visible card radius. **[visual]** ⚠️
- Layout rhythm: extremely narrow text column (short paragraphs, ~45ch) alternating left/right against a large illustration, generous white space between rows. **[visual]**
- Footer top edge is a **wavy/scalloped boundary** into the full green field. **[visual]**

## 5. Components

| Component | Extracted spec |
|---|---|
| Primary button | bg `#58CC02`, text `#FFFFFF`, radius `12px` (all corners), shadow `none` [branding] — on this marketing page the render is a flat pill/rounded-rect `GET STARTED` **[visual]** (do **not** generalize the in-app 3D bottom-shadow button from this capture) |
| Secondary button | bg `#FFFFFF`, text `#1CB0F6`, radius `12px`, shadow `none` [branding] (`I ALREADY HAVE AN ACCOUNT`, `CERTIFY YOUR ENGLISH`) |
| Top bar [visual] | White, minimal: Duolingo wordmark left, language selector center ("ENGLISH"), green `GET STARTED` pill right |
| Language strip [visual] | Centered row of flag+label chips (Spanish, French, German, Italian, Portuguese…) separated by hairlines |
| Alternating value rows [visual] | Green lowercase heading + 2–3 line grey paragraph, opposite a character illustration; sides swap each row |
| App-store badges [visual] | White rounded badges (App Store / Google Play) under "learn anytime, anywhere", amid a scattered collage of tilted phones + floating icon tiles |
| Premium band [visual] | Full-bleed `#100F3E` [pixel] band: phone with gradient heart/infinity mark left, italic "POWER UP WITH **SUPER DUOLINGO**" gradient text + white `TRY 1 WEEK FREE` pill right |
| Footer [visual] | Full-bleed `#58CC02`, white small link columns (About us / Products / Apps / Help and support / Privacy and terms / Social), dense language list at the very bottom |

## 6. Section order (homepage) [visual + markdown headings]

1. Minimal top bar + centered hero (Duo & friends illustration left; "The most fun way to learn languages, chess, and more!" + `GET STARTED` / `I ALREADY HAVE AN ACCOUNT` right)
2. Language strip
3. `free. fun. effective.` → `backed by science` → `stay motivated` → `personalized learning` (alternating rows)
4. "learn anytime, anywhere" + store badges + device collage
5. "SUPER DUOLINGO" premium band (dark navy)
6. "duolingo english test" row
7. "learn a language with duolingo" closing CTA (Duo in phone, coins/hearts/gems floating) into the green footer

## 7. Imagery treatment

- Everything is illustration: Duo the owl + character spot illustrations, tilted phones, floating game-icon tiles. No photography on this page. **[visual]**
- `images` inventory (10 assets) is mostly **Lottie SVG animations** (`…/images/splash/lottie/*.svg`) plus splash illustrations on `d35aaqx5ub95lt.cloudfront.net` — i.e. several hero/section visuals *move*; a static screenshot understates them. Branding assets: logo SVG, touch-icon favicon, `ogImage` JPG (§1 JSON). URLs only, **not downloaded**, screenshot excepted.

## 8. Unresolved / gaps

- In-app path, streak flames and leagues live behind login and are **not** evidenced here (tokens exist in the HTML var dump, e.g. streak-panel tokens, but token presence ≠ observed design). Hearts and the lesson player *are* now evidenced anonymously — see the learning-environment extraction linked in §1.
- `Duolingo-Sans` is proprietary; a rebuild must substitute a rounded bold sans (proposal, not extraction).
- Mobile layout, hover/focus, Lottie motion timing — not captured.
- Reported `h1/h2` sizes and `3px` generic radius conflict with the visual render (§3–4); extractor approximations.

## 9. Implementation guidance (for reference-based builds)

Use white space aggressively, one green (`#58CC02`) for every primary action, lowercase bold green section heads against small grey body copy, and reserve a single dark band for the premium moment. Steal the *alternating text/illustration row*, the one-CTA hero, and the wavy-edge colored footer — not Duo, the wordmark, or the Duolingo-Sans font itself.
