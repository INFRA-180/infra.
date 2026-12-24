"use strict";
/* Le magazine : la barre du bas, l'écoute en grand, la recherche, le plein écran, les gestes communs à toutes les pages.
   L'écoute en grand suit le support : un album joue sur son CD, un sample dans sa cassette, les disques d'Inspirations, d'Histoire et de Merci sur un vinyle. */
const PLEIN = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen && document.documentElement.requestFullscreen().catch(() => {});
if (!document.fullscreenEnabled) qa("[data-plein]").forEach(b => b.remove());
let CATA = null; const catalogue = () => CATA ||= fetch("../data/tracks.json?v=audiofix567-20261224").then(r => r.json());
const SONU = (() => { let p = null; return () => p ||= site().then(() => dw().InfraSelekta || new Promise((ok, non) => { const s = dd().createElement("script"); s.src = new URL("../assets/js/selekta.js?v=4", location.href).href; s.onload = () => ok(dw().InfraSelekta); s.onerror = () => { p = null; non(); }; dd().head.appendChild(s); })).then(S => { dd().addEventListener("infra:selekta", marquerSons); return S; }); })();
setTimeout(() => { catalogue().then(c => CAT = c); SONU().catch(() => {}); }, 3200); let CAT = null;

// ce qu'on entend, d'où que ça vienne : { support: cd | k7 | vinyle, t, a, time, dur, joue }
function lecture() {
  try { const S = dw().InfraSelekta, b = S && S.barre(); if (b) { const m = /^k7-(\d+)-([ab])$/.exec(b.cle); return { support: m ? "k7" : "vinyle", id: m && +m[1], face: m && m[2], cle: b.cle, t: b.t, a: b.a, time: b.time, dur: b.dur, joue: b.playing }; } } catch (_e) { /* pas encore là */ }
  const e = enCours(); if (!e || !CAT) return null; const al = CAT.albums.find(a => a.slug == e.slug), i = al ? al.tracks.findIndex(t => t.src.includes("/" + e.fichier + ".")) : -1; if (i < 0) return null;
  return { support: "cd", slug: e.slug, al, i, cle: e.slug + i, t: al.tracks[i].title, a: al.title, time: e.t, dur: e.dur || al.tracks[i].seconds, joue: e.joue };
}
const basculerSon = async () => { const l = lecture(); if (l && l.support != "cd") return dw().InfraSelekta.basculer(); await jouer(); };
const changerSon = d => { const l = lecture(); if (!l) return; if (l.support != "cd") return dw().InfraSelekta.aller(d); if (d < 0 && l.time > 3) return placerSon(0); const n = l.al.tracks.length; dw().InfraLibraryPlayback.playPaths(l.al.tracks.map(t => t.src), (l.i + d + n) % n); };
const placerSon = x => { const l = lecture(); if (!l) return; if (l.support != "cd") return dw().InfraSelekta.placer(x); const a = dd().querySelector("audio"); if (isFinite(a.duration)) a.currentTime = x * a.duration; };
async function jouerAlbum(s, i = 0) { const [c] = await Promise.all([catalogue(), site()]), al = c.albums.find(a => a.slug == s), l = lecture(); if (l && l.slug == s && i == 0) return basculerSon(); dw().InfraLibraryPlayback.playPaths(al.tracks.map(t => t.src), i); }

async function jouerTitre(s, i) { const [c] = await Promise.all([catalogue(), site()]); dw().InfraLibraryPlayback.playPaths(c.albums.find(a => a.slug == s).tracks.map(t => t.src), i); }

