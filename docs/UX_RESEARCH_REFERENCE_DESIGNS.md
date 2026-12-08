# PrepDragon — Reference Design Study (Island World-Map & Quivio Quiz Sets)

> UX research for **Project Plan Items 1, 3, 4** (`docs/PROJECT_PLAN.md`), authored under **Role 10 — Gamified Learning UX Designer**.
> Studies two mobile reference sets saved in [`docs/ux-references/`](ux-references/), cross-checks them against **Khan Academy** and **Duolingo** patterns, and maps every transferable pattern onto an existing PrepDragon screen/file.
>
> **Note on Mobbin:** the Mobbin plugin/MCP was not connected during this session, so Khan Academy & Duolingo patterns below come from the existing [`UX_BLUEPRINT.md`](UX_BLUEPRINT.md) research plus canonical public patterns. If the Mobbin plugin is added later, refresh §2 with real Mobbin flow screenshots (search: *Duolingo — home path, leagues, streak; Khan Academy — unit roadmap, mastery, course dashboard*).

---

## 1. Reference Set A — Warm Island World-Map ("Alzea Grace" set)

Source: [`ux-references/ref-a-island-worldmap.webp`](ux-references/ref-a-island-worldmap.webp)

Three screens: **(1)** isometric island world map as Home, **(2)** Progress/Analytics with weekly bar chart, **(3)** Profile with term cards.

### Patterns worth stealing
| # | Pattern | Why it works | PrepDragon mapping |
|---|---|---|---|
| A1 | **World map as the Home screen** — the island *is* the navigation; a winding road connects locations (village → school → dock) | Spatial memory beats list memory; kids understand "walk the road to the next thing" instantly. This is the Duolingo path metaphor rendered as a place. | Replace the flat Overview list with a **prep journey map**: Home Island (Sanctuary) → Village (Learn units) → School (Mini-Quizzes) → Exam Lighthouse (Unit Tests). Render with the existing [`habboIsoEngine.js`](../src/utils/habboIsoEngine.js) + [`roomGrid.js`](../src/utils/roomGrid.js) — no new engine needed. Units = map landmarks; locked units are visible-but-fogged (curiosity, not dead ends). |
| A2 | **Floating hex/circle action badges pinned to map landmarks** (`Learn`, `New Task`, `Explore Words`, gift) | Converts the map from decoration into a control surface; every badge is 1-tap. | Landmark badges = unit entrances + reward chest. Badge shape/size encodes state: glowing = next recommended, dim = not started, crowned = mastered (reuses Khan 4-tier mastery from [`UX_BLUEPRINT.md`](UX_BLUEPRINT.md) §1). |
| A3 | **Personalized greeting header** (`Hey, Grace / Good morning`) + avatar + bell with count badge | Warm, low-stakes entry; bell keeps utility out of the nav bar. | PrepDragon header already has streak/avatar — move notifications into a **bell badge** and drop notification controls from the top bar (declutters per blueprint audit). Greeting rotates by time of day and by streak state ("3-day streak — keep it alive!"). |
| A4 | **Weekly/Monthly segmented toggle over a day-of-week bar chart** (`48 Lessons · 12 Hours`) | One glance answers "am I actually studying?" — effort visible before any text. | [`StatsView.js`](../src/components/StatsView.js): add the segmented Weekly/Month pill + big paired counters (Lessons, Hours). Bars use dragon-tint gradient (amber → ember) to stay on-brand. |
| A5 | **Social proof strip under stats** (`55k+ trusted students` with avatar cluster) | Trust transfer for parents deciding on the app. | Use sparingly, on landing page + Profile only — never inside Exam Mode. Copy must be *true* (founder-led, per Plan Item 8). |
| A6 | **Term/offer cards on Profile** (`Autumn Term — Week 1 — Start`, `Try for 7 Days`) | Content cards with one Start button = zero-choice entry into study. | Profile becomes: avatar, league rank chip, current unit card (`Week 3 — Start`), and plans card. Mirrors Duolingo's "one obvious next action" rule. |

### What NOT to copy
- The **soft-3D clay art style**. PrepDragon's identity is crisp pixel art ([`STYLE_BIBLE.md`](art/STYLE_BIBLE.md)); borrowing the 3D look would erase it. Take the *layout and interaction grammar*, keep the pixel renderer.
- Decorative-only map regions with no function. Every landmark on the prep journey map must do something (enter a unit, claim a reward, open the sanctuary).

---

## 2. Reference Set B — Quivio Quiz (cool blue set)

Source: [`ux-references/ref-b-quivio-quiz.webp`](ux-references/ref-b-quivio-quiz.webp)

Three screens: **(1)** onboarding/value-prop carousel, **(2)** Home with hero banner + content feed, **(3)** Leaderboard with podium + trend arrows.

