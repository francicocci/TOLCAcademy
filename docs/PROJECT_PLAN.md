# PrepDragon (`TOLCAcademy`) — Project Plan & Roadmap

> Master roadmap of product, UX, content, localization, and growth priorities.
> Agent ownership maps directly to [`TEAM_ROLES.md`](../TEAM_ROLES.md).

---

## 1. UX/UI Research & Younger-Target Simplification *(Done)*
- **Owner:** Role 10 — Gamified Learning UX Designer
- **Spec:** [`docs/UX_BLUEPRINT.md`](UX_BLUEPRINT.md)
- Study exactly how **Khan Academy** and **Duolingo** structure onboarding, navigation, pacing, visual cues, and positive reinforcement.
- Simplify every core screen for a **younger target audience**: fewer dense text blocks, clearer visual hierarchy, obvious primary actions, and gentle error recovery.

## 2. Token-Efficient Question Bank Agent (PDF & Web Retrieval) *(Implemented)*
- **Owner:** Role 4 — Question & Topics Maker
- **Skill:** [`.agents/skills/question-bank-agent/SKILL.md`](../.agents/skills/question-bank-agent/SKILL.md)
- Specialize the Question Bank agent in retrieving and converting exam exercises from **PDFs** and **websites** using tokens very efficiently:
  - **Websites:** Strictly follow the 3-tier filter in `AGENTS.md` — Keenable Markdown first with targeted `prompt` / `max_chars`, then Headroom compression for large pages, and `browser` fallback only when JS/auth blocks Tier 1.
  - **PDFs:** Extract targeted page ranges and exercise sections instead of dumping full documents into context; synthesize clean, verified JSON question packs matching the app schema.

## 3. Interactive Learning, Unit/Level Roadmap & Ranking System *(Implemented)*
- **Owners:** Role 3 (Study/Exam UI), Role 4 (Curriculum & Questions), Role 10 (UX Designer)
- **Khan Academy-Style Interactive Learning:** Make the `Learn` section hands-on and interactive (step-by-step guided walkthroughs, interactive Quick Concept Check, progressive hints, visual diagrams) instead of passive reading.
- **Units, Levels & Tests Roadmap:** Divide each exam track/subject into structured **Units** and **Levels**, with:
  - **Mini tests (quizzes)** between levels
  - **Final unit tests** at the end of each unit
- **Interactive Mastery Boxes:** Visual progress boxes for every topic/unit that update dynamically:
  - **Half-filled:** Completed / attempted, not yet proficient
  - **Filled:** Proficient
  - **Mastered:** Revisited and mastered on review / unit test
- **Chapter-End Rewards:** Completing a chapter/unit grants tangible rewards — **new dragon tints** (`Solar Gold`, `Rose Quartz`), **Starberries**, and **Furniture Gems**.
- **Duolingo-Style Ranking System:** Add a motivating league / ranking ladder tied to consistent study XP (active in Dragon Mode, hidden in Serious Exam Mode).

## 4. Game-Like, Immersive & Button-First Sanctuary UI *(Implemented)*
- **Owners:** Role 6 (Sprite Artist), Role 7 (Dragon Animator), Role 10 (UX Designer)
- Overhaul the Sanctuary UI to be **far less text-oriented and more buttonable** — replace paragraphs and form-heavy controls with crisp icon buttons, visual selectors, and quick-tap care/decor actions.
- Make the Sanctuary feel **game-like and immersive** (tactile HUD, animated dragon reactions, gem/furniture shop feel, visual carpet & prop controls).

## 5. Website & App Animations *(Implemented)*
- **Owners:** Role 2 (App Shell), Role 7 (Dragon Animator), Role 10 (UX Designer)
- Add livelier, purposeful animations across both the landing page and app:
  - Make the **Dragon Carousel** more prominent and smoothly animated.
  - Add a crisp, tactile animated **Exam Mode ON/OFF toggle** so switching between Dragon Mode and Serious Exam Mode feels unmistakable and rewarding.

## 6. Landing Page Positioning, Tutoring Services & About Us Page *(Implemented)*
- **Owners:** Role 2 (App Shell), Role 10 (UX Designer), Founder
- **Landing Page (`index.html`) Reframe:**
  - Center the messaging on **learning in a safe, supportive environment** and **academic professionalism**.
  - **Never disparage or bring down human tutors** (the founder is a tutor). Position PrepDragon as an ally to good tutoring, not a replacement that belittles teachers.
  - Integrate **live webinars** and **1-to-1 private lessons with specialized PrepDragon tutors**.
- **About Us Page (`about.html`):**
  - Tell the founder's real story as both a **tutor and a learner**, and explain the mission behind building a fun, safe, encouraging study environment.

## 7. Italian Translation (Bilingual EN / IT)
- **Owners:** Role 2 (App Shell), Role 3 (Study/Exam UI), Role 4 (Curriculum)
- Translate the entire experience — **landing page**, **About Us page**, and **web app UI** — into **Italian** alongside English, with a persistent `EN / IT` language switcher.

## 8. Genuine Marketing & University Outreach Strategy
- **Owner:** Marketing & Founder (`docs/marketing/`)
- Build a university-focused outreach strategy (student associations, university orientation / open days, TOLC prep workshops, peer tutoring communities).
- Create **genuine, founder-led online content** connected directly to the founder's real tutoring experience and journey building PrepDragon — **not generic AI ads**.

## 9. League Podium & Mobile Bottom Navigation *(Implemented — `bionic/alternative`)*
- **Owners:** Role 2 (App Shell), Role 10 (UX Designer)
- **League podium view** (`src/components/LeagueView.js`): Duolingo-inspired dedicated league screen with a top-3 podium (2-left/1-center/3-right layout), tier ladder chips, and full standings table; reachable from the league pill chips on Dashboard and Stats.
- **Mobile bottom tab bar** (device-detected, not width-based): fixed bottom navigation for Home / Learn / Sanctuary / Exam / Stats. `isMobileDevice()` in `src/app.js` sets `body[data-device="mobile"]` for phone/tablet UAs or touch+coarse-pointer on narrow screens, so the 5-tab grid renders identically on all mobile widths; top nav pills are hidden in that mode and Sanctuary tab auto-hides in serious Exam Mode. Tab height, icons, and labels scale with viewport (`clamp` on `svh`, 56px→92px) so the bar stays comfortably tappable on large phones; safe-area inset respected.
- **Draggable Beta Tools panel**: the tester panel can be dragged anywhere on screen by touch/pointer via its header (pointer events, position persisted in localStorage, clamped to viewport).
