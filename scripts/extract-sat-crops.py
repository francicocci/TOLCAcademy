#!/usr/bin/env python3
"""
Local PyMuPDF indexer & tight cropper for College Board Digital SAT Math PDFs.
Generates:
  - docs/question-banks/_chunks/sat-index.json (all indexed questions)
  - <out>/<qid>.png (tightly cropped Question -> Rationale band at 1.5x zoom)
  - <out>/manifest.json (metadata for low-token batch transcription)
"""
import argparse
import json
import re
from collections import defaultdict
from pathlib import Path

import pymupdf

ROOT = Path(__file__).resolve().parent.parent
RAW_PATH = ROOT / "docs/question-banks/sat-raw.txt"
PDF_PATH = ROOT / "docs/question-banks/questionbank-export-2026-12-22.pdf"
INDEX_PATH = ROOT / "docs/question-banks/_chunks/sat-index.json"

VISUAL_WORDS = re.compile(
    r"\b(figure|diagram|graph|shown|table|scatterplot|dot plot|histogram|box plot|"
    r"bar graph|line graph|line shown|above|below|shaded|xy-plane|not drawn to scale|"
    r"picture|sketch|image|chart|triangle shown|circle shown)\b",
    re.I,
)


def clean_ws(s: str) -> str:
    return re.sub(r"\s+", " ", s.replace("\u00a0", " ")).strip()


