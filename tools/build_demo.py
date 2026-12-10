#!/usr/bin/env python3
"""Build docs/data.json for the live demo from the CSV files, so the demo
and the Python scripts always use the same data."""
import csv
import json
import os

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))


def rows(path):
    with open(os.path.join(ROOT, path), newline="", encoding="utf-8") as f:
        return list(csv.DictReader(f))


occ = rows("data/occupations_sample.csv")
for o in occ:
    o["median_wage"] = int(o["median_wage"]) if o.get("median_wage") else None
    o["skill_map"] = {p.rsplit(":", 1)[0].strip(): int(p.rsplit(":", 1)[1]) for p in o.pop("skills").split(";") if ":" in p}
data = {
    "region": "Charlotte region (Mecklenburg, Gaston, Union, Cabarrus)",
    "counties": ["Mecklenburg", "Gaston", "Union", "Cabarrus"],
    "directory": rows("data/charlotte-demo/directory.csv"),
    "occupations": occ,
    "fpl": json.load(open(os.path.join(ROOT, "data", "fpl_2026.json"))),
}
with open(os.path.join(ROOT, "docs", "data.json"), "w", encoding="utf-8") as f:
    json.dump(data, f, ensure_ascii=False, indent=1)
print("wrote docs/data.json:", len(data["directory"]), "programs,", len(occ), "occupations")
