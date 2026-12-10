---
name: directory-steward
description: Check and update a community resource directory so a navigator gives right answers, finding missing fields, bad values, duplicate IDs and listings that haven't been verified in six months, and drafting the verification outreach. Use when someone maintains a resource directory, wants to clean it up, or asks which listings need checking.
---

# Directory steward

A navigator is only as good as its directory. This skill keeps the directory honest.

## Check it

```bash
python3 scripts/validate.py --directory path/to/directory.csv
```

Errors must be fixed before the directory is used. Warnings are listings to re-verify.

## Fix and verify

1. Fix every error with the user. Never fill in a phone number, age range, income limit or date you weren't given.
2. For each stale listing, draft a short, friendly verification email or call script to the provider: is the program still running, are the eligibility rules the same, is it open or waitlisted, and who should we list as the contact.
3. When the provider confirms, update the row and set `last_verified` to today's date.
4. Re-run the check and report what changed.

## Directory format

One row per program. Required columns: `id, name, organization, category, description, counties, languages, intake_steps, last_verified, capacity_status`. Optional rule columns: `min_age, max_age, max_income_pct_fpl, requires`. Lists use semicolons (`Riverbend;Oak Hollow`). See `data/sample_directory.csv`.
