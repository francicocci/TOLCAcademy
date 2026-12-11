# Duolingo — Learning Environment (extracted)

The **course picker → onboarding wizard → first lesson player**, driven anonymously in a real browser (Playwright/Chromium). Firecrawl alone could not evidence this: `GET /learn` logged-out redirects to the marketing homepage (verified: final URL `duolingo.com/`, screenshot identical to the landing capture).
Labels: **[computed]** live DOM styles · **[pixel]** sampled from screenshot · **[css-var]** homepage HTML token dump (cross-checked) · **[visual]** inspected screenshots in [`screenshots/`](screenshots/).
Key finding: **the first lesson is playable with no account** — onboarding collects goal/level/placement answers, then drops straight into `/lesson`. The signup wall presumably follows lesson completion; it was not reached and no account was created.

## 1. Capture context

| Surface | Route | Evidence |
|---|---|---|
| Course picker | `duolingo.com/register` ("I want to learn…") | `screenshots/duo-register-picker.png` |
| Onboarding wizard | `duolingo.com/welcome?welcomeStep=…` | `screenshots/duo-onboarding-*.png` (4 steps) |
| Lesson player | `duolingo.com/lesson` | `screenshots/duo-lesson-first-question.png`, `duo-lesson-selected.png`, `duo-lesson-correct-feedback.png` |
| Entry chain | Home `GET STARTED` → `/register` → pick Spanish → `/welcome` → `/lesson` | Driven in-browser; `GET /welcome` directly forces a login screen, so the picker route matters |

## 2. Entry: course picker [visual]

- Header: Duolingo logo left, `SITE LANGUAGE: ENGLISH ▾` right. Centered h1 "**I want to learn…**".
- Grid of large white course cards (hairline grey border, ~12px radius, soft bottom edge): flag/course glyph centered, course name bold below, learner count grey smaller ("Spanish — 41.8M learners", "French — 22.5M learners", "Chess", "English", "Japanese", "German", "Math", "Hindi", …). One click on a card enters onboarding for that course.

## 3. Onboarding wizard [visual]

Shared chrome on every step: back-arrow top-left, **thick rounded progress bar** (light-grey track, `#58CC02` green fill [pixel]), Duo illustration + speech-bubble question, a centered column of white option cards (grey border, ~12px radius, subtle bottom shadow), and a right-aligned pill **`CONTINUE`** in a fixed footer (disabled = pale grey; it enables after a selection). Option cards are `radio`-role elements; selected option was verified `selected:true` in the DOM, though its exact computed bg measured transparent on the wrapper (styling lives on inner elements — use the screenshot, §4, for the true selected treatment).

Steps observed, in order (`welcomeStep` param values):

