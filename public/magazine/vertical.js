"use strict";
/* Une page de papier glacé. Le doigt la prend par le bord ; elle se plie là où elle doit, on voit son dos briller, et l'ombre tombe sur la page d'après.
   Le pli est la droite à égale distance du coin C et de l'endroit F où on l'a tiré ; le bord gauche reste cousu. */
function livre(hote, R) {
  const fait = c => { const d = document.createElement("div"); d.className = c; d.hidden = true; d.setAttribute("aria-hidden", "true"); hote.append(d); return d; }, om = fait("pli-ombre"), oh = fait("pli-ombre haut"), dos = fait("pli-dos"); dos.innerHTML = "<i></i><b></b>";
  const [im, lu] = dos.children; let P = null, raf = 0;
  const couper = (poly, mx, my, nx, ny, s) => { const o = []; poly.forEach((p, i) => { const q = poly[(i + 1) % poly.length], a = s * ((p[0] - mx) * nx + (p[1] - my) * ny), b = s * ((q[0] - mx) * nx + (q[1] - my) * ny); if (a <= 0) o.push(p); if (a < 0 != b < 0) { const t = a / (a - b); o.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); } }); return o; };
  const forme = p => p.length > 2 ? `polygon(${p.map(q => q[0].toFixed(1) + "px " + q[1].toFixed(1) + "px").join(",")})` : "polygon(0 0,0 0,0 0)";
  function poser() {
    const { W, H, k, a } = P, cx = W, cy = a * H; let fx = W - 2 * W * k, fy = cy + P.dy;
    // la reliure ne se déchire pas : F reste à portée des deux bouts du bord cousu
    for (let t = 0; t < 2; t++) for (const y of [0, H]) { const r = Math.hypot(W, cy - y), d = Math.hypot(fx, fy - y); if (d > r) { fx *= r / d; fy = y + (fy - y) * r / d; } }
    let nx = cx - fx, ny = cy - fy; const L = Math.hypot(nx, ny); if (L < 1) { P.dessus.style.clipPath = ""; om.hidden = oh.hidden = dos.hidden = true; return; } nx /= L; ny /= L;
    const mx = (cx + fx) / 2, my = (cy + fy) / 2, page = [[0, 0], [W, 0], [W, H], [0, H]], m = mx * nx + my * ny, an = Math.atan2(ny, nx), larg = L / 2;
    P.dessus.style.clipPath = P.dessus.style.webkitClipPath = forme(couper(page, mx, my, nx, ny, 1)); om.hidden = oh.hidden = dos.hidden = false;
    dos.style.transform = `matrix(${1 - 2 * nx * nx},${-2 * nx * ny},${-2 * nx * ny},${1 - 2 * ny * ny},${2 * m * nx},${2 * m * ny})`; dos.style.clipPath = dos.style.webkitClipPath = forme(couper(page, mx, my, nx, ny, -1));
    const long = 2 * (W + H), la = (e, x, r, w) => { e.style.width = w + "px"; e.style.height = long + "px"; e.style.top = -long / 2 + "px"; e.style.transform = `translate(${x[0]}px,${x[1]}px) rotate(${r}rad)`; };
    la(lu, [mx, my], an, Math.max(larg * 1.5, 80)); la(om, [mx, my], an, Math.min(150, 30 + larg * .8)); la(oh, [mx - nx * larg, my - ny * larg], an + Math.PI, Math.min(70, larg * .7));
    om.style.opacity = Math.min(1, (1 - k) * 2.2); oh.style.opacity = Math.min(1, larg / 60) * Math.min(1, (1 - k) * 2.5);
  }
  function prendre(de, vers, a) {
    finir(); const b = Math.min(de, vers), h = Math.max(de, vers), d = R[b], u = R[h]; d.hidden = u.hidden = false; d.style.zIndex = 3; u.style.zIndex = 1; P = { de, vers, dessus: d, dessous: u, W: hote.clientWidth, H: hote.clientHeight, k: vers > de ? 0 : 1, a, dy: 0 };
    const p = d.querySelector(".p"), g = [...d.querySelectorAll("img")].find(i => i.offsetWidth > P.W * .6), f = [d, p, d.querySelector(".lv-p")].filter(Boolean).map(e => getComputedStyle(e).backgroundColor).filter(c => !/, 0\)|transparent/.test(c)).pop() || "#0a0000";
    dos.style.backgroundColor = f; im.style.backgroundImage = g ? `url("${g.currentSrc || g.src}")` : "none"; poser();
  }
  function bouger(k, dy) { P.k = Math.max(0, Math.min(1, k)); P.dy = dy; poser(); }
  function finir() { cancelAnimationFrame(raf); if (!P) return; const p = P; P = null; [p.dessus, p.dessous].forEach(s => { s.style.zIndex = s.style.clipPath = s.style.webkitClipPath = ""; }); om.hidden = oh.hidden = dos.hidden = true; const f = p.fin; if (f) f(); }
  // finir le geste : la page part ou revient, en gardant l'élan
  function lancer(ok, ms, fin) {
    P.fin = fin; const p = P, k0 = p.k, k1 = (p.vers > p.de) == ok ? 1 : 0, d0 = p.dy, s = p.a > .5 ? -1 : 1, t0 = performance.now(), auto = d0 == 0; if (!DOUX || k0 == k1) return finir();
    (function pas() { if (P != p) return; const t = Math.min(1, (performance.now() - t0) / ms), e = auto && (k0 == 0 || k0 == 1) ? t < .5 ? 4 * t * t * t : 1 - Math.pow(2 - 2 * t, 3) / 2 : 1 - Math.pow(1 - t, 3), k = k0 + (k1 - k0) * e; bouger(k, auto ? s * Math.sin(Math.PI * k) * p.H * .14 : d0 * (1 - e)); if (t < 1) raf = requestAnimationFrame(pas); else finir(); })();
  }
  return { prendre, bouger, lancer, finir, tourner(de, vers, fin) { prendre(de, vers, 1); lancer(true, 820, fin); }, retirer() { finir(); [om, oh, dos].forEach(e => e.remove()); }, get pli() { return P; } };
}
// tirer une page au doigt ; le même geste partout
function doigt(zone, quel, C) {
  let g = null, avale = false; zone.addEventListener("click", e => { if (avale) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
  zone.addEventListener("pointerdown", e => { if (!quel() || e.button || !e.isPrimary) return; g = null; if (!C.libre(e)) return; g = { x: e.clientX, y: e.clientY, id: e.pointerId, h: [] }; });
  addEventListener("pointermove", e => {
    if (!g || e.pointerId != g.id) return; const l = quel(); if (!l) { g = null; return; } const dx = g.x - e.clientX, dy = e.clientY - g.y;
    if (!g.on) { if (Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx)) { g = null; return; } if (Math.abs(dx) < 9 || Math.abs(dx) < Math.abs(dy) * 1.2) return; const s = Math.sign(dx), de = C.de(), n = C.vers(s); if (n == de) { g = null; return; } g.on = 1; g.s = s; g.n = n; g.x0 = e.clientX; g.y0 = e.clientY; const r = zone.getBoundingClientRect(); g.W = r.width; g.g = r.left; C.avant(n); l.prendre(de, n, Math.max(0, Math.min(1, (g.y - r.top) / r.height)) > .42 ? 1 : 0); }
    g.h.push([performance.now(), e.clientX]); if (g.h.length > 6) g.h.shift(); const x = e.clientX - g.g, x0 = g.x0 - g.g, W = g.W;
    // en avant, le bord de la page rejoint le doigt ; en arrière, la page revient sous lui
    g.t = g.s > 0 ? Math.max(0, x0 - x) * Math.max(1, Math.min(2.4, W / Math.max(60, x0))) / (2 * W) : Math.max(0, x - x0) / Math.max(120, W - x0); l.bouger(g.s > 0 ? g.t : 1 - g.t, (e.clientY - g.y0) * .7 + (l.pli.a ? -1 : 1) * Math.min(46, g.t * 260));
  });
  const lacher = e => { if (!g || e.pointerId != g.id) return; const o = g, l = quel(); g = null; if (!o.on || !l || !l.pli) return; avale = true; setTimeout(() => avale = false, 80); const a = o.h[0], b = o.h.at(-1), v = a && b[0] > a[0] ? o.s * (a[1] - b[1]) / (b[0] - a[0]) : 0, ok = e.type != "pointercancel" && (v > .3 || (o.t > (o.s > 0 ? .2 : .32) && v > -.15)); if (ok) C.tourne(o.n); l.lancer(ok, ok ? 520 : 340, () => C.fin(ok)); };
  addEventListener("pointerup", lacher); addEventListener("pointercancel", lacher);
}
/* L'iPhone, debout : une page à la fois, sur toute la largeur, la photo d'abord ; le texte descend sous le pouce. On glisse de côté, la page se tourne par sa tranche, comme un magazine.
   Les pages sont les mêmes que sur le Mac : elles sont seulement posées ici l'une sous l'autre (INFRA, 24/12/2026 : « il faut que la version iPhone, elle soit parfaite »). */
const VERT = (() => {
  const debout = matchMedia("(orientation:portrait) and (max-width:600px)"); let on = false, S = [], D = [], g = null, LV = null;
  const photo = i => T[i] && /^<img class="pl"/.test(T[i].h) && !/class="(mg|mon|apr)[ "]/.test(T[i].h) || i == 2 || i == 2 * PG.inspi;
  function batir() {
    S = Array.from({ length: N + 1 }, (_, v) => {
      const s = document.createElement("section"), d = document.createElement("div"); s.className = "vs"; d.className = "vd"; s.dataset.v = v; s.hidden = true; s.append(d);
      const a = PP[2 * v - 1], b = PP[2 * v]; [a, b].forEach(p => p && d.append(p));
      // la photo passe devant quand le texte vient avant elle
      if (a && b && photo(2 * v) && !photo(2 * v - 1) && !/^<div class="mg[^>]*><figure/.test(T[2 * v - 1].h)) s.classList.add("inv");
      if (v == 0) s.classList.add("couv"); else if (v == N) s.classList.add("fin"); else if (v == 1) s.classList.add("disc"); else if (v == PG.liens) s.classList.add("carte"); else if (a && /^<h2>/.test(T[2 * v - 1].h)) s.classList.add("ouvre"); else if (v == PG.monde) s.classList.add("monde");
      if (v == PG.merci) s.classList.add("rouge"); if (v == PG.inspi) s.classList.add("long");
      // un album : la page entière prend la couleur de sa pochette ; une page qui commence par une image monte jusqu'en haut de l'écran
      const pre = a && s.classList.contains("inv") || !a ? b : photo(2 * v) && !photo(2 * v - 1) ? b : a, h = pre ? T[+pre.dataset.i].h : "", im = [a, b].map(p => p && (T[+p.dataset.i].h.match(/^<img class="pl" src="(covers\/[^"]+)"/) || [])[1]).find(Boolean);
      if (im && v > 1) { s.classList.add("album"); s.style.setProperty("--im", `url(${im})`); } else if (/^<img class="pl"|^<div class="[^"]*">\s*<(figure|img)|naf-ht|in-coin|in-bande|in-rang|in-grille|naf-poc|quatre|mur9|^<div class="mur/.test(h)) s.classList.add("haute");
      return s; });
    D = S.map(s => s.firstChild); obj.append(...S); LV = livre(obj, S);
  }
  function defaireTout() { PP.forEach((p, i) => L[i >> 1].append(p)); S.forEach(s => s.remove()); LV.retirer(); LV = null; S = []; }
  // l'iPhone qu'on tourne : Safari annonce la taille avant de changer de sens, on remet donc en page une fois le sens connu
  { let t = 0; const refaire = () => { clearTimeout(t); t = setTimeout(() => dispatchEvent(new Event("resize")), 60); }; debout.addEventListener("change", refaire); matchMedia("(orientation:portrait)").addEventListener("change", refaire); }
  function regler() { if (debout.matches == on) return; on = !on; B.classList.toggle("vt", on); PP.forEach(p => { p._o = null; }); if (on) { batir(); PP.forEach(p => { p.inert = false; p.style.pointerEvents = ""; p.querySelectorAll(".mg .tx,.mg h2").forEach(x => { x.style.zoom = ""; }); }); } else { defaireTout(); L.forEach(f => f._x = f._v = ""); } }

  // tourner la page du magazine
  function ouvrir(n) { finir(); autour(n); D[n].scrollTop = 0; }
  function finir() { if (LV) LV.finir(); }
  function aller(n) { n = Math.max(0, Math.min(N, n)); g = null; if (n == cur) return LV && LV.pli ? 0 : ranger(); ouvrir(n); const de = cur; cur = n; fermerLoupe(); etat(); LV.tourner(de, n, ranger); }
  function ranger() {
    if (LV.pli) return; autour(cur); S.forEach((s, v) => { const la = v == cur; if (s.hidden == la) s.hidden = !la; });
    for (let i = 0; i < 2 * N; i++) if (i < 2 * cur - 7 || i > 2 * cur + 6) viderP(i);
  }

  // le doigt : vers le bas on lit, de côté on tire la page
  doigt(sc, () => on && LV, { libre: e => !(cur == PG.liens && reseau.bas(e)), de: () => cur, vers: s => cible(s), avant: n => { fermerLoupe(); ouvrir(n); }, tourne: n => { cur = n; fermerLoupe(); etat(); }, fin: () => ranger() });

  // choisir un mot, un crédit, un bac : la page descend jusqu'à lui
  document.addEventListener("click", e => { if (!on) return; const b = e.target.closest && e.target.closest('.vs .duo.g [data-k^="m:"],.vs .sk-noms button'); if (!b) return; const s = D[cur], p = PP[2 * cur]; setTimeout(() => s.scrollTo({ top: p.offsetTop - 6, behavior: DOUX ? "smooth" : "auto" }), 60); }, true);
  // un toucher ne tourne la page que sur la couverture et sur une ouverture ; ailleurs on lit tranquille
  function toucher() { if (cur == 0) return aller(1); const b = q(".entrer", S[cur]); if (b) b.click(); }
  // l'album et les cassettes tournent pareil : chaque groupe de pages devient un seul écran qui défile
  function feuillets(o, groupes) { const P = [...o.querySelectorAll(".f>.p")], R = groupes.map(g => { if (!Array.isArray(g)) return g; const s = document.createElement("section"), d = document.createElement("div"); s.className = "vs"; d.className = "vd"; s.append(d); g.forEach(i => d.append(P[i])); return s; }); o.append(...R); R.livre = livre(o, R); R.n = 0; R.forEach((s, i) => { s.hidden = !!i; s.inert = !!i; }); return R; }
  function poserFeuillets(R, n) { const de = R.n, fin = () => R.forEach((s, i) => { s.hidden = i != R.n; s.inert = i != R.n; }); if (de == n) return R.livre.pli ? 0 : fin(); R.livre.finir(); R.n = n; R.livre.tourner(de, n, fin); }
  // R : lit les écrans du moment ; tourne(n) : la page a été tournée au doigt
  function tirer(zone, R, tourne, libre) { doigt(zone, () => { const r = R(); return r && r.livre; }, { libre: e => !e.target.closest("input,.sauts,.tris,.bande") && (!libre || libre(e)), de: () => R().n, vers: s => Math.max(0, Math.min(R().length - 1, R().n + s)), avant: () => R().livre.finir(), tourne: n => { R().n = n; if (n) tourne(n); }, fin: () => { const r = R(); if (!r) return; r.forEach((s, i) => { s.hidden = i != r.n; s.inert = i != r.n; }); if (!r.n) tourne(0); } }); }
  // l'image de l'écran qu'on quitte, à la même hauteur de lecture
  function copie(s) { const c = s.cloneNode(true), a = s.querySelectorAll("canvas"); c.querySelectorAll("canvas").forEach((x, i) => { const im = new Image; try { im.src = a[i].toDataURL("image/webp", .8); im.className = x.className; im.style.cssText = x.style.cssText + ";position:absolute;inset:0;width:100%;height:100%"; x.replaceWith(im); } catch (_e) { /* image d'ailleurs */ } }); c.style.cssText = ""; c.hidden = false; c.classList.remove("doux"); c._haut = s.firstChild.scrollTop; return c; }
  return { tirer, feuillets, poserFeuillets, copie, regler, aller, ranger, toucher, haut: () => D[cur] && D[cur].scrollTo({ top: 0, behavior: "smooth" }), get on() { return on; }, get page() { return S[cur]; } };
})();
// le sommaire du téléphone : le nom de la page, en bas ; on le touche, tout le magazine est là
(() => {
  const b = document.createElement("button"), s = document.createElement("section"); b.className = "lieu"; b.setAttribute("aria-label", "Le sommaire"); b.setAttribute("aria-expanded", "false"); s.className = "somt"; s.hidden = true; s.tabIndex = -1; s.setAttribute("aria-label", "Le sommaire"); q(".mbar .cote-d").prepend(b); document.body.append(s);
  const noms = () => qa(".mbar .chap button").map(x => ({ t: x.textContent, ici: x.classList.contains("ici"), x })); let ouvert = false;
  const dire = () => { const n = noms().find(x => x.ici), t = n && cur ? n.t : "Sommaire"; if (b.textContent != t) b.textContent = t; };
  function mettre(o) { if (o == ouvert) return; ouvert = o; b.setAttribute("aria-expanded", o); if (o) { const l = noms(); s.innerHTML = `<ol>${l.map((n, i) => `<li><button data-n="${i}"${n.ici ? ' class="ici" aria-current="true"' : ""}>${esc(n.t)}</button></li>`).join("")}</ol><button class="sortie" aria-label="Fermer"><i>×</i></button>`; s.hidden = false; void s.offsetWidth; s.classList.add("on"); s.focus({ preventScroll: true }); } else { s.classList.remove("on"); setTimeout(() => { if (!ouvert) s.hidden = true; }, DOUX ? 300 : 0); } }
  b.addEventListener("click", e => { e.stopPropagation(); mettre(true); });
  s.addEventListener("click", e => { e.stopPropagation(); const x = e.target.closest("button[data-n]"); mettre(false); if (x) noms()[+x.dataset.n].x.click(); });
  addEventListener("keydown", e => { if (ouvert && e.key == "Escape") { e.stopImmediatePropagation(); mettre(false); } }, true);
  setInterval(dire, 300); dire();
})();
