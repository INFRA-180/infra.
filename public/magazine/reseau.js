/* La carte des liens. Tout est un point ; on touche un nom, ses liens viennent se ranger autour de lui, chacun avec sa phrase. */
/* global RESEAU_D, VERT, B, q, qa, DOUX, haut, cur, PG, jouerTitre, ALBUMS, entrer, K7, avale:writable */
"use strict";
const reseau = (() => {
  const C = qa("canvas[data-c]"), X = C.map(c => c.getContext("2d")), D = window.RESEAU_D, N = D.n.map((o, i) => ({ ...o, i, d: 0, x: 0, y: 0, bx: 0, by: 0, a: 1 }));
  const COUL = { a: "#ffd2a6", m: "#ff9f2e", p: "#bd6bff", s: "#5f8dff", i: "#f0383d" }, NOM = { a: "Artistes", m: "Machines", p: "Plugins", s: "Samples", i: "Mes morceaux" }, UN = { a: "Artiste", m: "Machine", p: "Plugin", s: "Sample", i: "Mon morceau" };
  const E = D.e.map(([a, b, da, db], k) => ({ a: N[a], b: N[b], da, db, k })), VO = N.map(() => []);
  E.forEach(e => { VO[e.a.i].push([e.b, e.db]); VO[e.b.i].push([e.a, e.da]); e.a.d++; e.b.d++; });
  // un plugin et ses morceaux : trop de traits pour la carte entière, ils ne s'allument qu'au toucher
  N.forEach(p => (p.u || []).forEach(m => { VO[p.i].push([N[m], `Je m’en suis servi ici. Album ${N[m].al}.`]); VO[m].push([p, `${p.mq}, ${p.fa.toLowerCase()}.`]); }));
  const ORDRE = { i: "sapm", s: "iasm", a: "isam", p: "mi", m: "pasi" }, voisins = p => VO[p.i].slice().sort((a, b) => ORDRE[p.t].indexOf(a[0].t) - ORDRE[p.t].indexOf(b[0].t) || b[0].d - a[0].d);
  const RANG = N.slice().sort((a, b) => b.d - a.d || a.i - b.i), e = t => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  let s = 0, W = 0, H = 0, z = 0, raf = 0, dpr = 1, choix = null, famille = "", chemin = [], autour = [], boites = [], pince = 0, tire = null, bouge = false, L = new Map;
  const vue = { k: 1, x: 0, y: 0 }, but = { k: 1, x: 0, y: 0 }, DOIGTS = new Map, KM = 9;
  const borne = () => { but.k = Math.max(1, Math.min(KM, but.k)); const a = W / 2 / but.k, b = H / 2 / but.k; but.x = Math.max(a, Math.min(W - a, but.x)); but.y = Math.max(b, Math.min(H - b, but.y)); B.classList.toggle("proche", but.k > 1.04 || !!choix); B.classList.toggle("choisi", !!choix); };
  const face = ev => { const c = C.find(c => { const r = c.getBoundingClientRect(); return r.width && ev.clientX >= r.left && ev.clientX <= r.right && ev.clientY >= r.top && ev.clientY <= r.bottom; }) || C[0], i = C.indexOf(c), r = c.getBoundingClientRect(); return [(ev.clientX - r.x) / r.width * s + (haut ? 0 : i * s), (ev.clientY - r.y) / r.height * (VERT.on ? H : s) + (haut ? i * s : 0)]; };
  const ecran = p => [(p.x - vue.x) * vue.k + W / 2, (p.y - vue.y) * vue.k + H / 2];
  function zoomer(f, pt) { if (choix) return; const p = pt || [W / 2, H / 2], m = [(p[0] - W / 2) / but.k + but.x, (p[1] - H / 2) / but.k + but.y]; but.k = Math.max(1, Math.min(KM, but.k * f)); but.x = m[0] - (p[0] - W / 2) / but.k; but.y = m[1] - (p[1] - H / 2) / but.k; borne(); fige(); }
  const fige = () => { if (!DOUX) { poserTout(); dessiner(0); } }, poserTout = () => { Object.assign(vue, but); N.forEach(p => { p.x = p.tx; p.y = p.ty; p.a = p.ta; }); };
  function taille() {
    const c = C[0].parentElement; s = c.offsetWidth || (VERT.on ? innerWidth : 400); W = haut ? s : 2 * s; H = VERT.on ? c.offsetHeight || innerHeight - 110 : haut ? 2 * s : s; z = VERT.on ? 14 : Math.max(12, s * .022); dpr = Math.min(2, devicePixelRatio || 1);
    C.forEach(c => { c.width = s * dpr; c.height = (VERT.on ? H : s) * dpr; }); L = new Map;
    const h0 = VERT.on ? 92 : s * .13, h1 = H - (VERT.on ? 250 : s * .27), m = VERT.on ? 14 : s * .05; N.forEach(p => { const [u, v] = haut ? [p.p[1], p.p[0]] : p.p; p.bx = m + u * (W - 2 * m); p.by = h0 + v * (h1 - h0); });
    viser(); poserTout(); dessiner(0);
  }
  // un nom choisi : ses liens sur deux colonnes, jamais l'un sur l'autre ; le reste s'éteint
  function viser() {
    N.forEach(p => { p.tx = p.bx; p.ty = p.by; p.ta = choix ? .13 : 1; p.cote = 0; });
    if (!choix) { autour = []; but.k = 1; but.x = W / 2; but.y = H / 2; borne(); return; }
    const h0 = VERT.on ? 74 : s * .12, h1 = VERT.on ? H * .43 : s * .92, cy = (h0 + h1) / 2, pas = VERT.on ? 27 : Math.max(28, s * .06), rangs = Math.max(2, Math.floor(((h1 - h0) - (VERT.on ? 0 : z * 3)) / pas / 2) * 2), v = voisins(choix), par = {}; autour = [];
    v.forEach(x => (par[x[0].t] = par[x[0].t] || []).push(x[0])); for (let k = 0; autour.length < Math.min(v.length, rangs * 2); k++) for (const t of ORDRE[choix.t]) if (par[t] && par[t][k] && autour.length < rangs * 2) autour.push(par[t][k]);
    const n = autour.length, lig = Math.ceil(n / 2); autour.sort((a, b) => ORDRE[choix.t].indexOf(a.t) - ORDRE[choix.t].indexOf(b.t));
    const demi = Math.ceil(lig / 2); // moitié au-dessus, moitié en dessous : le milieu reste libre pour le nom choisi
    autour.forEach((p, i) => { const g = i % 2 ? 1 : -1, l = i >> 1, dy = (l < demi ? l - demi + .5 : l - demi + .5) * pas + (VERT.on ? 0 : l < demi ? -z * .6 : z * 1.6), arc = Math.sqrt(Math.max(0, 1 - Math.pow(dy / ((h1 - h0) * .62), 2))); p.tx = s / 2 + g * s * (VERT.on ? .07 + .07 * arc : .12 + .1 * arc); p.ty = cy + dy; p.ta = 1; p.cote = g; });
    v.forEach(([p], i) => { if (!p.cote) { const an = i * 2.4, r = s * (.05 + .0025 * (i % 14)); p.tx = s / 2 + Math.cos(an) * r; p.ty = cy + Math.sin(an) * r * .55; p.ta = .55; } });
    choix.tx = s / 2; choix.ty = cy; choix.ta = 1; but.k = 1; but.x = W / 2; but.y = H / 2; borne();
  }
  const forme = (c, t, x, y, r) => { c.beginPath(); if (t == "m") c.rect(x - r * .9, y - r * .9, r * 1.8, r * 1.8); else if (t == "p") { c.moveTo(x, y - r * 1.25); c.lineTo(x + r * 1.25, y); c.lineTo(x, y + r * 1.25); c.lineTo(x - r * 1.25, y); c.closePath(); } else c.arc(x, y, r, 0, 7); if (t == "s") { c.lineWidth = Math.max(1.2, r * .55); c.strokeStyle = COUL.s; c.stroke(); } else { c.fillStyle = COUL[t]; c.fill(); } };
  const large = (c, t, f) => { const k = f + t; let l = L.get(k); if (l == null) { c.font = f; l = c.measureText(t).width; L.set(k, l); } return l; };
  const tenir = (c, t, f, max) => { if (large(c, t, f) <= max) return t; let u = t; while (u.length > 3 && large(c, u + "…", f) > max) u = u.slice(0, -1); return u.trim() + "…"; };
  // quels noms écrire sur la carte entière : les plus reliés d'abord, sans jamais se toucher
  function noms() {
    const c = X[0], f = `650 ${z}px Helvetica Neue,Arial`, max = (VERT.on ? 16 : 34) * (famille ? 1.5 : 1), h0 = VERT.on ? 70 : s * .1, h1 = H - (VERT.on ? 225 : s * .25); boites = [];
    for (const p of RANG) { if (boites.length >= max) break; if (famille && p.t != famille) continue; const [x, y] = ecran(p); if (x < 0 || x > W || y < h0 || y > h1) continue; const t = tenir(c, p.n, f, s * .42), l = large(c, t, f) / 2, X0 = Math.max(l + 10, Math.min(W - l - 10, x)), b = { p, t, x: X0, y: y + z * 1.45, x0: X0 - l - 5, x1: X0 + l + 5, y0: y - z * .5, y1: y + z * 1.8 }; if (!haut && b.x0 < W / 2 + 6 && b.x1 > W / 2 - 6) continue; if (boites.some(o => o.x0 < b.x1 && o.x1 > b.x0 && o.y0 < b.y1 && o.y1 > b.y0)) continue; boites.push(b); }
  }
  function dessiner(t) {
    if (!choix) noms(); const f = `650 ${z}px Helvetica Neue,Arial`, gros = Math.max(1, Math.sqrt(vue.k)) * (VERT.on ? 1.9 : Math.max(1.9, s * .0036)), vu = new Set(autour);
    X.forEach((c, i) => {
      if (i && (VERT.on || choix)) return; const ox = haut ? 0 : i * s, oy = haut ? i * s : 0; c.setTransform(dpr, 0, 0, dpr, 0, 0); c.fillStyle = "#0a0000"; c.fillRect(0, 0, 9999, 9999); c.translate(-ox, -oy); c.lineCap = "round";
      if (!choix) {
        for (const fa of "aspm") { c.beginPath(); for (const l of E) { if ((l.a.t == "i" ? l.b.t : l.a.t) != fa) continue; if (famille && l.a.t != famille && l.b.t != famille) continue; const [x, y] = ecran(l.a), [u, v] = ecran(l.b); c.moveTo(x, y); c.quadraticCurveTo((x + u) / 2 + (v - y) * .12, (y + v) / 2 - (u - x) * .12, u, v); } c.strokeStyle = COUL[fa]; c.globalAlpha = Math.min(.6, .24 + .05 * vue.k); c.lineWidth = 1; c.stroke(); }
        if (t) for (let k = 0; k < 26; k++) { const l = E[(k * 137 + 11 * Math.floor(t / 3400 + k * .31)) % E.length], u = (t / 3400 + k * .31) % 1, w = 1 - u, [x, y] = ecran(l.a), [x2, y2] = ecran(l.b), mx = (x + x2) / 2 + (y2 - y) * .12, my = (y + y2) / 2 - (x2 - x) * .12; c.globalAlpha = Math.sin(u * Math.PI); c.beginPath(); c.arc(w * w * x + 2 * u * w * mx + u * u * x2, w * w * y + 2 * u * w * my + u * u * y2, 1.8, 0, 7); c.fillStyle = "#fff"; c.fill(); }
      }
      for (const p of N) { if (choix && (p == choix || vu.has(p))) continue; const [x, y] = ecran(p); if (x < ox - 9 || x > ox + s + 9 || y < oy - 9 || y > oy + H + 9) continue; c.globalAlpha = p.a * (famille && !choix && p.t != famille ? .16 : 1); forme(c, p.t, x, y, gros * (1 + Math.min(1.4, p.d * .09))); }
      c.globalAlpha = 1; c.textBaseline = "alphabetic";
      if (!choix) { c.textAlign = "center"; c.font = f; c.lineJoin = "round"; for (const b of boites) { c.strokeStyle = "#0a0000"; c.lineWidth = 5; c.globalAlpha = .85; c.strokeText(b.t, b.x, b.y); c.globalAlpha = 1; c.fillStyle = "#fff"; c.fillText(b.t, b.x, b.y); } return; }
      const [x, y] = ecran(choix); autour.forEach((p, k) => { const [u, v] = ecran(p), mx = (x + u) / 2, my = y + (v - y) * .86; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(mx, my, u, v); c.strokeStyle = COUL[p.t]; c.globalAlpha = .75; c.lineWidth = 1.6; c.stroke(); if (t) { const o = (t / 2200 + k * .29) % 1, w = 1 - o; c.globalAlpha = 1; c.beginPath(); c.arc(w * w * x + 2 * o * w * mx + o * o * u, w * w * y + 2 * o * w * my + o * o * v, 2.4, 0, 7); c.fillStyle = "#fff"; c.fill(); } });
      c.globalAlpha = 1; c.font = f; autour.forEach(p => { const [u, v] = ecran(p); forme(c, p.t, u, v, 5); c.textAlign = p.cote < 0 ? "right" : "left"; c.fillStyle = "#fff"; c.font = f; c.fillText(tenir(c, p.n, f, (p.cote < 0 ? u : s - u) - 18), u + p.cote * 11, v + z * .35); });
      forme(c, choix.t, x, y, VERT.on ? 11 : Math.max(11, s * .022)); if (VERT.on) return; const F = `800 ${z * 1.25}px Helvetica Neue,Arial`; c.font = F; c.textAlign = "center"; const n = tenir(c, choix.n, F, s * .5); c.strokeStyle = "#0a0000"; c.lineWidth = 7; c.lineJoin = "round"; c.strokeText(n, x, y + z * 2.3); c.fillStyle = "#fff"; c.fillText(n, x, y + z * 2.3);
    });
  }
  const boucle = t => { const f = tire || pince ? .6 : .12; for (const c of ["k", "x", "y"]) vue[c] += (but[c] - vue[c]) * f; for (const p of N) { p.x += (p.tx - p.x) * .12; p.y += (p.ty - p.y) * .12; p.a += (p.ta - p.a) * .12; } dessiner(t); raf = requestAnimationFrame(boucle); };
  // le texte : la légende, ou la fiche du nom choisi
  const infos = p => p.t == "i" ? `Mon morceau, album ${p.al}` : p.t == "s" ? [p.par, p.an].filter(Boolean).join(", ") : p.t == "p" ? `Plugin ${p.mq}, ${p.fa.toLowerCase()}` : p.t == "m" ? p.o == "Studio" ? "Studio" : ["Machine", p.o].filter(Boolean).join(", ") : UN[p.t];
  function dire() {
    const o = q(".p>.lien"), r = q(".rs"); r.hidden = !choix;
    if (!choix) { o.innerHTML = `<p>${N.length.toLocaleString("fr-FR")} noms reliés. Touche un nom.</p><div class="leg">${Object.keys(NOM).map(f => `<button data-f="${f}" aria-pressed="${famille == f}"><i class="fo f-${f}"></i><span>${NOM[f]}</span></button>`).join("")}<button data-rs="hasard"><span>Au hasard</span></button></div>`; return; }
    o.textContent = ""; const p = choix, v = voisins(p), G = {}; v.forEach(x => (G[x[0].t] = G[x[0].t] || []).push(x)); r.dataset.f = p.t;
    const titre = t => t == "a" && p.t == "i" ? "Voix" : t == "a" && p.t == "s" ? "Qui joue dessus" : t == "a" ? "Artistes" : NOM[t], album = p.s && ALBUMS.find(a => a.s == p.s);
    r.innerHTML = `<div class="fil"><button data-rs="tout">Toute la carte</button>${chemin.slice(-4).map(x => `<button data-n="${x.i}">${e(x.n)}</button>`).join("")}</div><h2 tabindex="-1">${e(p.n)}</h2><p class="so">${e(infos(p))}. ${v.length} lien${v.length > 1 ? "s" : ""}.</p><div class="ac">${p.t == "i" ? `<button data-rs="ecouter">Écouter</button>${album ? `<button data-rs="album">Ouvrir ${e(p.al)}</button>` : ""}` : p.yt ? `<button data-rs="k7">Écouter le sample</button>` : ""}</div><div class="ls" tabindex="-1">${[...ORDRE[p.t]].filter(t => G[t]).map(t => `<h3 data-f="${t}"><i class="fo f-${t}"></i>${titre(t)}</h3>` + G[t].map(([x, d]) => `<button data-n="${x.i}" data-f="${x.t}"><b>${e(x.n)}${x.al && G[t].some(([o]) => o != x && o.n == x.n) ? `, ${e(x.al)}` : ""}</b><span>${e(d)}</span></button>`).join("")).join("")}</div>`;
    const fil = q(".fil", r); fil.scrollLeft = fil.scrollWidth;
  }
  function choisir(p, retour) { if (choix && !retour && choix != p) { chemin = chemin.filter(x => x != p); chemin.push(choix); } if (retour) chemin = chemin.slice(0, chemin.indexOf(p)); choix = p; viser(); dire(); fige(); }
  function tout() { choix = null; chemin = []; viser(); dire(); fige(); }
  function toucher(ev) {
    const [x, y] = face(ev); if (choix) { if (!haut && x > s) return true; const p = [choix, ...autour].map(p => [Math.abs(p.ty - y) + (p.cote * (x - s / 2) < 0 ? 60 : 0) + (p == choix ? Math.abs(x - s / 2) * .5 : 0), p]).sort((a, b) => a[0] - b[0])[0]; if (p[0] > 24) tout(); else if (p[1] != choix) choisir(p[1]); return true; }
    const b = boites.find(b => x > b.x0 - 4 && x < b.x1 + 4 && y > b.y0 - 6 && y < b.y1 + 6), pr = b ? b.p : N.filter(p => !famille || p.t == famille).map(p => { const [u, v] = ecran(p); return [Math.hypot(u - x, v - y), p]; }).sort((a, b) => a[0] - b[0]).filter(o => o[0] < 26).map(o => o[1])[0]; if (!pr) { if (but.k > 1.04) { tout(); return true; } return false; } choisir(pr); return true;
  }
  const hasard = () => { const l = N.filter(p => p.t == "s" && p.d > 1); famille = ""; choisir(l[Math.random() * l.length | 0]); };
  async function agir(b) {
    const D = b.dataset; if (D.n != null) { const p = N[+D.n]; choisir(p, !!b.closest(".fil")); return; } if (D.rs == "tout") return tout(); if (D.rs == "hasard") return hasard(); if (D.rs == "ecouter") return jouerTitre(choix.s, choix.x); if (D.rs == "album") { const a = ALBUMS.find(a => a.s == choix.s); return entrer(a.u, b); }
    if (D.rs == "k7") { const y = choix.yt, l = await K7.donnees(), i = l.findIndex(k => k.y == y); return i < 0 ? K7.ouvrir() : K7.mettre(i); } if (D.f) { famille = famille == D.f ? "" : D.f; dire(); fige(); q(`.leg [data-f="${D.f}"]`).focus({ preventScroll: true }); }
  }
  document.addEventListener("click", ev => { const b = ev.target.closest(".rs button,.p>.lien button"), r = ev.target.closest(".rs,.p>.lien"); if (!r || avale) return; ev.stopPropagation(); if (b) agir(b); }, true);
  document.addEventListener("wheel", ev => { if (ev.target.closest && ev.target.closest(".rs")) ev.stopPropagation(); }, { capture: true, passive: true });
  // les gestes : deux doigts écartent, un doigt promène quand on est entré
  const bas = ev => { if (ev.target.dataset.c == null) return false; if (choix) return false; DOIGTS.set(ev.pointerId, face(ev)); bouge = false; if (DOIGTS.size == 2) { const [a, b] = [...DOIGTS.values()]; pince = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1; tire = null; return true; } if (but.k > 1.04) { tire = face(ev); return true; } return false; };
  addEventListener("pointermove", ev => { if (!DOIGTS.has(ev.pointerId)) return; const f = face(ev); DOIGTS.set(ev.pointerId, f); if (pince && DOIGTS.size == 2) { const [a, b] = [...DOIGTS.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1; zoomer(d / pince, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]); pince = d; bouge = true; } else if (tire) { const dx = f[0] - tire[0], dy = f[1] - tire[1]; if (!bouge && Math.hypot(dx, dy) < 7) return; bouge = true; but.x -= dx / but.k; but.y -= dy / but.k; tire = f; borne(); fige(); } });
  ["pointerup", "pointercancel"].forEach(n => addEventListener(n, ev => { if (!DOIGTS.delete(ev.pointerId)) return; if (DOIGTS.size < 2) pince = 0; tire = null; if (bouge) { avale = true; setTimeout(() => avale = false, 60); } }));
  return { taille, toucher, bas, zoomer, face, tout, N, choisir: n => choisir(N.find(p => p.n == n)), get choix() { return choix; }, get proche() { return but.k > 1.04 || !!choix; }, promener(x, y) { if (choix) { const l = q(".rs .ls"); l.scrollTop += y; return; } but.x += x / but.k; but.y += y / but.k; borne(); fige(); }, lancer() { if (!raf) { if (!q(".p>.lien").innerHTML && !choix) dire(); matchMedia("(prefers-reduced-motion:reduce)").matches ? dessiner(0) : raf = requestAnimationFrame(boucle); } }, arreter() { cancelAnimationFrame(raf); raf = 0; } };
})();