### Patterns worth stealing
| # | Pattern | Why it works | PrepDragon mapping |
|---|---|---|---|
| B1 | **Onboarding carousel with Skip, value props, and one big pill CTA** (`Get Started`) | Duolingo/Khan both gate first value behind a 3-slide pitch; Skip respects returning users. | Add a **3-slide first-run flow**: (1) what TOLC prep covers, (2) Dragon Mode vs Serious Exam Mode toggle demo, (3) pick your exam track (TOLC-I / S / MED / IB). Persist completion in [`store.js`](../src/state/store.js); never show again. |
| B2 | **Currency chip pinned in header next to avatar** (💎 30) | Constant, glanceable resource state; anchors the economy. | Header chip shows **Starberries** in Dragon Mode; hidden in Serious Exam Mode (strict dual-mode boundary). Furniture gems live inside the Sanctuary shop HUD, not the global header — one global currency, one local. |
| B3 | **Hero banner = the single most important action** (`Rise Up Quiz Champion`, big art + subtitle) | One bright banner per viewport complies with the "one primary button" rule while still feeling rich. | Home hero banner rotates by context: active unit resume (`Continue: Derivatives — Level 4`), league promotion warning, or chapter reward chest ready to open. |
| B4 | **Sectioned content feed with `See All`** (`Popular Game`) | Duolingo's skill practice feed pattern — feed rows scan faster than grids for younger users. | Learn view sections: `Your Units` (horizontal card rail), `Quick Review` (5-min flash cards), `Challenge` (weekly league task). Each card ≤ 3-word label + icon per blueprint rules. |
| B5 | **Leaderboard podium: top-3 with medals, gem scores, and a bar visualization behind them** | Podium + bars makes ranking *legible in 1 second*; far stronger motivation than a plain list. | League screen (Plan Item 3): podium for top 3, then ranked rows with **trend arrows** (▲ gained / ▼ lost since last week). Weekly reset; league hidden entirely in Serious Exam Mode. |
| B6 | **Trend arrows on ranked rows** (green ▲ / red ▼) | Converts a static ranking into a *story about your effort* — the core Duolingo league motivator. | Same as B5; also feed trend arrows into the Stats view weekly delta ("▲ 3 places this week"). |
| B7 | **Month chip context on leaderboard** (`November`) | Time-boxing the competition reduces anxiety — everyone resets weekly anyway. | League week chip (`Week 48`) instead of month; TOLC exam season could add themed leagues ("TOLC October Sprint"). |

### What NOT to copy
- The generic blue/pastel theme — PrepDragon keeps its amber/ember dragon palette; the reference is for *structure*, not color.
- "Upgrade pro / Congrats! Access Granted" ambiguous states — PrepDragon plans UI must state exactly what changes between free and pro (parent trust, Plan Item 8).

---

## 3. Cross-check: both sets vs Khan Academy & Duolingo canonical patterns

| Universal pattern | Duolingo | Khan Academy | Ref set A | Ref set B | Already in [`UX_BLUEPRINT.md`](UX_BLUEPRINT.md)? |
|---|---|---|---|---|---|
| Single guided path / one next action | ✅ path screen | ✅ course dashboard | ✅ map road | ✅ hero banner | ✅ (§1 Duolingo) |
| ≤5 bottom nav tabs | ✅ | ✅ | ✅ (5) | ✅ (5) | ✅ (§1 Duolingo) |
| Mastery/progress made visual | ✅ gem streaks | ✅ mastery boxes | ✅ bar chart | ⚠️ (score chips only) | ✅ (§1 Khan) |
| League / ranking | ✅ | ❌ | ❌ | ✅ podium + trends | ✅ planned (Item 3) |
| Currency economy | ✅ gems/lingots | ⚠️ energy (deprecated) | ⚠️ gift badge | ✅ gem chip | ✅ (Starberries/gems) |
| Effort-vs-mastery separation | ✅ hearts | ✅ | ❌ | ❌ | ✅ (§1 Khan) |
| Onboarding pitch w/ Skip | ✅ | ✅ | ❌ | ✅ | ❌ **new gap** |
| Social proof for parents | ❌ | ⚠️ | ✅ | ⚠️ | ❌ **new — use on landing only** |

**Conclusion:** the two reference sets independently converge on the same skeleton the blueprint already prescribes (5-tab pill nav, one hero action, visual progress, league). They add **three genuinely new ideas** worth implementing: the onboarding flow (B1), the podium+trend-arrow league (B5/B6), and the world-map-as-home (A1/A2) — which PrepDragon is unusually well positioned to execute because the isometric engine already exists in-repo.

---

## 4. Recommended Implementation Order (feeds `docs/PROJECT_PLAN.md` Item 3/4)

1. **League screen (B5/B6/B7)** — podium + trend arrows; smallest diff, biggest motivation payoff, explicitly planned in Item 3.
2. **Onboarding flow (B1)** — 3-slide first-run, persisted in `store.js`; sets up track selection (TOLC-I/S/MED, IB) cleanly.
3. **Prep Journey map (A1/A2)** — Home becomes the island map built on `habboIsoEngine.js`; units as landmarks with mastery-state badges. Largest change — schedule after 1 & 2 prove the pattern with users.
4. **Stats upgrade (A4)** — Weekly/Monthly pill + paired counters in `StatsView.js`.
5. **Header currency chip (B2) + bell badge (A3)** — trivial polish, bundle with any PR touching the header.

**Guardrail for all of the above:** every pattern above lives in **Dragon Mode only**. Serious Exam Mode (`serious`) keeps its current distraction-free chrome — no map, no league, no currency chip.