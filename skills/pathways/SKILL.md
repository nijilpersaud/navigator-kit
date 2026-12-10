---
name: pathways
description: Show a job seeker which better-paying jobs are within reach from the work they've already done, which of their skills carry over, what they'd need to learn, and which local training programs they likely qualify for. Use when someone asks what jobs they could move into, how to get a better job, or what training fits their experience.
---

# Career pathways

Help a job seeker see a realistic next step, built from the work they have already done.

**As with the navigator, you never decide.** `scripts/pathways.py` compares skills with plain math (a weighted overlap of 1-5 skill levels) and checks training eligibility with the same rules as `match.py`. You explain its results.

## 1. Learn their work history

Ask, one question at a time, in their language:

1. What jobs have you had? (Any job counts: retail, warehouse, caregiving, food service.)
2. Then the eligibility questions from the navigator skill: county, age, household size, rough yearly income.

Map each job they name to the closest occupation code in `data/occupations_sample.csv` (or the directory's occupation file). **Say the title back and ask them to confirm** ("That sounds like Customer Service Representative. Is that right?"). Use only codes from the file.

## 2. Run it

```bash
python3 scripts/pathways.py --profile - <<'JSON'
{"county": "Mecklenburg", "age": 29, "household_size": 2, "annual_income": 30000,
 "past_occupations": ["43-4051.00", "41-2031.00"], "flags_complete": true}
JSON
```

Use `--directory` and `--occupations` for a real region's data.

## 3. Explain each pathway (top three)

- **The job** and whether it's a step up in pay (`step_up`, `wage_band`).
- **Skills you already have** (`transferable_skills`), framed as strengths.
- **Skills to build** (`skills_to_build`). If empty, say they already have the core skills.
- **Training near you**: each program with why they qualify, what to confirm, next step and phone, plus its record ID in brackets.
- If a pathway has no program, say so and suggest the job center.

Close with one recommended next step. Never promise a job, a wage or admission.

## Data note

The sample occupation file uses real O*NET occupation codes and titles with illustrative skill levels. For production, load O*NET's published skill importance ratings and local wage data.
