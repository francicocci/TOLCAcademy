# Learning Environments Compared — Khan Academy × Duolingo

Evidence: [`KHAN_LEARNING_ENVIRONMENT.md`](KHAN_LEARNING_ENVIRONMENT.md) · [`DUOLINGO_LEARNING_ENVIRONMENT.md`](DUOLINGO_LEARNING_ENVIRONMENT.md) (screenshots in [`screenshots/`](screenshots/)). **Extracted** = observed. **Proposed** = PrepDragon mapping only.

## The two loops (extracted)

| | Khan Academy | Duolingo |
|---|---|---|
| Entry | Browse course → unit page (no account needed to study) | Course picker → 7-step placement wizard → first lesson (no account before lesson 1) |
| Core unit of progress | **Skill** — "Get 3 of 4 questions to level up!" per practice row | **Question** — progress bar fills per correct answer |
| Content structure | Lesson groups split **Learn** (video/article) vs **Practice**, then Quiz, then Unit test | Single-question screens inside a lesson; tag (`NEW WORD`) names the micro-skill |
| Motivation currency | **Mastery points** on quizzes/unit test (320 / 560 / 1,100), skill-up states ("Not started"); logged-in: streak flame + Level progress strip, 5-state mastery map (one square per skill, ⚡ quiz / ★ unit-test markers) | **Hearts (5)**, XP, gems, streak flame; logged-in: XP totals, achievements with level badges, daily quests, leagues, streak goals — all visible in one persistent right-rail status row |
| Feedback | Inline checks in articles; exercise set = "Do 4 problems" + dots, `Skip`/`Check` bar; logged-in correct = green row + ✓ toast anchored to Next button + inline numbered solution steps | Immediate full-width banner: ✓ "Nice!" + `TOO EASY / TOO DIFFICULT / REPORT` + `CONTINUE`; practice ends with XP/accuracy chips + a scorecard tile grid for review |
| Logged-in home surface | Course page doubles as the hub: unit index + mastery map + expanded unit (`Padronanza dell'unità: 0%`); dedicated Learner home not supplied | Path screen: section banner + winding node path (START bubble, grey locked nodes); left nav (Learn/Practice/Leaderboards/Quests/Shop/Profile), right rail (Super, assignments, leaderboard, daily quests) |
| Account wall | Soft: dismissible "Create a free account as Teacher/Student/Family" band; content usable logged-out | Deferred: signup after onboarding/first lesson (exact wall not captured) |
| Chrome | Quiet product UI: navy nav, Lato, 4px buttons, pale `#EDF3FE` active fills, `#1865F2` actions | Loud minimal UI: white space, chunky pills, `#58CC02` advances, iguana-blue selection, sea-sponge correct |

## Shared grammar (extracted)

1. **One question, one screen, one primary action** (`Check` / `CONTINUE`), always in the same place (bottom bar).
2. **Progress is always visible** — Khan: skill states + problem dots; Duolingo: progress bar + hearts.
3. **Feedback is immediate and chromatic** — state changes are color + fill, not just text.
4. **Both let you start learning before asking for an account.**
5. Difficulty/mastery is surfaced to the learner in their own language ("level up", "Too easy / Too difficult").

## Still not evidenced (both)

Wrong-answer feedback (all supplied shots are correct paths), mobile layouts, and — for Duolingo — the signup wall after the anonymous first lesson; for Khan — a dedicated Learner home, quiz/unit-test interiors, and teacher views. Logged-in evidence is user-supplied screenshots (`screenshots/khan-loggedin-*.png`, `duo-loggedin-*.png`, `duo-practice-*.png`); account-specific values are not reproduced in the docs.

## Proposed PrepDragon mapping (proposal — not extracted)

- Adopt Khan's unit page skeleton for Learn: lesson groups with **Learn vs Practice** columns, inline "Get 3 of 4 to level up" on every practice row, Quiz/Unit-test cards awarding points (Starberries stay Dragon-Mode only).
- Adopt Duolingo's lesson loop for the player: progress bar + hearts-equivalent, answer cards with keyboard chips, disabled CHECK until selection, pale-green correct banner with "Too easy / Too difficult / Report" self-report.
- Adopt Duolingo's placement wizard shape (track → reason → level → daily goal → start-or-test) for PrepDragon first-run, mapped to TOLC-I/S/MED/IB tracks.
- Keep PrepDragon's amber/ember palette and pixel art — borrow both loops' grammar, neither brand's colors, fonts, or characters. All of it Dragon Mode; Serious Exam Mode stays quiet.
