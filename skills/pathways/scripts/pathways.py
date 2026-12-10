#!/usr/bin/env python3
"""Career pathways for Navigator Kit.

Given the jobs someone has done (occupation codes) or the skills they have,
finds nearby occupations they could move into, shows which skills carry
over and which are missing, and lists training programs in the directory
that prepare for each one and that the person is likely eligible for.

All math is plain and repeatable: skill overlap is a weighted Jaccard score
on 1-5 skill levels. No language model decides anything here.

Usage:
  python3 pathways.py --profile profile.json [--occupations occ.csv]
                      [--directory dir.csv] [--today 2026-12-09] [--top 3]

Profile fields used: past_occupations (list of codes) or skills
({"Speaking": 4, ...}), plus the eligibility fields used by match.py.
"""
import argparse
import csv
import json
import os
import sys
from datetime import date

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "skills", "navigator", "scripts"))
import match  # noqa: E402

DEFAULT_OCC = os.path.join(ROOT, "data", "occupations_sample.csv")
WAGE_ORDER = {"lower": 0, "middle": 1, "higher": 2}
STRONG = 3  # a skill counts as "strong" at level 3 or above


def parse_skills(text):
    out = {}
    for part in (text or "").split(";"):
        if ":" in part:
            name, level = part.rsplit(":", 1)
            out[name.strip()] = int(level)
    return out


def load_occupations(path):
    with open(path, newline="", encoding="utf-8") as f:
        rows = list(csv.DictReader(f))
    for r in rows:
        r["skill_map"] = parse_skills(r["skills"])
    return {r["soc"]: r for r in rows}


def profile_skills(profile, occupations):
    skills = dict(profile.get("skills") or {})
    for soc in profile.get("past_occupations") or []:
        occ = occupations.get(soc)
        if not occ:
            continue
        for name, level in occ["skill_map"].items():
            skills[name] = max(skills.get(name, 0), level)
    return skills


def overlap(a, b):
    names = set(a) | set(b)
    top = sum(min(a.get(n, 0), b.get(n, 0)) for n in names)
    bottom = sum(max(a.get(n, 0), b.get(n, 0)) for n in names)
    return round(top / bottom, 3) if bottom else 0.0


def pathways(profile, occupations, directory_rows, fpl, today, top=3):
    have = profile_skills(profile, occupations)
    past = set(profile.get("past_occupations") or [])
    best_past_wage = max([WAGE_ORDER[occupations[s]["wage_band"]] for s in past if s in occupations] or [-1])
    pct = match.pct_of_fpl(fpl, profile.get("annual_income"), profile.get("household_size"))

    results = []
    for soc, occ in occupations.items():
        if soc in past:
            continue
        target = occ["skill_map"]
        transferable = sorted([n for n, lvl in target.items() if lvl >= STRONG and have.get(n, 0) >= STRONG])
        gaps = sorted([n for n, lvl in target.items() if lvl >= STRONG and have.get(n, 0) < lvl - 1])
        programs = []
        for r in directory_rows:
            if soc not in match.split(r.get("prepares_for", "")):
                continue
            status, met, to_confirm, not_met = match.evaluate(r, profile, pct, today)
            if status == "not_eligible":
                continue
            programs.append({"id": r["id"], "name": r["name"], "organization": r["organization"],
                             "status": status, "reasons_met": met, "to_confirm": to_confirm,
                             "capacity": r["capacity_status"], "next_step": r["intake_steps"],
                             "contact": {"phone": r["contact_phone"], "url": r["contact_url"]},
                             "stale": match.is_stale(r, today)})
        results.append({
            "soc": soc,
            "title": occ["title"],
            "wage_band": occ["wage_band"],
            "step_up": WAGE_ORDER[occ["wage_band"]] > best_past_wage,
            "typical_entry": occ["typical_entry"],
            "skill_overlap": overlap(have, target),
            "transferable_skills": transferable,
            "skills_to_build": gaps,
            "training_programs": programs,
        })

    # Rank: has an eligible program first, then step up in wages, then overlap.
    results.sort(key=lambda r: (-(1 if r["training_programs"] else 0), -(1 if r["step_up"] else 0),
                                -r["skill_overlap"], r["title"]))
    return {
        "skills_used": have,
        "note": "Skill levels in the sample file are illustrative, not official O*NET ratings.",
        "pathways": results[:top] if top else results,
    }


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--profile", required=True, help="profile JSON file, or - for stdin")
    ap.add_argument("--occupations", default=DEFAULT_OCC)
    ap.add_argument("--directory", default=match.DEFAULT_DIRECTORY)
    ap.add_argument("--fpl", default=match.DEFAULT_FPL)
    ap.add_argument("--today", default=date.today().isoformat())
    ap.add_argument("--top", type=int, default=3)
    a = ap.parse_args(argv)
    profile = json.load(sys.stdin if a.profile == "-" else open(a.profile, encoding="utf-8"))
    res = pathways(profile, load_occupations(a.occupations), match.load_directory(a.directory),
                   json.load(open(a.fpl, encoding="utf-8")), date.fromisoformat(a.today), a.top)
    json.dump(res, sys.stdout, indent=2, ensure_ascii=False)
    print()


if __name__ == "__main__":
    main()
