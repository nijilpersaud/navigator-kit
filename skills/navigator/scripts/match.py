#!/usr/bin/env python3
"""Rule-based matcher for Navigator Kit.

Reads a resource directory (CSV) and a person's profile (JSON) and returns
ranked matches. Every decision is made by plain rules, never by the language
model, and every match carries its reasons and the directory record it came
from, so a person can check it.

Usage:
  python3 match.py --profile profile.json [--directory dir.csv] [--fpl fpl.json]
                   [--today 2026-12-09] [--top 5]
  echo '{"county": "Riverbend", ...}' | python3 match.py --profile -

Standard library only.
"""
import argparse
import csv
import json
import os
import sys
from datetime import date

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
DEFAULT_DIRECTORY = os.path.join(ROOT, "data", "sample_directory.csv")
DEFAULT_FPL = os.path.join(ROOT, "data", "fpl_2026.json")
STALE_DAYS = 180


def split(value):
    return [v.strip() for v in (value or "").split(";") if v.strip()]


def to_int(value):
    try:
        return int(str(value).strip())
    except (TypeError, ValueError):
        return None


def poverty_line(fpl, household_size):
    table = fpl["by_household_size"]
    largest = max(int(k) for k in table)
    if household_size <= largest:
        return table[str(household_size)]
    return table[str(largest)] + (household_size - largest) * fpl["each_additional_person"]


def pct_of_fpl(fpl, income, household_size):
    if income is None or not household_size:
        return None
    return round(100.0 * income / poverty_line(fpl, household_size), 1)


def evaluate(record, profile, pct_fpl, today):
    """Return (status, met, to_confirm, not_met) for one record.

    status is "eligible", "likely" (some facts still to confirm) or "not_eligible".
    """
    met, to_confirm, not_met = [], [], []

    counties = split(record["counties"])
    county = (profile.get("county") or "").strip()
    if not county:
        to_confirm.append("which county you live in")
    elif county.lower() in [c.lower() for c in counties]:
        met.append(f"serves {county} County")
    else:
        not_met.append(f"serves {', '.join(counties)} only")

    age = profile.get("age")
    lo, hi = to_int(record["min_age"]), to_int(record["max_age"])
    if lo is not None or hi is not None:
        band = f"ages {lo if lo is not None else 0}" + (f" to {hi}" if hi is not None else " and up")
        if age is None:
            to_confirm.append(f"age ({band})")
        elif (lo is None or age >= lo) and (hi is None or age <= hi):
            met.append(band)
        else:
            not_met.append(band)

    limit = to_int(record["max_income_pct_fpl"])
    if limit is not None:
        if pct_fpl is None:
            to_confirm.append(f"household income (limit {limit}% of the poverty line)")
        elif pct_fpl <= limit:
            met.append(f"income {pct_fpl}% of the poverty line, under the {limit}% limit")
        else:
            not_met.append(f"income limit {limit}% of the poverty line (yours: {pct_fpl}%)")

    flags = set(profile.get("flags") or [])
    unknown = set(profile.get("unknown_flags") or [])
    for req in split(record["requires"]):
        label = req.replace("_", " ")
        if req in flags:
            met.append(label)
        elif req in unknown or not profile.get("flags_complete", False):
            to_confirm.append(label)
        else:
            not_met.append(f"requires: {label}")

    if record["capacity_status"] == "closed":
        not_met.append("not taking applications right now")

    if not_met:
        status = "not_eligible"
    elif to_confirm:
        status = "likely"
    else:
        status = "eligible"
    return status, met, to_confirm, not_met


def is_stale(record, today):
    try:
        verified = date.fromisoformat(record["last_verified"])
    except ValueError:
        return True
    return (today - verified).days > STALE_DAYS


def match(directory_rows, profile, fpl, today, top=5):
    pct = pct_of_fpl(fpl, profile.get("annual_income"), profile.get("household_size"))
    needs = [n.lower() for n in (profile.get("needs") or [])]
    language = (profile.get("language") or "en").lower()

    matches, excluded = [], []
    for r in directory_rows:
        if needs and r["category"].lower() not in needs:
            continue
        status, met, to_confirm, not_met = evaluate(r, profile, pct, today)
        langs = split(r["languages"])
        item = {
            "id": r["id"],
            "name": r["name"],
            "organization": r["organization"],
            "category": r["category"],
            "description": r["description"],
            "status": status,
            "reasons_met": met,
            "to_confirm": to_confirm,
            "reasons_not_met": not_met,
            "in_your_language": language in langs,
            "capacity": r["capacity_status"],
            "cost": r["cost"],
            "next_step": r["intake_steps"],
            "contact": {"phone": r["contact_phone"], "url": r["contact_url"]},
            "last_verified": r["last_verified"],
            "stale": is_stale(r, today),
        }
        if status == "not_eligible":
            excluded.append({k: item[k] for k in ("id", "name", "reasons_not_met")})
            continue
        score = (2.0 if status == "eligible" else 1.0)
        score += 0.5 if item["in_your_language"] else 0.0
        score += 0.3 if r["capacity_status"] == "open" else 0.0
        score -= 0.4 if item["stale"] else 0.0
        item["score"] = round(score, 2)
        matches.append(item)

    matches.sort(key=lambda m: (-m["score"], m["name"]))
    covered = {m["category"].lower() for m in matches}
    return {
        "profile_summary": {
            "county": profile.get("county"),
            "age": profile.get("age"),
            "household_size": profile.get("household_size"),
            "percent_of_poverty_line": pct,
            "needs": needs,
            "language": language,
        },
        "poverty_guideline_source": fpl.get("source"),
        "matches": matches[:top] if top else matches,
        "more_matches": max(0, len(matches) - top) if top else 0,
        "excluded": excluded,
        "unmet_needs": [n for n in needs if n not in covered],
    }


def load_directory(path):
    with open(path, newline="", encoding="utf-8") as f:
        return list(csv.DictReader(f))


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--profile", required=True, help="profile JSON file, or - for stdin")
    ap.add_argument("--directory", default=DEFAULT_DIRECTORY)
    ap.add_argument("--fpl", default=DEFAULT_FPL)
    ap.add_argument("--today", default=date.today().isoformat())
    ap.add_argument("--top", type=int, default=5)
    a = ap.parse_args(argv)

    profile = json.load(sys.stdin if a.profile == "-" else open(a.profile, encoding="utf-8"))
    fpl = json.load(open(a.fpl, encoding="utf-8"))
    result = match(load_directory(a.directory), profile, fpl, date.fromisoformat(a.today), a.top)
    json.dump(result, sys.stdout, indent=2, ensure_ascii=False)
    print()


if __name__ == "__main__":
    main()
