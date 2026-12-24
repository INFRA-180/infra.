"use strict";
/* À propos en magazine : crédits, lexique, outils, applications, mode d'emploi. Nombres : public/data/credits.json (24/12/2026).
   Quatre doubles pages changent sous le doigt : à gauche on choisit, à droite on lit (duo). Leurs données sont chargées une fois, quand la page est montée. */
const APROPOS = (() => {
  const I = "images/apropos/", E = "../sections/outils_monde/", LX = "../sections/credits/", IC = "../assets/apps/unis/";
  const e = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const texte = (t, h, pied = "") => `<div class="apr mg"><h2>${t}</h2><div class="tx">${h}</div>${pied}</div>`;
  const vers = (t, plus) => `<p class="act"><button class="ln" data-va-nom="apropos" data-plus="${plus}">${t}</button></p>`;
  const lignes = l => `<dl class="li">${l.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join("")}</dl>`;
  const mots = l => `<dl class="mots">${l.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join("")}</dl>`;

  // ---- les données, une seule fois
  const faits = {}, une = (k, f) => faits[k] ||= f().catch(x => { delete faits[k]; throw x; });
  const script = src => une(src, () => new Promise((ok, ko) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = () => { s.remove(); ko(Error(src)); }; document.head.append(s); }));
  const json = u => une(u, () => fetch(u).then(r => { if (!r.ok) throw Error(u); return r.json(); }));
  const albumDe = t => ALBUMS.find(a => a.t.normalize("NFC") == String(t).normalize("NFC"));
  const MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
  const jour = d => d ? +d.slice(8, 10) + " " + MOIS[+d.slice(5, 7) - 1] + " " + d.slice(0, 4) + (d[10] ? ", " + +d.slice(11, 13) + " h " + d.slice(14, 16) : "") : "";
  const mois = d => MOIS[+d.slice(5, 7) - 1] + " " + d.slice(0, 4), pl = (n, m) => n + " " + m + (n > 1 ? m.endsWith("eau") ? "x" : "s" : "");
  const h3 = t => `<h3>${t}</h3>`, p = t => `<p>${t}</p>`, lien = (u, t) => `<a href="${e(u)}" target="_blank" rel="noopener">${e(t)}</a>`;

  // ---- une double page qui change : ce qui dépasse passe sous « Suite », jamais coupé
  function duo({ titre, charger, groupes, fiche, grille }) {
    const Z = { g: 0, m: 0, sous: null }, C = {}; let D = null, G = null;
    const suite = (R, k) => {
      const z = R.querySelector(".zo"), b = R.querySelector(".suite"); if (!z || !b) return; const L = [...z.children]; b.hidden = true; L.forEach(x => x.hidden = false);
      // mesuré à plat (offset) : la page peut être en train de tourner
      const ranger = () => { const H = z.clientHeight + 1, lg = parseFloat(getComputedStyle(z).lineHeight) || 20; // une phrase reprise en début de ligne peut prendre une ligne de plus
        let n = 0, t0 = 0; L.forEach((x, i) => { const h = x.offsetTop, bas = h + x.offsetHeight; if (i && bas - t0 > H) { n++; if (L[i - 1].matches("h3")) { L[i - 1]._n = n; t0 = L[i - 1].offsetTop; } else t0 = x.matches("span") ? h - lg : h; } x._n = n; }); return n + 1; };
      let N = ranger(); if (N > 1) { b.hidden = false; b.textContent = "Début, 8 sur 8"; N = ranger(); } R._k = N ? (k || 0) % N : 0; L.forEach(x => x.hidden = x._n != R._k); b.textContent = R._k + 1 < N ? `Suite, ${R._k + 1} sur ${N}` : `Début, ${N} sur ${N}`;
    };
    const marquer = () => { if (!C.g) return; C.g.querySelectorAll("[data-k]").forEach(b => { const [t, v] = b.dataset.k.split(":"); if (t == "g" || t == "m") { const o = +v == (t == "g" ? Z.g : Z.m); b.classList.toggle("ici", o); o ? b.setAttribute("aria-current", "true") : b.removeAttribute("aria-current"); } }); };
    const gauche = k => {
      const R = C.g; if (!R || !G) return; const it = G[Z.g].items;
      if (grille) R.innerHTML = `<div class="gri"><h2>${titre}</h2>${it.map((x, i) => `<button class="mot-k" data-k="m:${i}" aria-label="${e(x.nom)}">${x.img}</button>`).join("")}</div>`;
      else { R.innerHTML = `<h2>${titre}</h2>${G.length > 1 ? `<div class="fam">${G.map((g, i) => `<button class="mot-k" data-k="g:${i}">${e(g.nom)}</button>`).join("")}</div>` : ""}<div class="zo ${it[0].img ? "ico" : "flot"}">${it.map((x, i) => `<button class="mot-k" data-k="m:${i}">${x.img || ""}<b dir="auto">${e(x.nom)}</b></button>`).join("")}</div><button class="ln suite" data-k="s" hidden></button>`; suite(R, k); }
      marquer();
    };
    const droite = k => { const R = C.d; if (!R || !G) return; const F = fiche(D, G[Z.g].items[Z.m], Z.sous); R.innerHTML = (F.tete || "") + `<div class="zo bl ${F.cl || ""}">${F.blocs.join("")}</div><p class="act"><button class="ln suite" data-k="s" hidden></button>${F.pied || ""}</p>`; suite(R, k); R.querySelectorAll(".tete img").forEach(i => i.complete || i.addEventListener("load", () => suite(R, R._k), { once: true })); if (typeof marquerSons == "function") marquerSons(); };
    const faire = (R, k) => { const [t, v] = k.split(":");
      if (t == "s") return suite(R, R._k + 1);
      if (t == "g") { if (+v != Z.g) { Z.g = +v; Z.m = 0; Z.sous = null; const it = G[Z.g].items; if (C.g) { const n = document.activeElement && C.g.contains(document.activeElement); gauche(); if (n) C.g.querySelector(`[data-k="${k}"]`)?.focus({ preventScroll: true }); } if (it) droite(); } return; }
      if (t == "m") { if (+v == Z.m && Z.sous == null) return; Z.m = +v; Z.sous = null; marquer(); return droite(); }
      if (t == "x") { Z.sous = v === "" ? null : +v; droite(); } };
    const page = c => ({
      h: `<div class="apr duo ${c}">${c == "g" ? `<h2>${titre}</h2>` : ""}</div>`,
      monter(el) {
        const R = C[c] = el.querySelector(".duo"); let x0 = 0, y0 = 0, l0 = 0;
        R.addEventListener("pointerdown", v => { x0 = v.clientX; y0 = v.clientY; });
        R.addEventListener("click", v => { if (v.detail && Math.hypot(v.clientX - x0, v.clientY - y0) > 9) return; if (v.target.closest("a")) return v.stopPropagation(); const b = v.target.closest("button"); if (b && b.dataset.k != null) { v.stopPropagation(); return faire(R, b.dataset.k); } if (!b && v.target.closest(".zo,.fam")) v.stopPropagation(); });
        R.addEventListener("focusin", v => { const b = v.target.closest('.choisi[data-k^="m:"]'); if (b) faire(R, b.dataset.k); });
        R._ro = new ResizeObserver(() => { const l = R.clientWidth; if (l && l != l0) { const avant = l0; l0 = l; if (avant && G) suite(R, R._k); } }); R._ro.observe(R);
        const tracer = () => c == "g" ? gauche() : droite();
        charger().then(d => { D = d; G ||= groupes(d); if (C[c] == R) tracer(); }).catch(() => { if (C[c] == R) R.innerHTML += `<div class="zo"><p>La page n’arrive pas. Tourne-la et reviens.</p></div>`; });
      },
      demonter() { const R = C[c]; if (R) R._ro.disconnect(); C[c] = null; }
    });
    return { pages: [page("g"), page("d")], async tout() { D ||= await charger(); return (G ||= groupes(D)).flatMap((g, gi) => g.items.map((x, mi) => ({ nom: x.nom, groupe: g.nom, choisir() { Z.g = gi; Z.m = mi; Z.sous = null; gauche(); droite(); } }))); } };
  }
  const phrases = t => String(t).replace(/([.!?…][»”")\u00a0]*)\s+/g, "$1 \u0001").split("\u0001").filter(Boolean).map(x => `<span>${e(x)}</span>`).join(""); // jamais un mot perdu, même autour des sigles
  // marge blanche des photos de catalogue : [gauche, haut, largeur, hauteur] en parts de l'image, et la forme de ce qui reste
  const photo = (img, c) => c ? `<div class="cad" style="--f:${c[4]}"><img src="${e(img)}" alt="" draggable="false" style="width:${(100 / c[2]).toFixed(2)}%;left:${(-100 * c[0] / c[2]).toFixed(2)}%;top:${(-100 * c[1] / c[3]).toFixed(2)}%"></div>` : `<img src="${e(img)}" alt="" draggable="false">`;
  const tete = (img, nom, sous, cr, c) => `<div class="tete${[...nom].length > 22 ? " lg" : ""}">${img ? `<div class="im">${photo(img, c)}${cr ? `<p class="pe">${cr}</p>` : ""}</div>` : ""}<h2 dir="auto" style="--n:${Math.min(1, Math.max(.6, 15 / Math.max(6, [...nom].length))).toFixed(2)}">${e(nom)}</h2>${sous ? `<p class="so">${sous}</p>` : ""}</div>`;

  // ---- les crédits : un album, puis un morceau
  const credits = duo({
    titre: "Crédits", grille: 1,
    charger: () => Promise.all([json("../data/credits.json?v=audiofix568-20261224"), json("../data/tracks.json?v=audiofix568-20261224"), json("../data/samples.json?v=audiofix568-20261224"), json("../data/pochettes.json?v=audiofix568-20261224")]).then(([C, T, S, P]) => ({ C, T, S, P })),
    groupes: D => [{ nom: "Albums", items: D.T.albums.map(a => ({ nom: a.title, a, img: `<img src="covers/${e((albumDe(a.title) || { s: a.slug }).s)}.webp" alt="" draggable="false">` })) }],
    fiche(D, { a }, n) {
      const K = D.C.albums[a.slug] || {}, X = albumDe(a.title), nom = id => D.C.plugins[id] && e(D.C.plugins[id][0]), net = s => String(s).normalize("NFC").trim().toLocaleUpperCase("fr");
      const boutons = X ? `<button class="ln" data-jouer="${e(X.s)}">Écouter</button> <button class="ln" data-u="${e(X.u)}">Ouvrir l’album</button>` : "";
      if (n == null) {
        const d = Object.values(K).map(c => c.s).filter(Boolean).sort(), f = Object.values(K).map(c => c.e || c.s).filter(Boolean).sort(), po = D.P.albums[a.slug], min = Math.round(a.tracks.reduce((s, t) => s + (t.seconds || 0), 0) / 60);
        const quand = d.length ? (mois(d[0]) == mois(f.at(-1)) ? "Fait en " + mois(d[0]) : "Fait de " + mois(d[0]) + " à " + mois(f.at(-1))) + ". " : "";
        return { tete: tete("", a.title, `${pl(a.tracks.length, "titre")}, ${min} minutes. ${quand}Production, arrangement, mixage, mastering : INFRA.`), blocs: [...a.tracks.map((t, i) => `<button class="mot-k ti" data-k="x:${i}"><i>${i + 1}</i><b dir="auto">${e(t.title)}</b><small>${K[i + 1] && K[i + 1].b ? Math.round(K[i + 1].b) + " bpm" : ""}</small></button>`), ...(po && po.credit ? [`<p class="pe">Pochette : ${e(po.titre)}. ${e(po.credit)}${po.source ? ", " + lien(po.source, po.site || "source") : ""}</p>`] : [])], pied: boutons };
      }
      const t = a.tracks[n], c = K[n + 1] || {}, al = D.S.albums.find(x => net(x.title) == net(a.title)), st = al && al.tracks.find(x => net(x.title) == net(t.title)), B = [];
      if (c.h || c.s) { B.push(h3("La session")); B.push(p(`Commencé le ${jour(c.h || c.s)}.`)); if ((c.he || c.e) && (c.he || c.e) != (c.h || c.s)) B.push(p(`Fini le ${jour(c.he || c.e)}.`)); const k = c.k || []; B.push(p([c.b && Math.round(c.b) + " bpm", k[0] && pl(k[0], "piste") + " audio", k[1] && pl(k[1], "piste") + " MIDI", c.v && "Ableton Live " + e(c.v)].filter(Boolean).join(", ") + ".")); }
      if (st && st.items.length) { B.push(h3("Ce que j’ai samplé")); st.items.forEach(s => B.push(p(`<b>${e(s.t)}</b>${s.a ? ", " + e(s.a) : ""}${s.an ? ", " + e(s.an) : ""}`))); }
      if (c.vx && c.vx.length) { B.push(h3("Les voix")); c.vx.forEach(v => B.push(p(`<b>${e(v[0])}</b>${v[1] ? ", " + e(v[1]) : ""}`))); }
      if (c.in && c.in.length) { B.push(h3("Les instruments")); c.in.forEach(x => B.push(p(e(x[0]) + (x[1] ? ", " + e(x[1]) : "")))); }
      if (c.sp && c.sp.length) { B.push(h3("Les sons")); c.sp.forEach(x => B.push(p(`${e(x[1] || x[0])}${x[1] ? ", " + e(x[0]) : ""}`))); }
      if (c.m && c.m.length) { B.push(h3("Le mastering, dans l’ordre")); B.push(p(c.m.map(nom).filter(Boolean).join(", ") + ".")); }
      const pi = (c.p || []).map(x => [x[0], [...new Set(x[1].map(nom).filter(Boolean))]]).filter(x => x[1].length); if (pi.length) { B.push(h3("Piste par piste")); pi.forEach(x => B.push(p(`<b>${e(x[0])}</b> ${x[1].join(", ")}`))); }
      if (!B.length) B.push(p("Pas de détail pour ce morceau."));
      return { tete: tete("", t.title, `${e(a.title)}, titre ${n + 1}, ${e(t.duration)}`), blocs: B, pied: `<button class="ln" data-k="x:">Tous les titres</button>` };
    }
  });

  // ---- les voix : une fiche par artiste (INFRA, 24/12/2026 : « pour les acapellas, une page avec un wiki et chaque artiste »)
  const voix = duo({
    titre: "Les voix",
    charger: () => script("voix-donnees.js?v=audiofix568-20261224").then(() => window.VOIX_D),
    groupes: D => ["France", "États-Unis", "Europe", "Afrique", "Amérique latine et Caraïbes", "Japon et Moyen-Orient", "À trouver"].map((nom, g) => ({ nom, items: D.filter(x => x.g == g).map(x => ({ nom: x.n, x })) })).filter(g => g.items.length),
    fiche(D, { x }, n) {
      const pr = x.p, po = !pr && x.m.map(m => m[1]).sort((a, b) => x.m.filter(m => m[1] == b).length - x.m.filter(m => m[1] == a).length)[0], lieu = [x.v, x.c != x.v && !/ puis /.test(x.v) && x.c].filter(Boolean).join(", "), k = x.m.length, bio = [phrases(x.q || "Je n’ai rien trouvé de sûr sur cette voix. Si tu la connais, dis-le-moi.")];
      const sons = x.m.map(([t, s, i, m]) => `<button class="son vx" data-titre="${e(s)}:${i}" data-son="${e(s) + i}"><i aria-hidden="true"></i><b dir="auto">${e(m)}</b><small dir="auto">${e(t)}</small></button>`);
      const src = [...(pr ? [`<p class="pe">Image : ${lien(pr.u, pr.a)}, ${e(pr.l)}. Recadrée, recoloriée en infrarouge.</p>`] : [`<p class="pe">Pas encore de photo libre${po == "salam" ? "" : " : c’est la pochette de " + e((ALBUMS.find(a => a.s == po) || { t: "l’album" }).t)}.</p>`]), ...(x.s.length ? [`<p class="pe">Sources : ${x.s.map(u => lien(u, new URL(u).hostname.replace(/^(www|m|\w\w)\./, ""))).join(", ")}</p>`] : [])], ici = k > 1 ? `Dans ${k} de mes morceaux` : "Dans mon morceau";
      // sur Mac, une longue liste a sa page ; sur iPhone tout se suit
      const long = !document.body.classList.contains("vt") && k > 1;
      if (n != null) return { tete: tete("", x.n, ici), cl: "deux", blocs: sons.slice(n * 22, n * 22 + 22), pied: (k > 22 ? `<button class="ln" data-k="x:${(n + 1) % Math.ceil(k / 22)}">Suite, ${n + 1} sur ${Math.ceil(k / 22)}</button>` : "") + `<button class="ln" data-k="x:">Sa fiche</button>` };
      return { tete: tete(I + "voix/" + (pr ? pr.f : "pochette-" + po + ".webp"), x.n, e(lieu)).replace('class="tete', 'class="tete por'), blocs: long ? [...bio, ...src] : [...bio, h3(ici), ...sons, ...src], pied: long ? `<button class="ln" data-k="x:0">Écouter ses ${k} morceaux</button>` : "" };
    }
  });

  // ---- le lexique : 128 mots, neuf familles
  const lexique = duo({
    titre: "128 mots",
    charger: () => Promise.all([script(LX + "lexique-data.js"), script(LX + "lexique-images.js"), script("apropos-donnees.js?v=audiofix568-20261224")]).then(() => ({ L: window.LEXIQUE, M: window.LEXIMG, R: window.APROPOS_D.recits })),
    groupes: D => ["cosmos", "divin", "atome", "science", "terre", "marseille", "arabe", "japon", "doux"].map(f => ({ nom: D.L.familles[f][0], items: D.L.mots.filter(m => m[2][0] == f).map(m => ({ nom: m[0], m })) })),
    fiche(D, { m }) {
      const im = D.M[m[0]], X = albumDe(m[1] == "album" ? m[0] : m[1]), r = D.R[m[0]];
      return { tete: tete(im && new URL(im.f, new URL(LX, location.href)).href, m[0], e(m[3]), im && (im.u ? lien(im.u, im.c) : e(im.c))), blocs: r ? [phrases(r)] : [], pied: X ? `<button class="ln" data-u="${e(X.u)}">${m[1] == "album" ? "Ouvrir l’album" : "Sur l’album " + e(X.t)}</button>` : "" };
    }
  });

  // ---- les outils : les machines imitées, les logiciels, le matériel
  const outils = duo({
    titre: "Tous mes outils",
    charger: () => Promise.all(["outils.js", "fiches_plugins.js", "vst.js", "temps.js"].map(f => script(E + f)).concat(script("apropos-donnees.js?v=audiofix568-20261224"))).then(() => ({ O: window.OUTILS, F: window.FICHES_PLUGINS, V: window.VST, T: window.TEMPS, M: window.APROPOS_D.machines, K: window.APROPOS_D.cadres })),
    groupes(D) {
      const n = o => new Set(o.map(x => x[0] + "|" + x[1])).size, maj = s => s[0].toUpperCase() + s.slice(1), F = {}; D.O.plugins.forEach(x => (F[x.famille] ||= []).push({ nom: x.nom, x, n: n(x.ou) }));
      const mac = D.T.machines.map(x => ({ nom: maj(x.nom), mac: x, n: n(D.O.plugins.filter(y => x.plugins.includes(y.nom)).flatMap(y => y.ou)) }));
      const tri = l => l.sort((a, b) => b.n - a.n), ordre = ["Instruments", "Égaliseurs", "Compression", "Limiteurs", "Saturation et bande", "Espace", "Modulation", "Filtres", "Outils", "Autres"];
      return [{ nom: "Les machines imitées", items: tri(mac) }, ...ordre.filter(f => F[f]).map(f => ({ nom: f, items: tri(F[f]) })), { nom: "Le matériel", items: Object.entries(D.O.materiel).map(([k, v]) => ({ nom: k, mat: v })) }];
    },
    fiche(D, it) {
      const sur = it.n ? p(`Sur ${pl(it.n, "morceau")}.`) : "";
      if (it.mac) { const m = it.mac; return { tete: tete(E + m.photo, it.nom, e([m.fabricant, m.ville, m.pays, m.annee].filter(Boolean).join(", ")), `${m.commons ? lien(m.commons, m.auteur) : e(m.auteur)}${m.licence && !/^droits/.test(m.licence) ? ", " + e(m.licence) : ""}`, D.K[m.photo]), blocs: [phrases(D.M[m.nom] || m.fait), sur, p("Je l’utilise en logiciel : " + e(m.plugins.join(", ")) + ".")].filter(Boolean) }; }
      if (it.mat) { const v = D.V.materiel[it.nom]; return { tete: tete(v && E + v.f, it.nom, "", v && (v.page ? lien(v.page, v.auteur) : e(v.auteur)), D.K[v && v.f]), blocs: [...it.mat.etapes.map(x => p(`<b>${e(x.quoi[0].toUpperCase() + x.quoi.slice(1))}</b> ${e(x.ville)}, ${e(x.pays)}`))]}; }
      const x = it.x, f = D.F[x.nom] || {}, v = D.V.plugins[x.nom], c = {}; x.ou.forEach(o => c[o[0]] = (c[o[0]] || 0) + 1);
      return { tete: tete(v && E + v.f, x.nom, e([f.quoi && f.quoi[0].toUpperCase() + f.quoi.slice(1), x.marque].filter(Boolean).join(", ")), "", D.K[v && v.f]), blocs: [(f.explique || f.histoire) && phrases([f.explique, f.histoire].filter(Boolean).join(" ")), x.modele && p("Il imite : " + e(x.modele) + "."), sur, "<span>Albums : </span>" + Object.entries(c).sort((a, b) => b[1] - a[1]).map(([a, n], i, l) => `<span><bdi>${e(a)}</bdi> ${n}${i < l.length - 1 ? ", " : "."}</span>`).join("")].filter(Boolean) };
    }
  });

  // ---- les applications, avec leurs téléchargements
  const applis = duo({
    titre: "Mes applications",
    charger: () => Promise.all([json("../data/apps.json?v=audiofix568-20261224"), script("apropos-donnees.js?v=audiofix568-20261224")]).then(([J]) => ({ J: J.apps, A: window.APROPOS_D })),
    groupes: D => [{ nom: "Applications", items: ["vizu", "seek", "ytb", "extract", "semilog", "sync", "bala", "photo", "obd"].map(id => D.A.APPS.find(a => a.id == id)).map(a => ({ nom: a.nom, a, img: `<img class="i-${a.id}" src="${IC + a.id}-blanc.png" alt="" draggable="false">` })) }],
    fiche(D, { a }) {
      const j = D.J[a.id] || {}, s = j.url ? j : D.J[j.dans || a.dans] || {}, c = D.A.CREDITS[a.id], et = l => `<ol>${l.map(x => `<li>${e(x)}</li>`).join("")}</ol>`;
      const poids = o => o.taille ? Math.round(o.taille / 1e6) + " Mo" : "";
      const B = [p(e(a.desc)), h3("Pour commencer"), et(a.et)]; if (a.iph) B.push(h3("Sur l’iPhone"), et(a.iph)); B.push(...(a.ios ? [h3("Sur l’iPhone"), et(D.A.IPHONE)] : [h3("La première ouverture"), et(D.A.OUVRIR_MAC)]));
      if (c) { B.push(h3("Crédits"), p(`<b>${e(D.A.ROLES.replace(/ · /g, ", "))}</b> INFRA`)); (c.kv || []).forEach(x => B.push(p(`<b>${e(x[0])}</b> ${e(x[1].replace("INFRA ●", "INFRA"))}`))); [...(c.modeles || []), ...(c.outils || [])].forEach(x => B.push(p(`${x[3] ? lien(x[3], x[0]) : e(x[0])}, ${e(x[1])}, ${e(x[2])}`))); if (c.note) B.push(p(e(c.note))); }
      return { tete: tete("", a.nom, e(a.ligne)), blocs: B, pied: s.url ? `<a class="ln" href="${e(s.url)}" download>Télécharger ${j.url ? "pour Mac" : "SYNC pour Mac"}</a> <small>${e([j.url ? "version " + j.version : "", poids(s), j.url ? "macOS " + s.macos + " ou plus" : "iOS " + j.ios + " ou plus"].filter(Boolean).join(", "))}</small>` : "" };
    }
  });

  const D = { credits: 3, voix: 4, lexique: 7, outils: 9, applis: 10 }; // en doubles pages depuis l'ouverture d'À propos
  const pages = [
    // 1 · qui
    texte("INFRA", `<p class="gr">Je suis producteur à Marseille.</p><p>De longs samples qui gardent leur harmonie, transformés, qu’on fait respirer : c’est le nafas, « le souffle » en arabe.</p><p>${NOMBRES.albums} albums et ${NOMBRES.morceaux} morceaux, sur le label ANEMARE. Les artistes samplés sont nommés : la musique, ça se transmet.</p>`, `<p class="act"><button class="ln" data-va-nom="musique">Écouter les albums</button></p>`),
    `<img class="pl" src="${E}photos/epoques/belle-1970-technics-sl1200mk2.webp" alt="Une platine Technics" style="object-position:55% 50%" draggable="false"><p class="cr">La platine Technics SL-1200MK2, sortie en 1979. David Lozano, Unsplash</p>`,
    // 2 · qui a fait quoi
    texte("Qui a fait quoi", "", lignes([["Production, mixage, mastering", "INFRA"], ["Studio", "À Marseille"], ["Années", "Février 2025 à novembre 2026"], ["Voix", "118 artistes, sur 227 morceaux"], ["Matériel", "Mac M1 Max, Ableton Live 11"], ["Dernier test", "En voiture, dans une Golf 4 GTI"]]) + `<p class="act"><button class="ln" data-va-nom="apropos" data-plus="${D.credits}">Album par album</button><button class="ln" data-va-nom="apropos" data-plus="${D.voix}">Toutes les voix</button></p>`),
    `<div class="apr mg"><p class="nb">53 %</p><div class="tx"><p class="gr">Une session sur deux touche à la nuit, entre 22 h et 5 h.</p><p>Mon nom vient de là : l’infrarouge, ce qui permet de voir dans le noir.</p></div><dl class="chi"><div><dt>234</dt><dd>jours de studio</dd></div><div><dt>41</dt><dd>morceaux faits en un jour</dd></div><div><dt>5</dt><dd>jours pour MAMI WATA</dd></div><div><dt>282</dt><dd>jours pour ALEXANDRIA</dd></div></dl></div>`,
    // 3 · les crédits
    ...credits.pages,
    ...voix.pages,
    // 4 · lexique
    `<img class="pl" src="${I}antennes.webp" alt="Deux galaxies qui se rencontrent" draggable="false"><p class="cr">Les galaxies des Antennes, dans le Corbeau. NASA / CXC / SAO / JPL-Caltech / STScI</p>`,
    texte("Le lexique", `<p class="gr">Une déesse des voleurs, un volcan, un goéland, un élément chimique : ce sont des titres de morceaux.</p><p><b class="mo">ETOILES</b> Deux galaxies se rentrent dedans depuis des centaines de millions d’années. Ça ne fait pas de bruit, et presque rien ne se cogne. Mais les nuages de gaz, eux, s’écrasent, et il en naît des étoiles par milliers. Vues d’ici, les deux galaxies dessinent un cœur.</p>`),
    // 5 · des mots
    `<div class="apr mg">${mots([["GABIAN", "On le traite de voleur de sandwichs. C’est une espèce protégée. Sans son cri, Marseille ne serait plus Marseille."], ["DEGUN", "« Personne », en marseillais."], ["STROMBOLI", "Il crache un peu tout le temps. Les marins l’appellent le phare de la Méditerranée."], ["FUJIN", "Le dieu japonais du vent porte un grand sac sur les épaules. Tout le vent est dedans."], ["زيتون", "Zaytoun : l’olive, et l’arbre avec."]])}${vers("Les 128 mots", D.lexique)}</div>`,
    `<img class="pl eclipse" src="${I}eclipse.webp" alt="Une éclipse totale de Soleil" draggable="false"><div class="apr sur-im"><p><b class="mo">He 4.0026</b> Inde, 18 août 1868. La Lune passe devant le Soleil. L’astronome Jules Janssen y voit une raie jaune, inconnue sur Terre. On l’appelle hélium.</p><small>L’éclipse du 21 août 2017. NASA / Carla Thomas</small></div>`,
    // 6 · tous les mots
    ...lexique.pages,
    // 7 · les outils
    texte("Mes outils", `<p class="gr">Je travaille sur ordinateur, avec des logiciels qui imitent de vieilles machines.</p>`, mots([["Studer A800", "Un magnétophone suisse de 1978, pour l’épaisseur de la bande. 207 morceaux."], ["Pultec EQP-1A", "Il fait gonfler les basses sans les rendre sales. 120 morceaux."], ["Dimension D", "Quatre boutons, aucun réglage. Le son se met à t’entourer. 116 morceaux."]]) + vers("Tous mes outils", D.outils)),
    `<img class="pl" src="${E}photos/epoques/belle-2010-korg-ms20-mini.webp" alt="Les câbles d’un synthétiseur Korg MS-20 mini" draggable="false"><p class="cr">Korg MS-20 mini. Un petit synthé de 1978, avec des câbles à brancher comme un vieux standard téléphonique. Michel Didier Joomun, Unsplash</p>`,
    ...outils.pages,
    // 9 · les applications
    ...applis.pages,
    // 10 · mode d'emploi
    texte("Au clavier", "", `<dl class="tou">${[["→ ←", "D’une section à l’autre"], ["Entrée", "Entrer dans la section"], ["puis →", "Tourner ses pages"], ["↓ ↑", "Choisir sur la page"], ["Échap", "Revenir"], ["Espace", "Lecture ou pause"], ["F", "Plein écran"], ["A à Z", "Taper une lettre cherche"]].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join("")}</dl>`),
    texte("Au doigt", `<p class="gr">Fais glisser la page, comme dans un livre.</p><p>Touche une pochette pour ouvrir l’album. Touche un pays pour écouter ses samples.</p><p>La musique continue pendant que tu lis.</p>`, `<div class="ou"><button class="ln" data-cherche>Chercher un morceau</button><button class="ln" data-plein>Plein écran</button><button class="ln" data-u="@samples">Écouter les samples</button></div>`),
    // 11 · Legacy : l'ancien site, gardé entier (INFRA, 24/12/2026)
    texte("Legacy", `<p class="gr">Le site comme il était avant le magazine.</p><p>Je suis sur macOS depuis 2013. Avant, j’étais sur Windows. Cette version, c’est un hommage à toutes ces heures passées sur l’ordinateur.</p>`, `<p class="act"><button class="ln" data-legacy>Ouvrir Legacy</button></p>`),
    `<img class="pl lgc" data-legacy src="${I}legacy.webp" alt="L’accueil de Legacy : le logo, les onglets et les pochettes" draggable="false" style="object-position:50% 0;cursor:pointer">`
  ];
  // pour la recherche : chaque mot, album, outil, application, avec sa page (plus) et choisir() qui l'affiche
  const index = async () => (await Promise.all([["Lexique", lexique, D.lexique], ["Crédits", credits, D.credits], ["Les voix", voix, D.voix], ["Outils", outils, D.outils], ["Applications", applis, D.applis]].map(async ([g, d, plus]) => (await d.tout()).map(x => ({ g, t: x.nom, s: x.groupe, plus, choisir: x.choisir }))))).flat();
  return { pages, index };
})();
