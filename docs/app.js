/* Navigator Kit live demo. All eligibility decisions come from rules.js.
   Nothing is sent anywhere: answers stay in this browser tab. */
(function () {
  const TODAY = new Date().toISOString().slice(0, 10);
  let DATA = null;
  let lang = "en";

  const T = {
    en: {
      skip: "Skip to content", appTitle: "Find help and your next job", region: "Charlotte region",
      demoPill: "Demo · synthetic data", urgent: "Need help now?", urgentH: "Get help right now",
      u988: "Call or text: Suicide & Crisis Lifeline, any time", u911: "If you or someone else is in danger",
      u211: "Call or text for local help with food, housing and bills", close: "Close",
      tabNav: "Navigator", tabPaths: "Pathways", tabDir: "Programs", tabAbout: "About",
      pathsH: "Jobs within reach", pathsP: "Pick jobs you've done. We'll show jobs that use the same skills, what to learn, and training near you.",
      jobSearchPh: "Type a job you've had, like cashier", dirH: "All programs", dirSearchPh: "Search: rent, childcare, nursing, bus…",
      aboutH: "How this works",
      hello: "Hi! I can help you find programs and a better job in the Charlotte area. I'll ask a few quick questions. I never ask your name, address or Social Security number, and nothing is saved.",
      qNeeds: "What kind of help are you looking for? Pick all that apply.",
      needs: { training: "A job or training", childcare: "Child care", transportation: "Getting around", housing: "Rent or housing", utilities: "Power or water bill", small_business: "Starting a business" },
      next: "Next", skipQ: "Skip", qCounty: "Which county do you live in?", other: "Somewhere else",
      qAge: "How old are you?", agePh: "Age", qHH: "How many people live in your home, counting you?",
      qIncome: "About how much does your household earn in a year, before taxes?",
      incomes: ["Under $15,000", "$15,000–25,000", "$25,000–40,000", "$40,000–60,000", "Over $60,000"], noSay: "Prefer not to say",
      qKids: "Do you have children living with you?", yes: "Yes", no: "No",
      qJobs: "What jobs have you had? Start typing and pick from the list. You can add more than one.",
      noJobs: "No jobs yet", done: "Done", thinking: "Checking the rules…",
      resultsIntro: "Here's what fits you. Every match shows why, so you can check it.",
      progH: "Programs that fit you", pathsResH: "Jobs within reach", stepsH: "Your next three steps",
      looksQualify: "Looks like you qualify", mayQualify: "You may qualify", waitlist: "Waitlist", stale: "Not checked in a while. Call first",
      toConfirm: "Bring or confirm", nextStep: "Next step", none: (n) => `I didn't find a program for ${n} in your county in this directory. A person at 211 may know more.`,
      talk: "Talk to a person", restart: "Start over", stepUp: "Step up in pay", sameLevel: "Similar pay",
      haveSkills: "Skills you already have", buildSkills: "Skills to build", noneToBuild: "You already have the core skills.",
      trainingNear: "Training near you", noTraining: "No training program for this in the directory yet. Try the job center.",
      overlap: (x) => `${Math.round(x * 100)}% skills match`,
      pickJobs: "Pick at least one job above to see your pathways.",
      wage: { lower: "Entry pay", middle: "Middle pay", higher: "Higher pay" },
      r: {
        serves: (x) => `Serves ${x.county} County`, serves_only: (x) => `Only serves ${x.counties.join(", ")}`,
        county: () => "Which county you live in", age: (x) => (x.band.hi != null ? `Ages ${x.band.lo} to ${x.band.hi}` : `Ages ${x.band.lo} and up`),
        income: (x) => (x.pct != null ? `Your income is about ${Math.round(x.pct)}% of the poverty line, under their ${x.limit}% limit` : `Household income (limit ${x.limit}% of the poverty line)`),
        income_over: (x) => `Income limit is ${x.limit}% of the poverty line`, flag: (x) => (x.req === "has_children" ? "Children at home" : x.req.replace(/_/g, " ")),
        requires: (x) => `Requires: ${x.req.replace(/_/g, " ")}`, closed: () => "Not taking applications right now",
      },
      stepsLines: { apply: (n, s) => `${n}: ${s}`, call211: "Call 211 for anything this directory doesn't cover." },
      dataNote: "Program details are in English in this demo. The production version supports more languages.",
      about: `<p><b>This is a working demo of Navigator Kit</b>, an open-source project by Novexa Technologies. Every program, phone number and link here is made up (synthetic data). Occupation codes and titles are real O*NET codes; their skill levels are illustrative.</p>
<h3>Rules decide. AI explains.</h3><p>Who qualifies is decided by short written rules: county, age, income compared with the 2026 federal poverty guidelines, and each program's requirements. The same answers always give the same results, and every match shows its reasons. In the full version, a conversational AI asks the questions and explains results in plain words, but it cannot change the rules or invent a program.</p>
<h3>Jobs within reach</h3><p>Pathways compares the skills from jobs you've done with other jobs, using a simple overlap score, and shows the training that leads there.</p>
<h3>Privacy</h3><p>No name, address or Social Security number. Your answers stay in this browser tab and disappear when you close it.</p>
<h3>Open source</h3><p>Code, rules and tests: <a href="https://github.com/nijilpersaud/navigator-kit">github.com/nijilpersaud/navigator-kit</a></p>`,
    },
    es: {
      skip: "Ir al contenido", appTitle: "Encuentre ayuda y su próximo empleo", region: "Región de Charlotte",
      demoPill: "Demostración · datos ficticios", urgent: "¿Necesita ayuda ya?", urgentH: "Ayuda inmediata",
      u988: "Llame o envíe un mensaje: Línea de Crisis y Suicidio, a toda hora", u911: "Si usted u otra persona está en peligro",
      u211: "Llame o envíe un mensaje para ayuda local con comida, vivienda y facturas", close: "Cerrar",
      tabNav: "Asistente", tabPaths: "Caminos", tabDir: "Programas", tabAbout: "Acerca de",
      pathsH: "Empleos a su alcance", pathsP: "Elija los trabajos que ha tenido. Le mostramos empleos con las mismas habilidades, qué aprender y capacitación cerca.",
      jobSearchPh: "Escriba un trabajo que ha tenido, como cajero", dirH: "Todos los programas", dirSearchPh: "Buscar: renta, cuidado infantil, enfermería, autobús…",
      aboutH: "Cómo funciona",
      hello: "¡Hola! Puedo ayudarle a encontrar programas y un mejor empleo en el área de Charlotte. Le haré unas preguntas rápidas. Nunca pido su nombre, dirección ni número de Seguro Social, y no se guarda nada.",
      qNeeds: "¿Qué tipo de ayuda busca? Elija todas las que apliquen.",
      needs: { training: "Empleo o capacitación", childcare: "Cuidado infantil", transportation: "Transporte", housing: "Renta o vivienda", utilities: "Factura de luz o agua", small_business: "Empezar un negocio" },
      next: "Siguiente", skipQ: "Omitir", qCounty: "¿En qué condado vive?", other: "En otro lugar",
      qAge: "¿Cuántos años tiene?", agePh: "Edad", qHH: "¿Cuántas personas viven en su hogar, contándose a usted?",
      qIncome: "¿Cuánto gana su hogar al año, más o menos, antes de impuestos?",
      incomes: ["Menos de $15,000", "$15,000–25,000", "$25,000–40,000", "$40,000–60,000", "Más de $60,000"], noSay: "Prefiero no decir",
      qKids: "¿Tiene hijos que viven con usted?", yes: "Sí", no: "No",
      qJobs: "¿Qué trabajos ha tenido? Empiece a escribir y elija de la lista. Puede agregar más de uno.",
      noJobs: "Ninguno aún", done: "Listo", thinking: "Revisando las reglas…",
      resultsIntro: "Esto es lo que le corresponde. Cada resultado muestra por qué, para que pueda verificarlo.",
      progH: "Programas para usted", pathsResH: "Empleos a su alcance", stepsH: "Sus próximos tres pasos",
      looksQualify: "Parece que califica", mayQualify: "Podría calificar", waitlist: "Lista de espera", stale: "No verificado recientemente. Llame primero",
      toConfirm: "Traiga o confirme", nextStep: "Siguiente paso", none: (n) => `No encontré un programa de ${n} en su condado en este directorio. El 211 puede saber de otros.`,
      talk: "Hablar con una persona", restart: "Empezar de nuevo", stepUp: "Mejor pago", sameLevel: "Pago similar",
      haveSkills: "Habilidades que ya tiene", buildSkills: "Habilidades por desarrollar", noneToBuild: "Ya tiene las habilidades principales.",
      trainingNear: "Capacitación cerca de usted", noTraining: "Aún no hay capacitación para esto en el directorio. Visite el centro de empleo.",
      overlap: (x) => `${Math.round(x * 100)}% de habilidades en común`,
      pickJobs: "Elija al menos un trabajo arriba para ver sus caminos.",
      wage: { lower: "Pago inicial", middle: "Pago medio", higher: "Pago más alto" },
      r: {
        serves: (x) => `Atiende el condado de ${x.county}`, serves_only: (x) => `Solo atiende ${x.counties.join(", ")}`,
        county: () => "En qué condado vive", age: (x) => (x.band.hi != null ? `Edades de ${x.band.lo} a ${x.band.hi}` : `Desde ${x.band.lo} años`),
        income: (x) => (x.pct != null ? `Su ingreso es cerca del ${Math.round(x.pct)}% de la línea de pobreza, debajo del límite de ${x.limit}%` : `Ingreso del hogar (límite ${x.limit}% de la línea de pobreza)`),
        income_over: (x) => `El límite de ingreso es ${x.limit}% de la línea de pobreza`, flag: (x) => (x.req === "has_children" ? "Hijos en el hogar" : x.req.replace(/_/g, " ")),
        requires: (x) => `Requiere: ${x.req.replace(/_/g, " ")}`, closed: () => "No acepta solicitudes ahora",
      },
      stepsLines: { apply: (n, s) => `${n}: ${s}`, call211: "Llame al 211 para lo que este directorio no cubre." },
      dataNote: "En esta demostración, los detalles de los programas están en inglés. La versión completa admite más idiomas.",
      about: `<p><b>Esta es una demostración funcional de Navigator Kit</b>, un proyecto de código abierto de Novexa Technologies. Todos los programas, teléfonos y enlaces son ficticios. Los códigos y títulos de ocupaciones son códigos reales de O*NET; sus niveles de habilidad son ilustrativos.</p>
<h3>Las reglas deciden. La IA explica.</h3><p>Quién califica lo deciden reglas escritas y cortas: condado, edad, ingreso comparado con las pautas federales de pobreza de 2026 y los requisitos de cada programa. Las mismas respuestas siempre dan los mismos resultados, y cada resultado muestra sus razones. En la versión completa, una IA conversacional hace las preguntas y explica los resultados en palabras sencillas, pero no puede cambiar las reglas ni inventar programas.</p>
<h3>Privacidad</h3><p>Sin nombre, dirección ni número de Seguro Social. Sus respuestas se quedan en esta pestaña y desaparecen al cerrarla.</p>
<h3>Código abierto</h3><p><a href="https://github.com/nijilpersaud/navigator-kit">github.com/nijilpersaud/navigator-kit</a></p>`,
    },
  };
  const t = (k) => T[lang][k];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const $ = (s) => document.querySelector(s);

  /* ---------- i18n ---------- */
  function applyLang() {
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-t]").forEach((el) => { const v = t(el.dataset.t); if (typeof v === "string") el.textContent = v; });
    document.querySelectorAll("[data-tp]").forEach((el) => { el.placeholder = t(el.dataset.tp); });
    $("#langBtn").textContent = lang === "en" ? "ES" : "EN";
    $("#aboutBody").innerHTML = t("about");
    renderDirectory(); renderPathTab();
  }

  /* ---------- tabs ---------- */
  document.querySelectorAll(".tabbar button").forEach((b) => b.addEventListener("click", () => {
    document.querySelectorAll(".tabbar button").forEach((x) => x.setAttribute("aria-selected", x === b ? "true" : "false"));
    document.querySelectorAll(".tab").forEach((s) => { s.hidden = s.id !== "tab-" + b.dataset.tab; });
    window.scrollTo(0, 0);
  }));
  $("#langBtn").addEventListener("click", () => { lang = lang === "en" ? "es" : "en"; applyLang(); restart(); });
  $("#urgentBtn").addEventListener("click", () => $("#urgentDlg").showModal());

  /* ---------- result rendering (shared) ---------- */
  const reasonText = (r) => T[lang].r[r.k](r);
  function programCard(item) {
    const r = item.record;
    const badges = [`<span class="badge">${item.status === "eligible" ? t("looksQualify") : t("mayQualify")}</span>`];
    if (r.capacity_status === "waitlist") badges.push(`<span class="badge warn">${t("waitlist")}</span>`);
    if (item.stale) badges.push(`<span class="badge warn">${t("stale")}</span>`);
    const conf = item.toConfirm.length ? `<div class="note">${t("toConfirm")}:</div><ul class="why confirm">${item.toConfirm.map((x) => `<li>${esc(reasonText(x))}</li>`).join("")}</ul>` : "";
    return `<article class="card result"><h3>${esc(r.name)}</h3><div class="org">${esc(r.organization)}</div>
      <div>${esc(r.description)}</div><div class="badges">${badges.join("")}</div>
      <ul class="why">${item.met.map((x) => `<li>${esc(reasonText(x))}</li>`).join("")}</ul>${conf}
      <div class="next"><b>${t("nextStep")}:</b> ${esc(r.intake_steps)} · <a href="tel:${esc(r.contact_phone)}">${esc(r.contact_phone)}</a></div>
      <div class="rid">[${esc(r.id)}]</div></article>`;
  }
  function pathwayCard(pw) {
    const o = pw.occ;
    const progs = pw.programs.length ? pw.programs.map(programCard).join("") : `<p class="note">${t("noTraining")}</p>`;
    return `<article class="card"><h3>${esc(o.title)}</h3>
      <div class="badges"><span class="badge">${t("wage")[o.wage_band]}</span>${pw.stepUp ? `<span class="badge">${t("stepUp")}</span>` : ""}<span class="badge warn">${esc(o.typical_entry)}</span></div>
      <div class="meter" aria-hidden="true"><i style="width:${Math.round(pw.overlap * 100)}%"></i></div><div class="note">${t("overlap")(pw.overlap)} · O*NET ${esc(o.soc)}</div>
      <div class="note" style="margin-top:8px"><b>${t("haveSkills")}:</b> ${esc(pw.transferable.join(", ") || "—")}</div>
      <div class="note"><b>${t("buildSkills")}:</b> ${pw.gaps.length ? esc(pw.gaps.join(", ")) : t("noneToBuild")}</div>
      <div class="section-h">${t("trainingNear")}</div>${progs}</article>`;
  }

  /* ---------- chat navigator ---------- */
  let P = {};
  const chat = () => $("#chat"), comp = () => $("#composer");
  function say(html, who = "bot") { const d = document.createElement("div"); d.className = "msg " + who; d.innerHTML = html; chat().appendChild(d); d.scrollIntoView({ behavior: "smooth", block: "end" }); }
  function me(text) { say(esc(text), "me"); }

  function chipsStep(question, options, multi, onDone, allowSkip = false) {
    say(esc(question));
    const sel = new Set();
    comp().innerHTML = `<div class="chips">${options.map((o, i) => `<button class="chip" aria-pressed="false" data-i="${i}">${esc(o.label)}</button>`).join("")}</div>
      <div class="row">${multi ? `<button class="primary" id="go">${t("next")}</button>` : ""}${allowSkip ? `<button class="ghost" id="skip">${t("skipQ")}</button>` : ""}</div>`;
    comp().querySelectorAll(".chip").forEach((b) => b.addEventListener("click", () => {
      const i = +b.dataset.i;
      if (!multi) { me(options[i].label); onDone(options[i].value); return; }
      sel.has(i) ? sel.delete(i) : sel.add(i);
      b.setAttribute("aria-pressed", sel.has(i) ? "true" : "false");
    }));
    const go = comp().querySelector("#go");
    if (go) go.addEventListener("click", () => { if (!sel.size) return; const v = [...sel].map((i) => options[i]); me(v.map((x) => x.label).join(", ")); onDone(v.map((x) => x.value)); });
    const sk = comp().querySelector("#skip");
    if (sk) sk.addEventListener("click", () => { me(t("skipQ")); onDone(null); });
    comp().querySelector(".chip").focus();
  }

  function numberStep(question, ph, min, max, onDone) {
    say(esc(question));
    comp().innerHTML = `<form class="row" id="nf"><input class="field" id="num" type="number" inputmode="numeric" min="${min}" max="${max}" placeholder="${esc(ph)}" aria-label="${esc(question)}"><button class="primary">${t("next")}</button><button type="button" class="ghost" id="skip">${t("skipQ")}</button></form>`;
    const f = $("#nf"), n = $("#num");
    n.focus();
    f.addEventListener("submit", (e) => { e.preventDefault(); const v = parseInt(n.value, 10); if (isNaN(v) || v < min || v > max) { n.focus(); return; } me(String(v)); onDone(v); });
    $("#skip").addEventListener("click", () => { me(t("skipQ")); onDone(null); });
  }

  function jobsStep(onDone) {
    say(esc(t("qJobs")));
    const picked = [];
    comp().innerHTML = `<div class="search"><input id="cj" type="search" autocomplete="off" placeholder="${esc(t("jobSearchPh"))}" aria-label="${esc(t("qJobs"))}"><ul class="suggest" id="cjs" role="listbox"></ul></div><div class="chips" id="cjc"></div><div class="row"><button class="primary" id="go">${t("done")}</button><button class="ghost" id="none">${t("noJobs")}</button></div>`;
    typeahead($("#cj"), $("#cjs"), (o) => { if (!picked.includes(o.soc)) picked.push(o.soc); drawPicked(); });
    function drawPicked() { $("#cjc").innerHTML = picked.map((s) => `<span class="chip" aria-pressed="true">${esc(occTitle(s))}</span>`).join(""); }
    $("#go").addEventListener("click", () => { me(picked.map(occTitle).join(", ") || t("noJobs")); onDone(picked); });
    $("#none").addEventListener("click", () => { me(t("noJobs")); onDone([]); });
    $("#cj").focus();
  }

  const INCOME_MID = [10000, 20000, 32500, 50000, 75000];
  function restart() {
    P = { flags: [], flags_complete: true, language: lang };
    chat().innerHTML = ""; comp().innerHTML = "";
    say(esc(t("hello")));
    const needOpts = Object.entries(t("needs")).map(([value, label]) => ({ value, label }));
    chipsStep(t("qNeeds"), needOpts, true, (needs) => {
      P.needs = needs;
      const cOpts = DATA.counties.map((c) => ({ value: c, label: c })).concat([{ value: "", label: t("other") }]);
      chipsStep(t("qCounty"), cOpts, false, (county) => {
        P.county = county;
        numberStep(t("qAge"), t("agePh"), 14, 110, (age) => {
          P.age = age;
          numberStep(t("qHH"), "1–12", 1, 20, (hh) => {
            P.household_size = hh;
            const iOpts = t("incomes").map((label, i) => ({ value: INCOME_MID[i], label })).concat([{ value: null, label: t("noSay") }]);
            chipsStep(t("qIncome"), iOpts, false, (inc) => {
              P.annual_income = inc;
              const afterKids = () => {
                if (P.needs.includes("training")) jobsStep((jobs) => { P.past_occupations = jobs; finish(); });
                else finish();
              };
              if (P.needs.includes("childcare")) {
                chipsStep(t("qKids"), [{ value: true, label: t("yes") }, { value: false, label: t("no") }], false, (k) => { if (k) P.flags.push("has_children"); afterKids(); });
              } else afterKids();
            });
          });
        });
      });
    });
  }

  function finish() {
    comp().innerHTML = "";
    say(esc(t("thinking")));
    const m = NavRules.match(DATA.directory, P, DATA.fpl, TODAY, 0);
    const pw = P.needs.includes("training") && (P.past_occupations || []).length ? NavRules.pathways(P, DATA.occupations, DATA.directory, DATA.fpl, TODAY, 3) : null;
    let html = `<p>${esc(t("resultsIntro"))}</p>`;
    say(html);
    const out = document.createElement("div");
    const shown = pickPrograms(m, pw);
    out.innerHTML = `<div class="section-h">${t("progH")}</div>${shown.map(programCard).join("")}`
      + m.unmetNeeds.map((n) => `<div class="card note">${esc(t("none")(t("needs")[n] ? t("needs")[n].toLowerCase() : n))}</div>`).join("")
      + (pw ? `<div class="section-h">${t("pathsResH")}</div>${pw.pathways.map(pathwayCard).join("")}` : "")
      + stepsHtml(m, pw)
      + (lang === "es" ? `<p class="note">${esc(t("dataNote"))}</p>` : "");
    chat().appendChild(out);
    comp().innerHTML = `<div class="row"><a class="primary" href="tel:211" style="text-decoration:none">${t("talk")} · 211</a><button class="ghost" id="again">${t("restart")}</button></div>`;
    $("#again").addEventListener("click", restart);
  }

  // Show the best match for each kind of help asked for, then fill up to five.
  // When career pathways are shown, training programs appear there instead.
  function pickPrograms(m, pw) {
    const pool = m.all.filter((x) => !(pw && x.record.category === "training"));
    const out = [];
    for (const need of P.needs) { const hit = pool.find((x) => x.record.category === need && !out.includes(x)); if (hit) out.push(hit); }
    for (const x of pool) { if (out.length >= 5) break; if (!out.includes(x)) out.push(x); }
    return out.slice(0, 5);
  }

  function stepsHtml(m, pw) {
    const steps = [];
    const firstTraining = pw && pw.pathways.find((x) => x.programs.length);
    if (firstTraining) steps.push(firstTraining.programs[0].record);
    for (const item of pickPrograms(m, pw)) {
      if (steps.length >= 3) break;
      if (!steps.some((r) => r.category === item.record.category)) steps.push(item.record);
    }
    const lines = steps.slice(0, 3).map((r) => `<li>${esc(t("stepsLines").apply(r.name, r.intake_steps))} · <a href="tel:${esc(r.contact_phone)}">${esc(r.contact_phone)}</a></li>`);
    if (lines.length < 3) lines.push(`<li>${esc(t("stepsLines").call211)}</li>`);
    return `<div class="card"><h3 style="margin-top:0">${t("stepsH")}</h3><ol class="steps">${lines.join("")}</ol></div>`;
  }

  /* ---------- type-ahead ---------- */
  const occTitle = (soc) => (DATA.occupations.find((o) => o.soc === soc) || {}).title || soc;
  const SYN = { cashier: "41-2031.00", warehouse: "53-7062.00", "call center": "43-4051.00", cna: "31-1131.00", caregiver: "31-1131.00", driver: "53-3032.00", trucker: "53-3032.00", "front desk": "43-6014.00", receptionist: "43-6014.00", "fast food": "35-2014.00", cook: "35-2014.00", "help desk": "15-1232.00", cajero: "41-2031.00", almacén: "53-7062.00", cocinero: "35-2014.00", chofer: "53-3032.00" };
  function typeahead(input, list, onPick) {
    let active = -1, items = [];
    function draw() {
      const q = input.value.trim().toLowerCase();
      if (!q) { list.innerHTML = ""; items = []; return; }
      const syn = Object.entries(SYN).filter(([k]) => k.startsWith(q) || q.startsWith(k)).map(([, s]) => s);
      items = DATA.occupations.filter((o) => o.title.toLowerCase().includes(q) || syn.includes(o.soc)).slice(0, 6);
      active = items.length ? 0 : -1;
      list.innerHTML = items.map((o, i) => `<li role="option" aria-selected="${i === active}" data-i="${i}">${esc(o.title)}</li>`).join("");
      list.querySelectorAll("li").forEach((li) => li.addEventListener("click", () => pick(+li.dataset.i)));
    }
    function pick(i) { const o = items[i]; if (!o) return; onPick(o); input.value = ""; list.innerHTML = ""; input.focus(); }
    input.addEventListener("input", draw);
    input.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown" && items.length) { active = (active + 1) % items.length; e.preventDefault(); }
      else if (e.key === "ArrowUp" && items.length) { active = (active - 1 + items.length) % items.length; e.preventDefault(); }
      else if (e.key === "Enter") { e.preventDefault(); pick(active); return; }
      else return;
      list.querySelectorAll("li").forEach((li, i) => li.setAttribute("aria-selected", i === active));
    });
  }

  /* ---------- pathways tab ---------- */
  const pathJobs = [];
  function renderPathTab() {
    if (!DATA) return;
    $("#jobChips").innerHTML = pathJobs.map((s, i) => `<button class="chip" aria-pressed="true" data-i="${i}" aria-label="Remove ${esc(occTitle(s))}">${esc(occTitle(s))} ✕</button>`).join("");
    $("#jobChips").querySelectorAll(".chip").forEach((b) => b.addEventListener("click", () => { pathJobs.splice(+b.dataset.i, 1); renderPathTab(); }));
    if (!pathJobs.length) { $("#pathResults").innerHTML = `<p class="note">${t("pickJobs")}</p>`; return; }
    const res = NavRules.pathways({ past_occupations: pathJobs, flags_complete: true }, DATA.occupations, DATA.directory, DATA.fpl, TODAY, 4);
    $("#pathResults").innerHTML = res.pathways.map(pathwayCard).join("");
  }

  /* ---------- directory tab ---------- */
  function renderDirectory() {
    if (!DATA) return;
    const q = ($("#dirSearch").value || "").trim().toLowerCase();
    const hits = DATA.directory.filter((r) => !q || [r.name, r.organization, r.description, r.category, r.counties].join(" ").toLowerCase().includes(q));
    $("#dirResults").innerHTML = hits.map((r) => `<article class="card result"><h3>${esc(r.name)}</h3><div class="org">${esc(r.organization)} · ${esc(r.counties.replace(/;/g, ", "))}</div><div>${esc(r.description)}</div><div class="next"><b>${t("nextStep")}:</b> ${esc(r.intake_steps)} · <a href="tel:${esc(r.contact_phone)}">${esc(r.contact_phone)}</a></div><div class="rid">[${esc(r.id)}] · verified ${esc(r.last_verified)}</div></article>`).join("");
  }

  /* ---------- boot ---------- */
  fetch("data.json").then((r) => r.json()).then((d) => {
    DATA = d;
    typeahead($("#jobSearch"), $("#jobSuggest"), (o) => { if (!pathJobs.includes(o.soc)) pathJobs.push(o.soc); renderPathTab(); });
    $("#dirSearch").addEventListener("input", renderDirectory);
    if ((navigator.language || "").toLowerCase().startsWith("es")) lang = "es";
    applyLang(); restart();
  });
})();
