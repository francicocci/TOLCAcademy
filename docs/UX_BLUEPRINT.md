# PrepDragon — Youth UX/UI Blueprint (Khan Academy × Duolingo Study)

> Research-backed UX specification for **Project Plan Item 1** (`docs/PROJECT_PLAN.md`), authored under **Role 10 — Gamified Learning UX Designer**.
> Maps proven **Khan Academy** and **Duolingo** mechanics directly onto PrepDragon's existing screens so younger learners (ages 14–19) get zero friction, high clarity, and a genuinely game-like Sanctuary — while preserving strict **Serious Exam Mode**.

---

## 1. Benchmark Findings: Why Khan Academy & Duolingo Work for Younger Learners

### Khan Academy — Mastery Clarity & Safe Effort
1. **Exact 4-Tier Mastery State Machine** (from official Khan Academy Mastery spec):
   - **Not Started** → empty box.
   - **Attempted** (`< 70%` on exercise, or missed on a mixed-skill test) → outlined / low-fill box.
   - **Familiar** (`70%–99%` on exercise, or answered right from Attempted on a mixed-skill test) → **half-filled box**.
   - **Proficient** (`100%` on exercise, or answered right from Familiar on a mixed-skill test) → **full box**.
   - **Mastered** (already Proficient **and** answered right again on a mixed-skill Quiz / Unit Test) → **crowned / golden mastered box**.
2. **Pre-Activity Expectation Cards:** Before every exercise, quiz, or unit test, show a tiny card stating **question count + estimated minutes** (e.g., `4 Qs · ~3 min`). Reduces anxiety for younger students.
3. **Effort vs. Mastery Separation:** Effort XP is awarded for trying and reading hints; Mastery Boxes only fill on demonstrated accuracy and review. Mistakes feel safe, never shameful.
4. **Unit → Level → Quiz → Unit Test Cadence:** Topics are never dumped as one flat list; they are grouped into digestible **Units** capped with a **Unit Test** and **chapter-end reward**.

### Duolingo — Zero-Friction Action & Habit Loop
1. **Single Guided Path (Zero Choice Paralysis):** Open the app → **one obvious next button** (`Start Level 2` or `5-Min Flash`). Commitment is 3–5 minutes.
2. **Fixed, Low-Count Navigation (4–5 Tabs Max):** Consistent top/bottom destinations so muscle memory forms immediately; secondary utilities (`Plans`, `Add`, `Settings`) never compete visually with core study tabs.
3. **Immediate Micro-Wins & Mascot Reaction:** Every correct answer triggers a crisp visual/mascot reaction, progress bar movement, and streak protection — making the first win feel like a game, not homework.
4. **New-User Grace & Positive Framing:** Avoid punishing failures early; frame retries as "Let's warm up this skill" rather than failure screens.
5. **Leagues / Rankings:** Weekly bite-sized ranking tiers give light social momentum without requiring heavy text or complex dashboards.

---

## 2. Audit of Current PrepDragon Screens & Concrete Simplifications

