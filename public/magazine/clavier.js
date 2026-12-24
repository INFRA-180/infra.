"use strict";
/* Le clavier. → page suivante et ← page d'avant, partout (INFRA, 24/12/2026 : « n'importe où dans le site »). ↓ entre, ↑ tout en haut ressort. Dedans, ↓ et ↑ passent d'une chose à l'autre. Entrée ouvre, Échap revient d'un cran.
   Espace : lecture ou pause. Maj + ← → : morceau d'avant, d'après. */
const DIRS = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] };
// ce qui est ouvert par-dessus une page garde ses propres touches
const DESSUS = LIBRE + ",.ta-menu,.sx-yp,.smp-sheet.on:not([hidden]):not(.sx-inline),body.now-playing-open,.is-open[aria-hidden=false],[role=dialog][aria-modal=true]:not([hidden])";
const TOUCHABLE = 'a[href],button:not([disabled]),[role=button],summary,[tabindex="0"]';
const HORS = '.track-favorite-btn,.track-retry,.seo-direct-links,.global-transport,[inert],[aria-hidden=true],[hidden],[data-spa-route-state="retained"]';
const trait = document.createElement("i"); trait.className = "trait"; q(".pages").appendChild(trait);
let ici = null, suivi = 0, parTab = false, auClavier = false;

const montre = (d, s) => [...d.querySelectorAll(s)].some(e => e === d.body || e.getClientRects().length && getComputedStyle(e).visibility != "hidden");
const cadreDe = () => fl.hidden ? fr : fl;
const dedans = () => sec.classList.contains("on");
const ecrit = e => /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName || "") && !/^(button|checkbox|radio)$/.test(e.target.type || "") || e.target.isContentEditable;
// un morceau se choisit par sa ligne entière, pas par son petit bouton
const boite = e => e.matches(".play-btn") && e.closest(".track-player,li") || e;
const rect = o => { const r = boite(o.e).getBoundingClientRect(); return { l: r.left + o.x(), t: r.top + o.y(), r: r.right + o.x(), b: r.bottom + o.y() }; };

// tout ce qui se touche dans la page ouverte, cadres intérieurs compris
function choses() {
  brancher();
  const l = [], f = (w, x, y) => {
    for (const e of w.document.querySelectorAll(TOUCHABLE)) {
      if (e.closest(HORS)) continue;
      const r = e.getBoundingClientRect(), s = w.getComputedStyle(e);
      if (r.width < 6 || r.height < 6 || s.visibility == "hidden" || s.pointerEvents == "none") continue;
      l.push({ e, x, y, o: null });
    }
    for (const i of w.document.querySelectorAll("iframe")) try {
      if (i.offsetParent && i.contentDocument) f(i.contentWindow, () => x() + i.getBoundingClientRect().left, () => y() + i.getBoundingClientRect().top);
    } catch (_e) { /* cadre d'ailleurs */ }
  };
  f(cadreDe().contentWindow, () => 0, () => 0); return l;
}
const colle = e => { const w = e.ownerDocument.defaultView; for (let p = e; p && p.nodeType == 1; p = p.parentElement) if (/fixed|sticky/.test(w.getComputedStyle(p).position)) return true; return false; };

// le plus proche dans une direction ; au bout d'une rangée, → et ← passent à la rangée voisine
function voisin(l, a, [dx, dy]) {
  let mieux = null, note = Infinity;
  for (const o of l) {
    const b = o.r, mx = Math.max(0, b.l - a.r, a.l - b.r), my = Math.max(0, b.t - a.b, a.t - b.b);
    const cx = (b.l + b.r - a.l - a.r) / 2, cy = (b.t + b.b - a.t - a.b) / 2; let n;
    if (dx) { if (my > 0 || cx * dx < 5 || Math.abs(cy) > Math.max(a.b - a.t, b.b - b.t) * .62) continue; n = mx + Math.abs(cy) * 2; }
    else { if (cy * dy < 5 || (dy > 0 ? b.t < a.b - 8 : b.b > a.t + 8)) continue; n = my + mx * 1.5 + Math.abs(b.l - a.l) * .2; }
    if (n < note) { note = n; mieux = o; }
  }
  if (!mieux && dx) {
    const r = l.filter(o => dx > 0 ? o.r.t >= a.b - 8 : o.r.b <= a.t + 8);
    if (r.length) { const y = dx > 0 ? Math.min(...r.map(o => o.r.t)) : Math.max(...r.map(o => o.r.t)), g = r.filter(o => Math.abs(o.r.t - y) < 24).sort((p, s) => p.r.l - s.r.l); mieux = dx > 0 ? g[0] : g[g.length - 1]; }
  }
  return mieux;
}
const bas = () => cadreDe().clientHeight - (fl.hidden ? 96 : 0);

