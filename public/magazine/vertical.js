"use strict";
/* L'iPhone, debout : une page à la fois, sur toute la largeur, la photo d'abord ; le texte descend sous le pouce. On glisse de côté, la page se tourne par sa tranche, comme un magazine.
   Les pages sont les mêmes que sur le Mac : elles sont seulement posées ici l'une sous l'autre (INFRA, 24/12/2026 : « il faut que la version iPhone, elle soit parfaite »). */
const VERT = (() => {
  const debout = matchMedia("(orientation:portrait) and (max-width:600px)"); let on = false, S = [], D = [], P = null, g = null, fin = 0;
  const photo = i => T[i] && /^<img class="pl"/.test(T[i].h) && !/class="(mg|mon|apr)[ "]/.test(T[i].h) || i == 2 || i == 2 * PG.inspi;
  function batir() {
    S = Array.from({ length: N + 1 }, (_, v) => {
      const s = document.createElement("section"), d = document.createElement("div"); s.className = "vs"; d.className = "vd"; s.dataset.v = v; s.hidden = true; s.append(d);
      const a = PP[2 * v - 1], b = PP[2 * v]; [a, b].forEach(p => p && d.append(p));
      // la photo passe devant quand le texte vient avant elle
      if (a && b && photo(2 * v) && !photo(2 * v - 1) && !/^<div class="mg[^>]*><figure/.test(T[2 * v - 1].h)) s.classList.add("inv");
      if (v == 0) s.classList.add("couv"); else if (v == N) s.classList.add("fin"); else if (v == 1) s.classList.add("disc"); else if (v == PG.liens) s.classList.add("carte"); else if (a && /^<h2>/.test(T[2 * v - 1].h)) s.classList.add("ouvre"); else if (v == PG.monde) s.classList.add("monde");
      if (v == PG.merci) s.classList.add("rouge");
      return s; });
    D = S.map(s => s.firstChild); obj.append(...S);
  }
  function defaireTout() { PP.forEach((p, i) => L[i >> 1].append(p)); S.forEach(s => s.remove()); S = []; }
  function regler() { if (debout.matches == on) return; on = !on; B.classList.toggle("vt", on); PP.forEach(p => { p._o = null; }); if (on) { P = null; batir(); PP.forEach(p => { p.inert = false; p.style.pointerEvents = ""; p.querySelectorAll(".mg .tx,.mg h2").forEach(x => { x.style.zoom = ""; }); }); } else { defaireTout(); L.forEach(f => f._x = f._v = ""); } }

  // k : la feuille du dessus, 0 à plat, 1 tournée ; dessous, l'autre page sort de l'ombre
  const plier = (k, doux) => { const h = S[P.bas], b = S[P.haut]; [h, b].forEach(s => s.classList.toggle("doux", !!doux)); h.style.transform = `rotateY(${-96 * k}deg)`; h.style.setProperty("--o", .3 * k); b.style.setProperty("--o", .72 * (1 - k)); };
  function ouvrir(n) { finir(); const de = cur; autour(n); D[n].scrollTop = 0; P = { de, vers: n, bas: Math.min(de, n), haut: Math.max(de, n), k: n > de ? 0 : 1 }; const h = S[P.bas], b = S[P.haut]; h.style.zIndex = 2; b.style.zIndex = 1; plier(P.k); h.hidden = b.hidden = false; void h.offsetWidth; }
  function finir() { clearTimeout(fin); fin = 0; if (P) { P = null; ranger(); } }
  function clore(ok, ms = 560) { const p = P; if (!p) return; const k = ok ? 1 - p.k : p.k; obj.style.setProperty("--dur", ms + "ms"); plier(k, DOUX); if (ok) { cur = p.vers; fermerLoupe(); etat(); } fin = setTimeout(finir, DOUX ? ms + 40 : 0); }
  function aller(n) { n = Math.max(0, Math.min(N, n)); g = null; if (n == cur) return P ? 0 : ranger(); ouvrir(n); clore(true, 620); }
  function ranger() {
    if (P) return; autour(cur); S.forEach((s, v) => { const la = v == cur; if (s.hidden == la) s.hidden = !la; if (s.style.transform) s.style.transform = ""; if (s.style.zIndex) s.style.zIndex = ""; s.style.removeProperty("--o"); s.classList.remove("doux"); });
    for (let i = 0; i < 2 * N; i++) if (i < 2 * cur - 7 || i > 2 * cur + 6) viderP(i);
  }

  // le doigt : vers le bas on lit, de côté la page suit
  sc.addEventListener("pointerdown", e => { if (!on || e.button || !e.isPrimary && !g) return; avale = false; if (cur == PG.liens && reseau.bas(e)) { g = null; return; } g = { x: e.clientX, y: e.clientY, id: e.pointerId, t: performance.now(), h: [] }; });
  addEventListener("pointermove", e => {
    if (!on || !g || e.pointerId != g.id) return; const dx = g.x - e.clientX, dy = g.y - e.clientY;
    if (!g.on) { if (Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx)) { g = null; return; } if (Math.abs(dx) < 10 || Math.abs(dx) < Math.abs(dy) * 1.2) return; const s = Math.sign(dx); finir(); const n = cible(s); if (n == cur) { g = null; return; } g.on = 1; g.s = s; g.x0 = e.clientX; fermerLoupe(); ouvrir(n); }
    g.h.push([performance.now(), e.clientX]); if (g.h.length > 6) g.h.shift();
    const t = Math.max(0, Math.min(1, g.s * (g.x0 - e.clientX) / (innerWidth * .92))); g.d = t; plier(P.k ? 1 - t : t);
  });
  const lacher = e => { if (!on || !g || e.pointerId != g.id) return; const o = g; g = null; if (!o.on) return; avale = true; setTimeout(() => avale = false, 60); const a = o.h[0], b = o.h.at(-1), v = a && b[0] > a[0] ? o.s * (a[1] - b[1]) / (b[0] - a[0]) : 0, ok = e.type != "pointercancel" && (v > .35 || (o.d > .36 && v > -.2)); clore(ok, 240 + 260 * (ok ? 1 - o.d : o.d)); };
  addEventListener("pointerup", lacher); addEventListener("pointercancel", lacher);

  // choisir un mot, un crédit, un bac : la page descend jusqu'à lui
  document.addEventListener("click", e => { if (!on) return; const b = e.target.closest && e.target.closest('.vs .duo.g [data-k^="m:"],.vs .sk-noms button'); if (!b) return; const s = D[cur], p = PP[2 * cur]; setTimeout(() => s.scrollTo({ top: p.offsetTop - 6, behavior: DOUX ? "smooth" : "auto" }), 60); }, true);
  // un toucher ne tourne la page que sur la couverture et sur une ouverture ; ailleurs on lit tranquille
  function toucher() { if (cur == 0) return aller(1); const b = q(".entrer", S[cur]); if (b) b.click(); }
  // l'album et les cassettes tournent pareil : chaque groupe de pages devient un seul écran qui défile
  function feuillets(o, groupes) { const P = [...o.querySelectorAll(".f>.p")], R = groupes.map(g => { if (!Array.isArray(g)) return g; const s = document.createElement("section"), d = document.createElement("div"); s.className = "vs"; d.className = "vd"; s.append(d); g.forEach(i => d.append(P[i])); return s; }); o.append(...R); return R; }
  function poserFeuillets(R, n) {
    R.forEach((s, i) => { s.hidden = false; s.style.zIndex = R.length - i; }); void R[0].offsetWidth;
    R.forEach((s, i) => { s.classList.add("doux"); s.style.transform = i < n ? "rotateY(-96deg)" : ""; s.style.setProperty("--o", i > n ? .7 : i < n ? .3 : 0); s.inert = i != n; });
    clearTimeout(R.fin); R.fin = setTimeout(() => R.forEach((s, i) => { s.hidden = i != n; }), DOUX ? 640 : 0);
  }
  // l'image de l'écran qu'on quitte, à la même hauteur de lecture
  function copie(s) { const c = s.cloneNode(true), a = s.querySelectorAll("canvas"); c.querySelectorAll("canvas").forEach((x, i) => { const im = new Image; try { im.src = a[i].toDataURL("image/webp", .8); im.className = x.className; im.style.cssText = x.style.cssText + ";position:absolute;inset:0;width:100%;height:100%"; x.replaceWith(im); } catch (_e) { /* image d'ailleurs */ } }); c.style.cssText = ""; c.hidden = false; c.classList.remove("doux"); c._haut = s.firstChild.scrollTop; return c; }
  return { feuillets, poserFeuillets, copie, regler, aller, ranger, toucher, haut: () => D[cur] && D[cur].scrollTo({ top: 0, behavior: "smooth" }), get on() { return on; }, get page() { return S[cur]; } };
})();
