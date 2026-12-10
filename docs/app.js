/* Charlotte Navigator demo, built on Navigator Kit.
   Every eligibility decision comes from rules.js. Nothing leaves the browser. */
(function () {
  const TODAY = new Date().toISOString().slice(0, 10);
  const $ = (s, el = document) => el.querySelector(s);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  let DATA = null, lang = "en";

  /* ------------------------------------------------------------------ words */
  const T = {
    en: {
      skip: "Skip to content", appTitle: "Charlotte Navigator", sub: "Demo with made-up programs", urgent: "Need help now?",
      urgentH: "You don't have to wait", u988: "Call or text the Suicide & Crisis Lifeline, any time", u911: "If you or someone else is in danger right now",
      u211: "Local help tonight with shelter, food and bills", close: "Back to the navigator", foot: "Built by Novexa Technologies. Open source:",
      tabAsk: "Ask", tabPaths: "Pathways", tabDir: "Programs", tabNet: "Network",
      pathsH: "Jobs within reach", pathsP: "Add jobs you've had. The map shows other jobs that use the same skills: the closer a job sits, the more of your skills it uses.",
      jobSearchPh: "Add a job you've had, like cashier", dirH: "Every program", dirSearchPh: "Search rent, child care, nursing, bus",
      netH: "The network at a glance", netP: "For Charlotte Works staff and partners: where people can get help today, where they can't, and which listings need checking.",
      open: "What's going on? Tell me in your own words.",
      openSub: "For example: \"I live in Mecklenburg, I have two kids, I worked retail and I want to get into healthcare but I don't have a car.\" I never ask for your name, address or Social Security number.",
      sayPh: "Type here, in English or Spanish", go: "Continue", ask: "Just ask me questions",
      heard: "Here's what I understood. I'll only ask what's missing.", heardNone: "I'll ask a few quick questions.",
      qNeeds: "What kind of help are you looking for? Pick all that apply.",
      needs: { training: "A job or training", childcare: "Child care", transportation: "Getting around", housing: "Rent or housing", utilities: "Power or water bill", small_business: "Starting a business" },
      next: "Next", skipQ: "Skip", qCounty: "Which county do you live in?", other: "Somewhere else",
      qAge: "How old are you?", qHH: "How many people live in your home, counting you?",
      qIncome: "Roughly what does your household earn in a year, before taxes?",
      incomes: ["Under $15,000", "$15,000 to $25,000", "$25,000 to $40,000", "$40,000 to $60,000", "Over $60,000"], noSay: "I'd rather not say",
      qKids: "Do you have children living with you?", yes: "Yes", no: "No",
      qJobs: "What jobs have you had? Start typing and pick from the list.", noJobs: "None yet", done: "Done",
      narrow: (n, d) => `<b>${n}</b> of ${d} programs could still fit you.`,
      results: "Here's what fits. Tap \"Why\" on any program to see the exact rules it passed.",
      forNeed: (n) => `For ${n.toLowerCase()}`, looks: "Looks like you qualify", may: "You may qualify", wait: "Waitlist", stale: "Listing not checked recently, call first",
      nextStep: "Next step", why: "Why", hideWhy: "Hide", rule: "Rule", you: "You", result: "Result",
      none: (n) => `Nothing in this directory for ${n.toLowerCase()} in your county yet. 211 may know of other help.`,
      pathsTeaser: "Jobs within reach from the work you've done", seeMap: "See them on the map",
      planH: "Your plan", planSub: "Builds as you answer. Stays on this device.", planEmpty: "Answer a few questions and your next steps appear here.",
      print: "Save or print", copy: "Copy as text", copied: "Copied", restart: "Start over", call211: "Call 211 for anything this directory doesn't cover.",
      stepUp: "Pays more", wage: { lower: "Entry pay", middle: "Middle pay", higher: "Higher pay" },
      have: "Skills you already have", build: "Skills to build", buildNone: "You already have the core skills.", trainingNear: "Training near you",
      noTraining: "No training for this in the directory yet. Try the job center.", match: (x) => `${Math.round(x * 100)}% of the skills match`,
      youLabel: "Your work", lgHot: "Pays more, training near you", lgTrain: "Training near you", lgNone: "No training listed yet", skyEmptyH: "Your map starts with one job", skyEmptyP: "Add a job you've had below.",
      remove: (t) => `Remove ${t}`, listed: "programs listed", gaps: "places with no help", singles: "places with only one provider", toCheck: "listings to re-check", spanish: "programs in Spanish",
      heatH: "Open programs by county and type of help", lgGap: "No open program", lgOne: "Only one", lgMore: "Two or more",
      gapsH: "Where people are being turned away", checkH: "Listings to verify this month", lastChecked: (d) => `last checked ${d}`,
      r: { county: "Serves your county", age: "Age range", income: "Income limit", flag: "Requirement", closed: "Taking applications" },
      reqName: (r) => (r === "has_children" ? "Children at home" : r.replace(/_/g, " ")),
      unknown: "Not answered yet",
      dirCount: (n, d) => `${n} of ${d} programs`,
      crisis: "It sounds like things may be urgent. Please reach out now. I'm here when you're ready to keep going.",
    },
    es: {
      skip: "Ir al contenido", appTitle: "Navegador de Charlotte", sub: "Demostración con programas ficticios", urgent: "¿Necesita ayuda ya?",
      urgentH: "No tiene que esperar", u988: "Llame o escriba a la Línea de Crisis y Suicidio, a cualquier hora", u911: "Si usted u otra persona está en peligro ahora",
      u211: "Ayuda local esta noche con refugio, comida y facturas", close: "Volver al navegador", foot: "Hecho por Novexa Technologies. Código abierto:",
      tabAsk: "Preguntar", tabPaths: "Caminos", tabDir: "Programas", tabNet: "Red",
      pathsH: "Empleos a su alcance", pathsP: "Agregue trabajos que ha tenido. El mapa muestra otros empleos con las mismas habilidades: entre más cerca, más habilidades suyas usa.",
      jobSearchPh: "Agregue un trabajo que ha tenido, como cajero", dirH: "Todos los programas", dirSearchPh: "Buscar renta, cuidado infantil, enfermería, autobús",
      netH: "La red de un vistazo", netP: "Para el personal y los socios de Charlotte Works: dónde hay ayuda hoy, dónde no, y qué programas hay que verificar.",
      open: "¿Qué está pasando? Cuénteme con sus propias palabras.",
      openSub: "Por ejemplo: \"Vivo en Mecklenburg, tengo dos hijos, trabajé en una tienda y quiero entrar al área de salud, pero no tengo carro.\" Nunca pido su nombre, dirección ni número de Seguro Social.",
      sayPh: "Escriba aquí, en español o inglés", go: "Continuar", ask: "Solo hágame preguntas",
      heard: "Esto es lo que entendí. Solo preguntaré lo que falta.", heardNone: "Le haré unas preguntas rápidas.",
      qNeeds: "¿Qué tipo de ayuda busca? Elija todas las que apliquen.",
      needs: { training: "Empleo o capacitación", childcare: "Cuidado infantil", transportation: "Transporte", housing: "Renta o vivienda", utilities: "Factura de luz o agua", small_business: "Empezar un negocio" },
      next: "Siguiente", skipQ: "Omitir", qCounty: "¿En qué condado vive?", other: "En otro lugar",
      qAge: "¿Cuántos años tiene?", qHH: "¿Cuántas personas viven en su hogar, contándose a usted?",
      qIncome: "Más o menos, ¿cuánto gana su hogar al año, antes de impuestos?",
      incomes: ["Menos de $15,000", "De $15,000 a $25,000", "De $25,000 a $40,000", "De $40,000 a $60,000", "Más de $60,000"], noSay: "Prefiero no decir",
      qKids: "¿Tiene hijos que viven con usted?", yes: "Sí", no: "No",
      qJobs: "¿Qué trabajos ha tenido? Empiece a escribir y elija de la lista.", noJobs: "Ninguno aún", done: "Listo",
      narrow: (n, d) => `<b>${n}</b> de ${d} programas todavía podrían servirle.`,
      results: "Esto es lo que le sirve. Toque \"Por qué\" en cualquier programa para ver las reglas exactas que cumplió.",
      forNeed: (n) => `Para ${n.toLowerCase()}`, looks: "Parece que califica", may: "Podría calificar", wait: "Lista de espera", stale: "No verificado recientemente, llame primero",
      nextStep: "Siguiente paso", why: "Por qué", hideWhy: "Ocultar", rule: "Regla", you: "Usted", result: "Resultado",
      none: (n) => `Aún no hay nada de ${n.toLowerCase()} en su condado en este directorio. El 211 puede saber de otra ayuda.`,
      pathsTeaser: "Empleos a su alcance según su experiencia", seeMap: "Verlos en el mapa",
      planH: "Su plan", planSub: "Se arma mientras responde. Se queda en este dispositivo.", planEmpty: "Responda unas preguntas y aquí aparecerán sus próximos pasos.",
      print: "Guardar o imprimir", copy: "Copiar como texto", copied: "Copiado", restart: "Empezar de nuevo", call211: "Llame al 211 para lo que este directorio no cubre.",
      stepUp: "Paga más", wage: { lower: "Pago inicial", middle: "Pago medio", higher: "Pago más alto" },
      have: "Habilidades que ya tiene", build: "Habilidades por desarrollar", buildNone: "Ya tiene las habilidades principales.", trainingNear: "Capacitación cerca de usted",
      noTraining: "Aún no hay capacitación para esto en el directorio. Visite el centro de empleo.", match: (x) => `${Math.round(x * 100)}% de las habilidades coinciden`,
      youLabel: "Su experiencia", lgHot: "Paga más, con capacitación cerca", lgTrain: "Capacitación cerca", lgNone: "Sin capacitación en la lista", skyEmptyH: "Su mapa empieza con un trabajo", skyEmptyP: "Agregue abajo un trabajo que ha tenido.",
      remove: (t) => `Quitar ${t}`, listed: "programas en la lista", gaps: "lugares sin ayuda", singles: "lugares con un solo proveedor", toCheck: "programas por verificar", spanish: "programas en español",
      heatH: "Programas abiertos por condado y tipo de ayuda", lgGap: "Ningún programa abierto", lgOne: "Solo uno", lgMore: "Dos o más",
      gapsH: "Donde la gente se queda sin ayuda", checkH: "Programas por verificar este mes", lastChecked: (d) => `verificado por última vez ${d}`,
      r: { county: "Atiende su condado", age: "Rango de edad", income: "Límite de ingreso", flag: "Requisito", closed: "Acepta solicitudes" },
      reqName: (r) => (r === "has_children" ? "Hijos en el hogar" : r.replace(/_/g, " ")),
      unknown: "Sin responder",
      dirCount: (n, d) => `${n} de ${d} programas`,
      crisis: "Parece que esto puede ser urgente. Por favor busque ayuda ahora. Aquí estaré cuando quiera seguir.",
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
    const out = { needs: [], crisis: CRISIS.some((w) => s.includes(w)) };
    for (const [need, words] of Object.entries(KW)) if (words.some((w) => s.includes(w))) out.needs.push(need);
    for (const c of DATA.counties) if (s.includes(c.toLowerCase())) out.county = c;
    if (/\bcharlotte\b/.test(s) && !out.county) out.county = "Mecklenburg";
    const age = s.match(/\b(1[6-9]|[2-8]\d)\s*(years? old|yrs|yo|años)\b/) || s.match(/\b(?:i'?m|i am|tengo)\s+(1[6-9]|[2-8]\d)\b/);
    if (age) out.age = +age[1];
    if (KIDS.some((w) => s.includes(w))) out.kids = true;
    const jobs = new Set();
    for (const [w, soc] of Object.entries(JOBWORDS)) if (s.includes(w)) jobs.add(soc);
    for (const o of DATA.occupations) if (s.includes(o.title.toLowerCase().replace(/s$/, ""))) jobs.add(o.soc);
    out.jobs = [...jobs];
    if (out.jobs.length && !out.needs.includes("training")) out.needs.unshift("training");
    if (out.kids && /child ?care|daycare|guarder|cuidado/.test(s) && !out.needs.includes("childcare")) out.needs.push("childcare");
    return out;
  }

  /* ------------------------------------------------------------------ tabs */
  function showTab(name) {
    document.querySelectorAll(".tabbar button").forEach((b) => b.setAttribute("aria-selected", b.dataset.tab === name ? "true" : "false"));
    document.querySelectorAll(".tab").forEach((s) => { s.hidden = s.id !== "tab-" + name; });
    if (name === "paths") renderPaths();
    if (name === "net") renderNetwork();
    window.scrollTo(0, 0);
  }
  document.querySelectorAll(".tabbar button").forEach((b) => b.addEventListener("click", () => showTab(b.dataset.tab)));
  $("#urgentBtn").addEventListener("click", () => $("#urgentDlg").showModal());
  $("#langBtn").addEventListener("click", () => { lang = lang === "en" ? "es" : "en"; applyLang(); restart(); });

  function applyLang() {
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-t]").forEach((el) => { const v = t(el.dataset.t); if (typeof v === "string") el.textContent = v; });
    document.querySelectorAll("[data-tp]").forEach((el) => { el.placeholder = t(el.dataset.tp); });
    $("#langBtn").textContent = lang === "en" ? "ES" : "EN";
    renderDirectory(); renderPaths(); renderNetwork(); renderPlan();
  }

  /* --------------------------------------------------------- shared cards */
  function traceRows(e, p) {
    const rows = [];
    const yes = '<span class="ok">✓</span>', q = '<span class="ask">?</span>', no = '<span class="no">✕</span>';
    const all = [...e.met.map((x) => [x, yes]), ...e.toConfirm.map((x) => [x, q]), ...e.notMet.map((x) => [x, no])];
    for (const [x, mark] of all) {
      let rule = "", you = "";
      if (x.k === "serves" || x.k === "serves_only" || x.k === "county") { rule = `${t("r").county}: ${(e.record ? NavRules.split(e.record.counties) : (x.counties || [x.county])).filter(Boolean).join(", ")}`; you = p.county || t("unknown"); }
      else if (x.k === "age") { rule = `${t("r").age}: ${x.band.lo}${x.band.hi != null ? "–" + x.band.hi : "+"}`; you = p.age != null ? p.age : t("unknown"); }
      else if (x.k === "income" || x.k === "income_over") { rule = `${t("r").income}: ${x.limit}%`; you = x.pct != null ? Math.round(x.pct) + "%" : t("unknown"); }
      else if (x.k === "flag" || x.k === "requires") { rule = `${t("r").flag}: ${t("reqName")(x.req)}`; you = mark === yes ? t("yes") : t("unknown"); }
      else if (x.k === "closed") { rule = t("r").closed; you = "—"; }
      rows.push(`<tr><td>${esc(rule)}</td><td>${esc(you)}</td><td>${mark}</td></tr>`);
    }
    return `<table class="trace"><thead><tr><th>${t("rule")}</th><th>${t("you")}</th><th>${t("result")}</th></tr></thead><tbody>${rows.join("")}</tbody></table>`;
  }
  function programCard(item, p) {
    const r = item.record;
    const tags = [`<span class="tag">${item.status === "eligible" ? t("looks") : t("may")}</span>`];
    if (r.capacity_status === "waitlist") tags.push(`<span class="tag wait">${t("wait")}</span>`);
    if (item.stale) tags.push(`<span class="tag wait">${t("stale")}</span>`);
    return `<article class="res"><h3>${esc(r.name)}</h3><div class="org">${esc(r.organization)}</div><div>${esc(r.description)}</div>
      <div class="tags">${tags.join("")}</div>
      <div class="next"><b>${t("nextStep")}:</b> ${esc(r.intake_steps)}. <a href="tel:${esc(r.contact_phone)}">${esc(r.contact_phone)}</a></div>
      <button class="link why-btn" aria-expanded="false">${t("why")}</button><div class="why" hidden>${traceRows(item, p)}</div>
      <div class="rid">${esc(r.id)}</div></article>`;
  }
  document.addEventListener("click", (ev) => {
    const b = ev.target.closest(".why-btn"); if (!b) return;
    const box = b.nextElementSibling, open = box.hidden; box.hidden = !open;
    b.setAttribute("aria-expanded", String(open)); b.textContent = open ? t("hideWhy") : t("why");
  });

  /* ------------------------------------------------------------ the chat */
  let P = {}, lastResult = null;
  const chat = () => $("#chat"), comp = () => $("#composer");
  function say(html, cls = "bot") { const d = document.createElement("div"); d.className = "msg " + cls; d.innerHTML = html; chat().appendChild(d); d.scrollIntoView({ block: "nearest" }); return d; }
  const me = (s) => say(esc(s), "me");

  function narrow() {
    if (!DATA || !P.needs || !P.needs.length) { $("#narrow").innerHTML = ""; return; }
    const pool = DATA.directory.filter((r) => P.needs.includes(r.category));
    const pct = NavRules.pctOfFpl(DATA.fpl, P.annual_income, P.household_size);
    const still = pool.filter((r) => NavRules.evaluate(r, Object.assign({}, P, { flags_complete: P._kidsAsked || false }), pct).status !== "not_eligible").length;
    $("#narrow").innerHTML = t("narrow")(still, pool.length);
  }

  function chips(question, options, multi, done, skip) {
    say(esc(question));
    const sel = new Set();
    comp().innerHTML = `<div class="chips">${options.map((o, i) => `<button class="chip" aria-pressed="false" data-i="${i}">${esc(o.label)}</button>`).join("")}</div>
      <div class="row">${multi ? `<button class="btn dark" id="go">${t("next")}</button>` : ""}${skip ? `<button class="link" id="sk">${t("skipQ")}</button>` : ""}</div>`;
    comp().querySelectorAll(".chip").forEach((b) => b.addEventListener("click", () => {
      const i = +b.dataset.i;
      if (!multi) { me(options[i].label); done(options[i].value); return; }
      sel.has(i) ? sel.delete(i) : sel.add(i); b.setAttribute("aria-pressed", String(sel.has(i)));
    }));
    if (multi) $("#go").addEventListener("click", () => { if (!sel.size) return; const v = [...sel].map((i) => options[i]); me(v.map((x) => x.label).join(", ")); done(v.map((x) => x.value)); });
    if (skip) $("#sk").addEventListener("click", () => { me(t("skipQ")); done(null); });
    comp().querySelector(".chip").focus();
  }
  function number(question, min, max, done) {
    say(esc(question));
    comp().innerHTML = `<form class="row" id="nf"><input class="field" id="num" type="number" inputmode="numeric" min="${min}" max="${max}" aria-label="${esc(question)}"><button class="btn dark">${t("next")}</button><button type="button" class="link" id="sk">${t("skipQ")}</button></form>`;
    $("#num").focus();
    $("#nf").addEventListener("submit", (e) => { e.preventDefault(); const v = parseInt($("#num").value, 10); if (isNaN(v) || v < min || v > max) return; me(String(v)); done(v); });
    $("#sk").addEventListener("click", () => { me(t("skipQ")); done(null); });
  }
  function jobsQ(done) {
    say(esc(t("qJobs")));
    const picked = [...(P.past_occupations || [])];
    comp().innerHTML = `<div class="search"><input id="cj" type="search" autocomplete="off" placeholder="${esc(t("jobSearchPh"))}" aria-label="${esc(t("qJobs"))}"><ul class="suggest" id="cjs" role="listbox"></ul></div><div class="chips" id="cjc"></div><div class="row"><button class="btn dark" id="go">${t("done")}</button><button class="link" id="none">${t("noJobs")}</button></div>`;
    const draw = () => { $("#cjc").innerHTML = picked.map((s) => `<span class="chip" aria-pressed="true">${esc(occTitle(s))}</span>`).join(""); };
    draw();
    typeahead($("#cj"), $("#cjs"), (o) => { if (!picked.includes(o.soc)) picked.push(o.soc); draw(); });
    $("#go").addEventListener("click", () => { me(picked.map(occTitle).join(", ") || t("noJobs")); done(picked); });
    $("#none").addEventListener("click", () => { me(t("noJobs")); done([]); });
    $("#cj").focus();
  }

  const INCOME_MID = [10000, 20000, 32500, 50000, 75000];
  function restart() {
    P = { flags: [], language: lang }; lastResult = null;
    chat().innerHTML = ""; renderPlan(); narrow();
    say(`${esc(t("open"))}`, "lead");
    say(esc(t("openSub")));
    comp().innerHTML = `<textarea class="say" id="say" placeholder="${esc(t("sayPh"))}" aria-label="${esc(t("open"))}"></textarea>
      <div class="row"><button class="btn" id="go">${t("go")}</button><button class="link" id="plain">${t("ask")}</button></div>`;
    $("#go").addEventListener("click", () => {
      const text = $("#say").value.trim();
      if (!text) { $("#say").focus(); return; }
      me(text);
      const u = understand(text);
      if (u.crisis) { say(esc(t("crisis"))); $("#urgentDlg").showModal(); }
      if (u.needs.length) P.needs = u.needs;
      if (u.county) P.county = u.county;
      if (u.age) P.age = u.age;
      if (u.kids) { P.flags.push("has_children"); P._kidsAsked = true; }
      if (u.jobs.length) P.past_occupations = u.jobs;
      const heard = [...(P.needs || []).map((n) => t("needs")[n]), P.county, P.age != null ? `${P.age}` : null, u.kids ? t("reqName")("has_children") : null, ...(u.jobs || []).map(occTitle)].filter(Boolean);
      const m = say(esc(heard.length ? t("heard") : t("heardNone")) + (heard.length ? `<div class="heard">${heard.map((h) => `<span>${esc(h)}</span>`).join("")}</div>` : ""));
      narrow(); askMissing();
    });
    $("#plain").addEventListener("click", () => { say(esc(t("heardNone"))); askMissing(); });
    $("#say").focus();
  }

  function askMissing() {
    narrow(); renderPlan();
    if (!P.needs || !P.needs.length) return chips(t("qNeeds"), Object.entries(t("needs")).map(([value, label]) => ({ value, label })), true, (v) => { P.needs = v; askMissing(); });
    if (P.county === undefined) return chips(t("qCounty"), DATA.counties.map((c) => ({ value: c, label: c })).concat([{ value: "", label: t("other") }]), false, (v) => { P.county = v; askMissing(); });
    if (P.age === undefined) return number(t("qAge"), 14, 110, (v) => { P.age = v; askMissing(); });
    if (P.household_size === undefined) return number(t("qHH"), 1, 20, (v) => { P.household_size = v; askMissing(); });
    if (P.annual_income === undefined) return chips(t("qIncome"), t("incomes").map((label, i) => ({ value: INCOME_MID[i], label })).concat([{ value: null, label: t("noSay") }]), false, (v) => { P.annual_income = v; askMissing(); });
    if (P.needs.includes("childcare") && !P._kidsAsked) return chips(t("qKids"), [{ value: true, label: t("yes") }, { value: false, label: t("no") }], false, (v) => { P._kidsAsked = true; if (v) P.flags.push("has_children"); askMissing(); });
    if (P.needs.includes("training") && P.past_occupations === undefined) return jobsQ((v) => { P.past_occupations = v; askMissing(); });
    finish();
  }

  function pick(m, pw) {
    const pool = m.all.filter((x) => !(pw && pw.pathways.some((p) => p.programs.length) && x.record.category === "training"));
    const groups = [];
    for (const need of P.needs) {
      const items = pool.filter((x) => x.record.category === need).slice(0, 2);
      if (items.length) groups.push([need, items]);
    }
    return groups;
  }

  function finish() {
    P.flags_complete = true;
    comp().innerHTML = "";
    const m = NavRules.match(DATA.directory, P, DATA.fpl, TODAY, 0);
    const pw = (P.past_occupations || []).length ? NavRules.pathways(P, DATA.occupations, DATA.directory, DATA.fpl, TODAY, 2) : null;
    lastResult = { m, pw };
    say(esc(t("results")));
    const out = document.createElement("div");
    const groups = pick(m, pw);
    out.innerHTML = groups.map(([need, items]) => `<div class="group-h">${esc(t("forNeed")(t("needs")[need]))}</div>${items.map((x) => programCard(x, P)).join("")}`).join("")
      + m.unmetNeeds.map((n) => `<div class="gap-note">${esc(t("none")(t("needs")[n] || n))}</div>`).join("")
      + (pw ? `<div class="group-h">${t("pathsTeaser")}</div>${pw.pathways.map(pathCard).join("")}<button class="btn dark" id="toMap">${t("seeMap")}</button>` : "");
    chat().appendChild(out);
    if (pw) $("#toMap").addEventListener("click", () => { pathJobs.splice(0, pathJobs.length, ...P.past_occupations); showTab("paths"); });
    renderPlan(); $("#narrow").innerHTML = "";
  }

  /* ------------------------------------------------------------- plan */
  function planSteps() {
    if (!lastResult) return [];
    const { m, pw } = lastResult, steps = [];
    const firstPath = pw && pw.pathways.find((x) => x.programs.length);
    if (firstPath) steps.push(firstPath.programs[0].record);
    for (const [, items] of pick(m, pw)) { if (steps.length >= 3) break; if (!steps.some((r) => r.category === items[0].record.category)) steps.push(items[0].record); }
    return steps.slice(0, 3);
  }
  function renderPlan() {
    const el = $("#plan"); if (!el) return;
    const steps = planSteps();
    const body = steps.length
      ? `<ol class="steps">${steps.map((r) => `<li><b>${esc(r.name)}</b>${esc(r.intake_steps)}. <a href="tel:${esc(r.contact_phone)}">${esc(r.contact_phone)}</a></li>`).join("")}${steps.length < 3 ? `<li><b>211</b>${esc(t("call211"))}</li>` : ""}</ol>`
      : `<p class="plan-empty">${esc(t("planEmpty"))}</p>`;
    el.innerHTML = `<div class="plan-h"><h2>${t("planH")}</h2><p>${esc(t("planSub"))}</p></div><div class="plan-b">${body}</div>`
      + (steps.length ? `<div class="plan-actions"><button class="btn" id="pr">${t("print")}</button><button class="link" id="cp">${t("copy")}</button><button class="link" id="rs">${t("restart")}</button></div>` : "");
    if (steps.length) {
      $("#pr").addEventListener("click", () => window.print());
      $("#cp").addEventListener("click", (e) => {
        const txt = steps.map((r, i) => `${i + 1}. ${r.name}: ${r.intake_steps}. ${r.contact_phone}`).join("\n");
        (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(() => { e.target.textContent = t("copied"); }).catch(() => {});
      });
      $("#rs").addEventListener("click", restart);
    }
  }

  /* --------------------------------------------------------- pathways */
  const pathJobs = [];
  const occTitle = (soc) => (DATA.occupations.find((o) => o.soc === soc) || {}).title || soc;
  function pathCard(pw) {
    const o = pw.occ;
    const progs = pw.programs.length ? pw.programs.map((x) => programCard(x, P.county ? P : { county: "" })).join("") : `<p class="small muted">${t("noTraining")}</p>`;
    return `<article class="res pw" id="pw-${o.soc.replace(/\W/g, "")}"><h3>${esc(o.title)}</h3>
      <div class="tags"><span class="tag plain">${t("wage")[o.wage_band]}</span>${pw.stepUp ? `<span class="tag">${t("stepUp")}</span>` : ""}<span class="tag plain">${esc(o.typical_entry)}</span></div>
      <div class="meter" aria-hidden="true"><i style="width:${Math.round(pw.overlap * 100)}%"></i></div><div class="small muted">${t("match")(pw.overlap)} · O*NET ${esc(o.soc)}</div>
      <p class="skills"><b>${t("have")}:</b> ${esc(pw.transferable.join(", ") || "—")}</p>
      <p class="skills"><b>${t("build")}:</b> ${pw.gaps.length ? esc(pw.gaps.join(", ")) : t("buildNone")}</p>
      <div class="group-h" style="font-size:.95rem;margin-top:14px">${t("trainingNear")}</div>${progs}</article>`;
  }
  function renderPaths() {
    if (!DATA) return;
    $("#jobChips").innerHTML = pathJobs.map((s, i) => `<button class="chip" aria-pressed="true" data-i="${i}" aria-label="${esc(t("remove")(occTitle(s)))}">${esc(occTitle(s))} ✕</button>`).join("");
    $("#jobChips").querySelectorAll(".chip").forEach((b) => b.addEventListener("click", () => { pathJobs.splice(+b.dataset.i, 1); renderPaths(); }));
    if (!pathJobs.length) {
      $("#sky").innerHTML = `${skySvg(null)}<div class="empty"><div><b>${t("skyEmptyH")}</b>${t("skyEmptyP")}</div></div>`;
      $("#pathResults").innerHTML = ""; return;
    }
    const prof = Object.assign({}, P, { past_occupations: pathJobs, flags_complete: true });
    const res = NavRules.pathways(prof, DATA.occupations, DATA.directory, DATA.fpl, TODAY, 0);
    $("#sky").innerHTML = skySvg(res);
    $("#pathResults").innerHTML = res.pathways.slice(0, 4).map(pathCard).join("");
    $("#sky").querySelectorAll(".star[data-soc]").forEach((g) => {
      const go = () => {
        const soc = g.dataset.soc, id = "pw-" + soc.replace(/\W/g, "");
        let card = document.getElementById(id);
        if (!card) { const pwx = res.pathways.find((x) => x.occ.soc === soc); $("#pathResults").insertAdjacentHTML("afterbegin", pathCard(pwx)); card = document.getElementById(id); }
        document.querySelectorAll(".pw.sel").forEach((c) => c.classList.remove("sel"));
        card.classList.add("sel"); card.scrollIntoView({ behavior: "smooth", block: "start" });
      };
      g.addEventListener("click", go); g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
    });
  }
  // The map: your work on the left; each other job sits on its own row, farther away the fewer skills it shares.
  function skySvg(res) {
    const small = window.innerWidth < 640;
    const W = small ? 420 : 1000, H = small ? 540 : 440, cx = small ? 46 : 150, cy = H / 2;
    const near = small ? 60 : 120, span = small ? 150 : 560;
    let g = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(t("pathsH"))}">`;
    for (const r of [near, near + span * 0.35, near + span * 0.7, near + span]) g += `<ellipse cx="${cx}" cy="${cy}" rx="${r}" ry="${r * (small ? 1.25 : 0.62)}" fill="none" stroke="#fff" stroke-opacity=".07"/>`;
    g += `<ellipse cx="${cx}" cy="${cy}" rx="${near + span * 0.7}" ry="${(near + span * 0.7) * (small ? 1.25 : 0.62)}" fill="none" stroke="#F47A20" stroke-opacity=".32"/>`;
    if (!res) return g + "</svg>";
    const items = res.pathways.slice(0, small ? 7 : 9);
    const n = items.length, top = small ? 40 : 34, bottom = H - (small ? 70 : 64);
    const order = items.map((p, i) => i).sort((a, b) => a - b);
    items.forEach((p, i) => {
      const y = n === 1 ? cy : top + (i * (bottom - top)) / (n - 1);
      const x = cx + near + (1 - p.overlap) * span;
      const size = { lower: 4.5, middle: 6.5, higher: 9 }[p.occ.wage_band] * (small ? 0.9 : 1);
      const hot = p.programs.length && p.stepUp;
      const col = hot ? "#F47A20" : p.programs.length ? "#FEC41A" : "#8C8580";
      g += `<path d="M${cx} ${cy} C ${cx + (x - cx) * 0.5} ${cy}, ${cx + (x - cx) * 0.5} ${y}, ${x} ${y}" fill="none" stroke="${col}" stroke-opacity="${(0.18 + p.overlap * 0.55).toFixed(2)}" stroke-width="${(0.6 + p.overlap * 2.2).toFixed(2)}"/>`;
      g += `<g class="star" data-soc="${esc(p.occ.soc)}" tabindex="0" role="button" aria-label="${esc(p.occ.title)}, ${esc(t("match")(p.overlap))}" style="animation-delay:${i * 60}ms">
        ${hot ? `<circle cx="${x}" cy="${y}" r="${size * 2.6}" fill="#F47A20" fill-opacity=".14"/>` : ""}
        <circle class="hit" cx="${x}" cy="${y}" r="${size + 10}" fill="transparent"/><circle cx="${x}" cy="${y}" r="${size}" fill="${col}"/>
        <text class="star-label" x="${x + size + 8}" y="${y + 4}">${esc(shortTitle(p.occ.title))} <tspan style="fill:#A79F98">${Math.round(p.overlap * 100)}%</tspan></text></g>`;
    });
    g += `<circle cx="${cx}" cy="${cy}" r="24" fill="#fff" fill-opacity=".07"/><circle cx="${cx}" cy="${cy}" r="11" fill="#fff"/>`;
    g += `<text class="star-label you" x="${cx}" y="${cy + 40}" text-anchor="middle">${esc(t("youLabel"))}</text>`;
    const lg = [["#F47A20", t("lgHot")], ["#FEC41A", t("lgTrain")], ["#8C8580", t("lgNone")]];
    const ly = H - 14; let lx = small ? 14 : cx - 20;
    if (small) { lg.forEach(([c, l], k) => { g += `<circle cx="${14 + 5}" cy="${H - 50 + k * 16}" r="4" fill="${c}"/><text class="star-label" style="font-size:11px" x="30" y="${H - 46 + k * 16}">${esc(l)}</text>`; }); }
    else { lg.forEach(([c, l]) => { g += `<circle cx="${lx + 5}" cy="${ly - 4}" r="4" fill="${c}"/><text class="star-label" style="font-size:11px" x="${lx + 14}" y="${ly}">${esc(l)}</text>`; lx += 30 + l.length * 6.4; }); }
    return g + "</svg>";
  }
  const shortTitle = (s) => s.replace(/, Except.*$/, "").replace(/Bookkeeping, Accounting, and Auditing Clerks/, "Bookkeeping Clerks").replace(/Computer User Support Specialists/, "IT Support Specialists").replace(/Customer Service Representatives/, "Customer Service Reps").replace(/Maintenance and Repair Workers, General/, "Maintenance and Repair").replace(/Laborers and Freight, Stock, and Material Movers, Hand/, "Material Movers").replace(/Welders, Cutters, Solderers, and Brazers/, "Welders").replace(/Heavy and Tractor-Trailer Truck Drivers/, "Truck Drivers (CDL)");

  /* ------------------------------------------------------ type-ahead */
  function typeahead(input, list, onPick) {
    let active = -1, items = [];
    function draw() {
      const q = input.value.trim().toLowerCase();
      if (!q) { list.innerHTML = ""; items = []; return; }
      const syn = Object.entries(JOBWORDS).filter(([k]) => k.startsWith(q) || q.startsWith(k)).map(([, s]) => s);
      items = DATA.occupations.filter((o) => o.title.toLowerCase().includes(q) || syn.includes(o.soc)).slice(0, 6);
      active = items.length ? 0 : -1;
      list.innerHTML = items.map((o, i) => `<li role="option" aria-selected="${i === active}" data-i="${i}">${esc(o.title)}</li>`).join("");
      list.querySelectorAll("li").forEach((li) => li.addEventListener("click", () => pickIt(+li.dataset.i)));
    }
    function pickIt(i) { const o = items[i]; if (!o) return; onPick(o); input.value = ""; list.innerHTML = ""; input.focus(); }
    input.addEventListener("input", draw);
    input.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown" && items.length) { active = (active + 1) % items.length; e.preventDefault(); }
      else if (e.key === "ArrowUp" && items.length) { active = (active - 1 + items.length) % items.length; e.preventDefault(); }
      else if (e.key === "Enter") { e.preventDefault(); pickIt(active); return; }
      else return;
      list.querySelectorAll("li").forEach((li, i) => li.setAttribute("aria-selected", String(i === active)));
    });
  }

  /* --------------------------------------------------------- directory */
  function renderDirectory() {
    if (!DATA) return;
    const q = ($("#dirSearch").value || "").trim().toLowerCase();
    const hits = DATA.directory.filter((r) => !q || [r.name, r.organization, r.description, r.category, r.counties].join(" ").toLowerCase().includes(q));
    $("#dirCount").textContent = t("dirCount")(hits.length, DATA.directory.length);
    $("#dirResults").innerHTML = hits.map((r) => `<article class="res"><h3>${esc(r.name)}</h3><div class="org">${esc(r.organization)}. ${esc(r.counties.replace(/;/g, ", "))}</div><div>${esc(r.description)}</div><div class="next"><b>${t("nextStep")}:</b> ${esc(r.intake_steps)}. <a href="tel:${esc(r.contact_phone)}">${esc(r.contact_phone)}</a></div><div class="rid">${esc(r.id)}, ${esc(t("lastChecked")(r.last_verified))}</div></article>`).join("");
  }

  /* ----------------------------------------------------------- network */
  function renderNetwork() {
    if (!DATA) return;
    const cats = Object.keys(T.en.needs), counties = DATA.counties;
    const open = DATA.directory.filter((r) => r.capacity_status !== "closed");
    const cell = (cat, c) => open.filter((r) => r.category === cat && NavRules.split(r.counties).includes(c)).length;
    let gaps = [], singles = 0;
    const rows = cats.map((cat) => `<tr><th scope="row">${esc(t("needs")[cat])}</th>${counties.map((c) => {
      const n = cell(cat, c); if (n === 0) gaps.push([cat, c]); if (n === 1) singles++;
      return `<td class="h${Math.min(n, 4)}" aria-label="${esc(t("needs")[cat])}, ${esc(c)}: ${n}">${n}</td>`;
    }).join("")}</tr>`).join("");
    const stale = DATA.directory.filter((r) => NavRules.isStale(r, TODAY));
    const spanish = DATA.directory.filter((r) => NavRules.split(r.languages).includes("es")).length;
    $("#netBody").innerHTML = `<div class="kpis">
        <div class="kpi"><b>${DATA.directory.length}</b><span>${t("listed")}</span></div>
        <div class="kpi"><b>${gaps.length}</b><span>${t("gaps")}</span></div>
        <div class="kpi"><b>${singles}</b><span>${t("singles")}</span></div>
        <div class="kpi"><b>${Math.round((100 * spanish) / DATA.directory.length)}%</b><span>${t("spanish")}</span></div>
        <div class="kpi"><b>${stale.length}</b><span>${t("toCheck")}</span></div></div>
      <h2 class="group-h">${t("heatH")}</h2>
      <div style="overflow-x:auto"><table class="heat"><thead><tr><th></th>${counties.map((c) => `<th scope="col">${esc(c)}</th>`).join("")}</tr></thead><tbody>${rows}</tbody></table></div>
      <div class="legend"><span><i class="h0"></i>${t("lgGap")}</span><span><i class="h1"></i>${t("lgOne")}</span><span><i class="h3"></i>${t("lgMore")}</span></div>
      <h2 class="group-h">${t("gapsH")}</h2><div class="list">${gaps.map(([cat, c]) => `<div>${esc(t("needs")[cat])}: ${esc(c)}</div>`).join("")}</div>
      <h2 class="group-h">${t("checkH")}</h2><div class="list">${stale.map((r) => `<div>${esc(r.name)}, ${esc(r.organization)}. ${esc(t("lastChecked")(r.last_verified))}</div>`).join("")}</div>`;
  }

  /* --------------------------------------------------------------- boot */
  fetch("data.json?v=2").then((r) => r.json()).then((d) => {
    DATA = d;
    typeahead($("#jobSearch"), $("#jobSuggest"), (o) => { if (!pathJobs.includes(o.soc)) pathJobs.push(o.soc); renderPaths(); });
    $("#dirSearch").addEventListener("input", renderDirectory);
    if ((navigator.language || "").toLowerCase().startsWith("es")) lang = "es";
    applyLang(); restart();
    let rz; window.addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(renderPaths, 200); });
    const hash = location.hash.slice(1); if (["paths", "dir", "net"].includes(hash)) showTab(hash);
  });
})();
