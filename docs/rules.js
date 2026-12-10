/* Navigator Kit rules, JavaScript edition.
   Same logic as skills/navigator/scripts/match.py and skills/pathways/scripts/pathways.py.
   tests/parity.test.js checks both give the same answers. */
(function (root) {
  const STALE_DAYS = 180;
  const STRONG = 3;
  const WAGE_ORDER = { lower: 0, middle: 1, higher: 2 };

  const split = (v) => (v || "").split(";").map((s) => s.trim()).filter(Boolean);
  const toInt = (v) => {
    const s = String(v == null ? "" : v).trim();
    return /^-?\d+$/.test(s) ? parseInt(s, 10) : null;
  };
  const daysBetween = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 86400000);

  function povertyLine(fpl, size) {
    const t = fpl.by_household_size;
    const largest = Math.max(...Object.keys(t).map(Number));
    if (size <= largest) return t[String(size)];
    return t[String(largest)] + (size - largest) * fpl.each_additional_person;
  }

  function pctOfFpl(fpl, income, size) {
    if (income == null || !size) return null;
    return Math.round((1000 * income) / povertyLine(fpl, size)) / 10;
  }

  function evaluate(r, p, pct) {
    const met = [], toConfirm = [], notMet = [];
    const counties = split(r.counties);
    const county = (p.county || "").trim();
    if (!county) toConfirm.push({ k: "county" });
    else if (counties.map((c) => c.toLowerCase()).includes(county.toLowerCase())) met.push({ k: "serves", county });
    else notMet.push({ k: "serves_only", counties });

    const lo = toInt(r.min_age), hi = toInt(r.max_age);
    if (lo !== null || hi !== null) {
      const band = { lo: lo === null ? 0 : lo, hi };
      if (p.age == null) toConfirm.push({ k: "age", band });
      else if ((lo === null || p.age >= lo) && (hi === null || p.age <= hi)) met.push({ k: "age", band });
      else notMet.push({ k: "age", band });
    }

    const limit = toInt(r.max_income_pct_fpl);
    if (limit !== null) {
      if (pct === null) toConfirm.push({ k: "income", limit });
      else if (pct <= limit) met.push({ k: "income", pct, limit });
      else notMet.push({ k: "income_over", pct, limit });
    }

    const flags = new Set(p.flags || []);
    const unknown = new Set(p.unknown_flags || []);
    for (const req of split(r.requires)) {
      if (flags.has(req)) met.push({ k: "flag", req });
      else if (unknown.has(req) || !p.flags_complete) toConfirm.push({ k: "flag", req });
      else notMet.push({ k: "requires", req });
    }
    if (r.capacity_status === "closed") notMet.push({ k: "closed" });

    const status = notMet.length ? "not_eligible" : toConfirm.length ? "likely" : "eligible";
    return { status, met, toConfirm, notMet };
  }

  const isStale = (r, today) => {
    const d = daysBetween(r.last_verified, today);
    return isNaN(d) || d > STALE_DAYS;
  };

  function match(dir, p, fpl, today, top = 5) {
    const pct = pctOfFpl(fpl, p.annual_income, p.household_size);
    const needs = (p.needs || []).map((n) => n.toLowerCase());
    const lang = (p.language || "en").toLowerCase();
    const matches = [], excluded = [];
    for (const r of dir) {
      if (needs.length && !needs.includes(r.category.toLowerCase())) continue;
      const e = evaluate(r, p, pct);
      const item = { record: r, ...e, inLanguage: split(r.languages).includes(lang), stale: isStale(r, today) };
      if (e.status === "not_eligible") { excluded.push(item); continue; }
      let score = e.status === "eligible" ? 2 : 1;
      score += item.inLanguage ? 0.5 : 0;
      score += r.capacity_status === "open" ? 0.3 : 0;
      score -= item.stale ? 0.4 : 0;
      item.score = Math.round(score * 100) / 100;
      matches.push(item);
    }
    matches.sort((a, b) => b.score - a.score || a.record.name.localeCompare(b.record.name));
    const covered = new Set(matches.map((m) => m.record.category.toLowerCase()));
    return { pct, matches: top ? matches.slice(0, top) : matches, all: matches, excluded,
             unmetNeeds: needs.filter((n) => !covered.has(n)) };
  }

  function overlap(a, b) {
    const names = new Set([...Object.keys(a), ...Object.keys(b)]);
    let top = 0, bottom = 0;
    for (const n of names) { top += Math.min(a[n] || 0, b[n] || 0); bottom += Math.max(a[n] || 0, b[n] || 0); }
    return bottom ? Math.round((top / bottom) * 1000) / 1000 : 0;
  }

  function pathways(p, occupations, dir, fpl, today, top = 3) {
    const bySoc = Object.fromEntries(occupations.map((o) => [o.soc, o]));
    const have = Object.assign({}, p.skills || {});
    const past = new Set(p.past_occupations || []);
    for (const soc of past) {
      const o = bySoc[soc];
      if (!o) continue;
      for (const [n, l] of Object.entries(o.skill_map)) have[n] = Math.max(have[n] || 0, l);
    }
    const pastWages = [...past].filter((s) => bySoc[s]).map((s) => WAGE_ORDER[bySoc[s].wage_band]);
    const bestPast = pastWages.length ? Math.max(...pastWages) : -1;
    const pct = pctOfFpl(fpl, p.annual_income, p.household_size);
    const out = [];
    for (const o of occupations) {
      if (past.has(o.soc)) continue;
      const t = o.skill_map;
      const transferable = Object.keys(t).filter((n) => t[n] >= STRONG && (have[n] || 0) >= STRONG).sort();
      const gaps = Object.keys(t).filter((n) => t[n] >= STRONG && (have[n] || 0) < t[n] - 1).sort();
      const programs = [];
      for (const r of dir) {
        if (!split(r.prepares_for).includes(o.soc)) continue;
        const e = evaluate(r, p, pct);
        if (e.status === "not_eligible") continue;
        programs.push({ record: r, ...e, stale: isStale(r, today) });
      }
      out.push({ occ: o, stepUp: WAGE_ORDER[o.wage_band] > bestPast, overlap: overlap(have, t),
                 transferable, gaps, programs });
    }
    out.sort((a, b) => (b.programs.length ? 1 : 0) - (a.programs.length ? 1 : 0)
      || (b.stepUp ? 1 : 0) - (a.stepUp ? 1 : 0) || b.overlap - a.overlap
      || a.occ.title.localeCompare(b.occ.title));
    return { have, pathways: top ? out.slice(0, top) : out };
  }

  const api = { split, povertyLine, pctOfFpl, evaluate, match, overlap, pathways, isStale };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.NavRules = api;
})(this);
