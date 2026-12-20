// Onglet Crédits · « Le monde » et « Le lexique » (maquettes 15_monde et 16_lexique, 19/12/2026, Claude).
// INFRA : « pays le plus samplé… des albums 100 % samples arabes… une carte du monde… les artistes, d'où ils viennent »,
// puis « des fois ça part dans l'univers, des fois dans l'atomique, des fois dans la déesse ».
// Données : data/credits-monde.json (samples et voix a cappella avec leur pays, fond de carte Equal Earth, lexique)
// et data/tracks.json (pour retrouver l'album et le morceau d'un nom). Rien d'écrit à la main ici.
// API : window.InfraCreditsMonde.render(container, siteRoot, ouvrir) → Promise.
//   Ajoute dans container deux sections ; ouvrir(k) ouvre le tiroir de la page Crédits sur une clé existante
//   ("album:i", "morceau:i:j", "sample:titre|artiste", "artiste:Nom"). Pays, listes, mots et familles :
//   un petit panneau dans la section, pas de nouveau tiroir.
(function () {
  "use strict";
  if (window.InfraCreditsMonde) return;

  var esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  var sansAccent = s => String(s ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  var pluriel = (n, m) => n + " " + m + (n > 1 ? "s" : "");
  var track = (n, x) => { try { if (window.InfraTrackEvent) window.InfraTrackEvent(n, x || {}); } catch (_e) { /* télémétrie seulement */ } };
  var reduit = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  var PETIT = "(max-width: 700px)", petit = () => matchMedia(PETIT).matches;
  var ARABE = ["Liban", "Algérie", "Maroc", "Tunisie", "Libye", "Égypte", "Syrie", "Irak", "Jordanie", "Arabie saoudite", "Palestine", "Soudan"];
  var CONF = ["", " (probable)", " (à vérifier)"];
  var villeC = v => String(v || "").split(/ \(|, carrière/)[0];
  var ln = (attr, txt, cls) => '<button type="button" class="cmo-ln' + (cls ? " " + cls : "") + '" ' + attr + ">" + txt + "</button>";
  var CACHE = {};

  // ---------- Les données ----------
  function charger(root) {
    if (!CACHE[root]) CACHE[root] = Promise.all([
      fetch(root + "data/credits-monde.json").then(r => { if (!r.ok) throw new Error("credits-monde.json " + r.status); return r.json(); }),
      fetch(root + "data/tracks.json").then(r => r.ok ? r.json() : null).catch(() => null)
    ]).then(([d, t]) => preparer(d, t)).catch(e => { delete CACHE[root]; throw e; });
    return CACHE[root];
  }

  function preparer(d, T) {
    // Clés de la page Crédits : l'album = son rang dans tracks.json, le morceau = album + rang du titre.
    var AL = {}; ((T && T.albums) || []).forEach((a, i) => { AL[a.title] = { i, t: a.tracks || [] }; });
    var kAlbum = al => AL[al] ? "album:" + AL[al].i : "";
    var kMorceau = (al, n) => AL[al] && AL[al].t[n - 1] ? "morceau:" + AL[al].i + ":" + (n - 1) : "";
    var kTitre = (al, mot) => { var a = AL[al]; if (!a) return ""; var j = a.t.findIndex(t => sansAccent(t.title) === sansAccent(mot)); return j < 0 ? "" : "morceau:" + a.i + ":" + j; };
    var titreDe = (al, n) => AL[al] && AL[al].t[n - 1] ? AL[al].t[n - 1].title : "";
    // aussi : les autres versions du même morceau d'INFRA (autre album, V2, instrumental) ; le couple n'est compté qu'une fois
    var autres = l => (l || []).map(([al, n, instru]) => ({ al, n, instru, tr: titreDe(al, n), km: kMorceau(al, n) }));
    var S = d.s.map(([t, a, an, iso, v, c, al, n, site, au]) => ({ t, a, an, iso, v, c, al, n, site, tr: titreDe(al, n), km: kMorceau(al, n), aussi: autres(au) }));
    var V = d.v.map(([t, a, iso, v, c, al, n, au]) => ({ t, a, iso, v, c, al, n, aussi: autres(au).filter(o => !o.instru), noms: String(a).split(/\s+&\s+/).map(x => x.trim()).filter(Boolean), tr: titreDe(al, n), km: kMorceau(al, n) }));
    var P = {}, pays = iso => (P[iso] = P[iso] || { iso, nom: d.noms[iso] || iso, s: [], v: {} });
    var sans = { s: [], v: {} };
    S.forEach(x => (x.iso ? pays(x.iso).s : sans.s).push(x));
    V.forEach(x => x.noms.forEach(a => { var o = x.iso ? pays(x.iso).v : sans.v; (o[a] = o[a] || []).push(x); }));
    var L = Object.values(P), nv = p => Object.keys(p.v).length;
    var parS = L.filter(p => p.s.length).sort((a, b) => b.s.length - a.s.length);
    var parV = L.filter(p => nv(p)).sort((a, b) => nv(b) - nv(a) || b.s.length - a.s.length);
    // Origine des samples, album par album (ordre du site)
    var parAlbum = {}; S.forEach(x => [x.al].concat(x.aussi.map(o => o.al)).forEach(al => { if (!(parAlbum[al] = parAlbum[al] || []).includes(x)) parAlbum[al].push(x); }));
    var ordre = Object.keys(AL).length ? Object.keys(AL).sort((a, b) => AL[a].i - AL[b].i) : Object.keys(parAlbum);
    var origines = ordre.filter(al => parAlbum[al]).map(al => {
      var c = {}, inc = 0, l = parAlbum[al];
      l.forEach(x => { if (x.iso) c[d.noms[x.iso]] = (c[d.noms[x.iso]] || 0) + 1; else inc++; });
      var tri = Object.entries(c).sort((x, y) => y[1] - x[1]);
      var arabe = !inc && tri.length && tri.every(([p]) => ARABE.includes(p));
      return { al, k: kAlbum(al), n: l.length, inc, tri, arabe, l, un: !inc && tri.length === 1 ? tri[0][0] : arabe ? "arabe : " + tri.map(x => x[0]).join(", ") : null };
    });
    // Tous les artistes : samplés et en voix, un nom une fois (sans accents ni casse)
    var vus = {}, artistes = [];
    S.forEach(x => { var nom = x.a.replace(/\s*,\s*$/, "").trim(); if (!nom) return; var cle = "s" + sansAccent(nom); if (vus[cle]) return; vus[cle] = 1;
      artistes.push({ nom, quoi: "samplé", pays: x.iso ? d.noms[x.iso] : "", ville: x.iso ? villeC(x.v) : "", c: x.c, k: x.site ? "artiste:" + x.a : x.km }); });
    V.forEach(x => x.noms.forEach(nom => { var cle = sansAccent(nom); if (vus["v" + cle] || vus["s" + cle]) return; vus["v" + cle] = 1;
      artistes.push({ nom, quoi: "voix", pays: x.iso ? d.noms[x.iso] : "", ville: x.iso ? villeC(x.v) : "", c: x.c, k: x.km }); }));
    artistes.sort((x, y) => sansAccent(x.nom).localeCompare(sansAccent(y.nom)));
    return { d, S, V, P, parS, parV, nv, sans, origines, artistes, kAlbum, kTitre, lexique: lexique(d.lexique) };
  }

  // ---------- Le lexique : même placement que la maquette 16 (toujours le même résultat) ----------
  var LW = 1400, LH = 940;
  var ORDRE = ["divin", "cosmos", "atome", "science", "doux", "terre", "marseille", "arabe", "japon"];
  function lexique(LX) {
    var F = LX.familles, FK = Object.keys(F), CX = LW / 2, CY = LH / 2;
    var HUB = { divin: { x: CX, y: CY + 10 } };
    ORDRE.slice(1).forEach((f, i) => { var a = -Math.PI / 2 + (i + .5) * 2 * Math.PI / 8; HUB[f] = { x: CX + 520 * Math.cos(a), y: CY + 330 * Math.sin(a) }; });
    var graine = 7, hasard = () => (graine = (graine * 16807) % 2147483647) / 2147483647;
    var M = LX.mots.map(([mot, al, fam, sens, i], k) => {
      var c = fam.reduce((p, f) => ({ x: p.x + HUB[f].x / fam.length, y: p.y + HUB[f].y / fam.length }), { x: 0, y: 0 });
      return { k, mot, al, fam, sens, i, album: al === "album", x: c.x + (hasard() - .5) * 120, y: c.y + (hasard() - .5) * 120, ox: c.x, oy: c.y };
    });
    M.forEach(m => { m.w = m.mot.length * (m.album ? 9.4 : 8.2) + 16; m.h = 21; });
    for (var it = 0; it < 400; it++) {
      var kk = it < 300 ? .03 : .005;
      for (var a of M) { a.x += (a.ox - a.x) * kk; a.y += (a.oy - a.y) * kk; }
      for (var i = 0; i < M.length; i++) for (var j = i + 1; j < M.length; j++) {
        var A = M[i], B = M[j], ax = A.x + A.w / 2, bx = B.x + B.w / 2, dx = bx - ax, dy = B.y - A.y;
        var px = (A.w + B.w) / 2 - Math.abs(dx), py = (A.h + B.h) / 2 - Math.abs(dy);
        if (px > 0 && py > 0) { if (px < py * 2.2) { var s = (dx < 0 ? -1 : 1) * px / 2; A.x -= s; B.x += s; } else { var s2 = (dy < 0 ? -1 : 1) * py / 2; A.y -= s2; B.y += s2; } }
      }
      for (var a2 of M) for (var f of FK) { var h = HUB[f], hw = 130, hh = 34;
        if (a2.x + a2.w > h.x - hw / 2 && a2.x < h.x + hw / 2 && a2.y > h.y - hh - 6 && a2.y < h.y + 16) a2.y += a2.y > h.y - hh / 2 ? 4 : -4; }
      for (var a3 of M) { a3.x = Math.max(6, Math.min(LW - a3.w, a3.x)); a3.y = Math.max(16, Math.min(LH - 10, a3.y)); }
    }
    return { F, FK, HUB, M };
  }

  // ---------- La page ----------
  function render(container, siteRoot, ouvrir) {
    var root = siteRoot == null ? "" : String(siteRoot);
    if (root && !root.endsWith("/")) root += "/";
    if (!document.getElementById("cmo-css")) {
      var lk = document.createElement("link"); lk.id = "cmo-css"; lk.rel = "stylesheet"; lk.href = root + "assets/css/credits-monde.css";
      document.head.appendChild(lk);
    }
    [...container.querySelectorAll(":scope > .cmo")].forEach(x => x.remove());
    var w = document.createElement("div"); w.className = "cmo"; container.appendChild(w);
    var aller = k => { if (!k || typeof ouvrir !== "function") return; track("credits_monde_lien", { type: String(k).split(":")[0] });
      try { ouvrir(k); } catch (e) { console.warn("Crédits · le monde : tiroir introuvable", k, e); } };
    return charger(root).then(D => { if (w.isConnected) construire(w, D, aller); return w; })
      .catch(e => { w.remove(); console.warn("Crédits · le monde : données indisponibles", e); return null; });
  }

  function construire(w, D, aller) {
    var LX = D.lexique;
    var sal = D.origines.find(o => o.al === "سَلام");
    var salArt = sal ? [...new Set(sal.l.map(x => x.a))] : [];
    var MC = [
      [esc(D.parS[0].nom) + ",", "le plus samplé.", "<b>" + D.parS[0].s.length + "</b> samples sur " + D.S.length + ".", 'data-p="' + D.parS[0].iso + '"'],
      [esc(D.parV[0].nom) + ",", "pour les voix.", "<b>" + D.nv(D.parV[0]) + "</b> artistes en voix a cappella.", 'data-p="' + D.parV[0].iso + '" data-m2="voix"'],
      sal && sal.arabe ? ["سَلام,", "100 % arabe.", sal.tri.map(x => esc(x[0])).join(" et ") + " : " + salArt.map(esc).join(", ") + ".", 'data-l="origines"'] : null,
      [D.artistes.length + " artistes.", "Tous crédités.", "Samplés et en voix, avec leur pays.", 'data-l="artistes"']
    ].filter(Boolean);
    var ponts = LX.M.filter(m => m.fam.length > 1);
    var nomHub = f => (t => t[0].toUpperCase() + t.slice(1))(LX.F[f][0].replace(/^(L'|Les |Le |La )/, ""));
    w.innerHTML =
      '<section class="cmo-sec cmo-monde" aria-label="Le monde">' +
        '<div class="cmo-mt"><h2 class="cmo-h2">Le monde.<br><em>D\'où vient chaque son.</em></h2>' +
        '<div class="cmo-modes"><button type="button" data-m="samples">Les samples</button><button type="button" data-m="voix">Les voix</button></div></div>' +
        '<div class="cmo-carte"></div><p class="cmo-rang"></p>' +
        '<div class="cmo-pan" hidden aria-live="polite"></div>' +
        '<div class="cmo-bloc4">' + MC.map(([a, b, s, at]) => '<button type="button" class="cmo-c" ' + at + "><h3>" + a + "<br><em>" + b + '</em></h3><span class="s2">' + s + "</span></button>").join("") + "</div>" +
      "</section>" +
      '<section class="cmo-sec cmo-lexique" aria-label="Le lexique">' +
        '<h2 class="cmo-h2">Le lexique.<br><em>Tout se connecte.</em></h2>' +
        '<p class="cmo-sous">Les mots des titres d\'INFRA : morceaux et albums. Certains partent dans l\'univers, d\'autres dans l\'atome, d\'autres chez les déesses. Les points rouges sont des ponts : un même mot dans deux mondes.</p>' +
        '<div class="cmo-fam">' + ORDRE.map(f => '<button type="button" data-f="' + f + '"><b>' + esc(LX.F[f][0]) + "</b> " + LX.M.filter(m => m.fam.includes(f)).length + "</button>").join("") + "</div>" +
        '<svg class="cmo-lx" viewBox="0 0 ' + LW + " " + LH + '" role="img" aria-label="Carte des mots des titres">' +
          LX.M.map(m => m.fam.map(f => '<line class="l' + (m.fam.length > 1 ? " pont" : "") + '" data-ff="' + m.fam.join(" ") + '" x1="' + m.x.toFixed(1) + '" y1="' + m.y.toFixed(1) + '" x2="' + LX.HUB[f].x.toFixed(1) + '" y2="' + LX.HUB[f].y.toFixed(1) + '"/>').join("")).join("") +
          ORDRE.map(f => '<g class="hub" data-f="' + f + '" data-ff="' + f + '"><circle cx="' + LX.HUB[f].x + '" cy="' + LX.HUB[f].y + '" r="5"/><text x="' + LX.HUB[f].x + '" y="' + (LX.HUB[f].y - 14) + '">' + esc(nomHub(f)) + "</text></g>").join("") +
          LX.M.map(m => '<g class="m' + (m.fam.length > 1 ? " pont" : "") + (m.album ? " al" : "") + '" data-w="' + m.k + '" data-ff="' + m.fam.join(" ") + '" tabindex="0" role="button" aria-label="' + esc(m.mot) + '"><circle cx="' + m.x.toFixed(1) + '" cy="' + m.y.toFixed(1) + '" r="' + (m.album ? 5 : 3.5) + '"/><text x="' + (m.x + 7).toFixed(1) + '" y="' + (m.y + 4).toFixed(1) + '">' + esc(m.mot) + "</text></g>").join("") +
        "</svg>" +
        '<div class="cmo-lxl">' + ORDRE.map(f => { var l = LX.M.filter(m => m.fam.includes(f));
          return '<div data-ff="' + f + '"><h4>' + esc(LX.F[f][0]) + " <span>" + l.length + "</span></h4><p>" + l.map(m => ln('data-w="' + m.k + '"', esc(m.mot), (m.fam.length > 1 ? "pont" : "") + (m.album ? " al" : ""))).join(" · ") + "</p></div>"; }).join("") + "</div>" +
        '<div class="cmo-pan cmo-lxpan" aria-live="polite"></div>' +
      "</section>";

    var monde = w.querySelector(".cmo-monde"), carte = monde.querySelector(".cmo-carte"), rang = monde.querySelector(".cmo-rang"), pan = monde.querySelector(".cmo-pan");
    var lex = w.querySelector(".cmo-lexique"), svg = lex.querySelector(".cmo-lx"), lpan = lex.querySelector(".cmo-lxpan");
    var mode = "samples", choisi = null;

    // ---------- La carte (Equal Earth, même calcul que monde-carte.js) ----------
    function equalEarth(lon, lat) {
      var A1 = 1.340264, A2 = -0.081106, A3 = 0.000893, A4 = 0.003796, Mx = Math.sqrt(3) / 2, Sc = D.d.carte.S;
      var l = lon * Math.PI / 180, th = Math.asin(Mx * Math.sin(lat * Math.PI / 180)), t2 = th * th, t6 = t2 * t2 * t2;
      return [Sc * 2 * Math.sqrt(3) * l * Math.cos(th) / (3 * (9 * A4 * t6 * t2 + 7 * A3 * t6 + 3 * A2 * t2 + A1)), -Sc * th * (A4 * t6 * t2 + A3 * t6 + A2 * t2 + A1)];
    }
    var POS = { JP: "e", US: "s", GB: "o", FR: "so", BE: "n", NL: "ne", DE: "e", CH: "s", IT: "so", DK: "n", NO: "n", SE: "ne", FI: "e", IE: "o", ES: "so", GR: "s", DO: "e", HT: "o", JM: "so", BB: "e", LB: "e", TN: "n", DZ: "so", LY: "s", BR: "e", ZA: "e", AU: "e" };
    var EU = ["GB", "FR", "BE", "NL", "DE", "CH", "IT", "DK", "NO", "SE", "FI", "IE", "ES", "GR", "CZ"];
    // légende des cartes à symboles : trois points de référence, la valeur dessous (INFRA 20/12)
    function legende(vb, rr, max, fz, titre) { var x = vb[0] + 14, by = vb[1] + vb[3] - 12 - fz, R0 = rr(max);
      return '<g class="leg"><text class="t" style="font-size:' + fz + 'px" x="' + x + '" y="' + (by - 2 * R0 - 6) + '">' + titre + "</text>" + [1, 10, max].filter((v, i, a) => a.indexOf(v) === i).map(v => { var q = rr(v), cx = x + Math.max(q, fz); x = cx + Math.max(q, fz) + 10;
        return '<circle cx="' + cx.toFixed(1) + '" cy="' + (by - q).toFixed(1) + '" r="' + q.toFixed(1) + '"/><text style="font-size:' + fz + 'px" text-anchor="middle" x="' + cx.toFixed(1) + '" y="' + (by + fz * 1.1).toFixed(1) + '">' + v + "</text>"; }).join("") + "</g>"; }
    function dessiner(m) {
      mode = m;
      var K = D.d.carte, C = D.d.coord, vb = K.vb, fs = petit() ? 26 : 12;
      var liste = mode === "voix" ? D.parV.map(p => [p, D.nv(p)]) : D.parS.map(p => [p, p.s.length]);
      var max = liste[0][1], rr = n => 3.2 + 19 * Math.sqrt(n / max), compte = Object.fromEntries(liste.map(([p, n]) => [p.iso, n]));
      var teinte = n => n ? (n >= max / 3 ? "t3" : n >= 5 ? "t2" : "t1") : "";
      var fond = K.pays.map(([iso, dd]) => '<path d="' + dd + '"' + (compte[iso] ? ' class="' + teinte(compte[iso]) + '" data-p="' + iso + '"' : "") + "/>").join("");
      var ronds = liste.map(([p, n]) => { var c = C[p.iso]; if (!c) return ""; var [x, y] = equalEarth(c[1], c[0]), r = rr(n);
        return '<a class="pt' + (p.iso === choisi ? " sel" : "") + '" data-p="' + p.iso + '" tabindex="0" role="button" aria-label="' + esc(p.nom) + ", " + n + '"><circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + r.toFixed(1) + '"><title>' + esc(p.nom) + " · " + n + "</title></circle></a>"; }).join("");
      var noms = liste.filter(([p, n], k) => k < 12 && (k < 3 || n >= (EU.includes(p.iso) ? 9 : 3))).map(([p, n], k) => {
        var c = C[p.iso]; if (!c) return ""; var [x0, y] = equalEarth(c[1], c[0]), x = x0, r = rr(n), dd = POS[p.iso] || "e", a = "start";
        if (dd.includes("o")) { x -= r + 4; a = "end"; } else if (dd === "n" || dd === "s") a = "middle"; else x += r + 4;
        if (dd.includes("n")) y -= r + 3; else if (dd.includes("s")) y += r + 11; else y += 4;
        // Un nom qui sortirait à droite de la carte passe à gauche du rond (iPhone : « Japon » coupé dans la maquette).
        if (a === "start" && x + (p.nom.length + 1 + String(n).length) * fs * .6 > vb[0] + vb[2]) { x = x0 - r - 4; a = "end"; }
        return '<text class="' + (k > 2 ? "pe" : "") + '" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" text-anchor="' + a + '" data-p="' + p.iso + '"><tspan class="pn">' + esc(p.nom) + '</tspan> <tspan class="pc">' + n + "</tspan></text>";
      }).join("");
      carte.innerHTML = '<svg viewBox="' + vb.join(" ") + '" role="img" aria-label="Carte du monde, projection Equal Earth"><g class="fond">' + fond + "</g>" + ronds + noms + legende(vb, rr, max, fs * .8, mode === "voix" ? "voix par pays" : "samples par pays") + "</svg>";
      rang.innerHTML = liste.map(([p, n]) => ln('data-p="' + p.iso + '"', esc(p.nom)) + " " + n).join("<i> · </i>") +
        (mode === "voix" ? (Object.keys(D.sans.v).length ? '<i> · </i><span class="cmo-sp">' + ln('data-l="sans-pays"', "sans pays trouvé") + " " + Object.keys(D.sans.v).length + "</span>" : "")
          : '<i> · </i><span class="cmo-sp">' + ln('data-l="sans-pays"', "sans pays trouvé") + " " + D.sans.s.length + "</span>");
      monde.querySelectorAll(".cmo-modes button").forEach(b => { b.classList.toggle("on", b.dataset.m === mode); b.setAttribute("aria-pressed", String(b.dataset.m === mode)); });
    }

    // ---------- Le panneau du monde ----------
    var voir = p => requestAnimationFrame(() => { var r = p.getBoundingClientRect(); if (r.top < 0 || r.top > innerHeight - 160) p.scrollIntoView({ behavior: reduit() ? "auto" : "smooth", block: "start" }); });
    var row = (g, d) => '<div class="cmo-row"><div>' + g + '</div><div class="d">' + (d || "") + "</div></div>";
    var rows = (l, n) => { n = n || 40; return '<div class="cmo-rows">' + l.slice(0, n).join("") + "</div>" + (l.length > n ? '<button type="button" class="cmo-ln cmo-plus" data-plus>Tout voir (' + l.length + ")</button>" : ""); };
    var tete = (tp, ti, big) => '<div class="haut"><p class="tp">' + tp + '</p><button type="button" class="fermer" data-fermer>Fermer</button></div><h3 class="ti">' + ti + "</h3>" + (big ? '<p class="big">' + big + "</p>" : "");
    var dans1 = x => x.km ? ln('data-k="' + esc(x.km) + '"', esc(x.tr || x.al)) : esc(x.tr || x.al);
    var lienDe = (o, txt) => o.km ? ln('data-k="' + esc(o.km) + '"', esc(txt)) : esc(txt);
    var dans = x => "dans " + dans1(x) + ((x.aussi || []).length ? " (" + x.aussi.map(o => o.al === x.al ? "aussi en " + lienDe(o, o.tr) : (o.instru ? "aussi en instrumental sur " : "aussi sur ") + lienDe(o, o.al)).join(", ") + ")" : "");
    var suite = [];
    function ouvrirPan(html, apres) {
      pan.hidden = false; pan.innerHTML = html; suite = apres || [];
      monde.querySelectorAll(".cmo-c").forEach(c => c.classList.remove("sel"));
      voir(pan);
    }
    function fermerPan() { pan.hidden = true; pan.innerHTML = ""; choisi = null; monde.querySelectorAll(".pt.sel, .cmo-c.sel").forEach(e => e.classList.remove("sel")); }
    function ligneSample(x) {
      return row("<b>" + (x.site ? ln('data-k="' + esc("sample:" + x.t + "|" + x.a) + '"', "« " + esc(x.t) + " »") : "« " + esc(x.t) + " »") + "</b><small>sample · " + esc(x.a || "artiste inconnu") + (+x.an ? ", " + x.an : "") + CONF[x.c] + "</small>", dans(x));
    }
    function pays(iso) {
      var p = D.P[iso]; if (!p) return;
      choisi = iso; carte.querySelectorAll(".pt").forEach(e => e.classList.toggle("sel", e.dataset.p === iso));
      var voix = Object.entries(p.v).sort((a, b) => b[1].length - a[1].length);
      var villes = [...new Set(p.s.map(x => villeC(x.v)).concat(voix.map(([, l]) => villeC(l[0].v))).filter(Boolean))];
      var rg = D.parS.indexOf(p), rv = D.parV.indexOf(p);
      var l = p.s.map(ligneSample).concat(voix.map(([a, lv]) => row("<b>" + esc(a) + "</b><small>voix" + (lv[0].v ? " · " + esc(villeC(lv[0].v)) : "") + CONF[lv[0].c] + "</small>",
        lv.slice(0, 3).map(dans).join(", ") + (lv.length > 3 ? " et " + (lv.length - 3) + " autres" : ""))));
      track("credits_monde", { type: "pays" });
      ouvrirPan(tete("Pays", esc(p.nom) + ".", [p.s.length && pluriel(p.s.length, "sample"), voix.length && pluriel(voix.length, "artiste") + " en voix"].filter(Boolean).join(" · ") + ".") +
        (rg === 0 ? "<p>Le pays le plus samplé.</p>" : rv === 0 ? "<p>Le pays des voix.</p>" : "") +
        (villes.length ? "<h4>Les villes</h4><p>" + villes.slice(0, 12).map(esc).join(" · ") + "</p>" : "") +
        "<h4>Les crédits</h4>" + rows(l) +
        '<div class="cmo-rebonds">' + [rg > 0 && ln('data-p="' + D.parS[0].iso + '"', "Le pays le plus samplé : " + esc(D.parS[0].nom)), ln('data-l="monde"', "Tous les pays"), ln('data-l="artistes"', "Tous les artistes")].filter(Boolean).join("") + "</div>", l);
    }
    function liste(n) {
      track("credits_monde", { type: n });
      var html, l = [];
      if (n === "monde") {
        var tous = Object.values(D.P).sort((a, b) => b.s.length - a.s.length || D.nv(b) - D.nv(a));
        l = tous.map(p => row("<b>" + ln('data-p="' + p.iso + '"', esc(p.nom)) + "</b>", [p.s.length && pluriel(p.s.length, "sample"), D.nv(p) && D.nv(p) + " en voix"].filter(Boolean).join(" · ")));
        html = tete("Le monde", "Tous les pays.", D.parS.length + " pays samplés, " + D.parV.length + " pays en voix.") + "<p>Du plus samplé au moins samplé.</p>" + rows(l, 80);
      } else if (n === "artistes") {
        l = D.artistes.map(a => row("<b>" + (a.k ? ln('data-k="' + esc(a.k) + '"', esc(a.nom)) : esc(a.nom)) + "</b><small>" + a.quoi + " · " + (a.pays ? esc(a.pays) + (a.ville ? ", " + esc(a.ville) : "") + CONF[a.c] : "pays à trouver") + "</small>", ""));
        html = tete("Les artistes", "Tous les artistes.", D.artistes.length + " noms.") + "<p>Ceux qu'INFRA a samplés et ceux qu'on entend en voix a cappella, avec leur pays.</p>" +
          '<input class="cmo-cherche" type="search" placeholder="Un nom, un pays, une ville…" aria-label="Chercher un artiste" autocomplete="off" spellcheck="false">' + '<div class="cmo-res">' + rows(l) + "</div>";
      } else if (n === "origines") {
        var tri = D.origines.slice().sort((x, y) => (!!y.un - !!x.un) || (y.tri[0] ? y.tri[0][1] / y.n : 0) - (x.tri[0] ? x.tri[0][1] / x.n : 0));
        l = tri.map(o => row("<b>" + (o.k ? ln('data-k="' + o.k + '"', esc(o.al)) : esc(o.al)) + "</b><small>" + (o.un ? "100 % " + esc(o.un) : o.tri.slice(0, 3).map(([p, c]) => esc(p) + " " + c).join(" · ")) + (o.inc ? " · " + o.inc + " sans pays" : "") + "</small>", pluriel(o.n, "sample")));
        html = tete("Les samples", "D'où viennent les samples.", "") + "<p>Album par album. En haut, les albums dont tous les samples viennent du même endroit.</p>" + rows(l, 60);
      } else if (n === "sans-pays") {
        l = D.sans.s.map(ligneSample).concat(Object.entries(D.sans.v).map(([a, lv]) => row("<b>" + esc(a) + "</b><small>voix</small>", lv.slice(0, 3).map(dans).join(", "))));
        html = tete("Pays à trouver", "Sans pays trouvé.", "") + "<p>La recherche n'a rien trouvé de sûr pour ces noms. Rien n'est inventé : ils restent hors de la carte.</p>" + rows(l, 60);
      } else return;
      ouvrirPan(html, l);
      if (n === "artistes") {
        var champ = pan.querySelector(".cmo-cherche"), res = pan.querySelector(".cmo-res");
        champ.addEventListener("input", () => { var q = sansAccent(champ.value).trim();
          var f = q ? D.artistes.map((a, i) => [a, i]).filter(([a]) => sansAccent(a.nom + " " + a.pays + " " + a.ville + " " + a.quoi).includes(q)).map(([, i]) => l[i]) : l;
          suite = f; res.innerHTML = f.length ? rows(f) : "<p>Aucun nom.</p>"; });
      }
    }

    // ---------- Le panneau du lexique ----------
    var filtre = null;
    function accueil() {
      lpan.innerHTML = '<p class="tp">Le lexique</p><h3 class="ti">' + LX.M.length + " mots</h3><p>" + LX.FK.length + " familles et " + ponts.length + " ponts. Le plus grand pont : l'univers et les déesses. Vénus, Vesta, Cérès, Éris, Rhéa : des planètes qui portent des noms de déesses.</p><p>Touche un mot ou une famille.</p>";
    }
    function filtrer(f) {
      filtre = filtre === f ? null : f;
      lex.querySelectorAll("[data-ff]").forEach(e => e.classList.toggle("eteint", !!filtre && !e.dataset.ff.split(" ").includes(filtre)));
      lex.querySelectorAll(".cmo-fam button").forEach(b => { b.classList.toggle("on", b.dataset.f === filtre); b.setAttribute("aria-pressed", String(b.dataset.f === filtre)); });
      if (filtre) famille(filtre); else accueil();
    }
    function famille(f) {
      track("credits_monde", { type: "famille" });
      var l = LX.M.filter(m => m.fam.includes(f));
      lpan.innerHTML = '<p class="tp">Famille</p><h3 class="ti">' + esc(LX.F[f][0]) + "</h3><p>" + esc(LX.F[f][1]) + " " + l.length + " mots.</p>" +
        '<div class="liens">' + l.map(m => ln('data-w="' + m.k + '"', esc(m.mot))).join("") + "</div>";
      if (petit()) voir(lpan);
    }
    function mot(k) {
      var m = LX.M[k]; if (!m) return;
      track("credits_monde", { type: "mot" });
      svg.querySelectorAll(".m").forEach(e => e.classList.toggle("sel", +e.dataset.w === k));
      var voisins = LX.M.filter(o => o !== m && o.fam.some(f => m.fam.includes(f)) && (m.fam.length > 1 || o.fam.length > 1)).map(o => [o, o.fam.filter(f => m.fam.includes(f)).length]).sort((a, b) => b[1] - a[1]).map(x => x[0]).slice(0, 8);
      var kA = m.album ? D.kAlbum(m.mot) : D.kAlbum(m.al), kM = m.album ? kA : D.kTitre(m.al, m.mot);
      lpan.innerHTML = '<p class="tp">' + (m.album ? "Album" : "Morceau de " + (kA ? ln('data-k="' + kA + '"', esc(m.al)) : esc(m.al))) + '</p><h3 class="ti">' + esc(m.mot) + "</h3>" +
        (m.sens ? "<p>" + esc(m.sens) + '</p><p class="qui">' + (m.i ? "Les mots d'INFRA." : "Sens proposé, à confirmer.") + "</p>" : '<p class="qui">Le sens : à dire par INFRA.</p>') +
        "<p>Famille" + (m.fam.length > 1 ? "s" : "") + " : " + m.fam.map(f => ln('data-f="' + f + '"', esc(LX.F[f][0]))).join(" et ") + ".</p>" +
        (voisins.length ? '<p class="qui">Reliés :</p><div class="liens">' + voisins.map(o => ln('data-w="' + o.k + '"', esc(o.mot))).join("") + "</div>" : "") +
        (kM ? '<div class="cmo-rebonds">' + ln('data-k="' + kM + '"', m.album ? "Les crédits de l'album" : "Les crédits du morceau") + "</div>" : "");
      voir(lpan);
    }

    // ---------- Les gestes ----------
    function geste(e) {
      var b = e.target.closest("[data-fermer],[data-plus],[data-m],[data-p],[data-l],[data-k],[data-w],[data-f]");
      if (!b || !w.contains(b)) return false;
      var x = b.dataset;
      if (x.fermer != null) fermerPan();
      else if (x.plus != null) { var r = b.previousElementSibling; r.innerHTML = suite.join(""); b.remove(); }
      else if (x.m) { if (x.m !== mode) { dessiner(x.m); track("credits_monde", { type: "mode", m: x.m }); } }
      else if (x.p) { if (x.m2 && mode !== x.m2) dessiner(x.m2); pays(x.p); if (b.classList.contains("cmo-c")) b.classList.add("sel"); }
      else if (x.l) { liste(x.l); if (b.classList.contains("cmo-c")) b.classList.add("sel"); }
      else if (x.k) aller(x.k);
      else if (x.w != null) mot(+x.w);
      else if (x.f) filtrer(x.f);
      return true;
    }
    w.addEventListener("click", geste);
    w.addEventListener("keydown", e => { if ((e.key === "Enter" || e.key === " ") && e.target.matches("svg [tabindex]")) { if (geste(e)) e.preventDefault(); }
      else if (e.key === "Escape" && !pan.hidden && pan.contains(e.target)) { e.stopPropagation(); fermerPan(); } });
    // Passage Mac ↔ iPhone (rotation, fenêtre) : les noms de la carte changent de taille, on la redessine.
    var mq = matchMedia(PETIT), change = () => { if (!w.isConnected) return mq.removeEventListener ? mq.removeEventListener("change", change) : null; dessiner(mode); };
    if (mq.addEventListener) mq.addEventListener("change", change);

    dessiner("samples");
    accueil();
  }

  window.InfraCreditsMonde = { render };
})();
