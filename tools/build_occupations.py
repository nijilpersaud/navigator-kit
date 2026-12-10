#!/usr/bin/env python3
"""Build data/occupations_sample.csv from public sources kept in data/sources/.

Skills: O*NET OnLine importance scores (0-100) converted to the kit's 1-5 scale
with level = round(1 + importance / 25). Skills under 25 are left out.
Wages: BLS OEWS annual median for the Charlotte-Concord-Gastonia metro area.
Wage band: lower under $40,000, middle $40,000-$54,999, higher $55,000 and up.
"""
import csv
import os

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
SRC = os.path.join(ROOT, "data", "sources")


def read_pipe(name):
    out = {}
    for line in open(os.path.join(SRC, name), encoding="utf-8"):
        line = line.strip()
        if line and not line.startswith("#"):
            k, v = line.split("|", 1)
            out[k] = v
    return out


def band(w):
    return "lower" if w < 40000 else "middle" if w < 55000 else "higher"


old = {r["soc"]: r for r in csv.DictReader(open(os.path.join(ROOT, "data", "occupations_sample.csv"), encoding="utf-8"))}
skills = read_pipe("onet_skill_importance.txt")
wages = {k: int(v) for k, v in read_pipe("charlotte_median_wages.txt").items()}

rows = []
for soc, r in old.items():
    pairs = []
    for p in skills[soc].split(";"):
        name, imp = p.rsplit(":", 1)
        imp = int(imp)
        if imp >= 25:
            pairs.append((name, min(5, round(1 + imp / 25)), imp))
    pairs.sort(key=lambda x: (-x[2], x[0]))
    rows.append({"soc": soc, "title": r["title"], "wage_band": band(wages[soc]),
                 "median_wage": wages[soc], "typical_entry": r["typical_entry"],
                 "skills": ";".join(f"{n}:{lvl}" for n, lvl, _ in pairs)})

with open(os.path.join(ROOT, "data", "occupations_sample.csv"), "w", newline="", encoding="utf-8") as f:
    w = csv.DictWriter(f, fieldnames=["soc", "title", "wage_band", "median_wage", "typical_entry", "skills"])
    w.writeheader()
    w.writerows(rows)
print("wrote", len(rows), "occupations")
