// La carte des mots (option du lexique, chargée au premier « Voir la carte ») : les mots reliés par famille, comme des neurones.
// Remaniée le 21/12/2026 (INFRA : « ça zoome beaucoup, mais on sait pas trop comment quitter ») : la définition reste à
// l'écran à côté de la carte ; × , Échap, toucher le vide ou « Tout voir » ramènent à la carte entière.
(function () {
"use strict";
const { M: MOTS, F, FK, esc, ORDRE, fiche } = window.LXP;
const W = 1400, H = 940, CX = W / 2, CY = H / 2;
// les familles en anneau (atome et univers côte à côte, les déesses en face)
// les déesses au centre (elles touchent presque tout), les autres familles autour
const HUB = { divin: { x: CX, y: CY + 10 } }; ORDRE.slice(1).forEach((f, i) => { const a = -Math.PI / 2 + (i + .5) * 2 * Math.PI / 8; HUB[f] = { x: CX + 520 * Math.cos(a), y: CY + 330 * Math.sin(a) }; });
// les mots : départ au centre de leurs familles, puis un petit calcul pour qu'ils ne se chevauchent pas (toujours le même résultat)
let graine = 7; const hasard = () => (graine = (graine * 16807) % 2147483647) / 2147483647;
const M = MOTS.map(({ mot, al, fam, sens, i }, k) => {
  const c = fam.reduce((p, f) => ({ x: p.x + HUB[f].x / fam.length, y: p.y + HUB[f].y / fam.length }), { x: 0, y: 0 });
  return { k, mot, al, fam, sens, i, album: al === "album", x: c.x + (hasard() - .5) * 120, y: c.y + (hasard() - .5) * 120, ox: c.x, oy: c.y };
});
// chaque mot prend la place de son étiquette (rectangle), on écarte les rectangles qui se touchent
M.forEach(m => { m.w = m.mot.length * (m.album ? 9.4 : 8.2) + 16; m.h = 21; });
for (let it = 0; it < 400; it++) {
  const k = it < 300 ? .03 : .005;
  for (const a of M) { a.x += (a.ox - a.x) * k; a.y += (a.oy - a.y) * k; }
  for (let i = 0; i < M.length; i++) for (let j = i + 1; j < M.length; j++) {
    const a = M[i], b = M[j], ax = a.x + a.w / 2, bx = b.x + b.w / 2, dx = bx - ax, dy = b.y - a.y;
    const px = (a.w + b.w) / 2 - Math.abs(dx), py = (a.h + b.h) / 2 - Math.abs(dy);
    if (px > 0 && py > 0) { if (px < py * 2.2) { const s = (dx < 0 ? -1 : 1) * px / 2; a.x -= s; b.x += s; } else { const s = (dy < 0 ? -1 : 1) * py / 2; a.y -= s; b.y += s; } }
  }
  for (const a of M) for (const f of FK) { const h = HUB[f], hw = 130, hh = 34;
    if (a.x + a.w > h.x - hw / 2 && a.x < h.x + hw / 2 && a.y > h.y - hh - 6 && a.y < h.y + 16) a.y += a.y > h.y - hh / 2 ? 4 : -4; }
  for (const a of M) { a.x = Math.max(6, Math.min(W - a.w, a.x)); a.y = Math.max(16, Math.min(H - 10, a.y)); }
}
// la définition courte (au zoom) : la première idée de la phrase, sinon l'album
const court = m => { if (!m.sens) return m.album ? "album" : m.al; const c = m.sens.split(/[.;:]| : /)[0].trim(); return c.length > 38 ? c.slice(0, 36).replace(/\s+\S*$/, "") + "…" : c; };
const svg = document.getElementById("carte");
svg.innerHTML =
  M.map(m => m.fam.map(f => { const x1 = m.x, y1 = m.y, x2 = HUB[f].x, y2 = HUB[f].y, cx = (x1 + x2) / 2 + (y2 - y1) * .18, cy = (y1 + y2) / 2 - (x2 - x1) * .18;
    return '<path class="l' + (m.fam.length > 1 ? " pont" : "") + '" data-f="' + m.fam.join(" ") + '" data-lk="' + m.k + '" data-h="' + f + '" d="M' + x1.toFixed(1) + " " + y1.toFixed(1) + "Q" + cx.toFixed(1) + " " + cy.toFixed(1) + " " + x2.toFixed(1) + " " + y2.toFixed(1) + '"/>'; }).join("")).join("") +
  ORDRE.map(f => '<g class="hub" data-f="' + f + '"><circle cx="' + HUB[f].x + '" cy="' + HUB[f].y + '" r="5"/><text x="' + HUB[f].x + '" y="' + (HUB[f].y - 14) + '">' + esc((t => t[0].toUpperCase() + t.slice(1))(F[f][0].replace(/^(L'|Les |Le |La )/, ""))) + "</text></g>").join("") +
  '<g id="flux"></g>' +
  M.map(m => '<g class="m' + (m.fam.length > 1 ? " pont" : "") + (m.album ? " al" : "") + '" data-k="' + m.k + '" data-f="' + m.fam.join(" ") + '" tabindex="0" style="--dx:' + ((hasard() - .5) * 5).toFixed(1) + "px;--dy:" + ((hasard() - .5) * 5).toFixed(1) + "px;animation-delay:-" + (hasard() * 7).toFixed(1) + 's"><circle cx="' + m.x.toFixed(1) + '" cy="' + m.y.toFixed(1) + '" r="' + (m.album ? 5 : 3.5) + '"/><text x="' + (m.x + 7).toFixed(1) + '" y="' + (m.y + 4).toFixed(1) + '">' + esc(m.mot) + '</text><text class="d" x="' + (m.x + 7).toFixed(1) + '" y="' + (m.y + 14).toFixed(1) + '">' + esc(court(m)) + '</text><rect class="hit" x="' + (m.x - 6).toFixed(1) + '" y="' + (m.y - 12).toFixed(1) + '" width="' + (m.w + 6).toFixed(1) + '" height="30"/></g>').join("");
// La caméra : un cadre qui glisse en douceur (zoom, déplacement), jamais plus loin que la carte
const VB0 = [0, 0, W, H]; let VB = VB0.slice(), animC = 0;
const doux = !matchMedia("(prefers-reduced-motion: reduce)").matches;
function borne([x, y, w]) { w = Math.min(Math.max(w, W / 7), W); const h = w * H / W; return [Math.min(Math.max(x, 0), W - w), Math.min(Math.max(y, 0), H - h), w, h]; }
// plus on zoome, plus le texte reste à taille lisible (il ne grossit qu'un peu) et l'album de chaque mot apparaît
function poser() { svg.setAttribute("viewBox", VB.map(v => v.toFixed(1)).join(" ")); const z = W / VB[2];
  svg.style.setProperty("--zt", Math.pow(z, -.55).toFixed(3)); svg.style.setProperty("--zh", Math.pow(z, -.7).toFixed(3)); svg.style.setProperty("--zr", Math.pow(z, -.6).toFixed(3)); svg.classList.toggle("proche", z > 2.4); }
function vers(nv) { nv = borne(nv); const de = VB.slice(), t0 = performance.now(), id = ++animC, d = doux ? 650 : 0;
  const pas = t => { if (id !== animC) return; const k = d ? Math.min(1, (t - t0) / d) : 1, e = 1 - Math.pow(1 - k, 3); VB = de.map((v, i) => v + (nv[i] - v) * e); poser(); if (k < 1) requestAnimationFrame(pas); }; requestAnimationFrame(pas); }
function autour(P, marge) { const xs = P.map(p => p[0]), ys = P.map(p => p[1]); let x0 = Math.min(...xs) - 60, x1 = Math.max(...xs) + 140, y0 = Math.min(...ys) - 50, y1 = Math.max(...ys) + 40;
  let w = (x1 - x0) * (1 + marge), h = (y1 - y0) * (1 + marge); if (h / w > H / W) w = h * W / H; return [(x0 + x1) / 2 - w / 2, (y0 + y1) / 2 - w * H / W / 2, w]; }
function zoomer(f, cx, cy) { if (!f) return vers(VB0); cx = cx ?? VB[0] + VB[2] / 2; cy = cy ?? VB[1] + VB[3] / 2; vers([cx - (cx - VB[0]) / f, cy - (cy - VB[1]) / f, VB[2] / f]); }
// Une impulsion qui court le long d'un lien (comme un neurone qui s'allume)
const flux = svg.querySelector("#flux"), LIENS = [...svg.querySelectorAll(".l")];
function impulsion(path, retour, rouge) { if (!doux || !path) return; const L = path.getTotalLength(), c = document.createElementNS("http://www.w3.org/2000/svg", "circle"); c.setAttribute("class", "flux"); c.setAttribute("r", rouge ? 4 : 2.6); if (!rouge) c.style.opacity = .55; flux.appendChild(c);
  const t0 = performance.now(), d = 900 + L * 1.2; const pas = t => { const k = Math.min(1, (t - t0) / d), p = path.getPointAtLength((retour ? 1 - k : k) * L); c.setAttribute("cx", p.x); c.setAttribute("cy", p.y); if (k < 1) requestAnimationFrame(pas); else c.remove(); }; requestAnimationFrame(pas); }
// au repos, de temps en temps, un lien s'allume au hasard
setInterval(() => { if (document.hidden || !svg.getClientRects().length) return; const vis = LIENS.filter(l => !l.classList.contains("eteint")); impulsion(vis[Math.floor(Math.random() * vis.length)], Math.random() < .5); }, 700);
const pan = document.getElementById("pan"), T = s => svg.querySelectorAll(s);
let choisi = null, filtre = null;
function libre() { T(".sel, .actif, .eteint").forEach(e => e.classList.remove("sel", "actif", "eteint")); }
function etat() { document.getElementById("tout").hidden = choisi == null && !filtre && VB[2] > W - 1; if (window.parent.InfraRetour) window.parent.InfraRetour.sync(); }
function tout() { choisi = null; filtre = null; libre(); pan.innerHTML = '<p class="aide">Touche un mot : sa définition s\'affiche ici.</p>'; vers(VB0); document.getElementById("tout").hidden = true; if (window.parent.InfraRetour) window.parent.InfraRetour.sync(); }
function famille(f) {
  choisi = null; libre(); filtre = f;
  T("[data-f]").forEach(e => e.classList.toggle("eteint", !e.dataset.f.split(" ").includes(f)));
  const l = M.filter(m => m.fam.includes(f));
  pan.innerHTML = '<button class="x" data-tout aria-label="Fermer">×</button><h2>' + esc(F[f][0]) + "</h2><p>" + esc(F[f][1]) + "</p>";
  vers(autour(l.map(m => [m.x, m.y]).concat([[HUB[f].x, HUB[f].y]]), .1)); etat();
}
function mot(k) {
  const m = M[k]; choisi = k; filtre = null; libre();
  T(".m").forEach(e => e.classList.toggle("sel", +e.dataset.k === k));
  const proches = new Set([k]); M.forEach(o => { if (o !== m && o.fam.some(f => m.fam.includes(f)) && (m.fam.length > 1 || o.fam.length > 1)) proches.add(o.k); });
  T(".l").forEach(l => { const a = +l.dataset.lk === k; l.classList.toggle("actif", a); l.classList.toggle("eteint", !a && !(proches.has(+l.dataset.lk) && m.fam.includes(l.dataset.h))); });
  T(".m").forEach(e => e.classList.toggle("eteint", !proches.has(+e.dataset.k)));
  T(".hub").forEach(e => e.classList.toggle("eteint", !m.fam.includes(e.dataset.f)));
  T('.l[data-lk="' + k + '"]').forEach(l => impulsion(l, false, true));
  const lw = W / 2; vers([m.x - lw * .45, m.y - lw * H / W / 2, lw]); // plus doux qu'avant : on garde les voisins en vue
  pan.innerHTML = '<button class="x" data-tout aria-label="Fermer">×</button><h2>' + esc(m.mot) + "</h2>" + '<p class="ou">' + (m.album ? "Album" : "Morceau de " + esc(m.al)) + '</p><p class="def">' + esc(m.sens || "") + "</p>" + fiche(m); etat();
}
// au survol (Mac) : une bulle avec le mot et sa définition
const bulle = document.createElement("div"); bulle.className = "bulle"; document.getElementById("zone").appendChild(bulle);
svg.addEventListener("pointermove", e => { const g = e.target.closest("[data-k]"), z = document.getElementById("zone").getBoundingClientRect();
  if (!g || e.pointerType === "touch" || doigts.size) { bulle.classList.remove("on"); return; } const m = M[+g.dataset.k];
  bulle.innerHTML = "<b>" + esc(m.mot) + "</b>" + esc(m.sens || (m.album ? "Album" : "Morceau de " + m.al)); const x = e.clientX - z.left, y = e.clientY - z.top;
  bulle.style.left = Math.min(x + 14, z.width - 310) + "px"; bulle.style.top = (y + 18) + "px"; bulle.classList.add("on"); });
svg.addEventListener("pointerleave", () => bulle.classList.remove("on"));
function ptSvg(x, y) { const r = svg.getBoundingClientRect(); return [VB[0] + (x - r.left) / r.width * VB[2], VB[1] + (y - r.top) / r.height * VB[3]]; }
svg.addEventListener("wheel", e => { if (!e.ctrlKey && !e.metaKey) return; e.preventDefault(); animC++; const [cx, cy] = ptSvg(e.clientX, e.clientY), f = Math.exp(-e.deltaY * .012); VB = borne([cx - (cx - VB[0]) / f, cy - (cy - VB[1]) / f, VB[2] / f]); poser(); }, { passive: false });
const doigts = new Map(); let pince = null, tire = null, bouge = 0;
svg.addEventListener("pointerdown", e => { doigts.set(e.pointerId, [e.clientX, e.clientY]); bouge = 0; animC++;
  if (doigts.size === 2) { const [a, b] = [...doigts.values()]; pince = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), vb: VB.slice(), c: ptSvg((a[0] + b[0]) / 2, (a[1] + b[1]) / 2) }; tire = null; }
  else if (VB[2] < W - 1) tire = { x: e.clientX, y: e.clientY, vb: VB.slice() }; });
svg.addEventListener("pointermove", e => { if (!doigts.has(e.pointerId)) return; doigts.set(e.pointerId, [e.clientX, e.clientY]); const r = svg.getBoundingClientRect();
  if (pince && doigts.size === 2) { const [a, b] = [...doigts.values()], f = Math.hypot(a[0] - b[0], a[1] - b[1]) / pince.d, c = pince.c; VB = borne([c[0] - (c[0] - pince.vb[0]) / f, c[1] - (c[1] - pince.vb[1]) / f, pince.vb[2] / f]); bouge = 9; poser(); e.preventDefault(); return; }
  if (tire) { const dx = e.clientX - tire.x, dy = e.clientY - tire.y; if (Math.hypot(dx, dy) < 4 && !bouge) return; bouge = 9; svg.classList.add("tire"); VB = borne([tire.vb[0] - dx / r.width * VB[2], tire.vb[1] - dy / r.height * VB[3], VB[2]]); poser(); } });
const lache = e => { doigts.delete(e.pointerId); if (doigts.size < 2) pince = null; if (!doigts.size) { tire = null; svg.classList.remove("tire"); } };
["pointerup", "pointercancel", "pointerleave"].forEach(t => svg.addEventListener(t, lache));
svg.addEventListener("click", e => { if (bouge) { e.stopPropagation(); e.preventDefault(); bouge = 0; } }, true);
svg.addEventListener("click", e => { const g = e.target.closest("[data-k]"), h = e.target.closest(".hub"); if (g) mot(+g.dataset.k); else if (h) famille(h.dataset.f); else if (choisi != null || filtre) tout(); });
svg.addEventListener("dblclick", e => { if (e.target.closest("[data-k]")) return; const [cx, cy] = ptSvg(e.clientX, e.clientY); zoomer(1.8, cx, cy); });
window.LXC = { mot, famille, tout, zoomer: f => { zoomer(f); document.getElementById("tout").hidden = false; }, ouvert: () => choisi != null || !!filtre };
tout();
})();
