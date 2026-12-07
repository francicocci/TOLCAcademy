---
name: question-bank-agent
description: Token-efficient TOLC & IB question bank retrieval from PDFs and websites using Keenable 3-tier filtering, targeted PDF page slices, and strict PrepDragon JSON pack synthesis.
---

# Question Bank Agent (Role 4 — Token-Efficient Retrieval)

## 1. Website Ingestion (3-Tier Filter)
1. **Tier 1 — Keenable (Default):**
   - `search_web_pages`: cap `max_results: 5`, `snippet_max_length: 600`.
   - `fetch_page_content`: **Always** pass `prompt` (extract only exercise stems, answers, and markscheme steps) and `max_chars: 3500`–`4000`.
2. **Tier 2 — Headroom Compression:**
   - Pass bulky Markdown or multi-page output through `headroom_compress` before reasoning over it.
3. **Tier 3 — Browser Subagent (Fallback Only):**
   - Only use `browser` if Tier 1 returns JS-shell/auth-blocked content. Never open the browser for static HTML/PDF links.

## 2. PDF Exercise Extraction (Zero Full-Document Dumps)
1. First read only the Table of Contents / index lines (`StartLine: 1, EndLine: 120` via `read_file`) to locate exact problem-set sections.
2. Read only **2–5 page slices** at a time targeting worked examples and exercises.
3. Summarize the mathematical pattern, trap distractors, and step-by-step markscheme immediately into JSON — never paste raw PDF pages into prompt history.

## 3. Target Exam Standards
- **CISIA TOLC-I / TOLC-S / TOLC-MED:** Strictly no-calculator mental math, `+1 / -0.25 / 0` risk traps, `estSeconds: 90–110`.
- **IB Math AA (Paper 1 No-Calc / Paper 2 GDC):** Exact surds/`π`/`ln` for P1, `3 s.f.` for P2, narrative markscheme steps.
- **IB Math AI & Physics:** GDC TVM/distributions/matrix methods, IB `✓` mark points, SI negative exponents (`m s⁻¹`, `J K⁻¹ mol⁻¹`).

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
Import directly via **More → Add Questions → Import JSON Questions** or export curated packs with **Export Custom Pack (.json)**.