// les extraits posés dans les pages : ceux d'une même liste s'enchaînent
const listes = {}; function listeDe(b) { const n = b.dataset.liste; if (!n) return [b.dataset]; if (!listes[n]) { const d = document.createElement("template"); d.innerHTML = T.filter(o => o.h.includes(`data-liste="${n}"`)).map(o => o.h).join(""); listes[n] = [...d.content.querySelectorAll(`.son[data-src]`)].filter(x => x.dataset.liste == n).map(x => ({ ...x.dataset })); } return listes[n]; }
function jouerExtrait(b) { const l = listeDe(b).map(d => ({ cle: d.cle, t: d.t, a: d.a, ou: "inspirations", src: d.src[0] == "/" && d.src.startsWith("/assets/music/streams/") ? "https://infra180-api.pages.dev/audio" + d.src : new URL(d.src, location.href).href })), i = Math.max(0, l.findIndex(x => x.cle == b.dataset.cle)), go = S => S.lancer(l, i, true), S = dw() && dw().InfraSelekta; S ? go(S) : SONU().then(go, () => {}); }
function marquerSons() { const l = lecture(); qa(".son[data-cle],.son[data-son]", obj).forEach(b => { const la = !!l && (b.dataset.cle || b.dataset.son) == l.cle; b.classList.toggle("la", la); b.classList.toggle("joue", la && l.joue); }); qa("[data-jouer]", obj).forEach(b => { const o = !!l && l.slug == b.dataset.jouer; const m = o && l.joue ? "Pause" : "Écouter"; if (b.textContent != m) b.textContent = m; }); }

// un pays sans extrait à écouter (l'Algérie) : on ouvre l'album qui porte ses samples
async function versPays(p) {
  if ((await K7.donnees()).some(k => k.pays == p)) return K7.vers("pays", p);
  const [m, c] = await Promise.all([fetch("../data/samples-monde.json?v=audiofix567-20261224").then(r => r.json()), catalogue()]), s = m.sm.s.find(x => x.p == p), al = s && c.albums.find(a => a.title == s.al), A = al && ALBUMS.find(a => a.s == al.slug); if (A) ALBUM.ouvrir(A.u, PP[2 * cur] || PP[1]);
}
// tout ce qu'un bouton de page peut demander ; renvoie true si c'est fait
function GESTES(e, b, D) {
  if (!b) { const z = e.target.closest("[data-samples-pays]"); if (z) { versPays(z.dataset.samplesPays); return true; } return false; }
  if (b.matches(".son[data-src]")) { jouerExtrait(b); return true; }
  if (D.titre) { const [s, i] = D.titre.split(":"), l = lecture(); if (l && l.cle == s + i) basculerSon(); else jouerTitre(s, +i); return true; }
  if (D.jouer) { jouerAlbum(D.jouer); return true; }
  if (D.samplesPays) { versPays(D.samplesPays); return true; }
  if (D.samplesEpoque) { const d = +D.samplesEpoque; K7.vers("epoque", d < 1970 ? "Avant 1970" : d < 2000 ? "Années " + (d - 1900) : "Années " + d); return true; }
  if ("cherche" in D) { RECH.ouvrir(); return true; } if ("plein" in D) { PLEIN(); return true; }
  if (b.matches(".play")) { basculerSon(); return true; } if (b.matches(".voir")) { lecture() ? ECOUTE.ouvrir() : basculerSon(); return true; }
  return false;
}
// l'image des deux pages sous les yeux, pour que la cassette s'ouvre dans le même livre
const visiblesClones = () => [PP[2 * cur - 1] || PP[1], PP[2 * cur] || PP[2]].map(p => { const c = p.cloneNode(true), a = p.querySelectorAll("canvas"); c.querySelectorAll("canvas").forEach((x, i) => { const im = new Image; try { im.src = a[i].toDataURL("image/webp", .8); im.className = x.className; im.style.cssText = x.style.cssText + ";position:absolute;inset:0;width:100%;height:100%"; x.replaceWith(im); } catch (_e) { /* image d'ailleurs */ } }); c.style.pointerEvents = "none"; c.removeAttribute("data-i"); return c.outerHTML; });

