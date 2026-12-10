/* Charlotte Navigator, built on Navigator Kit.
   Every eligibility decision comes from rules.js. Nothing leaves the browser. */
(function () {
  const TODAY = new Date().toISOString().slice(0, 10);
  const $ = (s, el = document) => el.querySelector(s);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const CHEV = '<svg class="chev" viewBox="0 0 9 15" aria-hidden="true"><path d="M1.5 1.5 7.5 7.5 1.5 13.5"/></svg>';
  const CHECK = '<svg class="check" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5 10 17.5 19.5 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  let DATA = null, lang = "en";

  const T = {
    en: {
      skip: "Skip to content", urgent: "Get help now", urgentH: "You don't have to wait", back: "Back", done: "Done",
      u988: "Call or text the Suicide & Crisis Lifeline, any time", u911: "If you or someone else is in danger right now", u211: "Help tonight with shelter, food and bills",
      tabAsk: "Find help", tabPaths: "Pathways", tabDir: "Programs", tabNet: "Network",
      askTitle: "Find help", askLede: "Tell us what's going on. We'll show the programs that fit and exactly why.",
      pathsTitle: "Pathways", pathsLede: "Jobs that use the skills you already have, and the training that gets you there.",
      dirTitle: "Programs", netTitle: "Network", netLede: "For staff and partners: where people can get help today, where they can't, and what needs checking.",
      jobPh: "Add a job you've had", dirPh: "Rent, child care, nursing, bus",
      credit: "Real Charlotte-region programs, checked Dec 9, 2026. Call to confirm before you go. Built by Novexa Technologies.", source: "Source code",
      sayH: "In your own words", sayPh: "For example: I live in Charlotte with my two kids. I worked retail and want to get into healthcare, but I don't have a car.",
      privacy: "We never ask for your name, address or Social Security number. Your answers stay on this device.",
      cont: "Continue", instead: "Answer a few questions instead",
      understoodH: "What we understood", edit: "Start over",
      qNeeds: "What do you need help with?", qCounty: "Where do you live?", other: "Somewhere else",
      needs: { training: "A job or training", childcare: "Child care", transportation: "Getting around", housing: "Rent or housing", utilities: "Power or water bill", small_business: "Starting a business" },
      hhLbl: "People", site: "Website", median: (w) => `$${w.toLocaleString("en-US")} median pay in the Charlotte area`, dataNote: "Skills: O*NET OnLine. Pay: BLS, Charlotte metro, 2025.", ageLbl: "Age", qAge: "Your age", qHH: "People in your home, counting you", qIncome: "Household income per year, before taxes",
      incomes: ["Under $15,000", "$15,000 to $25,000", "$25,000 to $40,000", "$40,000 to $60,000", "Over $60,000"], noSay: "I'd rather not say",
      qKids: "Do children live with you?", yes: "Yes", no: "No", qJobs: "Jobs you've had", noJobs: "None yet", next: "Next", skipQ: "Skip",
      still: (n, d) => `${n} of ${d} programs could still fit you`,
      planH: "Your next steps", planSub: "Saved only on this device", print: "Print", copy: "Copy", copied: "Copied", restart: "Start over",
      call211: "Call 211 for anything not listed here",
      forNeed: (n) => `For ${n.toLowerCase()}`, qualify: "You qualify", may: "May qualify", wait: "Waitlist",
      none: (n) => `Nothing here yet for ${n.toLowerCase()} in your county. 211 may know of other help.`,
      pathsH: "Jobs within reach", seeMap: "See all on the map",
      whyH: "Why it fits", confirmH: "Bring or confirm", nextH: "Next step", call: "Call", web: "Website", stale: "Not checked in over six months. Call first.",
      ruleCounty: "Serves", ruleAge: "Ages", ruleIncome: "Income limit", ruleReq: "Requires", ruleOpen: "Taking applications", whoH: "Who it's for", whoAll: "Anyone living in these counties", inCounty: (c) => `Lives in ${c}`, ageBand: (lo, hi) => hi != null ? `Ages ${lo} to ${hi}` : `Ages ${lo} and up`, incomeLine: (pct, amt) => `Household income up to ${pct}% of poverty`, incomeEx: (amt) => `About $${amt.toLocaleString("en-US")} a year for a family of 3`, kidsReq: "Has children at home", checkFit: "Answer a few questions to see if it fits you",
      kids: "Children at home", unknown: "Not answered",
      haveH: "Skills you already have", buildH: "Skills to build", buildNone: "You already have the core skills.", trainH: "Training near you", noTrain: "No training listed for this yet. A job center can help.",
      match: (x) => `${Math.round(x * 100)}% skills match`, stepUp: "Pays more", wage: { lower: "Entry pay", middle: "Middle pay", higher: "Higher pay" },
      you: "You", mapEmptyH: "Start with one job", mapEmptyP: "Add a job you've had above.", lgHot: "Pays more, training nearby", lgTrain: "Training nearby", lgNone: "No training listed",
      tiles: ["Programs", "Places with no help", "Only one provider", "In Spanish", "To re-check"],
      heatH: "Open programs by county", gapsH: "Where people are turned away", checkH: "Listings to verify", gapsNone: "Every type of help is offered in all four counties.", checkNone: (n) => `All ${n} listings were checked in the last six months.`, singleH: "Where there's only one option", singleSub: "If this provider fills up or closes, people here have nowhere else to go.", more: (n) => `and ${n} more`,
      checked: (d) => `Last checked ${d}`, count: (n, d) => `${n} of ${d}`,
      crisisH: "It sounds urgent", crisisP: "Please reach out now. We'll be here when you're ready.",
    },
    es: {
      skip: "Ir al contenido", urgent: "Ayuda ahora", urgentH: "No tiene que esperar", back: "Volver", done: "Listo",
      u988: "Llame o escriba a la Línea de Crisis y Suicidio, a cualquier hora", u911: "Si usted u otra persona está en peligro ahora", u211: "Ayuda esta noche con refugio, comida y facturas",
      tabAsk: "Ayuda", tabPaths: "Caminos", tabDir: "Programas", tabNet: "Red",
      askTitle: "Encuentre ayuda", askLede: "Cuéntenos qué está pasando. Le mostramos los programas que le sirven y exactamente por qué.",
      pathsTitle: "Caminos", pathsLede: "Empleos que usan las habilidades que ya tiene, y la capacitación para llegar.",
      dirTitle: "Programas", netTitle: "Red", netLede: "Para personal y socios: dónde hay ayuda hoy, dónde no, y qué hay que verificar.",
      jobPh: "Agregue un trabajo que ha tenido", dirPh: "Renta, guardería, enfermería",
      credit: "Programas reales de la región de Charlotte, revisados el 9 de diciembre de 2026. Llame para confirmar. Hecho por Novexa Technologies.", source: "Código fuente",
      sayH: "Con sus propias palabras", sayPh: "Por ejemplo: Vivo en Charlotte con mis dos hijos. Trabajé en una tienda y quiero entrar al área de salud, pero no tengo carro.",
      privacy: "Nunca pedimos su nombre, dirección ni número de Seguro Social. Sus respuestas se quedan en este dispositivo.",
      cont: "Continuar", instead: "Mejor responder unas preguntas",
      understoodH: "Lo que entendimos", edit: "Empezar de nuevo",
      qNeeds: "¿Con qué necesita ayuda?", qCounty: "¿Dónde vive?", other: "En otro lugar",
      needs: { training: "Empleo o capacitación", childcare: "Cuidado infantil", transportation: "Transporte", housing: "Renta o vivienda", utilities: "Factura de luz o agua", small_business: "Empezar un negocio" },
      hhLbl: "Personas", site: "Sitio web", median: (w) => `$${w.toLocaleString("en-US")} de pago medio en el área de Charlotte`, dataNote: "Habilidades: O*NET OnLine. Pago: BLS, área de Charlotte, 2025.", ageLbl: "Edad", qAge: "Su edad", qHH: "Personas en su hogar, contándose", qIncome: "Ingreso del hogar al año, antes de impuestos",
      incomes: ["Menos de $15,000", "De $15,000 a $25,000", "De $25,000 a $40,000", "De $40,000 a $60,000", "Más de $60,000"], noSay: "Prefiero no decir",
      qKids: "¿Viven niños con usted?", yes: "Sí", no: "No", qJobs: "Trabajos que ha tenido", noJobs: "Ninguno aún", next: "Siguiente", skipQ: "Omitir",
      still: (n, d) => `${n} de ${d} programas todavía podrían servirle`,
      planH: "Sus próximos pasos", planSub: "Guardado solo en este dispositivo", print: "Imprimir", copy: "Copiar", copied: "Copiado", restart: "Empezar de nuevo",
      call211: "Llame al 211 para lo que no aparece aquí",
      forNeed: (n) => `Para ${n.toLowerCase()}`, qualify: "Califica", may: "Podría calificar", wait: "Lista de espera",
      none: (n) => `Aún no hay nada de ${n.toLowerCase()} en su condado. El 211 puede saber de otra ayuda.`,
      pathsH: "Empleos a su alcance", seeMap: "Ver todos en el mapa",
      whyH: "Por qué le sirve", confirmH: "Traiga o confirme", nextH: "Siguiente paso", call: "Llamar", web: "Sitio web", stale: "No verificado en más de seis meses. Llame primero.",
      ruleCounty: "Atiende", ruleAge: "Edades", ruleIncome: "Límite de ingreso", ruleReq: "Requiere", ruleOpen: "Acepta solicitudes", whoH: "Para quién es", whoAll: "Cualquier persona que viva en estos condados", inCounty: (c) => `Vive en ${c}`, ageBand: (lo, hi) => hi != null ? `Edades de ${lo} a ${hi}` : `Desde los ${lo} años`, incomeLine: (pct, amt) => `Ingreso del hogar hasta ${pct}% del nivel de pobreza`, incomeEx: (amt) => `Unos $${amt.toLocaleString("en-US")} al año para una familia de 3`, kidsReq: "Tiene hijos en casa", checkFit: "Responda unas preguntas para ver si le sirve",
      kids: "Niños en el hogar", unknown: "Sin responder",
      haveH: "Habilidades que ya tiene", buildH: "Habilidades por desarrollar", buildNone: "Ya tiene las habilidades principales.", trainH: "Capacitación cerca", noTrain: "Aún no hay capacitación para esto. Un centro de empleo puede ayudar.",
      match: (x) => `${Math.round(x * 100)}% de habilidades en común`, stepUp: "Paga más", wage: { lower: "Pago inicial", middle: "Pago medio", higher: "Pago más alto" },
      you: "Usted", mapEmptyH: "Empiece con un trabajo", mapEmptyP: "Agregue arriba un trabajo que ha tenido.", lgHot: "Paga más, capacitación cerca", lgTrain: "Capacitación cerca", lgNone: "Sin capacitación",
      tiles: ["Programas", "Lugares sin ayuda", "Un solo proveedor", "En español", "Por verificar"],
      heatH: "Programas abiertos por condado", gapsH: "Donde la gente se queda sin ayuda", checkH: "Programas por verificar", gapsNone: "Cada tipo de ayuda se ofrece en los cuatro condados.", checkNone: (n) => `Los ${n} programas se verificaron en los últimos seis meses.`, singleH: "Donde hay una sola opción", singleSub: "Si este proveedor se llena o cierra, la gente aquí no tiene a dónde más ir.", more: (n) => `y ${n} más`,
      checked: (d) => `Verificado ${d}`, count: (n, d) => `${n} de ${d}`,
      crisisH: "Parece urgente", crisisP: "Por favor busque ayuda ahora. Aquí estaremos cuando quiera seguir.",
    },
  };
  const t = (k) => T[lang][k];

  /* --------------------------------------------- understanding free text */
  // Plain keyword rules. Everything understood is shown back to the person to confirm.
  const KW = {
    training: ["job", "work", "career", "training", "class", "certificat", "hired", "healthcare", "nursing", "trabajo", "empleo", "capacitaci", "curso", "carrera"],
    childcare: ["daycare", "day care", "child care", "childcare", "babysit", "guarder", "cuidado infantil", "cuidado de niños"],
    transportation: ["car", "bus", "ride", "transport", "gas money", "carro", "autobús", "autobus", "transporte", "camión"],
    housing: ["rent", "evict", "housing", "apartment", "landlord", "renta", "alquiler", "desalojo", "vivienda"],
    utilities: ["power bill", "electric", "light bill", "water bill", "utility", "utilities", "luz", "agua", "factura"],
    small_business: ["business", "start my own", "negocio", "emprend"],
  };
  const CRISIS = ["kill myself", "suicide", "end my life", "hurt myself", "abuse", "hits me", "nowhere to sleep", "sleeping in my car", "suicid", "matarme", "abuso", "no tengo dónde dormir"];
  const KIDS = ["my kids", "my children", "two kids", "three kids", "a son", "a daughter", "my son", "my daughter", "kids", "children", "hijos", "hija", "niños", "bebé", "baby"];
  const JOBWORDS = { cashier: "41-2031.00", retail: "41-2031.00", "sales associate": "41-2031.00", warehouse: "53-7062.00", amazon: "53-7062.00", "stock": "53-7062.00",
    "call center": "43-4051.00", "customer service": "43-4051.00", cna: "31-1131.00", caregiver: "31-1131.00", "home health": "31-1131.00", "truck": "53-3032.00", driver: "53-3032.00",
    "front desk": "43-6014.00", receptionist: "43-6014.00", "office": "43-6014.00", cook: "35-2014.00", kitchen: "35-2014.00", "fast food": "35-2014.00", "help desk": "15-1232.00",
    maintenance: "49-9071.00", welder: "51-4121.00", welding: "51-4121.00", bookkeep: "43-3031.00", cajer: "41-2031.00", tienda: "41-2031.00", almac: "53-7062.00", cocin: "35-2014.00", chofer: "53-3032.00", limpieza: "49-9071.00" };

  function understand(text) {
    const s = " " + text.toLowerCase() + " ";
    // Match at the start of a word, and short words as whole words, so "care" never reads as "car".
    const has = (w) => new RegExp("(^|[^a-záéíóúñü])" + w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + (w.length <= 4 ? "($|[^a-záéíóúñü])" : "")).test(s);
    const out = { needs: [], crisis: CRISIS.some(has) };
    for (const [need, words] of Object.entries(KW)) if (words.some(has)) out.needs.push(need);
    const CITIES = { charlotte: "Mecklenburg", matthews: "Mecklenburg", huntersville: "Mecklenburg", cornelius: "Mecklenburg", mint_hill: "Mecklenburg", gastonia: "Gaston", belmont: "Gaston", "mount holly": "Gaston", monroe: "Union", waxhaw: "Union", "indian trail": "Union", concord: "Cabarrus", kannapolis: "Cabarrus", harrisburg: "Cabarrus" };
    for (const [city, c] of Object.entries(CITIES)) if (has(city.replace("_", " "))) out.county = c;
    for (const c of DATA.counties) if (s.includes(c.toLowerCase())) out.county = c;
    if (/\bcharlotte\b/.test(s) && !out.county) out.county = "Mecklenburg";
    const age = s.match(/\b(1[6-9]|[2-8]\d)\s*(years? old|yrs|yo|años)\b/) || s.match(/\b(?:i'?m|i am|tengo)\s+(1[6-9]|[2-8]\d)\b/);
    if (age) out.age = +age[1];
    if (KIDS.some(has)) out.kids = true;
    const jobs = new Set();
    for (const [w, soc] of Object.entries(JOBWORDS)) if (has(w)) jobs.add(soc);
    for (const o of DATA.occupations) if (s.includes(o.title.toLowerCase().replace(/s$/, ""))) jobs.add(o.soc);
    out.jobs = [...jobs];
    if (out.jobs.length && !out.needs.includes("training")) out.needs.unshift("training");
    if (out.kids && /child ?care|daycare|guarder|cuidado/.test(s) && !out.needs.includes("childcare")) out.needs.push("childcare");
    return out;
  }

  /* ---------------------------------------------------------- chrome */
  const bar = $(".bar");
  window.addEventListener("scroll", () => bar.classList.toggle("scrolled", window.scrollY > 40), { passive: true });
  function showTab(name) {
    if ($("#sheet").open) $("#sheet").close();
    document.querySelectorAll(".tabbar button").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.tab === name)));
    document.querySelectorAll(".tab").forEach((s) => { s.hidden = s.id !== "tab-" + name; });
    $("#barTitle").textContent = { ask: t("askTitle"), paths: t("pathsTitle"), dir: t("dirTitle"), net: t("netTitle") }[name];
    if (name === "paths") renderPaths();
    if (name === "net") renderNetwork();
    window.scrollTo(0, 0);
  }
  document.querySelectorAll(".tabbar button").forEach((b) => b.addEventListener("click", () => showTab(b.dataset.tab)));
  $("#urgentBtn").addEventListener("click", () => $("#urgentDlg").showModal());
  $("#sheetClose").addEventListener("click", () => $("#sheet").close());
  $("#sheet").addEventListener("click", (e) => { if (e.target.id === "sheet") $("#sheet").close(); });
  $("#langBtn").addEventListener("click", () => { lang = lang === "en" ? "es" : "en"; applyLang(); restart(); });
  function applyLang() {
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-t]").forEach((el) => { const v = t(el.dataset.t); if (typeof v === "string") el.textContent = v; });
    document.querySelectorAll("[data-tp]").forEach((el) => { el.placeholder = t(el.dataset.tp); });
    $("#langBtn").textContent = lang === "en" ? "Español" : "English";
    renderDirectory(); renderPaths(); renderNetwork();
  }

  /* ----------------------------------------------------------- rows */
  const statusPill = (s) => `<span class="pill ${s === "eligible" ? "ok" : "maybe"}">${s === "eligible" ? t("qualify") : t("may")}</span>`;
  function programRow(item, i) {
    const r = item.record;
    return `<button class="row" data-prog="${i}"><span class="row-main"><span class="row-title">${esc(L(r, "name"))}</span><span class="row-sub">${esc(r.organization)}</span></span>${item.status ? statusPill(item.status) : ""}${CHEV}</button>`;
  }
  let sheetItems = [];
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-prog]"); if (!b) return;
    openProgram(sheetItems[+b.dataset.prog]);
  });
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-rec]"); if (!b) return;
    openProgram({ record: DATA.directory.find((r) => r.id === b.dataset.rec), profile: P });
  });
  function ruleRows(e, p) {
    const out = [];
    const add = (mark, cls, rule, you) => out.push(`<div class="row"><span class="mark ${cls}">${mark}</span><span class="row-main"><span class="row-title">${esc(rule)}</span><span class="row-sub">${esc(t("you"))}: ${esc(you)}</span></span></div>`);
    const counties = NavRules.split(e.record.counties).join(", ");
    const each = (x, mark, cls) => {
      if (x.k === "serves" || x.k === "serves_only" || x.k === "county") add(mark, cls, `${t("ruleCounty")} ${counties}`, p.county || t("unknown"));
      else if (x.k === "age") add(mark, cls, `${t("ruleAge")} ${x.band.lo}${x.band.hi != null ? "–" + x.band.hi : "+"}`, p.age != null ? p.age : t("unknown"));
      else if (x.k === "income" || x.k === "income_over") add(mark, cls, `${t("ruleIncome")} ${x.limit}%`, x.pct != null ? `${Math.round(x.pct)}%` : t("unknown"));
      else if (x.k === "flag" || x.k === "requires") add(mark, cls, `${t("ruleReq")}: ${x.req === "has_children" ? t("kids") : x.req.replace(/_/g, " ")}`, cls === "ok" ? t("yes") : t("unknown"));
      else if (x.k === "closed") add(mark, cls, t("ruleOpen"), "—");
    };
    e.met.forEach((x) => each(x, "✓", "ok")); e.notMet.forEach((x) => each(x, "✕", "no"));
    return { met: out.join(""), confirm: e.toConfirm.map((x) => { out.length = 0; each(x, "?", "q"); return out[0]; }).join("") };
  }
  // Shown when the person hasn't answered anything yet: the program's own rules, in plain words.
  function whoRows(r) {
    const rows = [];
    const row = (title, sub) => rows.push(`<div class="row"><span class="row-main"><span class="row-title">${esc(title)}</span>${sub ? `<span class="row-sub">${esc(sub)}</span>` : ""}</span></div>`);
    const cs = NavRules.split(r.counties);
    row(t("inCounty")(cs.length === 1 ? cs[0] + " County" : cs.slice(0, -1).join(", ") + (lang === "es" ? " o " : " or ") + cs[cs.length - 1] + (lang === "es" ? "" : " County")));
    const lo = parseInt(r.min_age, 10), hi = parseInt(r.max_age, 10);
    if (!isNaN(lo) || !isNaN(hi)) row(t("ageBand")(isNaN(lo) ? 0 : lo, isNaN(hi) ? null : hi));
    const pct = parseFloat(r.max_income_pct_fpl);
    if (!isNaN(pct)) row(t("incomeLine")(pct), t("incomeEx")(Math.round((NavRules.povertyLine(DATA.fpl, 3) * pct) / 100 / 10) * 10));
    if (NavRules.split(r.requires).includes("has_children")) row(t("kidsReq"));
    return rows.join("");
  }
  const answeredAny = (p) => p.county !== undefined || p.age !== undefined || p.annual_income !== undefined || p._kids;
  function openProgram(item) {
    const r = item.record, p = item.profile || P;
    const e = item.met ? item : Object.assign({ record: r }, NavRules.evaluate(r, Object.assign({}, p, { flags_complete: true }), NavRules.pctOfFpl(DATA.fpl, p.annual_income, p.household_size)));
    const rr = ruleRows(e, p);
    $("#sheetBody").innerHTML = `<h2 id="sheetTitle">${esc(L(r, "name"))}</h2><p class="org">${esc(r.organization)}</p>
      <div class="desc">${esc(L(r, "description"))}${r.capacity_status === "waitlist" ? ` <span class="pill maybe">${t("wait")}</span>` : ""}</div>
      ${item.stale || NavRules.isStale(r, TODAY) ? `<p class="foot-note" style="color:var(--orange)">${t("stale")}</p>` : ""}
      ${answeredAny(p) ? `${rr.met ? `<p class="h">${t("whyH")}</p><div class="group">${rr.met}</div>` : ""}
      ${rr.confirm ? `<p class="h">${t("confirmH")}</p><div class="group">${rr.confirm}</div>` : ""}` : `<p class="h">${t("whoH")}</p><div class="group">${whoRows(r)}</div>`}
      <p class="h">${t("nextH")}</p><div class="group"><div class="row"><span class="row-main">${esc(L(r, "intake_steps"))}</span></div></div>
      ${r.contact_phone ? `<a class="filled" style="text-align:center" href="tel:${esc(r.contact_phone)}">${t("call")} ${esc(r.contact_phone)}</a>` : ""}
      ${r.contact_url ? `<a class="plainbtn" style="display:block;text-align:center" href="${esc(r.contact_url)}" target="_blank" rel="noopener">${t("site")}</a>` : ""}
      <p class="foot-note">${esc(r.id)} · ${esc(t("checked")(r.last_verified))}</p>`;
    $("#sheet").showModal();
  }

  /* ------------------------------------------------------------ flow */
  let P = {}, result = null;
  const flow = () => $("#flow");
  const section = (html) => { const d = document.createElement("div"); d.innerHTML = html; flow().appendChild(d); return d; };

  function restart() {
    P = { flags: [], language: lang }; result = null; sheetItems = [];
    flow().innerHTML = `<p class="h">${t("sayH")}</p>
      <textarea class="textcell" id="say" placeholder="${esc(t("sayPh"))}" aria-label="${esc(t("sayH"))}"></textarea>
      <p class="foot-note">${esc(t("privacy"))}</p>
      <button class="filled" id="go" disabled>${t("cont")}</button>
      <button class="plainbtn" id="plain">${t("instead")}</button>`;
    const say = $("#say");
    say.addEventListener("input", () => { $("#go").disabled = !say.value.trim(); });
    $("#go").addEventListener("click", () => start(say.value.trim()));
    $("#plain").addEventListener("click", () => start(""));
  }

  function start(text) {
    if (text) {
      const u = understand(text);
      if (u.crisis) $("#urgentDlg").showModal();
      if (u.needs.length) P.needs = u.needs;
      if (u.county) P.county = u.county;
      if (u.age) P.age = u.age;
      if (u.kids) { P.flags.push("has_children"); P._kids = true; }
      if (u.jobs.length) P.past_occupations = u.jobs;
    }
    const heard = [...(P.needs || []).map((n) => t("needs")[n]), P.county, P.age != null ? String(P.age) : null, P._kids ? t("kids") : null, ...(P.past_occupations || []).map((s) => shortTitle(occTitle(s)))].filter(Boolean);
    flow().innerHTML = (text ? `<p class="h">${t("sayH")}</p><div class="group"><div class="row"><span class="row-main" style="color:var(--label2)">${esc(text)}</span></div></div>` : "")
      + (heard.length ? `<p class="h">${t("understoodH")}</p><div class="group"><div class="understood">${heard.map((h) => `<span>${esc(h)}</span>`).join("")}</div></div>` : "")
      + `<div id="answers"></div><div id="flowQs"></div><p class="counter" id="counter"></p>`;
    next();
  }

  function counter() {
    if (!P.needs || !P.needs.length) { $("#counter").textContent = ""; return; }
    const pool = DATA.directory.filter((r) => P.needs.includes(r.category));
    const pct = NavRules.pctOfFpl(DATA.fpl, P.annual_income, P.household_size);
    const still = pool.filter((r) => NavRules.evaluate(r, Object.assign({}, P, { flags_complete: !!P._kids }), pct).status !== "not_eligible").length;
    $("#counter").textContent = t("still")(still, pool.length);
  }
  function answered(q, a) {
    $("#answers").insertAdjacentHTML("beforeend", `<div class="group" style="margin-top:10px"><div class="row"><span class="row-main"><span class="row-sub" style="margin:0 0 2px">${esc(q)}</span><span class="row-title">${esc(a)}</span></span></div></div>`);
  }

  // One question at a time, as an iOS-style grouped list.
  function choose(q, opts, multi, done) {
    const box = $("#flowQs");
    box.innerHTML = `<p class="h">${esc(q)}</p><div class="group" role="${multi ? "group" : "radiogroup"}">${opts.map((o, i) => `<button class="row" role="${multi ? "checkbox" : "radio"}" aria-checked="false" data-i="${i}"><span class="row-main">${esc(o.label)}</span>${CHECK}</button>`).join("")}</div>${multi ? `<button class="filled" id="qnext" disabled>${t("next")}</button>` : ""}`;
    const sel = new Set();
    box.querySelectorAll(".row").forEach((b) => b.addEventListener("click", () => {
      const i = +b.dataset.i;
      if (!multi) { b.setAttribute("aria-checked", "true"); setTimeout(() => { answered(q, opts[i].label); done(opts[i].value); }, 160); return; }
      sel.has(i) ? sel.delete(i) : sel.add(i); b.setAttribute("aria-checked", String(sel.has(i))); $("#qnext").disabled = !sel.size;
    }));
    if (multi) $("#qnext").addEventListener("click", () => { const v = [...sel].map((i) => opts[i]); answered(q, v.map((x) => x.label).join(", ")); done(v.map((x) => x.value)); });
    box.querySelector(".row").focus({ preventScroll: true });
    box.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
  function stepper(q, start, min, max, done) {
    const box = $("#flowQs"); let v = start;
    box.innerHTML = `<p class="h">${esc(q)}</p><div class="group"><div class="row"><span class="row-main">${esc(t("hhLbl"))}</span><span class="stepval" id="sv">${v}</span><span class="stepper"><button aria-label="−" id="dn">−</button><button aria-label="+" id="up">+</button></span></div></div>
      <button class="filled" id="qnext">${t("next")}</button><button class="plainbtn" id="qskip">${t("skipQ")}</button>`;
    const draw = () => { $("#sv").textContent = v; };
    $("#dn").addEventListener("click", () => { v = Math.max(min, v - 1); draw(); });
    $("#up").addEventListener("click", () => { v = Math.min(max, v + 1); draw(); });
    $("#qnext").addEventListener("click", () => { answered(q, String(v)); done(v); });
    $("#qskip").addEventListener("click", () => { answered(q, t("skipQ")); done(null); });
    box.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
  function ageQ(done) {
    const box = $("#flowQs");
    box.innerHTML = `<p class="h">${esc(t("qAge"))}</p><form class="group" id="af"><label class="row"><span class="row-main">${esc(t("ageLbl") || t("qAge"))}</span><input class="inline-input" id="age" type="number" inputmode="numeric" min="14" max="110" placeholder="30"></label></form>
      <button class="filled" id="qnext" disabled>${t("next")}</button><button class="plainbtn" id="qskip">${t("skipQ")}</button>`;
    const inp = $("#age");
    const ok = () => { const v = parseInt(inp.value, 10); return v >= 14 && v <= 110 ? v : null; };
    inp.addEventListener("input", () => { $("#qnext").disabled = ok() == null; });
    const go = () => { const v = ok(); if (v == null) return; answered(t("qAge"), String(v)); done(v); };
    $("#af").addEventListener("submit", (e) => { e.preventDefault(); go(); });
    $("#qnext").addEventListener("click", go);
    $("#qskip").addEventListener("click", () => { answered(t("qAge"), t("skipQ")); done(null); });
    inp.focus({ preventScroll: true });
  }
  function jobsQ(done) {
    const box = $("#flowQs"); const picked = [...(P.past_occupations || [])];
    box.innerHTML = `<p class="h">${esc(t("qJobs"))}</p><label class="searchbox"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></svg><input id="cj" type="search" autocomplete="off" placeholder="${esc(t("jobPh"))}"></label><ul class="group suggest" id="cjs" role="listbox"></ul><div class="pills" id="cjp"></div>
      <button class="filled" id="qnext">${t("next")}</button><button class="plainbtn" id="qnone">${t("noJobs")}</button>`;
    const draw = () => { $("#cjp").innerHTML = picked.map((s, i) => `<button data-i="${i}">${esc(shortTitle(occTitle(s)))}<span>✕</span></button>`).join(""); $("#cjp").querySelectorAll("button").forEach((b) => b.addEventListener("click", () => { picked.splice(+b.dataset.i, 1); draw(); })); };
    draw();
    typeahead($("#cj"), $("#cjs"), (o) => { if (!picked.includes(o.soc)) picked.push(o.soc); draw(); });
    $("#qnext").addEventListener("click", () => { answered(t("qJobs"), picked.map(occTitle).join(", ") || t("noJobs")); done(picked); });
    $("#qnone").addEventListener("click", () => { answered(t("qJobs"), t("noJobs")); done([]); });
  }

  const INCOME_MID = [10000, 20000, 32500, 50000, 75000];
  function next() {
    counter();
    if (!P.needs || !P.needs.length) return choose(t("qNeeds"), Object.entries(t("needs")).map(([value, label]) => ({ value, label })), true, (v) => { P.needs = v; next(); });
    if (P.county === undefined) return choose(t("qCounty"), DATA.counties.map((c) => ({ value: c, label: c + " County" })).concat([{ value: "", label: t("other") }]), false, (v) => { P.county = v; next(); });
    if (P.age === undefined) return ageQ((v) => { P.age = v; next(); });
    if (P.household_size === undefined) return stepper(t("qHH"), P._kids ? 3 : 1, 1, 15, (v) => { P.household_size = v; next(); });
    if (P.annual_income === undefined) return choose(t("qIncome"), t("incomes").map((label, i) => ({ value: INCOME_MID[i], label })).concat([{ value: null, label: t("noSay") }]), false, (v) => { P.annual_income = v; next(); });
    if (P.needs.includes("childcare") && !P._kids && P._kidsAsked === undefined) return choose(t("qKids"), [{ value: true, label: t("yes") }, { value: false, label: t("no") }], false, (v) => { P._kidsAsked = true; if (v) { P._kids = true; P.flags.push("has_children"); } next(); });
    if (P.needs.includes("training") && P.past_occupations === undefined) return jobsQ((v) => { P.past_occupations = v; next(); });
    finish();
  }

  function groups(m, pw) {
    const hasPathTraining = pw && pw.pathways.some((p) => p.programs.length);
    const out = [];
    for (const need of P.needs) {
      if (need === "training" && hasPathTraining) continue;
      const items = m.all.filter((x) => x.record.category === need).slice(0, 3);
      if (items.length) out.push([need, items]);
    }
    return out;
  }
  function planSteps() {
    if (!result) return [];
    const { m, pw } = result, steps = [];
    const fp = pw && pw.pathways.find((x) => x.programs.length);
    if (fp) steps.push(fp.programs[0].record);
    for (const [, items] of groups(m, pw)) { if (steps.length >= 3) break; if (!steps.some((r) => r.category === items[0].record.category)) steps.push(items[0].record); }
    return steps.slice(0, 3);
  }

  function finish() {
    P.flags_complete = true;
    const m = NavRules.match(DATA.directory, P, DATA.fpl, TODAY, 0);
    const pw = (P.past_occupations || []).length ? NavRules.pathways(P, DATA.occupations, DATA.directory, DATA.fpl, TODAY, 3) : null;
    result = { m, pw };
    if (!pathJobs.length && (P.past_occupations || []).length) pathJobs.push(...P.past_occupations);
    sheetItems = [];
    const steps = planSteps();
    let html = `<div class="steps-card"><h2>${t("planH")}</h2><p class="sub">${t("planSub")}</p>${steps.map((r, i) => `<div class="step"><span class="n">${i + 1}</span><div><b>${esc(L(r, "name"))}</b><span>${esc(r.organization)}. ${esc(L(r, "intake_steps"))}.${r.contact_phone ? ` <a href="tel:${esc(r.contact_phone)}">${esc(r.contact_phone)}</a>` : ""}</span></div></div>`).join("")}${steps.length < 3 ? `<div class="step"><span class="n">${steps.length + 1}</span><div><b>211</b><span>${esc(t("call211"))}</span></div></div>` : ""}
      <div class="actions"><button id="pr">${t("print")}</button><button id="cp">${t("copy")}</button></div></div>`;
    if (pw) {
      html += `<h2 class="h big">${t("pathsH")}</h2><div class="group">${pw.pathways.map((p) => `<button class="row" data-path="${esc(p.occ.soc)}"><span class="row-main"><span class="row-title">${esc(L(p.occ, "title"))}</span><span class="row-sub">${t("match")(p.overlap)}${p.stepUp ? " · " + t("stepUp") : ""}</span></span>${CHEV}</button>`).join("")}</div>`;
    }
    for (const [need, items] of groups(m, pw)) {
      html += `<h2 class="h big">${esc(t("forNeed")(t("needs")[need]))}</h2><div class="group">${items.map((x) => { sheetItems.push(x); return programRow(x, sheetItems.length - 1); }).join("")}</div>`;
    }
    html += m.unmetNeeds.map((n) => `<p class="foot-note" style="margin-top:14px">${esc(t("none")(t("needs")[n] || n))}</p>`).join("");
    html += `<button class="plainbtn" id="again" style="margin-top:18px">${t("restart")}</button>`;
    $("#flowQs").innerHTML = ""; $("#counter").textContent = "";
    const res = document.createElement("div"); res.innerHTML = html; flow().appendChild(res);
    res.scrollIntoView({ behavior: "smooth", block: "start" });
    $("#pr").addEventListener("click", () => window.print());
    $("#cp").addEventListener("click", (e) => { const txt = steps.map((r, i) => `${i + 1}. ${L(r, "name")} (${r.organization}): ${L(r, "intake_steps")}. ${r.contact_phone || r.contact_url}`).join("\n"); (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(() => { e.target.textContent = t("copied"); }).catch(() => {}); });
    $("#again").addEventListener("click", () => { restart(); window.scrollTo(0, 0); });
    res.querySelectorAll("[data-path]").forEach((b) => b.addEventListener("click", () => { pathJobs.splice(0, pathJobs.length, ...P.past_occupations); showTab("paths"); setTimeout(() => openPath(b.dataset.path), 250); }));
  }

  /* --------------------------------------------------------- pathways */
  const pathJobs = [];
  let lastPaths = null;
  const occTitle = (soc) => L(DATA.occupations.find((o) => o.soc === soc), "title") || soc;
  const shortTitle = (s) => s.replace(/, Except.*$/, "").replace(/Bookkeeping, Accounting, and Auditing Clerks/, "Bookkeeping Clerks").replace(/Computer User Support Specialists/, "IT Support Specialists").replace(/Laborers and Freight, Stock, and Material Movers, Hand/, "Material Movers").replace(/Welders, Cutters, Solderers, and Brazers/, "Welders").replace(/Heavy and Tractor-Trailer Truck Drivers/, "Truck Drivers (CDL)").replace(/Maintenance and Repair Workers, General/, "Maintenance and Repair").replace(/Customer Service Representatives/, "Customer Service Reps");
  // Spanish text comes from data/charlotte-demo/es.json; English is the fallback.
  const L = (o, k) => (lang === "es" && o && o[k + "_es"]) || (o && o[k]) || "";
  const SK = (name) => (lang === "es" && DATA.skills_es && DATA.skills_es[name]) || name;
  const occShort = (o) => (lang === "es" ? L(o, "title") : shortTitle(o.title));
  function pathProfile() { return Object.assign({}, P, { past_occupations: pathJobs, flags_complete: true }); }
  function renderPaths() {
    if (!DATA) return;
    $("#jobPills").innerHTML = pathJobs.map((s, i) => `<button data-i="${i}" aria-label="${esc(occTitle(s))}">${esc(shortTitle(occTitle(s)))}<span>✕</span></button>`).join("");
    $("#jobPills").querySelectorAll("button").forEach((b) => b.addEventListener("click", () => { pathJobs.splice(+b.dataset.i, 1); renderPaths(); }));
    if (!pathJobs.length) { lastPaths = null; $("#sky").innerHTML = sky(null) + `<div class="empty"><div><b>${t("mapEmptyH")}</b>${t("mapEmptyP")}</div></div>`; $("#pathList").innerHTML = ""; return; }
    lastPaths = NavRules.pathways(pathProfile(), DATA.occupations, DATA.directory, DATA.fpl, TODAY, 0);
    $("#sky").innerHTML = sky(lastPaths);
    $("#pathList").innerHTML = `<div class="group" style="margin-top:12px">${lastPaths.pathways.slice(0, 8).map((p) => `<button class="row" data-soc="${esc(p.occ.soc)}"><span class="row-main"><span class="row-title">${esc(L(p.occ, "title"))}</span><span class="row-sub">${t("match")(p.overlap)} · ${p.occ.median_wage ? "$" + Math.round(p.occ.median_wage / 1000) + "K" : t("wage")[p.occ.wage_band]}</span></span>${p.stepUp && p.programs.length ? `<span class="pill ok">${t("stepUp")}</span>` : ""}${CHEV}</button>`).join("")}</div>`;
    document.querySelectorAll("#sky .star, #pathList [data-soc]").forEach((g) => {
      const go = () => openPath(g.dataset.soc);
      g.addEventListener("click", go); g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
    });
  }
  function openPath(soc) {
    if (!lastPaths) return;
    const p = lastPaths.pathways.find((x) => x.occ.soc === soc); if (!p) return;
    sheetItems = p.programs.map((x) => Object.assign({}, x, { profile: pathProfile() }));
    $("#sheetBody").innerHTML = `<h2 id="sheetTitle">${esc(L(p.occ, "title"))}</h2><p class="org">${p.occ.median_wage ? esc(t("median")(p.occ.median_wage)) : t("wage")[p.occ.wage_band]} · ${esc(L(p.occ, "typical_entry"))}</p>
      <div class="desc"><b>${t("match")(p.overlap)}</b><div class="meter"><i style="width:${Math.round(p.overlap * 100)}%"></i></div></div>
      <p class="h">${t("haveH")}</p><div class="group">${p.transferable.slice(0, 6).map((s) => `<div class="row"><span class="mark ok">✓</span><span class="row-main">${esc(SK(s))}</span></div>`).join("") || `<div class="row">—</div>`}${p.transferable.length > 6 ? `<div class="row"><span class="row-main" style="color:var(--label3)">${esc(t("more")(p.transferable.length - 6))}</span></div>` : ""}</div>
      <p class="h">${t("buildH")}</p><div class="group">${p.gaps.length ? p.gaps.slice(0, 6).map((s) => `<div class="row"><span class="mark q">+</span><span class="row-main">${esc(SK(s))}</span></div>`).join("") : `<div class="row"><span class="row-main">${t("buildNone")}</span></div>`}</div>
      <p class="h">${t("trainH")}</p>${p.programs.length ? `<div class="group">${sheetItems.map((x, i) => programRow(x, i)).join("")}</div>` : `<p class="foot-note">${t("noTrain")}</p>`}<p class="foot-note">${esc(t("dataNote"))}</p>`;
    $("#sheet").open ? null : $("#sheet").showModal();
  }
  // Your work sits on the left; every other job gets its own line, farther away the fewer skills carry over.
  function sky(res) {
    const small = window.innerWidth < 600;
    const W = small ? 360 : 640, H = small ? 460 : 400, cx = small ? 34 : 60, cy = H / 2;
    const near = small ? 54 : 90, span = small ? 120 : 300;
    let g = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(t("pathsH"))}"><defs><radialGradient id="glow" cx="20%" cy="50%" r="80%"><stop offset="0" stop-color="#2F6BFF" stop-opacity=".35"/><stop offset="1" stop-color="#2F6BFF" stop-opacity="0"/></radialGradient></defs><rect width="${W}" height="${H}" fill="url(#glow)"/>`;
    for (const k of [0, 0.5, 1]) { const r = near + span * k; g += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#fff" stroke-opacity=".08" stroke-dasharray="2 5"/>`; }
    if (!res) return g + "</svg>";
    const items = res.pathways.slice(0, small ? 7 : 8), n = items.length, top = 34, bottom = H - (small ? 96 : 60);
    const step = n > 1 ? (bottom - top) / (n - 1) : 0;
    const rowY = (i) => (n === 1 ? top : top + i * step);
    // Sit "You" between two rows so its label never lands on a line.
    const youY = n % 2 ? rowY((n - 1) / 2) + step / 2 : (rowY(n / 2 - 1) + rowY(n / 2)) / 2;
    items.forEach((p, i) => {
      const y = rowY(i);
      // Farther right = fewer skills carry over. Long names pull in just enough to stay readable.
      const labelW = (occShort(p.occ).length + 5) * (small ? 7.3 : 7.5);
      const size0 = { lower: 4.5, middle: 6, higher: 8 }[p.occ.wage_band];
      const x = Math.min(cx + near + (1 - p.overlap) * span, W - labelW - size0 - 12);
      const size = { lower: 4.5, middle: 6, higher: 8 }[p.occ.wage_band];
      const hot = p.programs.length && p.stepUp, col = hot ? "#FFFFFF" : p.programs.length ? "#8FB0FF" : "#5B6378";
      g += `<path d="M${cx} ${youY} C ${cx + (x - cx) * .55} ${youY}, ${cx + (x - cx) * .45} ${y}, ${x} ${y}" fill="none" stroke="${hot ? "#8FB0FF" : col}" stroke-opacity="${(0.25 + p.overlap * 0.6).toFixed(2)}" stroke-width="${(0.7 + p.overlap * 2).toFixed(2)}"/>`;
      g += `<g class="star" data-soc="${esc(p.occ.soc)}" tabindex="0" role="button" aria-label="${esc(L(p.occ, "title"))}, ${esc(t("match")(p.overlap))}" style="animation-delay:${i * 55}ms">${hot ? `<circle cx="${x}" cy="${y}" r="${size * 2.4}" fill="#2F6BFF" fill-opacity=".45"/>` : ""}<circle class="hit" cx="${x}" cy="${y}" r="${size + 9}" fill="transparent"/><circle cx="${x}" cy="${y}" r="${size}" fill="${col}"/><text class="lbl" x="${x + size + 8}" y="${y + 4.5}">${esc(occShort(p.occ))} <tspan class="pct">${Math.round(p.overlap * 100)}%</tspan></text></g>`;
    });
    g += `<circle cx="${cx}" cy="${youY}" r="20" fill="#fff" fill-opacity=".1"/><circle cx="${cx}" cy="${youY}" r="9" fill="#fff"/><text class="lbl" x="${cx}" y="${youY + 34}" text-anchor="middle" style="font-weight:600">${esc(t("you"))}</text>`;
    const lg = [["#FFFFFF", t("lgHot")], ["#8FB0FF", t("lgTrain")], ["#5B6378", t("lgNone")]];
    lg.forEach(([c, l], k) => { const lx = small ? 16 : 16 + k * 170, ly = small ? H - 50 + k * 17 : H - 18; g += `<circle cx="${lx + 4}" cy="${ly - 4}" r="4" fill="${c}"/><text class="lbl" style="font-size:11.5px;fill:rgba(255,255,255,.65)" x="${lx + 14}" y="${ly}">${esc(l)}</text>`; });
    return g + "</svg>";
  }

  /* ------------------------------------------------------ type-ahead */
  function typeahead(input, list, onPick) {
    let active = -1, items = [];
    function draw() {
      const q = input.value.trim().toLowerCase();
      if (!q) { list.innerHTML = ""; items = []; return; }
      const syn = Object.entries(JOBWORDS).filter(([k]) => k.startsWith(q) || q.startsWith(k)).map(([, s]) => s);
      items = DATA.occupations.filter((o) => (o.title + " " + (o.title_es || "")).toLowerCase().includes(q) || syn.includes(o.soc)).slice(0, 6);
      active = items.length ? 0 : -1;
      list.innerHTML = items.map((o, i) => `<li class="row" role="option" aria-selected="${i === active}" data-i="${i}"><span class="row-main">${esc(L(o, "title"))}</span></li>`).join("");
      list.querySelectorAll("li").forEach((li) => li.addEventListener("click", () => pick(+li.dataset.i)));
    }
    function pick(i) { const o = items[i]; if (!o) return; onPick(o); input.value = ""; list.innerHTML = ""; input.focus(); }
    input.addEventListener("input", draw);
    input.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown" && items.length) { active = (active + 1) % items.length; e.preventDefault(); }
      else if (e.key === "ArrowUp" && items.length) { active = (active - 1 + items.length) % items.length; e.preventDefault(); }
      else if (e.key === "Enter") { e.preventDefault(); pick(active); return; }
      else return;
      list.querySelectorAll("li").forEach((li, i) => li.setAttribute("aria-selected", String(i === active)));
    });
  }

  /* --------------------------------------------------------- programs */
  function renderDirectory() {
    if (!DATA) return;
    const q = ($("#dirSearch").value || "").trim().toLowerCase();
    const hits = DATA.directory.filter((r) => !q || [r.name, r.name_es, r.organization, r.description, r.description_es, r.category, r.counties].join(" ").toLowerCase().includes(q));
    const by = {};
    for (const r of hits) (by[r.category] = by[r.category] || []).push(r);
    let html = `<p class="foot-note" style="margin:0 4px 6px">${t("count")(hits.length, DATA.directory.length)}</p>`;
    for (const cat of Object.keys(T.en.needs)) {
      if (!by[cat]) continue;
      html += `<p class="h">${esc(t("needs")[cat])}</p><div class="group">${by[cat].map((r) => { return `<button class="row" data-rec="${esc(r.id)}"><span class="row-main"><span class="row-title">${esc(L(r, "name"))}</span><span class="row-sub">${esc(r.counties.replace(/;/g, ", "))}</span></span>${CHEV}</button>`; }).join("")}</div>`;
    }
    $("#dirList").innerHTML = html;
  }

  /* ---------------------------------------------------------- network */
  function renderNetwork() {
    if (!DATA) return;
    const cats = Object.keys(T.en.needs), counties = DATA.counties;
    const open = DATA.directory.filter((r) => r.capacity_status !== "closed");
    const cell = (cat, c) => open.filter((r) => r.category === cat && NavRules.split(r.counties).includes(c)).length;
    const gaps = [], singleList = []; let singles = 0;
    const rows = cats.map((cat) => `<tr><th scope="row">${esc(t("needs")[cat])}</th>${counties.map((c) => { const n = cell(cat, c); if (!n) gaps.push([cat, c]); if (n === 1) { singles++; singleList.push([cat, c, open.find((r) => r.category === cat && NavRules.split(r.counties).includes(c))]); } return `<td class="c${Math.min(n, 4)}">${n}</td>`; }).join("")}</tr>`).join("");
    const stale = DATA.directory.filter((r) => NavRules.isStale(r, TODAY));
    const es = DATA.directory.filter((r) => NavRules.split(r.languages).includes("es")).length;
    const vals = [DATA.directory.length, gaps.length, singles, Math.round((100 * es) / DATA.directory.length) + "%", stale.length];
    const colors = ["#2F6BFF", "#D70015", "#B25E00", "#1F8A4C", "#6E6E73"];
    $("#netBody").innerHTML = `<div class="tiles">${t("tiles").map((l, i) => `<div class="tile"><div class="t" style="color:${colors[i]}">${esc(l)}</div><div class="v">${vals[i]}</div></div>`).join("")}</div>
      <h2 class="h big">${t("heatH")}</h2><div class="gridcard"><table class="heat"><thead><tr><th></th>${counties.map((c) => `<th scope="col" title="${esc(c)}">${esc(window.innerWidth < 600 ? c.slice(0, 4) + "." : c)}</th>`).join("")}</tr></thead><tbody>${rows}</tbody></table></div>
      <h2 class="h big">${t("gapsH")}</h2>${gaps.length ? `<div class="group">${gaps.map(([cat, c]) => `<div class="row"><span class="mark no">●</span><span class="row-main"><span class="row-title">${esc(t("needs")[cat])}</span><span class="row-sub">${esc(c)}</span></span></div>`).join("")}</div>` : `<div class="group"><div class="row"><span class="mark ok">✓</span><span class="row-main">${esc(t("gapsNone"))}</span></div></div>`}
      <h2 class="h big">${t("singleH")}</h2><p class="foot-note" style="margin:-2px 4px 8px">${esc(t("singleSub"))}</p><div class="group">${singleList.map(([cat, c, r]) => `<button class="row" data-rec="${esc(r.id)}"><span class="row-main"><span class="row-title">${esc(t("needs")[cat])} · ${esc(c)}</span><span class="row-sub">${esc(r.organization)}</span></span>${CHEV}</button>`).join("")}</div>
      <h2 class="h big">${t("checkH")}</h2><div class="group">${stale.length ? stale.map((r) => `<div class="row"><span class="row-main"><span class="row-title">${esc(L(r, "name"))}</span><span class="row-sub">${esc(t("checked")(r.last_verified))}</span></span></div>`).join("") : `<div class="row"><span class="mark ok">✓</span><span class="row-main">${esc(t("checkNone")(DATA.directory.length))}</span></div>`}</div>`;
  }

  /* --------------------------------------------------------------- boot */
  fetch("data.json?v=8").then((r) => r.json()).then((d) => {
    DATA = d;
    typeahead($("#jobSearch"), $("#jobSuggest"), (o) => { if (!pathJobs.includes(o.soc)) pathJobs.push(o.soc); renderPaths(); });
    $("#dirSearch").addEventListener("input", renderDirectory);
    if ((navigator.language || "").toLowerCase().startsWith("es")) lang = "es";
    applyLang(); restart();
    let rz; window.addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(renderPaths, 200); });
    const route = () => { const h = location.hash.slice(1); showTab(["paths", "dir", "net"].includes(h) ? h : "ask"); };
    window.addEventListener("hashchange", route); route();
  });
})();
