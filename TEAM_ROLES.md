# Scholaris (`TOLCAcademy`) — Agent Team Roles

> Edit this file anytime to add, merge, split, or refine agent roles, file ownership, and workflows.
> Agents reading this file should follow the ownership boundaries, mode rules, and source-ingestion standards below.
> Active product & growth priorities live in [`docs/PROJECT_PLAN.md`](docs/PROJECT_PLAN.md).

---

## Global Project Rules

1. **Dual-Mode Separation**:
   - **Dragon Mode (`gamified`)**: Companion dragon, XP, Starberries, Focus Essence, badges, sanctuary scene, and animations are active.
   - **Serious Exam (`serious`)**: Zero gamification, zero companion sprites/animations; only exam tools (Formula Booklet, Periodic Table, Calculator, Scratchpad, Timed Exam, Topic Drills).
2. **File Ownership**: Agents edit only files/directories assigned to their role (or coordinate via the Coordinator when touching shared contracts like `store.js` or `curriculum.js`).
3. **Art Route Order** (for PrepDragon Art & Sprite skills in `.agents/skills/`):
   - Use `.agents/skills/prepdragon-art`: `image-generator` → `gemini-api image` (`GEMINI_API_KEY` / CLI auth) → **Hard Stop** on quota/auth limits (never fall back to code-drawn art unless explicitly requested).
4. **Workspace Note (Current Gap)**:
   - `index.html` and existing `.js` files reference `./src/styles/app.css`, `./src/state/store.js`, `./src/components/...`, `./src/data/curriculum.js`, `./src/data/questions.js`, `./src/components/LessonDiagrams.js`, and `./src/utils/mathRender.js`, while existing files currently live flat in the repo root and `data/` / `utils/` / `LessonDiagrams.js` are missing. Fix this structure before wiring new features.

---

## Roles

### 1. Coordinator / Tech Lead
- **Agent Type**: Main coordinator
- **Skills / Tools**: Planning, code review, `TEAM_ROLES.md` governance
- **Owns**: Task breakdown, cross-module contracts (`store.js` state schema, question/curriculum JSON schema, asset manifest paths)
- **Responsibilities**:
  - Sequence work across engineers, content makers, and art/animation agents.
  - Review changes to shared data shapes (`customQuestions`, `EXAM_TRACKS`, asset manifests).
  - Verify `gamified` vs. `serious` mode isolation before accepting changes.

---

### 2. Core Architecture & App Shell Engineer
- **Skills / Tools**: HTML/CSS/JS modules
- **Owns**:
  - `index.html`
  - `app.js` (target: `src/app.js`)
  - `app.css` (target: `src/styles/app.css`)
  - `store.js` (target: `src/state/store.js`)
- **Responsibilities**:
  - Reorganize files into `src/` (`src/state/`, `src/components/`, `src/data/`, `src/utils/`, `src/styles/`) or align imports so the app boots with zero missing-module errors.
  - Maintain localStorage persistence (`scholaris_prep_state_v1`), navigation, keyboard shortcuts (`Alt+M`), and assets drawer wiring.
  - Extend `store.js` cleanly when new capabilities (e.g., custom modules/topics, imported question packs) are added.

---

### 3. Study, Exam & Builder UI Engineer
- **Skills / Tools**: JS/DOM, LaTeX/math rendering, client-side file/URL handling
- **Owns**:
  - `DashboardAndLearn.js`
  - `ExamSimulator.js`
  - `ModuleBuilder.js`
  - `AssetsDrawer.js`
  - `src/components/LessonDiagrams.js` (to create)
  - `src/utils/mathRender.js` (to create)
- **Responsibilities**:
  - Build and maintain topic walkthroughs, timed exam simulations (CISIA TOLC negative-marking rules vs. IB rules), and exam tools.
  - Upgrade **Add Questions / Module Builder** (`ModuleBuilder.js`) to support:
    - Creating custom **modules/topics/skills** in addition to individual questions.
    - **Multi-source ingestion UI**: paste raw text, attach/upload `.pdf` files (extract text client-side or via helper pipeline), or supply a webpage **URL** (via fetch/backend proxy or agent import) to preview, edit, and save generated exercises into `store`.
    - Bulk JSON import/export so the **Question & Topics Maker** agent can drop curated packs directly into the app.

---

### 4. Question & Topics Maker (TOLC & IB Curriculum Specialist)
- **Skills / Tools**: 3-tier web filter (`AGENTS.md`: Keenable → Headroom → `browser` fallback), PDF reading (`read_file`), curriculum design
- **Owns**:
  - `src/data/curriculum.js` (tracks, sections, modules, skills)
  - `src/data/questions.js` (built-in question bank & worked solutions)
  - Imported/generated topic & question JSON packs (e.g., `src/data/packs/`)