def build_index(doc: pymupdf.Document) -> list[dict]:
    pages_with_images = {i + 1 for i, p in enumerate(doc) if p.get_images()}
    raw = RAW_PATH.read_text(encoding="utf-8")
    pos_pages = [(m.start(), int(m.group(1))) for m in re.finditer(r"<<<PAGE (\d+)>>>", raw)]

    def page_for_offset(off: int) -> int:
        lo, hi, ans = 0, len(pos_pages) - 1, 1
        while lo <= hi:
            mid = (lo + hi) // 2
            if pos_pages[mid][0] <= off:
                ans = pos_pages[mid][1]
                lo = mid + 1
            else:
                hi = mid - 1
        return ans

    matches = list(re.finditer(r"\nQuestion ID:\s*([0-9a-f]{6,10})\n", raw))
    index = []
    for idx, m in enumerate(matches):
        qid = m.group(1)
        start = m.end()
        end = matches[idx + 1].start() if idx + 1 < len(matches) else len(raw)
        block = raw[start:end]
        block_trimmed = re.sub(r"(\s*<<<PAGE \d+>>>\s*)+$", "", block)
        p_start = page_for_offset(m.start())
        p_end = page_for_offset(start + max(0, len(block_trimmed) - 1))
        lines = [l.strip() for l in block.split("\n") if l.strip()]
        if len(lines) < 12 or lines[5] != "SAT" or lines[6] != "Math":
            continue
        domain = lines[7]
        diff = None
        skill_lines = []
        for j in range(8, min(14, len(lines))):
            if lines[j] in ("Easy", "Medium", "Hard"):
                diff = lines[j]
                skill_lines = lines[8:j]
                break
        if not diff:
            continue
        skill = clean_ws(" ".join(skill_lines))
        is_mcq = "\nAnswer\n" in block and "\nCorrect Answer:" in block and bool(re.search(r"\nA\.", block))
        ca = None
        if "\nCorrect Answer:" in block:
            ca_tail = block.split("\nCorrect Answer:", 1)[1]
            cm = re.match(r"\s*([A-D])\b", ca_tail) if is_mcq else re.match(r"\s*([+-]?\d+(?:\.\d+|/\d+)?)", ca_tail)
            if cm:
                ca = cm.group(1)
        q_part = block.split("\nQuestion\n", 1)[1].split("\nAnswer\n" if is_mcq else "\nCorrect Answer:", 1)[0] if "\nQuestion\n" in block else ""
        has_images = any(p in pages_with_images for p in range(p_start, p_end + 1))
        has_visual_word = bool(VISUAL_WORDS.search(q_part))
        index.append({
            "qid": qid,
            "pageStart": p_start,
            "pageEnd": p_end,
            "domain": domain,
            "skill": skill,
            "difficulty": diff,
            "isMcq": is_mcq and bool(ca),
            "correctAnswer": ca,
            "hasImages": has_images,
            "hasVisualWord": has_visual_word,
        })
    INDEX_PATH.parent.mkdir(parents=True, exist_ok=True)
    INDEX_PATH.write_text(json.dumps(index, indent=2), encoding="utf-8")
    return index


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--per-domain", type=int, default=6)
    ap.add_argument("--offset", type=int, default=0)
    ap.add_argument("--zoom", type=float, default=1.5)
    ap.add_argument("--mcq-only", action="store_true")
    ap.add_argument("--spr-only", action="store_true")
    ap.add_argument("--no-images", action="store_true")
    ap.add_argument("--out", default=str(ROOT / "docs/question-banks/_chunks/crops"))
    args = ap.parse_args()

    out_dir = Path(args.out)
    out_dir.mkdir(parents=True, exist_ok=True)
    doc = pymupdf.open(PDF_PATH)
    index = build_index(doc)

    # Filter candidates: strictly single-page so nothing gets clipped onto page 2
    by_domain_diff = defaultdict(lambda: defaultdict(list))
    for item in index:
        if item["pageStart"] != item["pageEnd"]:
            continue
        if args.mcq_only and not item["isMcq"]:
            continue
        if args.spr_only and (item["isMcq"] or not item["correctAnswer"]):
            continue
        if args.no_images and (item["hasImages"] or item["hasVisualWord"]):
            continue
        by_domain_diff[item["domain"]][item["difficulty"]].append(item)

    selected = []
    domains = ["Algebra", "Advanced Math", "Problem-Solving and", "Geometry and"]
    for dom in domains:
        pools = by_domain_diff[dom]
        # Round-robin Easy / Medium / Hard for balanced difficulty coverage
        picked = []
        skip_left = args.offset
        i = 0
        while len(picked) < args.per_domain:
            any_added = False
            for d in ("Easy", "Medium", "Hard"):
                pool = pools[d]
                if i < len(pool):
                    any_added = True
                    if skip_left > 0:
                        skip_left -= 1
                    elif len(picked) < args.per_domain:
                        picked.append(pool[i])
            if not any_added:
                break
            i += 1
        selected.extend(picked)

    manifest = []
    mat = pymupdf.Matrix(args.zoom, args.zoom)
    for item in selected:
        page = doc[item["pageStart"] - 1]
        rect = page.rect
        q_hits = page.search_for("Question\n") or page.search_for("Question")
        y_top = max(0, q_hits[0].y0 - 6) if q_hits else 0
        # Crop from "Question" down to bottom of text/drawings on page
        blocks = [b for b in page.get_text("blocks") if b[3] > y_top]
        y_bot = min(rect.height, max([b[3] for b in blocks], default=rect.height) + 18)
        clip = pymupdf.Rect(16, y_top, rect.width - 16, y_bot)
        pix = page.get_pixmap(matrix=mat, clip=clip, alpha=False)
        img_path = out_dir / f"{item['qid']}.png"
        pix.save(str(img_path))
        manifest.append({
            "qid": item["qid"],
            "page": item["pageStart"],
            "domain": item["domain"],
            "skill": item["skill"],
            "difficulty": item["difficulty"],
            "correctAnswer": item["correctAnswer"],
            "imagePath": str(img_path),
            "sizeKB": round(img_path.stat().st_size / 1024, 1),
        })

    (out_dir / "manifest.json").write_text(json.dumps(manifest, indent=2), encoding="utf-8")
    doc.close()
    print(f"INDEXED: {len(index)} questions | CROPPED: {len(manifest)} single-page PNGs -> {out_dir}")
    dom_counts = defaultdict(int)
    for m in manifest:
        dom_counts[m["domain"]] += 1
    print("DOMAINS:", dict(dom_counts))
    print("AVG CROP KB:", round(sum(m["sizeKB"] for m in manifest) / max(1, len(manifest)), 1))


if __name__ == "__main__":
    main()
