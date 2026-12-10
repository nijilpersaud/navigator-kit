#!/usr/bin/env python3
"""Ecosystem gap map for Navigator Kit.

Counts which kinds of help each county can actually get today, and flags
gaps (no open provider), single points of failure (only one), stale records
and services with no Spanish-language option.

Usage:
  python3 gaps.py [--directory dir.csv] [--today 2026-12-09] [--format md|json]

Standard library only.
"""
import argparse
import csv
import json
import os
import sys
from collections import defaultdict
from datetime import date

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
DEFAULT_DIRECTORY = os.path.join(ROOT, "data", "sample_directory.csv")
STALE_DAYS = 180


def split(value):
    return [v.strip() for v in (value or "").split(";") if v.strip()]


def analyze(rows, today):
    counties = sorted({c for r in rows for c in split(r["counties"])})
    categories = sorted({r["category"] for r in rows})
    open_by = defaultdict(list)
    spanish_by = defaultdict(int)
    stale = []
    for r in rows:
        try:
            age = (today - date.fromisoformat(r["last_verified"])).days
        except ValueError:
            age = None
        if age is None or age > STALE_DAYS:
            stale.append({"id": r["id"], "name": r["name"], "last_verified": r["last_verified"]})
        if r["capacity_status"] == "closed":
            continue
        for c in split(r["counties"]):
            open_by[(r["category"], c)].append(r["id"])
            if "es" in split(r["languages"]):
                spanish_by[(r["category"], c)] += 1

    matrix = {cat: {c: len(open_by[(cat, c)]) for c in counties} for cat in categories}
    gaps = [{"category": cat, "county": c} for cat in categories for c in counties if matrix[cat][c] == 0]
    single = [{"category": cat, "county": c, "only_provider": open_by[(cat, c)][0]}
              for cat in categories for c in counties if matrix[cat][c] == 1]
    no_spanish = [{"category": cat, "county": c} for cat in categories for c in counties
                  if matrix[cat][c] > 0 and spanish_by[(cat, c)] == 0]
    return {"counties": counties, "categories": categories, "matrix": matrix, "gaps": gaps,
            "single_points_of_failure": single, "no_spanish_option": no_spanish, "stale_records": stale}


def to_markdown(res):
    lines = ["| Help type | " + " | ".join(res["counties"]) + " |",
             "|---|" + "---|" * len(res["counties"])]
    for cat in res["categories"]:
        cells = []
        for c in res["counties"]:
            n = res["matrix"][cat][c]
            cells.append("**0 (gap)**" if n == 0 else ("1 (single)" if n == 1 else str(n)))
        lines.append(f"| {cat} | " + " | ".join(cells) + " |")
    lines.append("")
    lines.append(f"Gaps: {len(res['gaps'])} · Single points of failure: {len(res['single_points_of_failure'])} · "
                 f"No Spanish option: {len(res['no_spanish_option'])} · Stale records: {len(res['stale_records'])}")
    return "\n".join(lines)


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--directory", default=DEFAULT_DIRECTORY)
    ap.add_argument("--today", default=date.today().isoformat())
    ap.add_argument("--format", choices=["md", "json"], default="md")
    a = ap.parse_args(argv)
    with open(a.directory, newline="", encoding="utf-8") as f:
        rows = list(csv.DictReader(f))
    res = analyze(rows, date.fromisoformat(a.today))
    if a.format == "json":
        json.dump(res, sys.stdout, indent=2)
        print()
    else:
        print(to_markdown(res))


if __name__ == "__main__":
    main()