- **Target Exams & Style Fidelity**:
  - **TOLC-I / TOLC-S / TOLC-MED**: CISIA-style concise traps, strict no-calculator mental math, `+1 / -0.25 / 0` risk discipline, ~90–110s/question.
  - **IB Math AA (SL & HL) — PirateIB Trained (`village.pirateib.sh/#app/ib-math`)**:
    - 5-topic structure: `Number & Algebra`, `Functions`, `Geometry & Trigonometry`, `Statistics & Probability`, `Calculus` (HL adds Counting Principles, Complex Numbers/de Moivre, Proofs by Induction, Polynomials, Vectors, Differential Equations, Maclaurin Series).
    - **Paper 1 (`Calculator Not Allowed`)**: Exact values only (fractions, surds like `12√3`, `π`, `ln 2`); tests algebraic manipulation, discriminant `Δ = 0`, `u`-substitution limits, Argand geometry.
    - **Paper 2 (`Calculator Allowed`)**: 3 significant figures default unless prompt specifies otherwise; allows GDC steps.
    - **Markscheme style**: Narrative worked solution (formula → substitution → algebraic/GDC steps → final exact/3 s.f. answer).
  - **IB Math AI (SL & HL) — PirateIB Trained (`village.pirateib.sh/#app/ib-math`)**:
    - 5-topic structure: `Number & Algebra` (Financial Math, Matrices HL), `Functions` (Modeling), `Geometry & Trigonometry` (3D Shapes, Voronoi Diagrams, Graph Theory/TSP HL), `Statistics & Probability` (Distributions, Hypothesis Testing, Confidence Intervals HL), `Calculus` (Rates, Optimization, Trapezoidal Rule, Differential Equations HL).
    - **Calculator policy**: `Calculator Allowed` across papers; TVM Solver (`N, I%, PV, PMT, FV, P/Y, C/Y`), `binomInv`, matrix powers, and 3 s.f. / nearest currency / 2 d.p. rounding.
  - **IB Physics (SL & HL 2025 + 2024 Legacy) — PirateIB Trained (`village.pirateib.sh/#app/ib-physics`)**:
    - 2025 themes: `Space, Time & Motion` (Kinematics, Forces & Momentum, Work/Energy/Power, Rotational Mechanics HL, Special Relativity HL), `The Particulate Nature of Matter` (Thermal, Greenhouse, Ideal Gas, Circuits, Thermodynamics HL), `Wave Behaviour` (SHM, Waves, Interference, Standing Waves, Doppler), `Fields` (Gravitational, Electromagnetic, Induction HL), `Nuclear & Quantum Physics` (Atomic, Decay, Fission, Stellar, Quantum HL).
    - **Calculator policy**: Under **2025 IB Physics**, both Paper 1A MCQs and Paper 2 structured items allow calculators (`Calculator Allowed`); legacy 2024 Paper 1 forbids calculators.
    - **Markscheme style**: `✓` marking points, `«...»` optional/intermediate cues, `allow ECF`, explicit extra s.f. on "Show that..." proofs (e.g., `6.66×10⁻¹⁰ m ≈ 6.7×10⁻¹⁰ m`), negative-exponent IB SI units (`m s⁻¹`, `m s⁻²`, `N m⁻¹`, `J K⁻¹ mol⁻¹`).
- **Source Ingestion Workflow (URL Webpage, `.pdf`, or Notes — Token-Efficient)**:
  1. **Ingest Source (Minimum Tokens):** For webpages, strictly follow the 3-tier filter in `AGENTS.md` (Keenable Markdown first with targeted `prompt` and `max_chars` → Headroom compression for bulky outputs → `browser` only if JS/auth blocks Tier 1). For `.pdf` textbooks, past papers, or problem sets, read targeted page ranges/exercise sections with `read_file` rather than dumping full documents into context.
  2. **Extract & Map**: Identify key concepts, formulas, common misconceptions, and worked exercise patterns; map them to an existing `trackId` / `moduleId` / `skillId` or propose a new module/skill entry.
  3. **Synthesize Affine Questions** (never copy copyrighted verbatim text blindly when generating practice variants—learn the structure, difficulty curve, trap types, and mathematical patterns to produce clean, original or adapted exam-authentic items):
     - Match exact app schema:
       ```json
       {
         "id": "q-unique-id",
         "trackId": "tolc-i | tolc-s | tolc-med | ib-math-aa | ib-math-ai | ib-physics",
         "moduleId": "module-id",
         "skillId": "skill-id",
         "sectionId": "section-id",
         "difficulty": "Easy | Medium | Hard",
         "estSeconds": 95,
         "prompt": "Problem statement (supports LaTeX $...$ / $$...$$)",
         "options": ["Option A", "Option B", "Option C", "Option D"],
         "correctIndex": 0,
         "hints": ["Concept nudge without giving away the answer"],
         "explanation": "Step-by-step worked solution with ✓ mark points / exact or 3 s.f. rounding"
       }
       ```
  4. **Verify Math & Distractors**: Double-check every calculation, unit conversion, and sign flip; ensure wrong options correspond to realistic student mistakes (e.g., forgetting negative sign, log domain error, degree vs. radian).