function poserTrait() {
  cancelAnimationFrame(suivi);
  const f = () => {
    if (!ici || !dedans() || !ici.e.isConnected || !ici.e.getClientRects().length) return cacher();
    const r = rect(ici), y = Math.min(r.b + 3, cadreDe().clientHeight - 3);
    trait.style.transform = `translate(${r.l}px,${y}px)`; trait.style.width = r.r - r.l + "px";
    trait.classList.toggle("on", sec.classList.contains("pret") && r.b > 0 && r.b < bas() + 14 && !montre(dd(), DESSUS));
    suivi = requestAnimationFrame(f);
  }; f();
}
function cacher() { ici = null; cancelAnimationFrame(suivi); trait.classList.remove("on"); }
function choisir(o) {
  const w = cadreDe().contentWindow, r = rect(o); ici = o;
  o.e.ownerDocument.documentElement.classList.add("fl-nav"); o.e.focus({ preventScroll: true });
  // une rangée qui défile de côté suit aussi
  for (let p = o.e.parentElement; p; p = p.parentElement) if (p.scrollWidth > p.clientWidth + 4 && /auto|scroll/.test(p.ownerDocument.defaultView.getComputedStyle(p).overflowX)) {
    const a = p.getBoundingClientRect(), b = o.e.getBoundingClientRect(); if (b.left < a.left + 8) p.scrollLeft -= a.left + 40 - b.left; else if (b.right > a.right - 8) p.scrollLeft += b.right - a.right + 40; break; }
  const haut = 84, d = r.t < haut ? r.t - haut : r.b > bas() - 24 ? Math.min(r.t - haut, r.b - bas() + 60) : 0;
  if (d && !colle(o.e)) w.scrollTo({ top: r.t < haut && w.scrollY + d < 120 ? 0 : w.scrollY + d, behavior: "smooth" });
  poserTrait();
}
// au premier geste : le premier album, le premier morceau, sinon la première chose sous le menu
function premier() {
  const l = choses(), v = l.map(o => ({ ...o, r: rect(o) })).filter(o => o.r.b > 0 && o.r.t < bas() && !o.e.matches(".back"));
  const p = v.find(o => o.e.matches(".play-btn,.album-card")) || v.filter(o => !colle(o.e) && o.r.t > 44 && !o.e.matches(".bib-ico")).sort((a, b) => Math.abs(a.r.t - b.r.t) > 20 ? a.r.t - b.r.t : a.r.l - b.r.l)[0] || v[0];
  if (p) choisir(p);
}
// → et ← dans une section : un écran plus loin, posé sur le titre qui arrive ; au bout, la section d'après
let vise = null;
function feuilleter(d) {
  const w = cadreDe().contentWindow, h = bas(), max = w.document.documentElement.scrollHeight - w.innerHeight, y = vise && performance.now() - vise.t < 900 ? vise.y : w.scrollY;
  if (d > 0 ? y >= max - 12 : y <= 12) { vise = null; return section(d); }
  const T = [], f = (x, dy) => { for (const e of x.document.querySelectorAll("h1,h2,h3")) if (e.getClientRects().length) T.push(e.getBoundingClientRect().top + dy); for (const i of x.document.querySelectorAll("iframe")) try { if (i.offsetParent && i.contentDocument) f(i.contentWindow, dy + i.getBoundingClientRect().top); } catch (_e) { /* cadre d'ailleurs */ } };
  f(w, w.scrollY - y); T.sort((a, b) => a - b);
  const t = d > 0 ? T.filter(v => v > h * .35 && v < h * .98).pop() : T.find(v => v < -h * .2 && v > -h * .9), n = Math.max(0, Math.min(max, t == null ? y + d * h * .86 : y + t - 56));
  cacher(); vise = { y: n, t: performance.now() }; w.scrollTo({ top: n, behavior: "smooth" });
}
async function section(d) {
  const i = CH.findIndex(c => c[1] == chapitre(cur)), v = i < 0 ? null : CH[i + d]; if (v) return passer(v[1]);
  await sortir(); aller(d > 0 ? N : 1);
}
function bouger(d) {
  if (!ici || !ici.e.isConnected || !ici.e.getClientRects().length) return premier();
  const w = cadreDe().contentWindow, h = bas(); let a = rect(ici);
  // la page a défilé à la souris : on repart de ce qu'on voit
  if (a.b < 0 || a.t > h) a = { l: a.l, r: a.r, t: d[1] < 0 ? h : 0, b: d[1] < 0 ? h : 0 };
  const fixe = w.scrollY > 40, l = choses().filter(o => o.e != ici.e && boite(o.e) != boite(ici.e)).map(o => ({ ...o, r: rect(o) })).filter(o => !(fixe && colle(o.e)) || colle(ici.e));
  // dans l'ordre de lecture : la ligne d'abord, puis la suivante
  const rangee = (r, z) => l.filter(o => Math.abs((o.r.t + o.r.b - r.t - r.b) / 2) < Math.min(r.b - r.t, o.r.b - o.r.t) * .5).sort((x, y) => z * (x.r.l - y.r.l));
  let o = rangee(a, d[1]).find(x => d[1] * (x.r.l - a.l) > 5); if (!o) { o = voisin(l, a, d); if (o) o = rangee(o.r, d[1])[0] || o; }
  if (d[1] < 0 && !o && w.scrollY < 40) return sortir(); // tout en haut, ↑ ressort, comme ↓ est entré
  // rien tout près : c'est un texte, on le fait défiler pour pouvoir le lire
  if (d[1] && (!o || (d[1] > 0 ? o.r.t > h && o.r.t - a.b > h * .35 : o.r.b < 0 && a.t - o.r.b > h * .35))) return w.scrollBy({ top: d[1] * h * .55, behavior: "smooth" });
  if (o) choisir(o);
}
async function ouvrirIci() {
  const e = ici.e, w = cadreDe().contentWindow, p = w.location.pathname; e.click(); await att(650);
  if (ALBUM.ouvert || !dedans() || montre(dd(), DESSUS)) return;
  if (w.location.pathname != p || !e.isConnected || !e.getClientRects().length) { ici = null; await att(250); premier(); }
}

