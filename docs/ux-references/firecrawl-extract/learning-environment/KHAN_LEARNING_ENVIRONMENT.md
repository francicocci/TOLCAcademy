# Khan Academy — Learning Environment (extracted)

Not the landing page: the **unit page, exercise player, article and video lesson shell** a learner actually studies in. Companion to [`../khan-academy/DESIGN.md`](../khan-academy/DESIGN.md) (marketing homepage — note the product palette is *different*, §2).
Labels: **[branding]** Firecrawl branding format · **[computed]** live DOM `getComputedStyle` in a real browser · **[pixel]** sampled from screenshot · **[visual]** read from inspected screenshots in [`screenshots/`](screenshots/).
Evidence: Firecrawl scrapes (skill mode) + Playwright/Chromium screenshots (Tier-3 fallback justified: Firecrawl's exercise screenshot was buried under a full-screen donate overlay; the browser run dismissed the cookie card and the overlay and verified the clean shell).

## 1. Capture context

| Surface | URL | Method / ID |
|---|---|---|
| Unit page | `khanacademy.org/math/algebra-basics/alg-basics-algebraic-expressions` | Firecrawl branding+markdown+images+full-page screenshot, Scrape `01a26420-82ce-71b0-a1e3-1fe3ca810023` (200, 1 credit) → `khan-unit-design-reference.json`, `screenshots/khan-unit-fullpage.png` |
| Exercise | `…/alg-basics-substitution/e/evaluating_expressions_2` | Firecrawl Scrape `01a26420-a1db-734a-af08-ee0e2098bb4b` (its screenshot is overlay-obscured — **not** used for layout claims) + Playwright clean capture → `screenshots/khan-exercise.png` |
| Article | `…/a/evaluating-expressions-with-two-variables` | Playwright → `screenshots/khan-article.png` |
| Video | `…/v/evaluating-expressions-in-two-variables` | Playwright → `screenshots/khan-video.png` |
| Dashboard attempt | `khanacademy.org/profile/courses` (logged out) | Playwright → `screenshots/khan-dashboard-loggedout.png` — see §6 gap |

## 2. Product tokens (≠ marketing tokens) [branding + computed + pixel]

| Role | Marketing homepage | Learning environment |
|---|---|---|
| Brand primary | `#5753FA` violet | `#1865F2` blue (buttons/links) [computed: Check/Start bg `rgb(24,101,242)`] |
| Mastery/positive | — | `#14BF96` teal-green [branding primary on unit+exercise] |
| Tinted surface | `#EBF1FD` | `#EDF3FE` [branding secondary; also the active sidebar item fill, pixel ✓] |
| Text | `#151521` | `#21242C` [branding + computed h1 `rgb(33,36,44)`] |
| Typeface | Plus Jakarta Sans | **Lato** — `"Lato","Noto Sans",Helvetica,Corbel,sans-serif` [computed] |
| h1 | 42px [branding approx] | Unit `36px/700`, lesson `28px/700` [computed]; body `14px` [branding] |
| Button radius | 8px | **`4px`** [computed Check/Start/Practice] — product buttons are squarer than marketing pills |

## 3. Shared lesson shell [visual] (exercise, article, video)

- Slim teacher banner on top (`More for teachers: Sign up free to assign practice… ✕`), then a **dark navy top nav**: `Explore ▾`, Search box, Khan Academy logo centered, `Donate ↗`, `Log in`, blue `Sign up`. (The public profile page in §6 uses a *white* nav instead — nav theme varies by surface.)
- Logged-out only: a dismissible pale band **"Turn learning into progress. Create a free account as a… [Teacher] [Student] [Family]"** with ✕. This is the account wall softened to a banner — content is fully usable without an account in these captures.
- **Left lesson sidebar** (sticky): course icon + name ("Algebra basics"), breadcrumb `COURSE: ALGEBRA BASICS > UNIT 2`, lesson title with ‹ › lesson-switch arrows, the lesson's items in order with type icons (▶ video, document article, ✎ exercise), active item = pale `#EDF3FE` fill + 3px blue left bar + blue text, and a breadcrumb footer (`Math > Algebra basics > Algebraic expressions > Substitution & evaluating expressions`). A `‹` tab collapses the sidebar.
- **Main column**: centered lesson h1 (28px), standards line (`CCSS.Math: 6.EE.A.2, 6.EE.A.2.c` — codes are blue links), grey `Microsoft Teams ↗` share, blue `Share link`.
- Article shell adds: italic intro sentence, embedded video (YouTube-nocookie iframe observed in page frames), long-form text with inline "Try it yourself" checks (from page markdown), and a filled-blue **`Up next: exercise`** button pinned bottom-right of the content. Video shell adds: 16:9 black player, big blue circular play button, title text over the thumbnail, **`Up next: article`**.

## 4. Exercise player [visual + computed]

- Prompt (bold): "Evaluate 7 − 5p + 3q when p = 1 and q = 7." + a single short answer input (thin border, small radius).
- `Related content` block: video thumbnail with duration chip (`2:05`) + title; `Report a problem` quiet link right.
- **Sticky bottom action bar**: left = accessibility "A-in-circle" icon; center = restart icon + **`Do 4 problems`** + 4 hollow progress dots (one per problem in the set); right = blue text **`Skip`** + filled blue **`Check`** (bg `#1865F2`, white, radius 4px, no shadow [computed]).
- No hearts/lives/lives-lost mechanic is visible in the logged-out player. Progression is mastery-based (§5), not energy-based.

## 5. Unit page — the progress/motivation system [visual, from the full-page screenshot]

- h1 `Unit 2: Algebraic expressions` (36px). Left sticky unit index (Unit 1…Unit 8) + a `COURSE CHALLENGE` card ("Test your knowledge of the skills in this course." → `Start Course challenge` link).
- Content is grouped into **lesson cards**, each split into two columns:
  - **Learn**: video/article rows (type icon + title).
  - **Practice**: one row per practiced skill — skill name, state (`Not started` right-aligned), the rule **`Get 3 of 4 questions to level up!`** (some skills 5-of-7), and a `Practice` outline button (transparent bg, `#1865F2` text/border, 4px radius [computed]). The single "Up next for you" skill instead gets a filled blue `Start` button + "Get 3 of 4 questions to level up!".
- **Quiz cards** between lesson groups: "Quiz 1 — Level up on the above skills and collect up to **320 Mastery points**" + mascot illustration + `Start quiz` outline button. Quiz 2 = 560 points.
- **Unit test card**: "Level up on all the skills in this unit and collect up to **1,100 Mastery points**" + `Start Unit test`.
- So the loop is: Learn item → Practice set (3/4 correct levels the skill up) → Quiz (points) → Unit test (points). Points/`Not started`/`level up` language is the motivation system — no streaks, hearts, or leagues in this surface.

## 6. Logged-in surfaces (user-supplied screenshots, 2026-12-11)

Italian locale (`it.khanacademy.org`); labels below are glossed in English. Files in [`screenshots/`](screenshots/) as `khan-loggedin-*.png` (originals in [`user-screenshots/khan/`](user-screenshots/khan/)).

- **Logged-in top strip** (new vs §3): under the navy nav, a white strip carries a playful streak sentence ("You finished your last streak, so let's start a new one today" / on lessons "Your last streak is behind you, so we start from zero today"), a flame icon + `0`, a **`Livello 1` (Level 1)** label with purple dot + thin progress track + `0/1 abilità` (skills), and on the course page a filled blue **`Inizia di nuovo →`** (Start again) button. The nav's right side swaps Log in/Sign up for the user menu.
- **Course mastery map** (`khan-loggedin-course-mastery-map.png`): left unit index (teal course badge, `136 abilità`/skills count, `SFIDA DEL CORSO: 70%` course-challenge card with "6 mesi fa" + redo link). Center: a **5-level mastery legend** — *Approfondito* (deep, purple crown), *Competente* (lavender, sampled ≈`#938FBA`), *Familiare* (orange half-filled square), *Tentato* (attempted, orange top-outline), *Non iniziato* (empty) — plus ⚡ Quiz and ★ Unit-test markers. Each unit row lays out one square per skill (attempted squares visibly orange in later units), bolts between lesson groups, star at unit end. Unit 1's row is highlighted pale with "PER TE, PROSSIMAMENTE!" (for you, coming up) and its first skill ringed blue = recommended next step. Below, the expanded unit shows `Padronanza dell'unità: 0%` (unit mastery).
- **Exercise splash** (`khan-loggedin-exercise-splash.png`): opening a practice set from the course shows a full-bleed blue interstitial — "Pronto per esercitarsi? Ok, facci vedere cosa sai fare! **7 domande**" (Ready to practice? Show us what you can do! 7 questions) over mascot rocks, with a blue **`Andiamo`** (Let's go) button bottom-right. (The direct-URL public capture in §4 went straight to Q1.)
- **Video tabs** (`khan-loggedin-video-tabs.png`): below the player, `Informazioni | Trascrizione` (Info | Transcript) tabs with a blue active underline and creator credit line — not visible in the logged-out capture.
- **MC exercise + correct state** (`khan-loggedin-exercise-mc.png`, `…-correct-toast.png`, `…-correct-solution.png`): options are full-width hairline rows with a circled letter (A–D) at left, "Scegli 1 risposta:" (Choose 1 answer); `Verifica` (Check) is grey-disabled until a selection, `Salta` (Skip) is blue text. On correct: the row gets a green border, its letter chip becomes a filled dark-green pill with white ✓+letter (chip fill sampled ≈`#37792A`), other options fade grey, the first bottom dot turns into a green ✓, `Salta` greys out, and Check is replaced by filled-blue **`Prossima domanda`** (Next question). A toast card anchored above that button (with a small speech tail) shows a green ✓ circle, "Bel lavoro! Hai capito. Avanti!" (Great job! You got it. Keep going!), and a blue "Guarda una soluzione…" (Watch a full solution) link. Expanding the solution reveals **inline numbered steps** (`1/3, 2/3, 3/3` in blue beside a vertical rule) with the worked derivation — no modal.

## 7. Gaps (not evidenced — do not infer)

- **Personalized Learner home**: not supplied. The logged-in course page (§6) carries the streak/level strip and the full mastery map, but a dedicated home/dashboard layout was not captured; logged-out `/profile/courses` falls back to a public profile page.
- **Wrong-answer state, set-complete/level-up summary, quiz/unit-test screens**: not captured (all supplied exercise shots are the correct path) — do not infer the incorrect banner from the correct toast.
- Mobile layout and teacher dashboard/assignments: not captured.
- The donate overlay that obscures Firecrawl's exercise screenshot is a logged-out fundraising interstitial; its design is in the marketing extraction, not re-documented here.

## 8. Implementation guidance (reference-based)

Reuse the *system*, not the brand: sticky lesson sidebar with type-iconed items and a blue-bar active state; Learn/Practice split per lesson group; "Get 3 of 4 to level up" mastery rule stated inline on every practice row; points only on quiz/unit-test cards; `Up next:` chaining between video→article→exercise; a single bottom action bar (`Skip` text + filled `Check`, progress dots + "Do N problems" centered). Keep product chrome square (4px) and quiet — color is spent on state (active item, primary action, mastery teal), not decoration. Logged-in additions worth stealing: the five-state mastery legend with one square per skill, the streak/level strip pinned under the nav, the blue exercise splash ("Ready to practice? N questions"), the correct-answer toast anchored to the Next button, and inline numbered solutions instead of modals.
