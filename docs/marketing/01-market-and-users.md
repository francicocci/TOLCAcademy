# Scholaris: Market & Users (v1)

## 1. Market size
| Metric | Figure | Source |
|---|---|---|
| TOLC sessions delivered 2025 | 324,026 (-4.8% vs 2024; 2024 ≈ 340k) | [CISIA via Corriere](https://corriere.it/scuola/26_aprile_22/universita-test-di-accesso-calano-i-voti-delle-aspiranti-matricole-anche-in-italiano-tutti-i-risultati-dei-tolc-98612288-e07d-42d7-93b3-a9dd27e7fxlk.shtml), [Betta/CISIA](https://comeniodm.it/images/Forum2026/Betta.pdf) |
| Distinct TOLC students 2025 | ≈234,600 (8.4% international) | [easynewsweb/CISIA](https://easynewsweb.com/cisia-analisi-dei-test-di-accesso-alluniversita-calo-generalizzato-scelte-e-interessi) |
| Distinct TOLC students 2024 | 238,943 (223,494 IT; 15,449 intl = 6.3%) | [CISIA Volume 2025](https://tolc.i-cdn.it/doc-tolc/Volume_TOLC_2025_def.pdf) |
| **TOLC-I 2025** | 64,867 tests, >51,000 unique, 20.5% retake, mean 22.2/50 | [CISIA TOLC-I](https://cisiaonline.it/report-e-statistiche/analisi-TOLC-2025/dati-TOLC-I) |
| TOLC-MED/VET | 42,728 sign-ups in first 24h of booking (92% med) | [Quotidiano Sanità](https://quotidianosanita.it/lavoro-e-professioni/accesso-alla-facolt-di-medicina-aprono-le-iscrizioni-ai-tolc-ed-subito-boom-in-ore) |

- Scores are falling in ~80% of TOLCs ([Orizzonte Scuola](https://orizzontescuola.it/calano-le-competenze-degli-studenti-calo-nell80-dei-testi-tolc-per-laccesso-alluniversita-i-dati)). Maths is the discriminating section, and that supports demand for practice.
- Alpha Test reports a 19.8% share of participants from abroad ([Alpha Test](https://magazine.alphatest.it/studenti-tolc-identikit)). This conflicts with CISIA's 6.3–8.4%. Use CISIA's figure.
- **IB:** I did not verify this. Roughly 150–200k IB Diploma candidates worldwide per year is my own estimate, not a sourced figure. Only a small slice applies to Italy. TODO: verify with IBO statistics.
- Rough serviceable market: ~50k TOLC-I + ~40–60k MED + other TOLCs. A realistic first-year target is 0.5–1% of ~235k students, or about 1–2k paying users.

## 2. Personas
1. **Marco, 18, Italian liceo scientifico, aspiring engineer (TOLC-I).** Studies after school, uses his phone, and wants to hit the cut-off for Polimi or Torino. Pain: weak at maths under time pressure, and the 0.25 penalty for wrong answers confuses him. Fits Serious Exam mode.
2. **Giulia, 17, TOLC-MED aspirant, often retaking.** Very high stakes and anxiety, studies 6+ hours a day, and compares scores in group chats. Pain: needs many realistic timed simulations and error analytics. Fits both modes. Dragon Mode helps keep her consistent.
3. **Aarav, 18, IB student abroad applying to Italy (English-taught programmes).** Wants a cheap, English-language way to prepare. Pain: existing prep is in Italian, and TOLC formats and the formula and calculator rules are unclear. Fits IB tracks plus the formula booklet.
4. **Sofia, 19, repeater (20.5% of TOLC-I repeat).** Failed once and is sceptical of paying €500+ again. Pain: needs diagnosis of weak topics. Fits a short, low-cost, data-driven plan.
5. *(Secondary)* **Parents**, who pay and want measurable progress.

## 3. Pains
- Cost of courses, with a cheap-feeling tutoring market priced at about €33–39/h.
- Few realistic timed simulations at the official format (TOLC-I maths: 20 questions in 50 minutes).
- Tool rules (calculator, periodic table, formula booklet) that differ from the official test.
- Procrastination and anxiety, and no adaptive feedback from books.
- The language barrier for international applicants.

## 4. Competitors
| Player | Price | Strength | Weakness |
|---|---|---|---|
| [Alpha Test](https://alphatest.it/corsi/ingegneria/ingegneria-tolc-i-pro-2027) courses | Sprint Finale €390 (45 days on demand); Pro/Masterclass from €590 (78h) | Brand, teachers, live classes, unlimited sims | Expensive, Italian only, not gamified |
| Alpha Test [books](https://alphatest.it/libri/test-universitari/alpha-test-ingegneria-tolc-i-simulazioni) | €19.90 (10 sims); kits ≈ €116 | Trusted, cheap | Static, no analytics |
| [Up to Ten](https://uptoten.it/en/courses/tol-tolc-i-masterclass) | €75 assessment, then €33–39/h small group | Personalised tutor | Costly at scale, Milan-centric |
| [Preptest](https://prep-test.com/en/pricing) (TOLC-E shown) | \$79 (15 days) / \$130 (180 days) / \$199 (365 days) | English, tiered passes | Priced above student budgets, little gamification |
| [Quiz TOLC app](https://apps.apple.com/gb/app/tolc-i/id6823266483) | £2.99 (7 days) to £12.99 (90 days), one-time | Cheap, no subscription, 2,485 questions | iOS only, Italian content, TOLC-I/E only |
| CISIA official simulations | Free | Authoritative | Limited practice volume and no coaching |

**Gap:** nobody combines Serious Exam fidelity with an optional gamified layer in English and Italian. The market is polarised between €400+ courses and cheap question banks.

## 5. Willingness to pay
- Anchors: €2.99–12.99 for short passes, €20–120 for books and kits, €390–590+ for courses.
- Suggested range: free tier (one sim per TOLC), then **€9–19 for a 30–90 day pass** and about €39–59 for a season pass. This is a hypothesis to test with the first 200 users.
- Parents pay the larger tickets. Students in retake situations tolerate more.

## 6. Channels
Instagram and TikTok (#tolc, #testmedicina, study-with-me), Telegram and WhatsApp groups per exam and university, Reddit (r/universitaly, r/Italia), Discord study servers, YouTube explainers, high-school influencers and tutors, Studenti.it/Skuola.net forums, IB subreddits and IB Discords (for Aarav), and school guidance counsellors.

## 7. Recommended beachhead
**TOLC-I engineering applicants (about 51k unique per year), starting with maths and the retaker sub-segment, plus English-speaking international and IB applicants as a distinct wedge.**

- Largest course pool (351 programmes), and maths is the clearly discriminating section.
- A strong, well-priced alternative to €390–590 courses and Italian-only apps.
- Serious Exam mode (calculator, formula booklet, timed) matches this audience, and Dragon Mode helps retention.
- MED has more demand but harsher competition and a numerus clausus, so expand there second. IB-in-Italy is the low-cost wedge (English, little competition).

*Caveats: IB size is unverified, and the willingness-to-pay figures are inferred from competitor pricing, not from surveys.*
