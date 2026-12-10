# Navigator Kit

**Turn any community resource directory into an AI navigator that can't make up a program.**

**[Try the live demo →](https://nijilpersaud.github.io/navigator-kit/)** (Charlotte region, real programs, English and Spanish)

Navigator Kit is an open-source plugin for Claude. It helps a resident or job seeker find the few programs that actually fit them, in a short plain-language conversation, in English or Spanish. And it shows a network's leaders where their community has no help to offer.

What makes it different: **the AI never decides who qualifies.** Eligibility is decided by small, readable rules in plain Python, run against the directory. Claude holds the conversation, collects only the facts the rules need, runs the rules, and explains the results. Every recommendation comes with its receipts: why it fits, what still needs confirming, and the directory record it came from.

> A wrong referral costs a person a bus ride, a missed shift, or their trust. A navigator should be held to the same standard as a good caseworker: only recommend what's real, say why, and hand off to a person when it matters.

## What's inside

| Skill | For | What it does |
|---|---|---|
| [`navigator`](skills/navigator/SKILL.md) | Residents, job seekers, front-desk staff | Short interview (no name, address or SSN), rule-based matching with reasons, honest "we don't have that here", next three steps, human hand-off, crisis safety first |
| [`ecosystem-map`](skills/ecosystem-map/SKILL.md) | Funders, workforce boards, chambers, network leads | Map of help by county: gaps, single points of failure, no-Spanish options, stale listings |
| [`pathways`](skills/pathways/SKILL.md) | Job seekers, career coaches | Jobs within reach from the work someone has already done: skills that carry over, skills to build, and training they likely qualify for |
| [`directory-steward`](skills/directory-steward/SKILL.md) | Whoever keeps the directory | Finds errors and listings unverified for six months, drafts the verification outreach |

All four skills share one directory format (a CSV anyone can edit in a spreadsheet) and standard-library Python scripts. No database, no server, no API keys.

## How it works

```
 person ──► Claude: plain-language interview (only what the rules need)
                │
                ▼
         match.py: written rules  ◄── directory.csv  +  HHS poverty guidelines
                │   county · age · income % of poverty line · requirements · open/closed
                ▼
         results with receipts: eligible / may qualify / not a fit (and why)
                │
                ▼
 person ◄── Claude: top matches, what to bring, next three steps, a human to call
```

- **Deterministic where it matters.** Rules decide eligibility, and the same answers always produce the same matches. You can test them, audit them, and explain them to a board.
- **Generative where it helps.** Claude handles the conversation: plain words, the person's language, follow-up questions, and a clear plan at the end.
- **Honest about gaps.** If nothing fits, it says so, instead of stretching a weak match.
- **Data minimization by design.** It asks for county, age, household size, a rough income and a few yes/no questions. Nothing that identifies the person.

## Try it

**In Claude:** add this folder as a plugin (or copy any skill folder into your skills), then ask:

> I just moved to Riverbend County with my two kids and I want to get into healthcare. What help can I get?

**From a terminal:**

```bash
python3 skills/navigator/scripts/match.py --profile examples/profile.json --today 2026-12-09
python3 skills/ecosystem-map/scripts/gaps.py --today 2026-12-09
python3 skills/directory-steward/scripts/validate.py --today 2026-12-09
python3 -m pytest -q
```

See [`examples/demo-conversation.md`](examples/demo-conversation.md) for a full sample conversation.

The sample directory describes three **fictional** counties (Riverbend, Oak Hollow, Pine Ridge). Every program, phone number and link in it is made up.

## Live demo

[`docs/`](docs/) is a static web app that runs the same rules in the browser ([`docs/rules.js`](docs/rules.js)). A test checks that the JavaScript and Python rules give identical results. Rebuild its data with `python3 tools/build_demo.py`. Nothing a visitor enters leaves their browser.

The live demo uses real data:

- **Programs:** 35 real programs across Mecklenburg, Gaston, Union and Cabarrus counties ([`data/charlotte-demo/directory.csv`](data/charlotte-demo/directory.csv)), checked against official and published sources on December 9, 2026. Income limits are encoded only where the program publishes one (for example 200% of poverty for NC child care subsidy, 150% for the energy Crisis Intervention Program, 130% for LIEAP). Programs change; call before you go.
- **Skills:** O*NET OnLine importance scores, converted to a 1–5 scale with `level = round(1 + importance / 25)` ([`data/sources/onet_skill_importance.txt`](data/sources/onet_skill_importance.txt)).
- **Pay:** BLS OEWS annual median wages for the Charlotte-Concord-Gastonia metro area ([`data/sources/charlotte_median_wages.txt`](data/sources/charlotte_median_wages.txt)). Rebuild with `python3 tools/build_occupations.py`.

## Use your own directory

1. Export your directory to CSV with the columns in [`data/sample_directory.csv`](data/sample_directory.csv).
2. Run `directory-steward` until it reports zero errors.
3. Point the navigator at it: `--directory path/to/yours.csv`.

Income limits use the HHS poverty guidelines in [`data/fpl_2026.json`](data/fpl_2026.json) (48 states and DC). Update the file each January, or swap in Alaska or Hawaii figures.

## Safety and limits

- If someone mentions danger, self-harm, abuse or nowhere safe to sleep tonight, the navigator stops and gives 988 and 911 first.
- Matches are a starting point, not a decision. Programs make the final call on eligibility.
- The navigator is only as current as its directory. Stale listings are flagged in every answer.
- Don't put personal or confidential client information into the directory or into examples.

## Roadmap

- Small-business navigation (licenses, capital, mentors)
- Load O*NET's published skill ratings and local wage data for pathways
- Referral hand-off with consent, so a program can follow up
- Outcome tracking (did they enroll?) with privacy-preserving counts
- More languages

Ideas and pull requests welcome.

## License

MIT. Built by Nijil Persaud, [Novexa Technologies](https://gonovexa.com), Durham, North Carolina.
