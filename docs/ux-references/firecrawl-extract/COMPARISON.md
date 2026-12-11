# Khan Academy × Duolingo — Extracted Design Comparison

Sources: [`khan-academy/DESIGN.md`](khan-academy/DESIGN.md) · [`duolingo/DESIGN.md`](duolingo/DESIGN.md) (Firecrawl design-system mode, 2026-12-11, desktop marketing homepages).
> The learning environments themselves (unit/exercise player; course picker/onboarding/lesson player) are extracted in [`learning-environment/`](learning-environment/) — see `LEARNING_COMPARISON.md` there. The "neither homepage proves" section below is superseded by that folder for the surfaces listed.
**Extracted** = observed in branding JSON / CSS vars / screenshot pixels. **Proposed** = PrepDragon mapping (not extracted).

## Side-by-side (extracted)

| Dimension | Khan Academy | Duolingo |
|---|---|---|
| Primary / CTA | `#5753FA` violet, white text, `8px`, flat [extracted] | `#58CC02` green, white text, `12px`, flat on marketing page [extracted] |
| Secondary button | `#EBF1FD` bg, `#5753FA` text, `#BFCAFF` border | White bg, `#1CB0F6` (`--color-macaw`) text |
| Background / text | `#FFFFFF` / `#151521` | `#FFFFFF` / `#4B4B4B` (`--color-eel`) |
| Dark band color | `#252368` promo · `#000000` CTA/footer [pixel] | `#100F3E` (`--color-deep-martin`) premium band [pixel+css-var] |
| Signature surface | `#EBF1FD` lavender bands (9.1% of page) | `#58CC02` footer field (11.9% of page) |
| Typeface | Plus Jakarta Sans (heading+body) | Duolingo-Sans (proprietary) |
| Headline style | Bold sentence-case, one italic emphasis word | Lowercase bold green section heads; sentence-case navy display heads |
| Personality [branding] | modern / low energy / students+educators | playful / high energy / general consumers |
| Hero grammar | Headline+mascot left, role-picker card (Student/Family/Teacher) right | Illustration left, headline + 2 stacked CTAs right |
| Proof device | 4-up stat strip (`180M+…`, `Free`) + mastery checklist ("Every skill counts.") | Claim rows (`free. fun. effective.`, `backed by science`) with illustrations |
| Content discovery | Course-chip cloud (pills with icons) | Language flag strip |
| Imagery | Mascot blob + flat subject illustrations + photo/video testimonial | Character illustrations, tilted phones, floating tiles, Lottie animation |
| Closing move | Black band, mascot house, `Get started` | Green field, Duo-in-phone, `GET STARTED`, wavy edge |

## Shared grammar (extracted convergence)

1. **White-first pages, one loud brand color** for CTAs; dark bands are rationed to a single high-emphasis moment (donor/premium/closing).
2. **One primary action per viewport** — everything else is a pale/outline secondary.
3. **Illustration carries the emotion; chrome stays flat** (no shadows on buttons in either branding extraction).
4. **Proof before pitch detail**: stats/mastery checklist (Khan) and claim rows (Duolingo) sit immediately under the hero.
5. Sentence-case, short-copy marketing voice; body text is small and grey against large bold heads.

## What neither homepage proves (gaps)

- Logged-in product UI: Khan dashboard/mastery/exercise player and Duolingo path/hearts/leagues/lesson player are **not** in these captures. Token dumps (e.g. Duolingo streak-panel `--color-*`) hint at them but do not evidence layout or interaction.
- Mobile viewports, hover/focus states, animation timing (Duolingo Lottie), Khan's blank lavender carousel band.

## Proposed PrepDragon mapping (proposal — not extracted)

| Pattern | Source | PrepDragon use |
|---|---|---|
| Role-picker "Get started" card | Khan hero | First-run track picker (TOLC-I/S/MED, IB) — see `docs/UX_RESEARCH_REFERENCE_DESIGNS.md` B1 |
| Course-chip cloud | Khan "Explore our courses" | Unit/subject chips on Learn home |
| Stat strip + "every skill counts" checklist | Khan proof sections | Stats view + mastery feedback (keep amber/ember palette; do not adopt `#5753FA`) |
| Alternating claim rows, one green CTA, wavy footer edge | Duolingo | Landing sections + footer rhythm (do not adopt `#58CC02`/Duo/Duolingo-Sans) |
| Single dark premium band | Both | Dragon Mode upsell only; Serious Exam Mode stays distraction-free |

Guardrail (unchanged from `UX_RESEARCH_REFERENCE_DESIGNS.md`): all of the above is Dragon Mode only; Serious Exam Mode keeps its quiet chrome.
