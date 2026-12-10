// Prints JS results for profiles given on stdin, for tests/test_kit.py to compare with Python.
const fs = require("fs");
const R = require("../docs/rules.js");
const data = JSON.parse(fs.readFileSync(__dirname + "/../docs/data.json", "utf8"));
const { profiles, today } = JSON.parse(fs.readFileSync(0, "utf8"));
const out = profiles.map((p) => {
  const m = R.match(data.directory, p, data.fpl, today, 0);
  const pw = R.pathways(p, data.occupations, data.directory, data.fpl, today, 0);
  return {
    pct: m.pct,
    matches: m.matches.map((x) => [x.record.id, x.status, x.score, x.stale]),
    excluded: m.excluded.map((x) => x.record.id).sort(),
    unmet: m.unmetNeeds,
    pathways: pw.pathways.map((x) => [x.occ.soc, x.overlap, x.stepUp, x.transferable, x.gaps,
                                      x.programs.map((y) => [y.record.id, y.status])]),
  };
});
process.stdout.write(JSON.stringify(out));