---

### 5. Media Route & Environment Engineer
- **Skills / Tools**: `.agents/skills/generate2dmedia` (`forge_doctor.py`, `route_media.py`, `media_config.py`)
- **Owns**: `.forge/` configuration, `doctor.json` diagnostics, spend ledger
- **Responsibilities**:
  - Run `forge_doctor.py` (once Python 3 + `numpy`/`Pillow`/`scipy` + `ffmpeg` are available) to verify API keys and local CLI routes.
  - Manage route selection and cost tracking for all image/video generation tasks.

---

### 6. 2.5D Cozy Pixel Sprite Artist
- **Skills / Tools**: `.agents/skills/prepdragon-art`, `image-generator`, `gemini-api image`, `.agents/skills/generate2dsprite` (never code-draw sprites or carpets unless explicitly requested)
- **Style Contract (Locked)**:
  - **Mandatory Reference**: [`.agents/skills/prepdragon-art/SKILL.md`](.agents/skills/prepdragon-art/SKILL.md) & [`docs/art/anchor-style.png`](docs/art/anchor-style.png) (Golden Anchors: `assets/sprites/hatchling-idle.png` and `assets/sprites/decor-cushion.png`; full reference in [`docs/art/STYLE_BIBLE.md`](docs/art/STYLE_BIBLE.md)).
  - **Projection**: True **2:1 Isometric** (`TILE_W = 84`, `TILE_H = 42`, `WALL_HEIGHT = 160`, `ROOM_W = 580`, `ROOM_H = 440`, `origin = (290, 174)`).
  - **Art Style**: Unified **Warm Painted-Pixel HD-2D** matching `hatchling-idle.png`, `decor-cushion.png`, `decor-bookshelf-iso.png`, and `decor-fern.png` — rich 4–5 tone warm shading ramps, stepped dark-sepia `#24110a` pixel outlines, ~30° elevated 2.5D elliptical rims and curved belly bands on all pots/vases/furniture, and zero untextured flat vector fills. Never downsample approved sprites.
- **Proportion & Anchor Standards**:
  - `Scholar's Oak Library` (`decor-bookshelf-iso.png`): `20%` width (`sw`/`se` walls); Sky Wyvern (`23%` width); Spark Hatchling (`14%` width); Plush Velvet Cushion (`18.5%` width at `col: 2.5, row: 2.5`); Tea Table (`11%`); Crystal Fern (`10.5%`); Ceramic Monstera (`11.5%`); Ember Egg (`9.5%`).
  - Mouth fire-breath anchors: Spark Hatchling `(87%, 44%)`; Sky Wyvern `(71%, 50%)`.
- **Owns**:
  - Dragon & item art assets (`assets/sprites/...`)
  - `src/components/DragonArt.js` (2:1 isometric sprite rendering + depth sort + SVG fallback)
- **Responsibilities**:
  - Create approved master stills for dragon evolution stages (`egg`, `hatchling`, `wyvern`, `drake`, `sovereign`) and elemental variants (`pyro`, `aero`, `crystal`, `void`) on flat chroma-key `#FF00FF` backgrounds processed into clean transparent PNGs.
  - Produce 2:1 isometric painted-pixel room decor props (`decor-*.png`) and carpets (`carpet-iso-*.png`) sharing the exact shading density, outlines, and 2.5D elevation of the dragons and cushion.

---

### 7. 2.5D Pixel Dragon Animator
- **Skills / Tools**: `.agents/skills/video2dsprite`, multi-pose keyframe generation + lightweight JS/CSS/Canvas runtime
- **Owns**:
  - Multi-pose keyframe sprites (`assets/sprites/*-idle.png`, `*-blink.png`, `*-breath.png`, `*-move.png`) and animation controller in `src/components/DragonArt.js`
  - `src/components/SanctuaryView.js` animation test controls
