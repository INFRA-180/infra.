// Inspirations (INFRA, 22/12/2026) : le disque des périodes, la platine, le mixage qui se joue, sa façon de sampler.
(function () {
  "use strict";
  const P = window.parent !== window ? window.parent : window, $ = s => document.querySelector(s), NS = "http://www.w3.org/2000/svg", ROUGE = "#e52c31";
  const el = (t, a, txt) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); if (txt != null) e.textContent = txt; return e; };
  const D = JSON.parse($("#donnees").textContent), doux = !matchMedia("(prefers-reduced-motion: reduce)").matches;
  // Un chapitre à la fois, comme Histoire ; la ligne des chapitres est dans le site (src/js/sections-cadre.js)
  const NOMS = [["parcours", "Le parcours"]].concat(D.chapitres.map(c => [c.id, c.nom])), blocs = [...document.querySelectorAll(".chp")];
  const montrer = id => { if (id !== "merci" && !blocs.some(b => b.dataset.ch === id)) id = "parcours"; mix.stop(); blocs.forEach(b => { b.hidden = b.dataset.ch !== id; });
    const i = NOMS.findIndex(n => n[0] === id), bt = (n, t) => n ? '<button type="button"' + (t === "Ensuite" ? ' class="apres"' : "") + ' data-va="' + n[0] + '"><small>' + t + "</small><b>" + n[1] + "</b></button>" : ""; $("#pied").innerHTML = bt(NOMS[i - 1], "Avant") + bt(NOMS[i + 1], "Ensuite"); tracer();
    const f = window.frameElement; if (f) f.style.height = Math.ceil(document.body.getBoundingClientRect().height) + "px"; };
  window.montrerChapitre = montrer;
  const va = (id, vers) => { const y = vers && document.getElementById(vers); if (y) setTimeout(() => (window.scrollIntoViewSite || (z => z.scrollIntoView()))(y), 60); if (window.choisirInspi) return window.choisirInspi(id); if (id === "merci") location.href = "../merci/merci.html"; else { montrer(id); scrollTo(0, 0); } };

  // 1. Le disque : du centre vers le bord, une bande par période ; au milieu, la pochette de ce qui joue
  const disque = $("#disque"), LARGE = 113 / D.chapitres.length; let r = 80;
  const cercle = q => "M200 " + (200 - q) + "A" + q + " " + q + " 0 1 1 199.99 " + (200 - q);
  D.chapitres.forEach(p => { const g = el("g", { class: "z", "data-p": p.id }); g.appendChild(el("path", { class: "bande", d: cercle(r + LARGE / 2), "stroke-width": LARGE })); g.appendChild(el("path", { class: "creux", d: cercle(r + LARGE) })); disque.appendChild(g); r += LARGE; });
  // Pochette : celle du disque, sinon le rond rouge du logo
  const peindre = (z, src) => z.querySelectorAll("img").forEach(i => { if (src) i.src = src; else i.removeAttribute("src"); i.hidden = !src; });
  const pochetteDe = s => s && s.im ? "pochettes/" + s.im + ".webp" : "";
  // Un sillon ou un nom : un morceau de la période (INFRA, 22/12/2026) ; le même encore une fois : le suivant. « Lire » ouvre la page.
  let per = "", survol = ""; const rang = {};
  const allumer = () => { const id = survol || per; document.querySelectorAll("#disque .z").forEach(z => z.classList.toggle("on", z.dataset.p === id)); document.querySelectorAll(".som li").forEach(l => l.classList.toggle("on", l.firstChild.dataset.per === id)); };
  ["pointerover", "focusin"].forEach(t => $(".debut").addEventListener(t, e => { const z = e.target.closest("[data-p],[data-per]"); survol = z ? z.dataset.p || z.dataset.per : ""; allumer(); }));
  $(".debut").addEventListener("pointerleave", () => { survol = ""; allumer(); });
  const jouerPeriode = id => { const c = D.chapitres.find(x => x.id === id), l = c.joue.length ? c.joue : c.titres; rang[id] = id in rang ? (rang[id] + 1) % l.length : 0; const i = rang[id];
    mix.stop(); if (c.joue.length) platine.lancer(c.joue.map(k => platine.SONS.find(s => s.cle === k)), i, true); else { const L = P.InfraLibraryPlayback; if (P.InfraSelekta) P.InfraSelekta.fermer(); if (L) L.playPaths(c.titres.map(x => x[0]), i); }
    per = id; allumer(); if (!c.joue.length) { nommer(id, c.titres[i][1] + ", INFRA"); peindre($("#fond"), "../../" + c.titres[i][3]); $("#fond").classList.add("joue"); } };
  const nommer = (id, quoi) => document.querySelectorAll(".som li").forEach(l => { const s = l.querySelector("small"); if (!s.dataset.fixe) s.dataset.fixe = s.textContent; s.textContent = l.firstChild.dataset.per === id && quoi ? "♪ " + quoi : s.dataset.fixe; });
  disque.addEventListener("click", e => { const z = e.target.closest("[data-p]"); if (z) jouerPeriode(z.dataset.p); });

  // 2. Le mixage : la même boucle, tout au même endroit puis chaque son à sa place. Sons fabriqués par le navigateur.
  const BPM = 92, PAS = 60 / BPM / 4, TOUR = PAS * 32, SONS = [
    { n: "caisse", nom: "Grosse caisse", x: 200, y: 330, r: 34 }, { n: "basse", nom: "Basse", x: 200, y: 262, r: 26 }, { n: "piano", nom: "Piano", x: 92, y: 172, r: 24 },
    { n: "claire", nom: "Caisse claire", x: 200, y: 130, r: 20 }, { n: "synthe", nom: "Synthé", x: 262, y: 194, r: 18, rouge: 1 }, { n: "charley", nom: "Charleston", x: 306, y: 66, r: 11 }];
  const scene = $("#scene");
  scene.appendChild(el("text", { class: "ax", x: 4, y: 14 }, "aigu")); scene.appendChild(el("text", { class: "ax", x: 4, y: 396 }, "grave"));
  SONS.forEach((s, i) => { s.c = scene.appendChild(el("circle", { fill: s.rouge ? ROUGE : "#111" })); s.b = [200 + Math.cos(i * 1.05) * 26, 236 + Math.sin(i * 1.05) * 26, 74]; scene.appendChild(el("text", { class: "nom", x: s.x + (s.n === "piano" ? 0 : s.r + 9), y: s.n === "piano" ? s.y + s.r + 20 : s.y + 5, "text-anchor": s.n === "piano" ? "middle" : "start" }, s.nom)); });
  const DIT = { brouillon: "Tous les sons sont au même endroit. Les graves se marchent dessus, tout devient flou.", propre: "Chaque son a sa place : grave ou aigu, à gauche ou à droite. Ce n’est pas plus fort, mais on entend tout." };
  let mode = "brouillon", A = null;
  const hz = m => 440 * Math.pow(2, (m - 69) / 12), ACC = [[62, 65, 69, 72], [58, 62, 65, 69]], BAS = [38, 34];
  function note(ctx, vers, type, m, t, d, v) { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.value = hz(m); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.006); g.gain.exponentialRampToValueAtTime(0.001, t + d); o.connect(g); g.connect(vers); o.start(t); o.stop(t + d + 0.02); }
  function monter(ctx) {
    const fin = ctx.createGain(); fin.gain.value = 0.62; fin.connect(ctx.destination);
    const sale = ctx.createGain(), net = ctx.createGain(); net.connect(fin);
    // brouillon : tout au centre, bas-médiums gonflés, aigus étouffés, léger écrasement
    const bo = ctx.createBiquadFilter(), et = ctx.createBiquadFilter(), sat = ctx.createWaveShaper(), un = ctx.createGain(), ap = ctx.createGain();
    bo.type = "peaking"; bo.frequency.value = 240; bo.Q.value = 0.6; bo.gain.value = 11; et.type = "lowpass"; et.frequency.value = 1500; sat.curve = Float32Array.from({ length: 513 }, (_, i) => Math.tanh((i / 256 - 1) * 2)); ap.gain.value = 0.36; un.channelCount = 1; un.channelCountMode = "explicit";
    sale.connect(un); un.connect(bo); bo.connect(et); et.connect(sat); sat.connect(ap); ap.connect(fin);
    const V = {}; // une entrée par son : une voie sale, une voie nette (filtre, place)
    const REG = { caisse: [0, 0, 1], basse: [0, 0, 0.8], piano: [300, -0.55, 0.75], claire: [170, 0, 0.9], synthe: [500, 0.25, 0.7], charley: [5000, 0.6, 1] };
    SONS.forEach(s => { const e = ctx.createGain(), [f, p, g] = REG[s.n]; e.connect(sale); let x = e; if (f) { const h = ctx.createBiquadFilter(); h.type = "highpass"; h.frequency.value = f; x.connect(h); x = h; } const k = ctx.createGain(); k.gain.value = g; x.connect(k); x = k; if (p && ctx.createStereoPanner) { const q = ctx.createStereoPanner(); q.pan.value = p; x.connect(q); x = q; } x.connect(net); V[s.n] = e; });
    const regler = (m, t) => { sale.gain.setTargetAtTime(m === "brouillon" ? 1 : 0, t, 0.03); net.gain.setTargetAtTime(m === "propre" ? 1 : 0, t, 0.03); };
    sale.gain.value = mode === "brouillon" ? 1 : 0; net.gain.value = mode === "propre" ? 1 : 0;
    const R = window.RondDilla.interne.frapper, tour = t0 => {
      for (let b = 0; b < 2; b++) { const t = t0 + b * 16 * PAS;
        [0, 7, 10].forEach(p => R(ctx, V.caisse, "caisse", t + p * PAS, 0.9)); [4, 12].forEach(p => R(ctx, V.claire, "claire", t + p * PAS, 0.85)); for (let p = 0; p < 16; p += 2) R(ctx, V.charley, "charley", t + p * PAS, p % 4 ? 0.6 : 0.9);
        [0, 7, 10].forEach(p => note(ctx, V.basse, "triangle", BAS[b], t + p * PAS, 0.42, 0.5)); [0, 3, 6, 8, 11, 14].forEach(p => ACC[b].forEach(m => note(ctx, V.piano, "triangle", m, t + p * PAS, 0.34, 0.12)));
        (b ? [[2, 81], [6, 77], [10, 76]] : [[2, 84], [8, 81], [12, 79]]).forEach(([p, m]) => note(ctx, V.synthe, "sine", m, t + p * PAS, 0.75, 0.16)); } };
    return { regler, tour };
  }
  const mix = {
    dessin: () => { scene.parentNode.classList.toggle("flou", mode === "brouillon"); SONS.forEach(s => { const [x, y, q] = mode === "propre" ? [s.x, s.y, s.r] : s.b; s.c.setAttribute("cx", x); s.c.setAttribute("cy", y); s.c.setAttribute("r", q); s.c.style.cx = x; s.c.style.cy = y; s.c.style.r = q; s.c.style.opacity = mode === "propre" ? 1 : 0.24; });
      document.querySelectorAll("[data-mix]").forEach(b => { const on = b.dataset.mix === mode; b.classList.toggle("on", on); b.setAttribute("aria-pressed", String(on)); }); $("#mixdit").textContent = DIT[mode]; },
    bouton: on => { $("#mixer").classList.toggle("joue", on); $("#mixer span").textContent = on ? "Arrêter" : "Écouter la différence"; },
    play: () => { if (A) return; if (P.InfraSilence) P.InfraSilence(); const ctx = new (window.AudioContext || window.webkitAudioContext)(); ctx.resume(); A = Object.assign(monter(ctx), { ctx, t: ctx.currentTime + 0.08 });
      const semer = () => { const f = window.frameElement; if (document.hidden || (f && !f.offsetParent)) return mix.stop(); while (A.t < ctx.currentTime + 0.4) { A.tour(A.t); A.t += TOUR; } }; semer(); A.f = setInterval(semer, 90); mix.bouton(true); },
    stop: () => { if (!A) return; clearInterval(A.f); A.ctx.close(); A = null; mix.bouton(false); },
    choisir: m => { mode = m; mix.dessin(); if (A) A.regler(m, A.ctx.currentTime); }
  };
  mix.dessin(); window.InspiMix = { monter, TOUR, mode: m => { mode = m; } };
  const barre = P.document.querySelector(".global-transport");
  if (barre && P !== window) new MutationObserver(() => setTimeout(() => { if (A && barre.classList.contains("is-playing")) mix.stop(); }, 400)).observe(barre, { attributes: true, attributeFilter: ["class"] });
  addEventListener("pagehide", mix.stop);

  // 3. Les voix de ses morceaux : un rond par voix, sa taille = le nombre de morceaux. Rangés du plus gros au plus petit.
  function bulles(zoneB, donnees, o) {
    const W = Math.round(zoneB.clientWidth); if (!W || W === zoneB.large) return; zoneB.large = W;
    const tel = W < 700, L = donnees.slice(0, tel ? o.tel : donnees.length), somme = L.reduce((n, x) => n + x[1], 0), k = Math.sqrt(W * W * (tel ? o.hTel : o.h) / (somme * Math.PI)), J = tel ? 4 : 7, pose = [];
    L.forEach(([nom, n, cite]) => { const q = Math.sqrt(n) * k; let m = null; const essai = (x, y) => { if (x < q || x > W - q || y < q || (m && y >= m.y - 0.01) || pose.some(c => Math.hypot(c.x - x, c.y - y) < c.q + q + J - 0.01)) return; m = { x, y }; };
      if (!pose.length) essai(q, q);
      for (const a of pose) { const d = a.q + q + J; for (let g = 0; g < 72; g++) essai(a.x + Math.cos(g / 36 * Math.PI) * d, a.y + Math.sin(g / 36 * Math.PI) * d); const h = d * d - (a.y - q) * (a.y - q); if (h > 0) { essai(a.x + Math.sqrt(h) + 0.02, q); essai(a.x - Math.sqrt(h) - 0.02, q); } }
      if (m) pose.push({ x: m.x, y: m.y, q, nom, n, cite }); });
    const H = Math.ceil(Math.max(...pose.map(c => c.y + c.q))) + 2, s = el("svg", { viewBox: "0 0 " + W + " " + H, role: "img", "aria-label": o.quoi + pose.map(c => c.nom + " " + c.n).join(", ") });
    pose.forEach(c => { s.appendChild(el("circle", { cx: c.x, cy: c.y, r: c.q, fill: c.cite ? ROUGE : "#111" })); const mots = c.nom.split("|"), lg = Math.max(...mots.map(x => x.length)), t = Math.max(tel ? 12 : 13, Math.min(c.q * 0.46, c.q * 1.72 / (lg * 0.56)));
      const avec = c.q > (tel ? 33 : 44), h = (mots.length + (avec ? 0.85 : 0)) * t; mots.forEach((x, i) => s.appendChild(el("text", { x: c.x, y: c.y - h / 2 + t * (i + 0.84), "font-size": t }, x))); if (avec) s.appendChild(el("text", { class: "n", x: c.x, y: c.y - h / 2 + t * mots.length + Math.max(13, t * 0.55) + 2, "font-size": Math.max(13, t * 0.55) }, c.n)); });
    zoneB.replaceChildren(s);
  }
  function tracer() { bulles($("#bulvoix"), D.voix, { tel: 14, h: 0.26, hTel: 0.95, quoi: "Nombre de morceaux par voix : " }); }
  new ResizeObserver(tracer).observe($("main"));

  // 4. Combien de mesures il laisse : 32 mesures font le tour ; plus le morceau de disque est long, moins il se répète
  const mes = $("#mesures"), LIT = { 4: "Quatre mesures, et ça repart. La boucle classique.", 8: "Huit mesures : l’accord a le temps de changer.", 16: "Seize mesures : on entend une vraie phrase, pas un bout.", 32: "Trente-deux mesures : le disque joue presque en entier. Il respire." };
  function mesures(n) {
    mes.replaceChildren(); const N = 32 / n, arc = (a, b, q) => { const p = x => [200 + Math.sin(x * 2 * Math.PI) * q, 200 - Math.cos(x * 2 * Math.PI) * q].map(v => v.toFixed(2)).join(" "); return "M" + p(a) + "A" + q + " " + q + " 0 " + (b - a > 0.5 ? 1 : 0) + " 1 " + p(b); };
    for (let i = 0; i < 32; i++) mes.appendChild(el("path", { d: arc(i / 32 + 0.004, (i + 1) / 32 - 0.004, 186), stroke: "#111", "stroke-opacity": 0.25, "stroke-width": 2, fill: "none" }));
    for (let i = 0; i < N; i++) mes.appendChild(el("path", { d: arc(i / N + 0.008, (i + 1) / N - 0.008, 154), stroke: i ? "#111" : ROUGE, "stroke-opacity": i ? 0.2 : 1, "stroke-width": 34, fill: "none" }));
    mes.appendChild(el("text", { x: 200, y: 222, "font-size": 108 }, n)); mes.appendChild(el("text", { class: "u", x: 200, y: 256, "font-size": 20 }, "mesures"));
    document.querySelectorAll("[data-mes]").forEach(b => { const on = +b.dataset.mes === n; b.classList.toggle("on", on); b.setAttribute("aria-pressed", String(on)); }); $("#mesdit").textContent = LIT[n];
  }
  mesures(16);

  // 5. La platine (INFRA, 22/12/2026 : « on est des DJ, fais-moi un truc propre ») : un disque qui tourne, des bacs, un seul ouvert.
  const bacDe = cle => { const b = cle && document.querySelector('.bac [data-son="' + cle + '"]'); return b ? b.closest(".bac").dataset.b : ""; };
  const ouvrir = n => { document.querySelectorAll(".bac").forEach(x => { x.hidden = x.dataset.b !== String(n); }); document.querySelectorAll("[data-bac]").forEach(x => { const on = x.dataset.bac === String(n); x.classList.toggle("on", on); x.setAttribute("aria-pressed", String(on)); }); };
  const lisible = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  let avant = "";
  const poser = d => { const s = platine.SONS.find(x => x.cle === d.cle), m = s || platine.SEL[0], n = bacDe(m.cle);
    $(".platine").classList.toggle("joue", !!d.joue); $("#djplay").classList.toggle("joue", !!d.joue);
    peindre($(".plateau"), pochetteDe(m)); $(".pochette b").textContent = m.im ? "" : m.t; $("#fond").classList.toggle("joue", !!d.joue); peindre($("#fond"), d.cle ? pochetteDe(s) : "");
    $("#titre").textContent = m.t; $("#artiste").textContent = m.a; $("#bacnom").textContent = n ? document.querySelector('[data-bac="' + n + '"]').textContent : "";
    if (d.cle && d.cle !== avant && n) ouvrir(n); avant = d.cle;
    const c = D.chapitres.find(x => x.id === per); if (d.cle && !(c && c.joue.includes(d.cle))) per = ""; if (d.cle || (c && c.joue.length)) nommer(d.cle && per, s ? s.t + ", " + s.a.split(",")[0] : ""); if (!d.cle && c && c.joue.length) per = ""; allumer(); avancer(); };
  const avancer = () => { const L = P.InfraSelekta, b = L && L.barre(), v = L && L.suivant && L.suivant(); $("#avance").style.width = (b && b.dur ? Math.min(100, b.time / b.dur * 100) : 0) + "%"; $("#ensuite").innerHTML = v ? "Ensuite : <b>" + lisible(v.t) + "</b>" : ""; };
  let platine = null;
  const pret = window.SelektaPage({ ou: "inspirations/parcours", avant: mix.stop, etat: d => { if (platine) poser(d); } }); platine = pret;
  ouvrir(0); poser({ cle: "", joue: false }); montrer("parcours");
  setInterval(() => { const f = window.frameElement; if (!document.hidden && (!f || f.offsetParent)) avancer(); }, 500);
  const dj = () => { const L = P.InfraSelekta; if (L && L.barre()) L.basculer(); else platine.lancer(platine.SEL, 0, true); };
  document.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.id === "plateau" || b.id === "djplay") return dj();
    if (b.dataset.dj) { const L = P.InfraSelekta; return L && L.barre() ? L.aller(+b.dataset.dj) : dj(); }
    if (b.id === "melange") { const l = platine.SEL.slice(); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return platine.lancer(l, 0, true); }
    if (b.dataset.bac) { ouvrir(b.dataset.bac); const p = document.querySelector(".bac:not([hidden]) [data-son]"); if (!p.classList.contains("la") || !p.classList.contains("joue")) p.click(); return; }
    if (b.dataset.per) return jouerPeriode(b.dataset.per);
    if (b.id === "mixer") return A ? mix.stop() : mix.play();
    if (b.dataset.mix) return mix.choisir(b.dataset.mix);
    if (b.dataset.mes) return mesures(+b.dataset.mes);
    if (b.dataset.titre) { mix.stop(); const L = P.InfraLibraryPlayback; if (P.InfraSelekta) P.InfraSelekta.fermer(); if (L) L.playPaths([b.dataset.titre], 0); return; }
    if (b.dataset.va) va(b.dataset.va, b.dataset.vers);
  });
})();
