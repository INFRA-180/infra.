"use strict";
/* Un album s'ouvre comme le site (INFRA, 24/12/2026) : « ça s'ouvre comme un livret et tu as les tracks, tu choisis, et après tu peux regarder le livret, aller à droite, à gauche, revenir ».
   Recto ; à gauche les titres, à droite le CD dans son lecteur ; le livret ; le dos. La musique est celle du lecteur du site, elle ne s'arrête pas. */
const ALBUM = (() => {
  const LV = window.INFRA_LIVRET, OB = window.INFRA_OBJET, boite = document.createElement("section");
  boite.className = "alb"; boite.tabIndex = -1; boite.setAttribute("aria-label", "Album"); boite.hidden = true;
  boite.innerHTML = `<div class="scene"><div class="vol"><div class="obj"></div></div></div><p class="passe" aria-live="polite"><b></b><span></span></p>
<nav class="barre" aria-label="La pochette de l’album"><button class="sortie"><i>×</i>Fermer</button><div class="faces"><button data-f="titres">Titres</button><button data-f="livret">Livret</button><button data-f="samples" hidden>Samples</button><button data-f="dos">Dos</button></div><div class="cmdes"><button data-pas="-1" aria-label="Titre précédent"><svg viewBox="0 0 24 24"><path d="M19 5v14L8 12zM5 5h2v14H5z" fill="currentColor"/></svg></button><button class="joue-p" aria-label="Lecture ou pause"><svg viewBox="0 0 24 24"><path class="l" d="M7 4v16l13-8z" fill="currentColor"/><path class="s" d="M6 4h4v16H6zM14 4h4v16h-4z" fill="currentColor"/></svg></button><button data-pas="1" aria-label="Titre suivant"><svg viewBox="0 0 24 24"><path d="M5 5v14l11-7zM17 5h2v14h-2z" fill="currentColor"/></svg></button></div></nav>`;
  document.body.appendChild(boite);
  const B2 = s => boite.querySelector(s), obj = B2(".obj"), vol = B2(".vol"), scene = B2(".scene"); let A = null, pistes = null, cat = null, pretSite = false, sel = -1, clavier = false;
  const catalogue = () => pistes ||= fetch("../data/tracks.json?v=audiofix568-20261224").then(r => r.json()).then(c => cat = c);
  setTimeout(() => { catalogue(); site().then(() => pretSite = true); }, 1900);
  const tel = () => innerHeight > innerWidth;

  const bout = () => A.S ? A.S.length - 1 : A.L.length;

  function poser(delai) {
    if (A.S) return VERT.poserFeuillets(A.S, A.cur);
    const n = A.cur, N = A.L.length;
    A.L.forEach((f, k) => { const a = Math.max(0, Math.min(1, n - k)), z = (a < .5 ? N - k : k + 1) * .5; f.style.transitionDelay = (delai ? delai(k) : 0) + "ms"; f.style.transform = `translateZ(${z}px) ` + (A.haut ? `rotateX(${180 * a}deg)` : `rotateY(${-180 * a}deg)`);
      f.querySelectorAll(".p").forEach((p, j) => { const i = 2 * k + j, v = i == 2 * n || i == 2 * n - 1; p.style.pointerEvents = v ? "auto" : "none"; p.inert = !v; }); });
    const d = n < 1 ? -.5 : n > N - 1 ? .5 : 0; obj.style.setProperty(A.haut ? "--dy" : "--dx", d); obj.style.setProperty(A.haut ? "--dx" : "--dy", 0);
    // au repos, seules les feuilles du dessus sont peintes
    A.L.forEach((f, k) => { if (k >= n - 2 && k <= n + 1) f.style.visibility = "visible"; }); clearTimeout(A.range); A.range = setTimeout(() => A && A.L.forEach((f, k) => { f.style.visibility = k >= A.cur - 2 && k <= A.cur + 1 ? "visible" : "hidden"; }), 1500);
  }
  function aller(n) {
    if (!A || !A.pret) return; if (VERT.on && n < 1) return fermer(); n = Math.max(0, Math.min(bout(), n)); if (A.S) { A.cur = n; poser(); etat(); if (n != 1) choisir(-1); return; } if (A.haut && A.cur == 1 && n == 2 && !A.auDos) return livretTel(); A.auDos = false;
    const de = A.cur; A.cur = n; A.L.forEach((f, k) => { if (k >= Math.min(de, n) - 1 && k <= Math.max(de, n)) f.style.visibility = "visible"; });
    const pas = Math.min(70, 420 / Math.max(1, Math.abs(n - de))); poser(k => n > de ? Math.max(0, k - de) * pas : Math.max(0, de - 1 - k) * pas); etat(); if (n != 1) choisir(-1);
  }
  function etat() { const N = bout(), f = A.cur == 1 ? "titres" : A.cur == N ? "dos" : A.cur ? "livret" : ""; boite.querySelectorAll("[data-f]").forEach(b => { const o = b.dataset.f == f; b.classList.toggle("ici", o); o ? b.setAttribute("aria-current", "true") : b.removeAttribute("aria-current"); }); boite.classList.toggle("ferme", !A.cur); }
  // iPhone : la page suit le doigt ; tirer la première referme l'album
  if (typeof VERT == "object") VERT.tirer(scene, () => A && A.pret && !A.sort && A.S, n => { if (!A || A.sort) return; A.cur = n; if (!n) return fermer(); etat(); if (n != 1) choisir(-1); });
  // grand écran debout (tablette) : le livret se lit une page à la fois, en grand
  function livretTel() { LV.ouvrir({ slug: A.slug, cover: A.cover, phrase: A.phrase, vers: q => { if (!A) return; if (q == "dos") { A.auDos = true; aller(2); } else boite.focus({ preventScroll: true }); } }); }
  // les samples de l'album, en cassette : la page se tourne depuis celle qu'on regarde (INFRA, 24/12/2026 : « le mode sample de l'album, ça ouvre une nouvelle page »)
  async function samples() { if (!A || !A.pret) return; if (K7.ouvert) { const s = A.slug; await fermer(); return K7.album(s); } if (A.cur != 1) { A.auDos = false; aller(1); await att(DOUX ? 900 : 0); if (!A) return; } choisir(-1); K7.ouvrir(A.slug, obj); }
  // les deux pages sous les yeux, pour que la cassette s'ouvre dans le même livre
  function visibles() { if (A.S) return VERT.copie(A.S[1]); const v = [A.L[0].children[1], A.L[1].children[0]]; return v.map(p => { const c = p.cloneNode(true), a = p.querySelectorAll("canvas"); c.querySelectorAll("canvas").forEach((x, i) => { const im = new Image; try { im.src = a[i].toDataURL(); im.className = x.className; im.style.cssText = x.style.cssText; x.replaceWith(im); } catch (_e) { /* image d'ailleurs */ } }); c.inert = true; return c.outerHTML; }); }
  function face(f) { if (f == "samples") return samples(); if (f == "titres") aller(1); else if (f == "dos") { A.auDos = true; aller(bout()); } else if (A.haut && !A.S) livretTel(); else aller(2); }

  const rang = () => { const q = A && enCours(); return q && q.slug == A.slug ? A.T.findIndex(t => t.src.includes("/" + q.fichier + ".")) : -1; };
  async function lire(i) {
    await site(); if (!A) return; const ici = rang(), b = dd().querySelector("[data-transport-toggle]");
    if (i == null) { if (ici >= 0) return b.click(); i = 0; } else if (i == ici) return b.click();
    dw().InfraLibraryPlayback.playPaths(A.T.map(t => t.src), i); suivre();
  }
  function changer(d) { const i = rang(); lire(i < 0 ? 0 : (i + d + A.T.length) % A.T.length); }
  function suivre() {
    if (!A || !A.pret) return; const i = rang(), q = enCours(), on = i >= 0 && q.joue; boite.classList.toggle("lit", !!on);
    boite.querySelectorAll(".piste").forEach((b, k) => { b.classList.toggle("la", k == i); if (k == i) b.style.setProperty("--fait", q.dur ? q.t / q.dur * 100 + "%" : "0%"); });
    if (q) q.deja = i > 0 ? A.T.slice(0, i).reduce((s, t) => s + t.seconds, 0) : 0; if (quoi && q) quoi.deja = q.deja;
    const t = i >= 0 ? A.T[i].title : ""; if (B2(".passe b").textContent != t) B2(".passe b").textContent = t; const h = t ? `${minutes(q.t)} / ${A.T[i].duration}` : ""; if (B2(".passe span").textContent != h) B2(".passe span").textContent = h;
  }
  setInterval(suivre, 250);

  function choisir(k) { const l = boite.querySelectorAll(".piste"); sel = k; l.forEach((b, i) => b.classList.toggle("choisi", i == k)); if (l[k]) l[k].focus({ preventScroll: true }); }

  const page = (h, i, c = "", st = "") => `<div class="p ${i % 2 ? "v" : ""} ${c}" style="${st}">${h}</div>`;
  function feuilles(F) { obj.innerHTML = ""; for (let i = 0; i < F.length; i += 2) obj.insertAdjacentHTML("beforeend", `<div class="f">${F[i]}${F[i + 1]}</div>`); A.L = [...obj.children]; boite.classList.toggle("debout", VERT.on); A.S = VERT.on ? VERT.feuillets(obj, F.length > 2 ? [[0], [2, 1], ...Array.from({ length: A.nl || 0 }, (_, i) => [3 + i]), [3 + (A.nl || 0)]] : [[0], [1]]) : null; if (A.S) { A.S[0].classList.add("album"); A.S[0].style.setProperty("--im", `url(covers/${A.slug}.webp)`); } }
  async function monter() {
    const moi = A, a = A.a, c = Math.round(obj.offsetHeight) || 600, [ca, mot] = await Promise.all([catalogue(), fetch(".." + a.u).then(r => r.text()).then(t => (t.match(/class="album-phrase[^>]*>([\s\S]*?)(?:<button|<\/p>)/) || [])[1] || "").catch(() => "")]); if (A != moi) return;
    const al = ca.albums.find(x => x.slug == A.slug); A.T = al.tracks; A.phrase = mot.trim();
    const X = await OB.faces({ slug: A.slug, cover: A.cover, phrase: A.phrase }), L = VERT.on ? await LV.relier({ slug: A.slug, cover: A.cover, phrase: A.phrase, tel: [innerWidth, scene.clientHeight || innerHeight] }, c) : A.haut ? null : await LV.relier({ slug: A.slug, cover: A.cover, phrase: A.phrase }, c); if (A != moi) return;
    const E = X.E, pol = X.X.police, lis = /Snell/.test(pol) ? LV.SANS : pol, fam = `font-family:${lis.replace(/"/g, "'")}`, enc = `--f:${E[0]};--c:${E[1]};--a:${E[2]};background:${E[0]}`, nom = X.X.L.capitales ? a.t.toUpperCase() : a.t, larg = LV.largeur(nom, pol, X.X.L.graisse), z = Math.min(17, 87 / larg), n = A.T.length, deux = A.haut && !VERT.on && n > 7, long = Math.max(...A.T.map((t, i) => LV.largeur(X.X.pistes[i] ? X.X.pistes[i].t : t.title, lis, 400))), fs = deux ? Math.max(3.3, Math.min(4.5, 39 / (long * 1.1 + 1.4))) : 0;
    const titres = `<div class="tit ${deux ? "deux" : ""}" style="font-family:${pol.replace(/"/g, "'")}"><h2 style="font-size:${z.toFixed(2)}cqw;font-weight:${X.X.L.graisse}">${esc(nom)}</h2><ol style="${fam};--n:${deux ? Math.ceil(n / 2) : n}${fs ? `;font-size:${fs.toFixed(2)}cqw` : ""}">${A.T.map((t, i) => `<li><button class="piste" data-i="${i}"><i>${i + 1}</i><b>${esc(X.X.pistes[i] ? X.X.pistes[i].t : t.title)}</b><span>${t.duration}</span></button></li>`).join("")}</ol><p>${n} titre${n > 1 ? "s" : ""}, ${a.d.replace("′", " min")}<button class="plus">Partager</button></p></div>`;
    const lum = X.dessin ? "../assets/music/livrets/cd-lumiere-plein.webp" : "cd-lumiere-plein.webp", dos = VERT.on ? `<img class="pl" src="${A.cover}" alt=""><div class="tit dosg" style="font-family:${pol.replace(/"/g, "'")}"><h2 style="font-size:${(z * .8).toFixed(2)}cqw;font-weight:${X.X.L.graisse}">${esc(nom)}</h2><ol style="${fam};--n:${n}">${A.T.map((t, i) => `<li><i>${i + 1}</i><b>${esc(X.X.pistes[i] ? X.X.pistes[i].t : t.title)}</b><span>${t.duration}</span></li>`).join("")}</ol><p>${X.X.credits.map(esc).join(" ")}</p></div>` : X.dessin ? `<div class="plan">${X.dos}</div>` : `<div class="tit dosg" style="font-family:${pol.replace(/"/g, "'")}"><h2 style="font-size:${(z * .7).toFixed(2)}cqw;font-weight:${X.X.L.graisse}">${esc(nom)}</h2><ol style="${fam};--n:${n}">${A.T.map((t, i) => `<li><i>${i + 1}</i><b>${esc(t.title)}</b><span>${t.duration}</span></li>`).join("")}</ol><p>${X.X.credits.map(esc).join(" ")}</p></div>`;
    const recto = (A.S ? A.S[0].querySelector(".p") : A.L[0].firstChild).outerHTML, F = [recto, page(titres, 1, "", enc), page(LECT(lum, "Lecture ou pause"), 2, "nu")];
    if (L && VERT.on) { A.nl = L.pages.length; L.pages.forEach(h => F.push(page(`<div class="lv on une relie" style="${L.style}">${h}</div>`, F.length, "nu"))); }
    else if (L) { const P = L.pages.slice(0, -1); F.push(page(X.panneau ? `<div class="plan">${X.panneau}</div>` : `<img class="pl" src="${A.cover}" alt="">`, 3, "", enc)); P.forEach(h => F.push(page(`<div class="lv on relie" style="${L.style}">${h}</div>`, F.length))); if (F.length % 2 == 0) F.push(page("", F.length, "", enc)); }
    F.push(page(dos, F.length, "nu", enc)); if (F.length % 2) F.push(page("", F.length)); feuilles(F); A.pret = true; A.cur = 0; poser(); K7.donnees().then(T => { if (A == moi) B2('[data-f="samples"]').hidden = !T.some(k => k.slug == moi.slug); }, () => {});
    const dessin = X.dessin ? X.cd : `<svg><image href="${A.cover}" width="1000" height="1000" preserveAspectRatio="xMidYMid slice"/></svg>`;
    boite.style.setProperty("--fd", E[0]); boite.style.setProperty("--en", E[1]); if (A.S) A.S.forEach((s, i) => { if (i) s.style.background = E[0]; }); graver(obj.querySelector(".lect"), dessin, X.centre ? .127 : .19).then(l => { l.slug = moi.slug; }).catch(e => console.warn("cd", e));
  }
  const cadre = (b, dansSite) => { const r = b.getBoundingClientRect(); let x = 0, y = 0; if (dansSite) { const f = fr.getBoundingClientRect(); x = f.left; y = f.top; } return { x: r.left + x, y: r.top + y, w: r.width }; };
  // la pochette s'envole de sa place, se pose, et s'ouvre
  const versPlace = r => { const o = (A.S ? A.S[0].querySelector(".p") : A.L[0]).getBoundingClientRect(), s = scene.getBoundingClientRect(), k = r.w / o.width; return `translate(${r.x + r.w / 2 - (o.left + o.width / 2)}px,${r.y + r.w / 2 - (o.top + o.height / 2)}px) scale(${k})`; };
  async function ouvrir(u, b, dansSite) {
    if (A) return; const a = ALBUMS.find(x => u.endsWith(x.u.split("/").pop())); if (!a) return; clavier = auClavier; const deja = enCours(), img = b.matches("img") ? b : b.querySelector("img") || b;
    A = { a, u, slug: a.s, cover: `grandes/${a.s}.webp`, cur: 0, haut: tel(), pret: false, img, dansSite, L: [], T: cat ? cat.albums.find(x => x.slug == a.s).tracks : [] };
    // la musique part dans le geste même ; si l'album joue déjà, on la laisse
    const part = () => { const m = A; if (!m || m.a != a) return; const w = dw(); if (deja && deja.slug == a.s) { if (!deja.joue) lire(); return; } if (m.T.length && w && w.InfraLibraryPlayback) w.InfraLibraryPlayback.playPaths(m.T.map(t => t.src), 0); };
    if (cat && pretSite) part(); else Promise.all([catalogue(), site()]).then(([c]) => { if (A && A.a == a) { A.T = c.albums.find(x => x.slug == a.s).tracks; part(); } }); if (typeof cacher == "function") cacher();
    boite.hidden = false; boite.classList.toggle("haut", A.haut); boite.classList.add("ferme"); B2(".passe b").textContent = B2(".passe span").textContent = "";
    feuilles([page(`<img class="pl" src="covers/${a.s}.webp" alt=""><img class="pl" src="${A.cover}" alt="${esc(a.t)}" draggable="false">`, 0, "nu"), page("", 1)]); obj.classList.add("drag"); poser(); void obj.offsetWidth;
    const visible = img.tagName == "IMG" && img.getBoundingClientRect().width > 20, r = visible ? cadre(img, dansSite) : null; if (r) img.style.visibility = "hidden";
    const V = DOUX && r ? vol.animate([{ transform: versPlace(r) }, { transform: "none" }], { duration: 620, easing: "cubic-bezier(.3,.7,.1,1)" }).finished : att(DOUX ? 250 : 0);
    requestAnimationFrame(() => { boite.classList.add("on"); obj.classList.remove("drag"); }); boite.focus({ preventScroll: true }); history.pushState({ alb: 1 }, ""); const moi = A; site();
    try { await Promise.all([monter(), V]); } catch (e) { console.error(e); return fermer(); } if (A != moi) return; void obj.offsetWidth; await att(60); if (A != moi) return; aller(1); if (clavier) setTimeout(() => A == moi && choisir(Math.max(0, rang())), 500);
  }
  async function fermer() {
    if (!A || A.sort) return; rendre("alb"); const m = A; m.sort = true; sel = -1; boite.classList.add("ferme");
    if (m.cur && m.pret) { m.auDos = true; const n = m.cur; m.cur = 0; m.L.forEach((f, k) => { f.style.visibility = k < 2 || k >= n - 2 && k <= n ? "visible" : "hidden"; }); poser(A.S ? 0 : k => Math.min(180, Math.max(0, n - 1 - k) * 22)); await att(DOUX ? Math.min(1100, 760 + n * 20) : 0); }
    const ok = m.img.isConnected && m.img.getBoundingClientRect().width > 20; boite.classList.remove("on");
    if (ok && DOUX) await vol.animate([{ transform: "none" }, { transform: versPlace(cadre(m.img, m.dansSite)) }], { duration: 430, easing: "cubic-bezier(.5,0,.3,1)", fill: "forwards" }).finished; else await att(250);
    m.img.style.visibility = ""; vol.getAnimations().forEach(a => a.cancel()); boite.hidden = true; obj.innerHTML = ""; LECTEURS.splice(0, LECTEURS.length, ...LECTEURS.filter(l => l.hote.isConnected)); A = null;
    if (sec.classList.contains("on")) cadreDe().contentWindow.focus(); else if (pris) pris.focus({ preventScroll: true });
  }
  async function voirPage() { const u = A.a.u; await fermer(); passePage = true; try { if (sec.classList.contains("on")) { await ouvrirSite(u); direct = u; } else await entrer(u, PP[2 * cur] || PP[2 * cur - 1]); } finally { passePage = false; } }

  function touche(e) {
    if (e.metaKey || e.ctrlKey || e.altKey || document.querySelector(".lv:not(.relie)")) return; if (e.key == "Tab") { choisir(-1); return; }
    const l = A.T.length, st = () => { e.preventDefault(); e.stopImmediatePropagation(); }, d = { ArrowRight: 1, ArrowLeft: -1 }[e.key], v = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (e.shiftKey && d) { st(); return changer(d); } if (e.key == "Escape") { st(); return fermer(); } if (e.key == " ") { st(); return e.repeat || lire(); }
    if (d) { st(); return aller(A.cur + d); } if (v) { st(); if (A.cur != 1) return aller(A.cur + v); return choisir(sel < 0 ? Math.max(0, rang()) : Math.max(0, Math.min(l - 1, sel + v))); }
    if (e.key == "Enter") { if (sel < 0 && document.activeElement.matches && document.activeElement.matches("button")) return; st(); if (e.repeat) return; if (A.cur == 1) return lire(sel < 0 ? null : sel); return aller(A.cur ? 1 : 1); }
  }
  let x0 = null, glisse = false;
  scene.addEventListener("pointerdown", e => { if (A && A.S) { x0 = null; glisse = false; return; } x0 = [e.clientX, e.clientY]; glisse = false; choisir(-1); });
  addEventListener("pointerup", e => { if (!x0 || !A) return; const dx = x0[0] - e.clientX, dy = x0[1] - e.clientY, d = A.S ? Math.abs(dx) > Math.abs(dy) * 1.3 ? dx : 0 : A.haut && Math.abs(dy) > Math.abs(dx) ? dy : dx; x0 = null; if (Math.abs(d) > 45) { glisse = true; setTimeout(() => glisse = false, 60); aller(A.cur + Math.sign(d)); } });
  let w0 = 0; boite.addEventListener("wheel", e => { e.stopPropagation(); const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY; if (A && Math.abs(d) > 14 && performance.now() - w0 > 750) { w0 = performance.now(); aller(A.cur + Math.sign(d)); } }, { passive: true });
  boite.addEventListener("click", e => {
    e.stopPropagation(); if (!A || glisse) return; const b = e.target.closest("button");
    if (b) { if (b.matches(".sortie")) return fermer(); if (b.dataset.f) return A.pret && face(b.dataset.f); if (b.matches(".piste")) return lire(+b.dataset.i); if (b.matches(".joue-p,.cd")) return lire(); if (b.dataset.pas) return changer(+b.dataset.pas); if (b.matches(".plus")) return voirPage(); return; }
    if (A.S) return A.cur == 1 || A.cur == bout() ? 0 : aller(A.cur + (A.cur && e.clientX < innerWidth * .28 ? -1 : 1)); const p = e.target.closest(".p"); if (p && A.cur != 1) aller(A.cur + (p.classList.contains("v") ? A.cur == A.L.length ? -1 : -1 : 1)); else if (!p && e.target.closest(".scene")) fermer();
  });
  addEventListener("resize", () => { if (A && A.pret && (tel() != A.haut || VERT.on != !!A.S)) { const c = A.cur; A.haut = tel(); A.pret = false; boite.classList.toggle("haut", A.haut); monter().then(() => { A.cur = Math.min(c, 1); poser(); etat(); }); } });
  return { ouvrir, fermer, touche, visibles, reprendre: () => A && boite.focus({ preventScroll: true }), get ouvert() { return !!A; } };
})();
