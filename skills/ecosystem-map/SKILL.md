---
name: ecosystem-map
description: Show what a community's resource network is missing by county and type of help, including gaps, single points of failure, stale listings and services with no Spanish option. Use when a funder, workforce board, chamber or network lead asks where the gaps are, what to fund next, or how healthy their resource directory is.
---

# Ecosystem map

Turn a resource directory into a clear picture of where people can and can't get help.

## Run it

```bash
python3 scripts/gaps.py --format md          # table for the reader
python3 scripts/gaps.py --format json        # full detail
python3 scripts/gaps.py --directory path/to/directory.csv
```

## Write the brief

Lead with the three findings that matter most, then the table.

1. **Gaps**: county and type of help with no open provider. These are where people are being turned away.
2. **Single points of failure**: places with exactly one provider. If that program closes or fills up, the county has nothing.
3. **Language access**: services with no Spanish option.
4. **Data health**: stale records, which cause wrong referrals.

Rules:
- Every number comes from the script. Don't estimate or add up anything yourself.
- Say plainly that the map shows what is in the directory, not every program that exists.
- Suggest next steps as questions for the network ("Is there a childcare provider in Pine Ridge that isn't listed?"), not as conclusions.