// dans une section : la même touche, d'où qu'elle vienne (la page, ou un cadre à l'intérieur)
function toucheDedans(e) {
  if (RECH.ouvert) return RECH.touche(e); if (ECOUTE.ouvert) return ECOUTE.touche(e); if (K7.dessus) return K7.touche(e); if (ALBUM.ouvert) return ALBUM.touche(e); if (K7.ouvert) return K7.touche(e);
  if (e.metaKey || e.ctrlKey || e.altKey || ecrit(e)) return;
  if (e.key == "Tab") { parTab = true; if (e.target.ownerDocument) e.target.ownerDocument.documentElement.classList.remove("fl-nav"); cacher(); return; }
  const d = !e.shiftKey && DIRS[e.key], entree = e.key == "Enter" && !e.shiftKey, ech = e.key == "Escape", w = cadreDe().contentWindow;
  if (!d && !entree && !ech) { if (e.key == " " && e.currentTarget == window && !parTab) { e.preventDefault(); if (!e.repeat) basculerSon(); } return; }
  const doc = e.target.ownerDocument || document;
  if (montre(dd(), DESSUS) || doc != document && montre(doc, DESSUS)) { if (doc == document) w.focus(); return; }
  if (entree && (parTab || !ici)) { if (!parTab) { stop(e); premier(); } return; }
  if (ech) {
    // un album ouvert depuis la liste : Échap y revient ; ouvert depuis la pochette : on ressort
    const b = fl.hidden && dw().location.pathname != direct && [...dd().querySelectorAll(".back")].find(b => !b.closest(HORS) && b.getClientRects().length);
    stop(e); if (b) { ici = null; b.click(); setTimeout(() => dedans() && auClavier && premier(), 900); } else sortir(); return;
  }
  parTab = false; auClavier = true; stop(e);
  if (!sec.classList.contains("pret")) return;
  if (entree) { if (!e.repeat) ouvrirIci(); } else if (d[0]) feuilleter(d[0]); else bouger(d);
}
const stop = e => { e.preventDefault(); e.stopImmediatePropagation(); };