1. *(intro)* "Hi there! I'm Duo!" → "Let's get this party started!" (no options)
2. `hdyhau` — "How did you hear about Duolingo?" (Friends/family, TikTok, TV, YouTube, Pokémon, Google Search, Facebook/Instagram, Tinder, News/article/blog, Other — order is shuffled per load)
3. `learningReason` — "Why are you learning Spanish?" **2-column card grid** with a small colored icon left of each label (Spend time productively, Boost my career, Prepare for travel, Connect with people, Support my education, Just for fun, Other) — `screenshots/duo-onboarding-learning-reason.png`
4. `proficiency` — "How much Spanish do you know?" 5 single-column rows, each with a **signal-bar icon that fills bluer as level rises** (I'm new to Spanish → I can discuss most topics in detail) — `screenshots/duo-onboarding-proficiency.png`
5. `courseOverview` — "Here's what you can achieve!" (3 promise rows: Converse with confidence / Build a large vocabulary / Develop a learning habit)
6. `dailyGoal` — "What's your daily learning goal?" rows with amount left, intensity label right (**5 min/day Casual … 20 min/day Intense**) — `screenshots/duo-onboarding-daily-goal.png`
7. `choosePath` — "Now let's find the best place to start!" two large cards: **Start from scratch** ("Take the easiest lesson…") / **Find my level** ("Let Duo recommend where you should start") — `screenshots/duo-onboarding-choose-path.png`
8. Two motivational interstitials on the same step ("It can be hard to stay motivated…" → "…so Duolingo is designed to be fun like a game!"), CONTINUE only.
9. → `/lesson` (first lesson, no signup, no hearts purchase prompt seen before it).

## 4. Lesson player [visual + pixel + css-var]

- **Top bar**: ✕ close left; progress bar (grey track, green fill, ~15% on question 1); **♥ 5** hearts counter right (red heart [pixel `#FF4C4C` ≈ `--color-cardinal #FF4B4B`]).
- **Prompt**: purple skill tag `◆ NEW WORD` (beetle/lily purple family [visual]) over a bold dark question: *Which one of these is "cat"?*
- **Answer cards** (3): `role=radio` cards, white, grey hairline border, ~12px radius, large illustration centered, answer word bottom-left, and a **keyboard number chip** (`1`/`2`/`3` in a small rounded square) bottom-right. Wrong/right are not yet signalled.
- **Selected state** [pixel, cross-checked vs CSS vars]: fill **`#DDF4FF` = `--color-iguana`**, border+word+chip turn macaw blue (`--color-macaw #1CB0F6` family) — `screenshots/duo-lesson-selected.png`.
- **Footer** (fixed, hairline top border): `SKIP` outline pill left (grey text), `CHECK` pill right — **disabled** pale grey before a selection; **enabled** solid **`#58CC02` (`--color-owl`)** white uppercase bold with a darker-green bottom edge (the classic 3D button shadow) [pixel].
- **Correct feedback** [visual + pixel]: footer is replaced by a full-width pale-green banner **`#D7FFB8` = `--color-sea-sponge`** (also the measured banner bg): white circle with green ✓, bold green "**Nice!**", micro-actions `TOO EASY` · `TOO DIFFICULT` · `REPORT` (difficulty self-report + report built into feedback), green `CONTINUE` pill right. The chosen card flips to sea-sponge fill/border, and the top progress bar advances — `screenshots/duo-lesson-correct-feedback.png`.

## 5. Logged-in app (user-supplied screenshots, 2026-12-11)

Files in [`screenshots/`](screenshots/) as `duo-loggedin-*.png` / `duo-practice-*.png` (originals in [`user-screenshots/duolingo/`](user-screenshots/duolingo/)). Account-specific values (names, XP totals) are not reproduced here — patterns only.

**App shell [visual]:** three-column desktop layout. Left nav rail (green wordmark; LEARN / PRACTICE / LEADERBOARDS / QUESTS / SHOP / PROFILE / MORE with icons; active item = pale iguana-blue pill + blue text; a chess cross-promo card sits at the bottom). Center column = page content. Right rail = a persistent status row (course flag, streak flame with count — grey at 0, orange once lit — blue gem count, red hearts) over stacked cards. The same right-rail cards recur across pages with live state (e.g. Daily Quests progress advances after practice).

**Path (`/learn`) [visual + pixel]:** a coral-red section banner (sampled `#EC5953`) — "← SECTION 2, UNIT 14 / Check in on feelings" — with an outlined `GUIDEBOOK` button at right; a centered section divider ("Check in on feelings" between hairlines); then a **winding vertical path of circular nodes**: completed = section-color discs with ✓ / book icons, the next node carries a white **`START`** speech bubble, future/locked nodes are grey discs (various glyphs: speech, dumbbell, chest, star), with mascot characters beside the path rendered in color near the current position and greyscale further along. Right rail: Super upsell card (blue `TRY 1 WEEK FREE`), My Assignments empty state, Leaderboard card ("Complete a lesson to join…"), Daily Quests card (Earn 10 XP, progress + chest).

**Profile & achievements:** pale sea-sponge avatar banner (edit-pencil button), name/joined/language-flag row, two stat cards (Day streak / Total XP), then achievement rows — a colored level-badge tile (flame/wizard/shield art, `LEVEL n`), achievement name + right-aligned fraction toward next level, a thick yellow progress bar — e.g. a streak achievement, an XP achievement, a league-advance achievement.

**Quests:** purple hero banner ("Welcome Back!" + Duo over rainbow/clouds), Daily Quests with an orange remaining-time label (`14 HOURS`), quest cards with yellow progress bars and chest rewards, plus a locked "More quests unlock soon" card; right rail lists dated Monthly Badges.

**Practice question types (logged-in `/practice`):**
- *Matching pairs* (`duo-practice-matching-pairs-done.png`): "Select the matching pairs" — numbered audio-waveform tiles (1–4) left, word tiles (5–8: hello/please/coffee/or) right; screenshot is post-completion (tiles faded grey under the Excellent banner).
- *Word-bank build* (`duo-practice-word-bank.png`): "Write this in English" — character + audio speech bubble with the source sentence (dashed underline), the target sentence assembled from chips on ruled lines, remaining bank chips below with used slots greyed out; SKIP outline / CHECK green footer. Note: **practice progress fills gold** (sampled ≈`#F8CF5B`, bee family), unlike the green lesson bar in §4.

**Practice complete + scorecard:** celebration illustration, yellow "Practice Complete!" heading, two stat chips with colored header bands — `TOTAL XP ⚡n` (yellow) and accuracy `AMAZING 100%` (green, target icon); footer `REVIEW LESSON` (outline) / `PRACTICE AGAIN` (macaw-blue pill) / `CONTINUE` (green). REVIEW opens a modal scorecard on a grey scrim (✕ circle overlapping the corner): "Check out your scorecard! Click the tiles below to reveal the solutions" over a grid of pale sea-sponge tiles, one per exercise — type label (Tap what you hear / Write in English / Speak this sentence / Write in German / How do you say…), prompt or solution text or audio buttons, white ✓ badge per tile.

**Streak goal:** after practice, a commitment screen in the wizard pattern — Duo + calendar illustration, speech bubble ("Let's commit to learning with a Streak Goal!"), option rows `7 day streak — Good / 14 — Great / 30 — Incredible / 50 — Unstoppable`, footer `PRACTICE AGAIN` (blue) + `I CAN DO IT!` (disabled grey until a row is chosen).

**Shop & Leaderboard:** Shop leads with a dark-navy Super trial hero (white `START MY FREE 7 DAYS` pill), then Hearts rows (Refill Hearts — `FULL` disabled; Unlimited Hearts — `FREE TRIAL` in magenta) and Power-Ups (Streak Freeze with a green `2 / 2 EQUIPPED` chip and disabled `EQUIPPED` button). Leaderboard: gold shield league emblem, league name, motivational subtitle + orange time-remaining (`2 days`), rank rows (the learner's own row highlighted pale sea-sponge, sampled ≈`#DFFDBF`, gold medal, XP right-aligned); right rail "Set your status" — avatar with presence dot over a grid of status-emoji tiles.

## 6. Gaps (not evidenced — do not infer)

- **Wrong-answer feedback** (banner copy/color, heart loss) and the **lesson** (vs practice) completion screen: not captured — all supplied shots are correct/completed paths; do not infer the incorrect banner from the correct one.
- **Signup wall after the anonymous first lesson**: not captured (supplied screenshots are from an existing logged-in account).
- Leaderboard beyond the learner's own row (only one entrant visible), notifications, and the Guidebook interior behind the path banner button: not captured.
- Mobile layout; the wizard's enabled-CONTINUE computed style (wrapper measured transparent — styling is on inner elements).

## 7. Implementation guidance (reference-based)

Steal the loop, not Duo: placement-before-content onboarding (reason → level → goal → start-or-test) with a persistent progress bar and mascot-free option cards; one question per screen; numbered keyboard chips on answers; CHECK disabled until a selection exists; correct = full-width pale-green banner with ✓ + difficulty self-report (`Too easy / Too difficult / Report`) + CONTINUE; progress bar + hearts always visible. Keep the palette roles: owl green = advance, iguana blue = selected, sea-sponge = correct, cardinal = hearts. Logged-in additions worth stealing: the winding node path with a START bubble and grayscale locked characters, the persistent right-rail status row + quest/leaderboard cards, gold progress for practice vs green for lessons, the scorecard tile grid as post-session review, and the streak-goal commitment screen (Good/Great/Incredible/Unstoppable) after practice.
