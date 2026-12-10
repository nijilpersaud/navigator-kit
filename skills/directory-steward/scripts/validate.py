#!/usr/bin/env python3
"""Directory checker for Navigator Kit.

Finds problems that would make a navigator give wrong answers: missing
fields, bad values, duplicate IDs, impossible age ranges and records nobody
has verified in six months.

Usage:
  python3 validate.py [--directory dir.csv] [--today 2026-12-09]
Exit code 1 when any error is found (warnings alone exit 0).

Standard library only.
"""
import argparse
import csv
import os
import sys
from datetime import date

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
DEFAULT_DIRECTORY = os.path.join(ROOT, "data", "sample_directory.csv")
STALE_DAYS = 180
REQUIRED = ["id", "name", "organization", "category", "description", "counties",
            "languages", "intake_steps", "last_verified", "capacity_status"]
CAPACITY = {"open", "waitlist", "closed"}
CATEGORIES = {"training", "childcare", "transportation", "housing", "utilities",
              "food", "legal", "small_business", "health"}


def check(rows, today):
    errors, warnings, seen = [], [], set()
    for i, r in enumerate(rows, start=2):
        rid = r.get("id") or f"row {i}"
        for field in REQUIRED:
            if not (r.get(field) or "").strip():
                errors.append(f"{rid}: missing {field}")
        if rid in seen:
            errors.append(f"{rid}: duplicate id")
        seen.add(rid)
        if r.get("capacity_status") and r["capacity_status"] not in CAPACITY:
            errors.append(f"{rid}: capacity_status must be open, waitlist or closed")
        if r.get("category") and r["category"] not in CATEGORIES:
            warnings.append(f"{rid}: unusual category '{r['category']}'")
        for f in ("min_age", "max_age", "max_income_pct_fpl"):
            v = (r.get(f) or "").strip()
            if v and not v.isdigit():
                errors.append(f"{rid}: {f} must be a whole number")
        lo, hi = r.get("min_age", "").strip(), r.get("max_age", "").strip()
        if lo.isdigit() and hi.isdigit() and int(lo) > int(hi):
            errors.append(f"{rid}: min_age is above max_age")
        if not (r.get("contact_phone") or "").strip() and not (r.get("contact_url") or "").strip():
            errors.append(f"{rid}: no phone or website")
        try:
            age = (today - date.fromisoformat(r.get("last_verified", ""))).days
            if age > STALE_DAYS:
                warnings.append(f"{rid}: last verified {age} days ago; confirm it is still running")
            if age < 0:
                errors.append(f"{rid}: last_verified is in the future")
        except ValueError:
            errors.append(f"{rid}: last_verified must be YYYY-MM-DD")
    return errors, warnings


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--directory", default=DEFAULT_DIRECTORY)
    ap.add_argument("--today", default=date.today().isoformat())
    a = ap.parse_args(argv)
    with open(a.directory, newline="", encoding="utf-8") as f:
        rows = list(csv.DictReader(f))
    errors, warnings = check(rows, date.fromisoformat(a.today))
    print(f"Checked {len(rows)} records: {len(errors)} errors, {len(warnings)} warnings")
    for e in errors:
        print("ERROR  " + e)
    for w in warnings:
        print("WARN   " + w)
    sys.exit(1 if errors else 0)


if __name__ == "__main__":
    main()