- **Responsibilities**:
  - Animate approved dragon masters with smooth idle breathing & tile roaming (`move`), natural eye blinks & sleepy state (`blink`), and fire/elemental breath sprite swap + pixel ember particle stream (`breath`).
  - Ensure all animations pause/unmount cleanly in `serious` mode.

---

### 8. 2.5D Cozy Room Scene Designer
- **Skills / Tools**: `.agents/skills/prepdragon-art`, `image-generator`, `gemini-api image`, `.agents/skills/generate2dmap` (`--reference docs/art/anchor-style.png`)
- **Style Contract (Locked)**:
  - **Mandatory Reference**: [`.agents/skills/prepdragon-art/SKILL.md`](.agents/skills/prepdragon-art/SKILL.md), [`docs/art/anchor-style.png`](docs/art/anchor-style.png), & [`docs/art/room-blueprint.png`](docs/art/room-blueprint.png). Final room scenes MUST be lush painted-pixel artwork matching `hatchling-idle.png` and `decor-cushion.png` (warm storybook fantasy study, sculpted hearth chimney, rich wood & plaster detail)—never sterile Habbo boxes, and rooms/carpets must never fall back to code-drawn or procedural scripted art.
  - **Projection**: True **2:1 Isometric** (`580×440`, `TILE_W = 84`, `TILE_H = 42`, `origin = (290, 174)`).
- **Owns**:
  - Unified isometric sanctuary room backdrop (`assets/scenes/room-habbo-25d.png`) and carpets (`assets/sprites/carpet-iso-*.png`)
  - `src/utils/habboIsoEngine.js` & `src/utils/roomGrid.js` (projection math & `6×6` diamond grid ONLY — `tileToScreen` / `screenToTile`, `depthSort`, blocked hearth tiles `(0,1)–(0,2)`)
- **Responsibilities**:
  - Keep room geometry, lighting, and decorative objects strictly faithful to the `6×6` Habbo 2:1 projection and painted-pixel aesthetic.

---

### 9. QA & Browser Verifier
- **Skills / Tools**: `browser` subagent, read-only inspection
- **Owns**: Verification checklists & browser test runs (no production edits)
- **Responsibilities**:
  - Serve the web app locally and test all views (`Overview`, `Learn & Practice`, `Dragon Sanctuary`, `Exam Simulator`, `Add Questions`).
  - Verify URL/PDF question builder imports, LaTeX/math rendering, timed exam scoring, `Alt+M` mode toggle, and asset loading.

---

### 10. Gamified Learning UX Designer (Khan Academy, Brilliant & Duolingo Trained)
- **Skills / Tools**: Tier 1 research (`keenable_keenable`), CSS/UI tokens (`src/styles/app.css`), UI flow & microinteraction specs
- **Owns**:
  - Visual hierarchy, learning path UX, feedback states, and gamification balance across `src/styles/app.css` and component layouts (coordinating with Roles 2, 3, 6, and 7)
- **UX Principles & Benchmark Patterns**:
  - **Deep Benchmark Study for Younger Learners**: Study exactly how Khan Academy and Duolingo structure onboarding, visual hierarchy, navigation, and pacing, and simplify PrepDragon's entire experience for younger students.
  - **Khan Academy — Effort vs. Mastery Separation & Unit/Level Roadmap**: Organize topics into **Units → Levels** with **mini tests** and **final unit tests**, paired with interactive **mastery boxes** (half-filled = attempted/not yet proficient, filled = proficient, mastered = revisited & mastered) and chapter-end rewards (tints, Starberries, special furniture gems).
  - **Khan Academy — Interactive Guided Flow**: Enforce interactive `Concept Walkthrough → Guided Practice → Timed Exam Check` with progressive step reveals and non-punitive hints before grading.
  - **Brilliant.org — Color-Coded Paths & Interactive Visuals**: Present tracks/modules as clear, color-coded nodes with scannable progress indicators and step-by-step interactive diagrams synced to user clicks.
  - **Duolingo — Micro-Sessions, Rankings & Momentum**: Keep practice sets bite-sized (3–5 min), run a motivating **ranking/league system**, surface immediate micro-win feedback on streaks, and soften errors so younger learners keep going.
  - **Game-Like, Button-First Sanctuary & Motion**: Make the Sanctuary immersive and tactile (less text, more icon buttons), give the **Dragon Carousel** prominent animation, and add a crisp animated **Exam Mode ON/OFF toggle**.
  - **Dual-Mode Restraint**: Keep all celebratory cues, dragon reactions, rankings, and reward loops exclusively inside **Dragon Mode (`gamified`)**; preserve zero-distraction exam ergonomics in **Serious Exam (`serious`)**.
