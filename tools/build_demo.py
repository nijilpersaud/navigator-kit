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
# Spanish text for the demo (program names, descriptions, steps, job titles, skills).
es_path = os.path.join(ROOT, "data", "charlotte-demo", "es.json")
if os.path.exists(es_path):
    es = json.load(open(es_path, encoding="utf-8"))
    for r in data["directory"]:
        for k, v in es["programs"].get(r["id"], {}).items():
            r[k + "_es"] = v
    for o in occ:
        o["title_es"] = es["occupations"].get(o["soc"], o["title"])
        o["typical_entry_es"] = es["entry"].get(o["typical_entry"], o["typical_entry"])
    data["skills_es"] = es["skills"]
with open(os.path.join(ROOT, "docs", "data.json"), "w", encoding="utf-8") as f:
    json.dump(data, f, ensure_ascii=False, indent=1)
print("wrote docs/data.json:", len(data["directory"]), "programs,", len(occ), "occupations")