// sur la pochette : les pages tournent ; dans le mur et au dos, ↓ descend dans la liste
let pris = null;
const liste = () => cur == PG.musique ? qa(".mur button", PP[2 * cur]) : cur == N ? qa(".titres button") : visibles().flatMap(p => qa(".son,.ln,.mot-k,.somm button,.rg button,[data-samples-pays]:not(circle):not(path):not(g)", p)).filter(b => b.getClientRects().length);
function prendre(b) {
  if (pris) pris.classList.remove("choisi"); pris = b || null; 
  if (b) { b.classList.add("choisi"); b.focus({ preventScroll: true }); }
  const dit = q(".dit", PP[2 * PG.musique - 1]); if (!dit) return; dit.dataset.avant ||= dit.textContent; const a = b && cur == PG.musique && ALBUMS.find(a => a.u == b.dataset.u); dit.textContent = a ? a.t + ", " + a.d : dit.dataset.avant; dit.classList.toggle("nomme", !!a);
}
const entrerIci = () => { const b = visibles().map(p => q(".entrer,[data-u]", p)).find(Boolean); if (b) b.dataset.u ? entrer(b.dataset.u, b) : b.click(); else if (cur != PG.liens) aller(cible(1)); };
function tourner(n) { prendre(null); aller(n); }
function touchePochette(e) {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key == "Tab") { parTab = true; prendre(null); return; }
  if (e.shiftKey) { if (e.key == "ArrowRight" || e.key == "ArrowLeft") { const b = dd() && qa(".global-transport-main .global-transport-btn", dd())[e.key == "ArrowRight" ? 2 : 0]; if (b) { stop(e); b.click(); } } return; }
  const d = DIRS[e.key], l = liste();
  if (d) {
    e.preventDefault(); parTab = false; auClavier = true;
    if (!pris && l.length && e.key == "ArrowDown") return prendre(l[0]);
    if (d[0]) return tourner(cible(d[0]));
    if (cur == PG.liens && reseau.proche) return reseau.promener(0, d[1] * 90);
    if (!pris && e.key == "ArrowDown" && cur > 1 && cur < N) return entrerIci();
    if (pris) {
      const o = l[l.indexOf(pris) + d[1]]; if (o) return prendre(o);
      if (d[1] < 0) return prendre(null); // au début de la liste : on en ressort
      return;
    }
    return aller(cible(d[1]));
  }
  if (e.key == "Enter") {
    if (parTab && document.activeElement.matches("button")) return; stop(e); if (e.repeat) return; auClavier = true;
    if (pris) return pris.click();
    if (cur == 0) return aller(1); if (cur == 1) return jouer(); if (cur == N) return prendre(l[0]);
    return entrerIci();
  }
  if (cur == PG.liens && "+=-_".includes(e.key)) { e.preventDefault(); return reseau.zoomer("+=".includes(e.key) ? 1.5 : 1 / 1.5); }
  if (e.key == " ") { if (parTab) return; stop(e); if (!e.repeat) basculerSon(); return; }
  if (e.key == "Escape") { if (pris) return prendre(null); if (q(".vu")) return fermerLoupe(); if (cur == PG.liens && reseau.proche) return reseau.tout(); const c = chapitre(cur); return aller(cur == N || c == null ? 0 : cur > c ? c : cur > PG.edito ? PG.edito : 0); }
  if (e.key.length == 1 && /[\p{L}\p{N}]/u.test(e.key)) { stop(e); return e.key.toLowerCase() == "f" ? PLEIN() : RECH.ouvrir(e.key); }
  if (e.key == "Home") tourner(0); else if (e.key == "End") tourner(N);
}
addEventListener("keydown", e => RECH.ouvert ? RECH.touche(e) : ECOUTE.ouvert ? ECOUTE.touche(e) : K7.dessus ? K7.touche(e) : ALBUM.ouvert ? ALBUM.touche(e) : K7.ouvert ? K7.touche(e) : dedans() ? toucheDedans(e) : touchePochette(e), true);
const souris = () => { auClavier = false; parTab = false; if (dedans()) cacher(); else prendre(null); };
addEventListener("pointerdown", souris, true);