| Screen / File | Current Friction for Younger Learners | Simplified Target Design |
|---|---|---|
| **Top Header (`src/app.js`)** | **11 controls** in one bar (`Home`, `Overview`, `Learn`, `Sanctuary`, `Exam`, `Stats`, `Plans`, `Add`, `Formulas`, `Tools`, `Dragon/Exam`). Too crowded; `Plans` and `Add` compete with core study tabs. | **5 core nav tabs max** (`Home/Learn`, `Sanctuary`, `Exam`, `Rank & Stats`, plus compact `More` menu for `Plans`/`Add`/`Landing`). Make `Exam Mode ON/OFF` a bold animated pill toggle. |
| **Overview (`DashboardAndLearn.js`)** | ~18 competing buttons at once (Streak, Flash CTA, Dragon Room, 4 dock buttons, 5 track cards, Exam table). | **1 Hero Action:** `"Continue [Active Unit]"` + `"5-Min Flash"` side-by-side above a compact Dragon preview. Collapse track switcher into a clean dropdown/pill bar. |
| **Learn (`DashboardAndLearn.js`)** | Flat skill list with tiny text chips (`new`/`mastered`); Concept screen opens with dense text before any interaction. | **Khan-style Unit Roadmap:** Units → Levels → Mini-Quiz → Unit Test, each showing an interactive **Mastery Box** (empty / half / full / crowned) + **Chapter Reward chest** (tints, Starberries, furniture gems). Add a pre-start card (`4 Qs · 3 min`) and interactive step checks. |
| **Sanctuary (`SanctuaryView.js`)** | 4 stacked text-heavy cards vertically (paragraphs, direction/palette labels, form inputs, long furniture descriptions, badge paragraphs). | **Game-Like Visual HUD:** Full-stage room + floating icon action bar (`Feed`, `Train`, `Nap`, `Breath`, `Edit Room`). Replace 4 stacked cards below with **1 icon-tabbed dock**: `Dragons` (prominent animated carousel), `Room & Shop` (visual cards, icon costs only, no paragraphs), `Tints`, `Badges`. |
| **Desktop Icons (`src/styles/app.css`)** | `18px` icons crush 96×96 pixel art on PC browsers, forcing users to read text labels instead of scanning icons. | Scale up desktop icons: `.ui-icon` `24px` (`22px` in nav), `.ui-icon-lg` `32px`, `.ui-icon-title` `34px`, decorative math emblems `34px`; keep mobile `<= 720px` compact (`20–26px`). |
| **Exam Mode (`ExamSimulator.js`)** | Clean, but switching into Serious Mode lacks a clear visual state transition. | Animated **Exam Mode ON/OFF toggle** that smoothly strips gamification, swaps to crisp monochrome exam styling, and keeps `Alt+M` shortcut. |

---

## 3. Global Visual-First Design Rules (for All Future PRs)

1. **One Primary Button per Viewport:** Never place 3+ equally bright primary buttons next to each other.
2. **Visuals First, No Super-Small Text:** Communicate state with crisp sprites/icons, colour swatches, and progress bars rather than explanatory text. Never render permanent UI text below `0.85rem` (`~14px`); remove captions under icons, portraits, and roadmap nodes instead of shrinking them (keep `aria-label` / `title`).
3. **Progressive Disclosure by Default:** Keep secondary text collapsed until tapped — tap-to-expand node popovers on the roadmap, collapsible unit-topic drawers, collapsible `Quick practice` bar (`5-Min Flash` + `Question of the Day`), collapsed exam rules / stats skill lists, and collapsed profile settings.
4. **Box-Free Spotlight Overlays:** Open overlays (such as the header **Shop** icon modal next to Profile) use underline tabs, a live spotlight carousel with colour palette swatches, one action pill, and a borderless thumbnail rail — no nested bordered cards or prose descriptions.
5. **Visual Progress Over Numbers:** Always pair percentages/counts with tangible visuals (Mastery Boxes, 5-pip Daily Quest, animated XP bar, Chapter Reward chest).
6. **Zero-Shame Error Recovery:** In Learn/Practice, wrong answers never lock the student out — award `+5 Effort XP`, offer a 1-tap Hint, and let them retry to upgrade their Mastery Box from half-filled → full.
7. **Strict Dual-Mode Boundary:** Rankings, Mastery chests, Shop overlay, Sanctuary HUD, and dragon animations exist **only** in Dragon Mode (`gamified`); Serious Exam Mode (`serious`) remains 100% distraction-free.

---

## 4. Recommended Implementation Order (Next PRs)

1. **Quick Win (UX Polish):** Scale up PC pixel icons (`24–34px`), declutter the top nav bar, and add the animated **Exam Mode ON/OFF toggle**.
2. **Sanctuary Overhaul (Plan Item 4 & 5):** Convert Sanctuary into the button-first tabbed game HUD + prominent animated **Dragon Carousel**.
3. **Khan Roadmap + Mastery Boxes + Duolingo Rankings (Plan Item 3):** Upgrade `store.js` & `DashboardAndLearn.js` with Units → Levels → Mini-Quiz → Unit Test, 4-state Mastery Boxes, Chapter-End Rewards (tints/berries/gems), and League Rankings.