// ---- l'écoute en grand
const ECOUTE = (() => {
  const b = document.createElement("section"); b.className = "ec"; b.hidden = true; b.tabIndex = -1; b.setAttribute("aria-label", "Écoute en grand");
  const ic = d => `<svg viewBox="0 0 24 24"><path d="${d}" fill="currentColor"/></svg>`;
  b.innerHTML = `<div class="sup"></div><div class="mots"><p class="de"></p><h2></h2><p class="ap"></p></div><div class="fil" role="slider" aria-label="Avancer dans le morceau"><i></i><s></s></div><div class="tps"><span></span><span></span></div>
<nav><button class="sortie"><i>×</i><span>Fermer</span></button><div class="cm"><button data-d="-1" aria-label="Précédent">${ic("M19 5v14L8 12zM5 5h2v14H5z")}</button><button class="play" aria-label="Lecture ou pause"><svg viewBox="0 0 24 24"><path class="l" d="M7 4v16l13-8z" fill="currentColor"/><path class="s" d="M6 4h4v16H6zM14 4h4v16h-4z" fill="currentColor"/></svg></button><button data-d="1" aria-label="Suivant">${ic("M5 5v14l11-7zM17 5h2v14h-2z")}</button></div><div class="dr"><button class="ouvre"></button>${document.fullscreenEnabled ? '<button class="pl-e">Plein écran</button>' : ""}</div></nav>`;
  document.body.appendChild(b); const Q = s => b.querySelector(s), OB = window.INFRA_OBJET; let ouvert = false, vu = "", dernier = 0, ang = [0, 0], vit = 0, t0 = 0, veille = null;
  async function support(l) {
    const S = Q(".sup"), cle = l.support == "cd" ? "cd" + l.slug : l.support == "k7" ? "k7" + l.id : "vinyle"; if (vu == cle) return; vu = cle; const neuf = document.createElement("div"); neuf.className = "un " + l.support;
    if (l.support == "k7") { const k = K7.fiche(l.id); neuf.innerHTML = `<div class="k7c"><span class="cote a">${K7.dessinCote(k, "a")}</span><span class="cote b">${K7.dessinCote(k, "b")}</span></div>`; b.style.setProperty("--fd", "#0a0000"); b.style.setProperty("--en", "#fff"); b.style.setProperty("--tx", "#fff"); b.style.setProperty("--po", ""); }
    else if (l.support == "vinyle") { neuf.innerHTML = VIN; b.style.setProperty("--fd", "#0a0000"); b.style.setProperty("--en", "#fff"); b.style.setProperty("--tx", "#fff"); b.style.setProperty("--po", ""); }
    else {
      const X = await OB.faces({ slug: l.slug, cover: `grandes/${l.slug}.webp`, phrase: "" }); if (vu != cle) return; neuf.innerHTML = LECT(X.dessin ? "../assets/music/livrets/cd-lumiere-plein.webp" : "cd-lumiere-plein.webp", "Lecture ou pause");
      b.style.setProperty("--fd", X.E[0]); { const c = (/^#\w{6}/.test(X.E[0]) ? X.E[0] : "#0a0000").match(/\w\w/g).map(h => parseInt(h, 16)); b.style.setProperty("--tx", c[0] * .3 + c[1] * .59 + c[2] * .11 > 140 ? "#0a0000" : "#fff"); } b.style.setProperty("--en", X.E[2]); b.style.setProperty("--po", X.X.police.replace(/"/g, "'"));
      graver(neuf.querySelector(".lect"), X.dessin ? X.cd : `<svg><image href="grandes/${l.slug}.webp" width="1000" height="1000" preserveAspectRatio="xMidYMid slice"/></svg>`, X.centre ? .127 : .19).then(z => z.slug = l.slug).catch(() => {}); Q("h2").textContent = "";
    }
    const av = S.querySelector(".un:not(.part)"); if (av) { av.classList.add("part"); setTimeout(() => av.remove(), DOUX ? 600 : 0); } S.appendChild(neuf); requestAnimationFrame(() => requestAnimationFrame(() => neuf.classList.add("la")));
  }
  function suivre() {
    const l = lecture(); B.classList.toggle("joue", !!(l && l.joue)); const p = q(".mbar .voir b"), s = q(".mbar .voir small"); const t = l ? l.t : "Écouter", a = l ? l.a : ""; if (p.textContent != t) p.textContent = t; if (s.textContent != a) s.textContent = a; q(".mbar").classList.toggle("lit", !!(l && l.joue)); marquerSons();
    if (!ouvert) return; if (!l) return fermer(); support(l); b.classList.toggle("lit", l.joue); b.dataset.support = l.support; const h = Q("h2"); if (h.textContent != l.t) { h.textContent = l.t; let z = Math.min(1, 9 / Math.max(4, l.t.length)); const mettre = () => h.style.setProperty("--z", z.toFixed(3)); h.style.overflowWrap = "normal"; mettre(); while (h.scrollWidth > h.clientWidth + 2 && z > .2) { z *= .93; mettre(); } h.style.overflowWrap = ""; }
    const de = l.support == "cd" ? `${l.a}, titre ${l.i + 1} sur ${l.al.tracks.length}` : l.support == "k7" ? (l.face == "a" ? "Face A, l’original" : "Face B, mon morceau") : "33 tours"; if (Q(".de").textContent != de) Q(".de").textContent = de; const ap = l.support == "cd" ? (l.al.tracks[l.i + 1] ? "Ensuite, " + l.al.tracks[l.i + 1].title : "Dernier titre") : l.a; if (Q(".ap").textContent != ap) Q(".ap").textContent = ap;
    const x = l.dur ? Math.min(100, l.time / l.dur * 100) : 0; Q(".fil i").style.width = Q(".fil s").style.left = x + "%"; const [c, d] = b.querySelectorAll(".tps span"); c.textContent = minutes(l.time); d.textContent = l.dur ? minutes(l.dur) : ""; const o = l.support == "cd" ? "Ouvrir l’album" : l.support == "k7" ? "Voir la cassette" : ""; if (Q(".ouvre").textContent != o) Q(".ouvre").textContent = o; Q(".ouvre").hidden = !o;
    if (l.support == "k7") { const c = Q(".un:not(.part) .k7c"); if (c) { c.classList.toggle("b", l.face == "b"); const f = c.querySelector(".cote." + l.face); if (f && l.dur) K7.bobines(f, l.time / l.dur); } }
    b.classList.toggle("calme", l.joue && performance.now() - dernier > 3200);
  }
  setInterval(suivre, 250);
  (function rouler(t) { const dt = Math.min(.05, (t - t0) / 1000 || 0); t0 = t; if (ouvert && b.dataset.support == "k7") { vit += ((b.classList.contains("lit") && DOUX ? 1 : 0) - vit) * (1 - Math.exp(-dt / .18)); const c = Q(".un:not(.part) .k7c"), f = c && c.querySelector(c.classList.contains("b") ? ".cote.b" : ".cote.a"); if (f && f._r && vit > .003) f.querySelectorAll(".roue svg,.roue img").forEach((e, i) => { ang[i] = (ang[i] - 476 / f._r[i] * dt * vit * 180 / Math.PI) % 360; e.style.transform = `rotate(${ang[i]}deg)`; }); } requestAnimationFrame(rouler); })(0);
  const reveil = () => { dernier = performance.now(); b.classList.remove("calme"); };
  async function ouvrir() { if (ouvert || !lecture()) return; ouvert = true; vu = ""; Q(".sup").innerHTML = ""; b.hidden = false; reveil(); suivre(); history.pushState({ ec: 1 }, ""); requestAnimationFrame(() => b.classList.add("on")); b.focus({ preventScroll: true }); try { veille = await navigator.wakeLock.request("screen"); } catch (_e) { /* pas grave */ } }
  async function fermer() { if (!ouvert) return; rendre("ec"); ouvert = false; b.classList.remove("on"); if (veille) { veille.release().catch(() => {}); veille = null; } await att(DOUX ? 420 : 0); if (ouvert) return; b.hidden = true; Q(".sup").innerHTML = ""; LECTEURS.splice(0, LECTEURS.length, ...LECTEURS.filter(l => l.hote.isConnected)); if (document.activeElement) document.activeElement.blur(); }
  async function voir() { const l = lecture(); await fermer(); if (!l) return; if (l.support == "k7") return K7.ouvert ? 0 : K7.ouvrir(); const a = ALBUMS.find(a => a.s == l.slug); if (a && !ALBUM.ouvert) ALBUM.ouvrir(a.u, PP[2 * cur] || PP[2 * cur - 1]); }
  function touche(e) { if (e.metaKey || e.ctrlKey || e.altKey) return; reveil(); const st = () => { e.preventDefault(); e.stopImmediatePropagation(); }, k = e.key; if (k == "Tab") return; if (k == "Enter" && document.activeElement.matches(".ec button")) return; st(); if (e.repeat) return;
    if (k == "Escape" || k == "ArrowUp") fermer(); else if (k == " ") basculerSon(); else if (k == "ArrowRight") changerSon(1); else if (k == "ArrowLeft") changerSon(-1); else if (k == "Enter" || k == "ArrowDown") voir(); else if (k.toLowerCase() == "f") PLEIN(); }
  ["pointermove", "pointerdown"].forEach(n => b.addEventListener(n, reveil));
  const fil = Q(".fil"); let tire = false; const va = e => { const r = fil.getBoundingClientRect(); placerSon(Math.max(0, Math.min(.999, (e.clientX - r.left) / r.width))); suivre(); }; fil.addEventListener("pointerdown", e => { tire = true; fil.setPointerCapture(e.pointerId); va(e); }); fil.addEventListener("pointermove", e => tire && va(e)); ["pointerup", "pointercancel"].forEach(x => fil.addEventListener(x, () => tire = false));
  b.addEventListener("click", e => { e.stopPropagation(); const x = e.target.closest("button"); if (!x) { if (e.target.closest(".un")) basculerSon(); return; } if (x.matches(".sortie")) fermer(); else if (x.matches(".play,.cd")) basculerSon(); else if (x.dataset.d) changerSon(+x.dataset.d); else if (x.matches(".pl-e")) PLEIN(); else if (x.matches(".ouvre")) voir(); });
  return { ouvrir, fermer, touche, get ouvert() { return ouvert; } };
})();

// ---- la recherche : albums, morceaux, samples, et tout ce qui est écrit dans le magazine
const RECH = (() => {
  const b = document.createElement("section"); b.className = "re"; b.hidden = true; b.setAttribute("aria-label", "Chercher"); b.innerHTML = `<label><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21"/></svg><input type="text" inputmode="search" enterkeyhint="search" autocomplete="off" spellcheck="false" placeholder="Un album, un titre, un artiste, un mot" aria-label="Chercher dans tout le site"></label><div class="res" aria-live="polite"></div><button class="sortie"><i>×</i><span>Fermer</span></button>`;
  document.body.appendChild(b); const I = b.querySelector("input"), R = b.querySelector(".res"), net = s => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[’']/g, " ").toLowerCase(); let ouvert = false, X = null, L = [], sel = 0;
  const indexer = () => X ||= Promise.all([catalogue(), K7.donnees(), typeof APROPOS == "undefined" ? [] : APROPOS.index().catch(() => [])]).then(([c, S, X]) => {
    const l = []; c.albums.forEach(a => { const A = ALBUMS.find(x => x.s == a.slug); if (!A) return; l.push({ g: "Albums", t: a.title, s: `${a.tracks.length} titres`, img: `covers/${a.slug}.webp`, m: net(a.title + " " + a.slug), f: () => ALBUM.ouvrir(A.u, PP[2 * cur] || PP[1]) }); a.tracks.forEach((t, i) => l.push({ g: "Morceaux", t: t.title, s: a.title, img: `covers/${a.slug}.webp`, m: net(t.title), n: net(a.title), f: () => jouerAlbum(a.slug, i) })); });
    S.forEach(k => l.push({ g: "Samples", t: k.t, s: `${k.a}${k.an ? ", " + k.an : ""}. Dans ${k.tr}`, img: k.img, m: net(k.t + " " + k.a), n: k.mot, f: () => K7.mettre(k.id) }));
    X.filter(x => x.g != "Crédits").forEach(x => l.push({ g: x.g, t: x.t, s: x.s || "À propos", m: net(x.t), n: net(x.s), f: async () => { aller(PG.apropos + x.plus); await att(1100); x.choisir(); } }));
    const d = document.createElement("div"); T.forEach((o, i) => { if (!/class="mg|class="dit"|class="insp|class="mon|class="apr/.test(o.h)) return; const tp = document.createElement("template"); tp.innerHTML = o.h; tp.content.querySelectorAll("svg,p.sur,.cr,.lg,figcaption,.mac").forEach(e => e.remove()); const h = tp.content.querySelector("h2,h3"), x = tp.content.textContent.replace(/\s+/g, " ").trim(), v = Math.ceil(i / 2), c = NOMS.find(c => PG[c[1]] == chapitre(v)); l.push({ g: "Dans le magazine", t: h ? h.textContent.trim() : x.split(/[.:?]/)[0].slice(0, 70), s: c ? c[0] : "INFRA", x, m: net(h ? h.textContent : ""), n: net(x), f: () => aller(v) }); });
    return l; });
  setTimeout(() => indexer().catch(() => X = null), 6000);
  async function chercher() {
    const v = net(I.value).split(/\s+/).filter(Boolean); let l; try { l = await indexer(); } catch (_e) { X = null; R.innerHTML = "<p>La recherche n’arrive pas. Réessaie dans un instant.</p>"; return; }
    if (!v.length) { L = NOMS.map(c => ({ g: "Aller à", t: c[0], s: "", f: () => aller(PG[c[1]]) })); return peindre(); }
    const G = {}; l.map(o => { const a = v.every(w => o.m.includes(w)), z = a ? (o.m.startsWith(v[0]) ? 0 : 1) : v.every(w => (o.m + " " + (o.n || "")).includes(w)) ? 2 : 9; return { o, z }; }).filter(r => r.z < 9).sort((a, b) => a.z - b.z).forEach(({ o }) => (G[o.g] ||= []).push(o));
    L = ["Albums", "Morceaux", "Samples", "Lexique", "Outils", "Applications", "Dans le magazine"].flatMap(g => (G[g] || []).slice(0, g == "Albums" || g == "Lexique" || g == "Outils" ? 4 : 6)); peindre(v);
  }
  function extrait(o, v) { if (!o.x || !v) return o.s; const i = net(o.x).indexOf(v[0]); return i < 40 ? o.s : o.s + ". …" + o.x.slice(Math.max(0, i - 30), i + 60).trim() + "…"; }
  function peindre(v) { sel = 0; let g = ""; R.innerHTML = L.map((o, i) => `${o.g != g ? `<h3>${g = o.g}</h3>` : ""}<button data-i="${i}">${o.img ? `<img src="${o.img}" alt="">` : ""}<span><b>${esc(o.t)}</b><small>${esc(extrait(o, v))}</small></span></button>`).join("") || "<p>Rien à ce nom. Essaie un artiste, un album ou un mot du titre.</p>"; R.scrollTop = 0; marquer(); }
  const marquer = () => R.querySelectorAll("button").forEach((e, i) => { e.classList.toggle("ici", i == sel); if (i == sel && sel) e.scrollIntoView({ block: "nearest" }); });
  function ouvrir(c = "") { if (ouvert) return; ouvert = true; b.hidden = false; I.value = c; history.pushState({ re: 1 }, ""); requestAnimationFrame(() => b.classList.add("on")); I.focus(); chercher(); }
  async function fermer() { if (!ouvert) return; rendre("re"); ouvert = false; b.classList.remove("on"); I.blur(); await att(DOUX ? 220 : 0); if (!ouvert) b.hidden = true; }
  async function prendreR(i) { const o = L[i]; if (!o) return; await fermer(); if (o.g != "Morceaux") { if (K7.ouvert && o.g != "Samples") await K7.fermer(); if (ALBUM.ouvert) await ALBUM.fermer(); if (sec.classList.contains("on")) await sortir(); } o.f(); if (o.g == "Morceaux") vuOuvre(); }
  const vuOuvre = () => { let n = 0; const z = setInterval(() => { if (lecture()) { clearInterval(z); if (!ALBUM.ouvert) ECOUTE.ouvrir(); } if (++n > 40) clearInterval(z); }, 120); };
  function touche(e) { if (e.metaKey || e.ctrlKey || e.altKey) return; const st = () => { e.preventDefault(); e.stopImmediatePropagation(); }; if (e.key == "Escape") { st(); if (I.value) { I.value = ""; return chercher(); } return fermer(); } if (e.key == "ArrowDown" || e.key == "ArrowUp") { st(); sel = Math.max(0, Math.min(L.length - 1, sel + (e.key == "ArrowDown" ? 1 : -1))); return marquer(); } if (e.key == "Enter") { st(); if (!e.repeat) prendreR(sel); return; } if (e.key != "Tab" && document.activeElement != I) I.focus(); }
  I.addEventListener("input", chercher); b.addEventListener("click", e => { e.stopPropagation(); const x = e.target.closest("button"); if (!x) return; if (x.matches(".sortie")) return fermer(); prendreR(+x.dataset.i); });
  return { ouvrir, fermer, touche, get ouvert() { return ouvert; } };
})();
// le sommaire de la première page
T[2 * PG.edito - 1].monter = el => { el.querySelector(".somm").innerHTML = NOMS.map(([t, k]) => `<li><button data-va="${PG[k]}"><b>${t}</b><span>${2 * PG[k]}</span></button></li>`).join(""); };
[2 * PG.edito - 1].forEach(i => { if (PP[i]._m) T[i].monter(PP[i]); });
