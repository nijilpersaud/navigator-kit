import json
import os
import subprocess
import sys
from datetime import date

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
sys.path[:0] = [os.path.join(ROOT, "skills", s, "scripts") for s in ("navigator", "ecosystem-map", "directory-steward")]

import match  # noqa: E402
import gaps  # noqa: E402
import validate  # noqa: E402

TODAY = date(2026, 12, 9)
FPL = json.load(open(os.path.join(ROOT, "data", "fpl_2026.json")))
ROWS = match.load_directory(os.path.join(ROOT, "data", "sample_directory.csv"))


def test_poverty_line_uses_2026_guidelines():
    assert match.poverty_line(FPL, 1) == 15960
    assert match.poverty_line(FPL, 4) == 33000
    assert match.poverty_line(FPL, 10) == 55720 + 2 * 5680


def test_percent_of_poverty_line():
    assert match.pct_of_fpl(FPL, 33000, 4) == 100.0
    assert match.pct_of_fpl(FPL, None, 4) is None


def test_parent_in_riverbend_gets_childcare_and_explanations():
    profile = {"county": "Riverbend", "age": 27, "household_size": 3, "annual_income": 32000,
               "needs": ["childcare"], "flags": ["has_children"], "flags_complete": True}
    res = match.match(ROWS, profile, FPL, TODAY, top=5)
    ids = [m["id"] for m in res["matches"]]
    assert "R005" in ids  # 117% of poverty line, under 200% limit
    r005 = next(m for m in res["matches"] if m["id"] == "R005")
    assert r005["status"] == "eligible"
    assert any("under the 200% limit" in r for r in r005["reasons_met"])
    assert res["unmet_needs"] == []


def test_never_matches_outside_county():
    profile = {"county": "Pine Ridge", "age": 30, "household_size": 1, "annual_income": 20000,
               "needs": ["childcare"], "flags": ["has_children"], "flags_complete": True}
    res = match.match(ROWS, profile, FPL, TODAY)
    assert res["matches"] == []
    assert res["unmet_needs"] == ["childcare"]
    assert {e["id"] for e in res["excluded"]} == {"R005", "R006"}


def test_missing_income_marks_to_confirm_not_guess():
    profile = {"county": "Riverbend", "age": 30, "needs": ["housing"]}
    res = match.match(ROWS, profile, FPL, TODAY)
    r009 = next(m for m in res["matches"] if m["id"] == "R009")
    assert r009["status"] == "likely"
    assert any("income" in t for t in r009["to_confirm"])


def test_age_limits_and_closed_programs():
    young = {"county": "Riverbend", "age": 30, "household_size": 1, "annual_income": 15000,
             "needs": ["training", "legal"], "flags_complete": True}
    res = match.match(ROWS, young, FPL, TODAY, top=0)
    ids = {m["id"] for m in res["matches"]}
    assert "R002" not in ids  # ages 16 to 24
    assert "R016" not in ids  # closed


def test_stale_listing_flagged_and_ranked_lower():
    profile = {"county": "Riverbend", "age": 30, "household_size": 2, "annual_income": 20000,
               "needs": ["childcare"], "flags": ["has_children"], "flags_complete": True}
    res = match.match(ROWS, profile, FPL, TODAY)
    r006 = next(m for m in res["matches"] if m["id"] == "R006")
    assert r006["stale"] is True
    assert res["matches"][0]["id"] == "R005"


def test_gap_map_finds_gaps_and_single_points():
    res = gaps.analyze(ROWS, TODAY)
    assert {"category": "childcare", "county": "Pine Ridge"} in res["gaps"]
    assert {"category": "small_business", "county": "Oak Hollow", "only_provider": "R014"} in res["single_points_of_failure"]
    assert res["matrix"]["food"]["Pine Ridge"] == 1
    assert any(s["id"] == "R006" for s in res["stale_records"])


def test_sample_directory_has_no_errors():
    errors, warnings = validate.check(ROWS, TODAY)
    assert errors == []
    assert any("R006" in w for w in warnings)


def test_validator_catches_bad_rows():
    bad = [dict(ROWS[0], id="X1", min_age="30", max_age="20", capacity_status="maybe",
                contact_phone="", contact_url="", last_verified="2027-05-01")]
    errors, _ = validate.check(bad, TODAY)
    text = " ".join(errors)
    assert "min_age is above max_age" in text
    assert "capacity_status" in text
    assert "no phone or website" in text
    assert "future" in text


def test_cli_runs_end_to_end():
    profile = json.dumps({"county": "Oak Hollow", "age": 40, "needs": ["utilities"]})
    out = subprocess.run([sys.executable, os.path.join(ROOT, "skills", "navigator", "scripts", "match.py"),
                          "--profile", "-", "--today", "2026-12-09"], input=profile,
                         capture_output=True, text=True, check=True)
    assert json.loads(out.stdout)["matches"][0]["id"] == "R010"
