# Drop your logged-in screenshots here

**Status: received 2026-12-11 (6 Khan + 10 Duolingo) and extracted** — see §6 of
[`../KHAN_LEARNING_ENVIRONMENT.md`](../KHAN_LEARNING_ENVIRONMENT.md) and §5 of
[`../DUOLINGO_LEARNING_ENVIRONMENT.md`](../DUOLINGO_LEARNING_ENVIRONMENT.md).
Descriptively-named copies live in [`../screenshots/`](../screenshots/); originals stay here.

Log into your own Khan Academy / Duolingo accounts and take these screenshots.
Then tell the agent "screenshots ready" — it will extract the design systems
from them and cross-check against the public captures in `../`.

**Privacy:** don't include password / email-verification / payment screens.
Crop your email if visible; your display name/avatar can stay, or crop them —
they don't affect the design extraction. Nothing here is committed until you say so.

## Khan Academy → put files in `khan/`

| # | Shot | Suggested filename |
|---|---|---|
| 1 | Learner home / dashboard (your courses, "continue" / mastery overview) | `khan-01-learner-home.png` |
| 2 | A course/unit page **logged in** showing mastery states/percentages (same Algebra basics unit if handy) | `khan-02-unit-mastery.png` |
| 3 | Exercise in progress (question visible, maybe an answer typed) | `khan-03-exercise.png` |
| 4 | That exercise **after Check — correct** feedback | `khan-04-exercise-correct.png` |
| 5 | After Check — **wrong** feedback (best effort; skip if it costs hearts-like progress you care about) | `khan-05-exercise-wrong.png` |
| 6 | Quiz or unit-test intro screen, if you start one (optional) | `khan-06-quiz-intro.png` |

## Duolingo → put files in `duolingo/`

| # | Shot | Suggested filename |
|---|---|---|
| 1 | Home / learning path (unit banner + nodes; a second shot scrolled further if long) | `duo-01-path.png`, `duo-01b-path-scroll.png` |
| 2 | A lesson question — a different type from picture-choice is ideal (listening/typing/matching/speaking) | `duo-02-lesson-question.png` |
| 3 | Correct-answer feedback banner | `duo-03-lesson-correct.png` |
| 4 | Wrong-answer feedback banner | `duo-04-lesson-wrong.png` |
| 5 | Lesson-complete screen | `duo-05-lesson-complete.png` |
| 6 | Profile / streak / leagues / quests screen (optional, for the economy UI) | `duo-06-profile-leagues.png` |

Full-viewport screenshots at native resolution are best (browser zoom 100%).
PNG preferred; JPG/WebP also fine.
