---
name: question-bank-agent
description: Ultra-low-token TOLC, IB & SAT question bank builder using text-first PDF slicing, local Node validation (scripts/bank-ingest.mjs), parallel flash batch conversion, and Keenable 3-tier web filtering.
---

# Question Bank Builder (Ultra-Low-Token Pipeline)

## 1. Local PDF Ingestion (4 Stages — 90%+ Token Savings)

1. **Stage 1 — Text-First Extraction (never whole-PDF images):**
   - Check for local text extractors first (`pdftotext`, `pypdf`) if available; otherwise use `read_file` with `DocumentOptions: { ContentLayers: ["page_text"] }` in 50–100 page windows.
   - Save extracted raw text to `docs/question-banks/<name>.txt` (gitignored).
   - **Never** dump whole PDFs as `page_image`. Open `page_image` (`MediaResolution: "low"` or `"medium"`) **only** for pages flagged in Stage 2 as having diagrams, graphs, shaded regions, or garbled math glyphs (`\ufffd`).
2. **Stage 2 — Zero-Token Local Slicing:**
   ```bash
   node scripts/bank-ingest.mjs slice docs/question-banks/<name>.txt --chunk 25
   ```
   Strips repeated headers/footers/page numbers, splits into 25-question chunks under `docs/question-banks/_chunks/`, and writes `flagged.json` listing only items needing visual verification.
3. **Stage 3 — Parallel `flash` Batch Conversion:**
   - Dispatch each `chunk-XX.txt` (25 questions) to a `flash` subagent (or `run_workflow` parallel `flash` workers) returning **strict JSON array only — zero prose**.
   - Provide only the target track's exact `moduleId`, `skillId`, and `sectionId` IDs from `src/data/curriculum.js`.
   - Keep the main conversation context clean by writing outputs directly to `docs/question-banks/_chunks/pack-XX.json`.
4. **Stage 4 — Zero-Token Validation, Retry & Merge:**
   ```bash
   node scripts/bank-ingest.mjs validate docs/question-banks/_chunks/pack.json
   node scripts/bank-ingest.mjs merge docs/question-banks/_chunks/pack.json --write
   npm run test:bank && npm run test:shuffle
   ```
   - `validate` catches orphaned IDs, duplicate IDs/prompts, bad option counts, invalid `correctIndex`, missing hints/explanations, unbalanced `$`, and KaTeX errors at **0 token cost**.
   - On failure, re-run **only** the failing question IDs reported on stderr.

## 2. Website Ingestion (3-Tier Filter)
1. **Tier 1 — Keenable (Default):** `search_web_pages` (`max_results: 5`, `snippet_max_length: 600`); `fetch_page_content` with `prompt` (extract only stems, answers, and markscheme steps) and `max_chars: 3500`–`4000`.
2. **Tier 2 — Headroom:** Compress bulky multi-page output with `headroom_compress` before reasoning.
3. **Tier 3 — Browser Subagent (Fallback Only):** Use only when Tier 1 returns a JS shell or login wall.

## 3. Target Exam Standards
- **CISIA TOLC-I / TOLC-S / TOLC-MED:** No-calculator mental math, `+1 / -0.25 / 0` risk traps, `estSeconds: 90–110`.
- **IB Math AA (P1 No-Calc / P2 GDC):** Exact surds/`π`/`ln` for P1, `3 s.f.` for P2, concise markscheme steps.
- **IB Math AI & Physics (2025):** GDC TVM/distributions/matrices, IB `✓` mark points, SI negative exponents (`m s^{-1}`, `J K^{-1} mol^{-1}`).
- **Digital SAT Math:** 2 adaptive modules (`22 Qs / 35 min`), no negative marking (`+1 / 0`), graphing-calculator friendly (Desmos-style), domains: Algebra, Advanced Math, Problem-Solving & Data, Geometry & Trig.

## 4. PrepDragon JSON Output Schema
```json
[
  {
    "id": "q-track-topic-001",
    "trackId": "tolc-i | tolc-s | tolc-med | ib-math-aa | ib-math-ai | ib-physics",
    "moduleId": "module-id",
    "skillId": "skill-id",
    "sectionId": "section-id",
    "difficulty": "Easy | Medium | Hard",
    "estSeconds": 95,
    "prompt": "Concise stem with LaTeX $...$",
    "options": ["A", "B", "C", "D"],
    "correctIndex": 0,
    "hints": ["One concept nudge without giving the answer"],
    "explanation": "Step-by-step worked solution"
  }
]
```
For small ad-hoc imports, users can also load a validated pack via **More → Add Questions → Import JSON Questions**.
