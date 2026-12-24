// À propos · « Le monde » (refait le 24/12/2026, Claude). INFRA : « refais le monde, ce qu'il y a en bas je comprends rien…
// quand c'est en mode magazine, je comprends tout ». Une idée par écran :
//   l'accueil = une phrase, la carte (en rouge les pays samplés), puis les pays du plus au moins samplé avec leurs pochettes ;
//   un pays   = son nom en grand à gauche, ses vrais disques à droite, à écouter.
// Données : data/credits-monde.json (samples, voix, pays, fond de carte), data/samples-monde.json (pochettes),
// data/samples.json (ce qui a un extrait), data/tracks.json (les morceaux d'INFRA). Rien d'écrit à la main ici.
// API : window.InfraCreditsMonde.render(container, siteRoot, ouvrir) → Promise. ouvrir(k) ouvre le tiroir de la page Crédits
//   ("album:i", "morceau:i:j", "artiste:Nom"). profond() / retour() : un pays est ouvert / revenir (Échap, retour du téléphone).
//   La section « Le lexique » est posée vide ici, sections-cadre.js la remplit.
(function () {
  "use strict";
  if (window.InfraCreditsMonde) return;

  var esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  var sansAccent = s => String(s ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  var pareil = (x, y) => String(x || "").normalize("NFC").trim().toLocaleUpperCase("fr") === String(y || "").normalize("NFC").trim().toLocaleUpperCase("fr");
  var pl = (n, m) => n + " " + m + (n > 1 && !/[sx]$/.test(m) ? "s" : "");
  var et = l => l.length > 1 ? l.slice(0, -1).join(", ") + " et " + l[l.length - 1] : l.join("");
  // « viennent du Japon, des États-Unis, d'Haïti, de la République du Congo »
  var de = p => /^(États-Unis|Pays-Bas)/.test(p) ? "des " + p : /^(République|Barbade)/.test(p) ? "de la " + p : /^[AEIOUÉÈÎÔH]/i.test(p) ? "d'" + p : /e$/.test(p) && !/^(Mexique|Zimbabwe)$/.test(p) ? "de " + p : "du " + p;
  var track = (n, x) => { try { if (window.InfraTrackEvent) window.InfraTrackEvent(n, x || {}); } catch (_e) { /* télémétrie seulement */ } };
  var petit = () => matchMedia("(max-width: 700px)").matches;
  var ARABE = ["Liban", "Algérie", "Maroc", "Tunisie", "Libye", "Égypte", "Syrie", "Irak", "Jordanie", "Arabie saoudite", "Palestine", "Soudan"];
  var CONF = ["", ", pays probable", ", pays à vérifier"];
  var villeC = v => String(v || "").split(/ \(|, carrière/)[0];
  var ln = (attr, txt) => '<button type="button" class="cmo-ln" ' + attr + ">" + txt + "</button>";
  var CACHE = {}, PAGE = null;

  // ---------- Les données ----------
  function charger(root) {
    var lire = (f, oblige) => fetch(root + "data/" + f).then(r => { if (r.ok) return r.json(); if (oblige) throw new Error(f + " " + r.status); return null; }).catch(e => { if (oblige) throw e; return null; });
    if (!CACHE[root]) CACHE[root] = Promise.all([lire("credits-monde.json", 1), lire("tracks.json"), lire("samples-monde.json"), lire("samples.json")])
      .then(r => preparer(root, ...r)).catch(e => { delete CACHE[root]; throw e; });
    return CACHE[root];
  }

  function preparer(root, d, T, M, X) {
    // Clés de la page Crédits : l'album = son rang dans tracks.json, le morceau = album + rang du titre.
    var AL = {}; ((T && T.albums) || []).forEach((a, i) => { AL[a.title] = { i, t: a.tracks || [], cover: a.cover }; });
    var kMorceau = (al, n) => AL[al] && AL[al].t[n - 1] ? "morceau:" + AL[al].i + ":" + (n - 1) : "";
    var titreDe = (al, n) => AL[al] && AL[al].t[n - 1] ? AL[al].t[n - 1].title : "";
    // la pochette du disque, et s'il y a un extrait à écouter
    var IMG = {}, SM = (M && M.sm) || {}; (SM.s || []).concat(SM.ac || []).forEach(x => { if (x.img) IMG[x.t + "|" + x.a] = root + x.img; });
    var SON = {}; ((X && X.albums) || []).forEach(a => a.tracks.forEach(t => (t.items || []).forEach(i => { if (i.e || (i.x && i.x.length)) SON[a.title + "|" + t.title + "|" + i.t] = 1; })));
    var autres = l => (l || []).map(([al, n, instru]) => ({ al, n, instru, tr: titreDe(al, n) }));
    var fini = (x, i) => Object.assign(x, { id: (x.voix ? "v" : "s") + i, tr: titreDe(x.al, x.n), km: kMorceau(x.al, x.n), img: IMG[x.t + "|" + x.a] || "" });
    var S = d.s.map(([t, a, an, iso, v, c, al, n, , au], i) => { var x = fini({ t, a, an, iso, v, c, al, n, aussi: autres(au), noms: [String(a).replace(/\s*,\s*$/, "").trim()].filter(Boolean) }, i); x.son = !!SON[al + "|" + x.tr + "|" + t]; return x; });
    var V = d.v.map(([t, a, iso, v, c, al, n, au], i) => fini({ voix: 1, t, a, iso, v, c, al, n, aussi: autres(au).filter(o => !o.instru), noms: String(a).split(/\s+&\s+/).map(x => x.trim()).filter(Boolean) }, i));
    var P = {}, pays = iso => (P[iso] = P[iso] || { iso, nom: d.noms[iso] || iso, s: [], v: [] });
    S.forEach(x => x.iso && pays(x.iso).s.push(x)); V.forEach(x => x.iso && pays(x.iso).v.push(x));
    // d'abord ce qui s'écoute et se voit, du plus vieux disque au plus récent ; les voix : un titre de chaque artiste (le plus
    // présent d'abord), puis leurs autres titres
    var ns = {}; V.forEach(x => ns[x.a] = (ns[x.a] || 0) + 1);
    var L = Object.values(P), qualite = x => (x.son ? 0 : 2) + (x.img ? 0 : 1);
    L.forEach(p => { p.s.sort((a, b) => qualite(a) - qualite(b) || (+a.an || 9999) - (+b.an || 9999)); var tour = {}; p.v.forEach(x => { x.tour = tour[x.a] = (tour[x.a] || 0) + 1; }); p.v.sort((a, b) => a.tour - b.tour || ns[b.a] - ns[a.a] || a.a.localeCompare(b.a, "fr"));
      p.av = new Set(p.v.flatMap(x => x.noms)).size; });
    var rang = (k, f) => L.filter(p => p[k].length).sort((a, b) => f(b) - f(a) || a.nom.localeCompare(b.nom, "fr"));
    var parS = rang("s", p => p.s.length), parV = rang("v", p => p.v.length), parA = rang("v", p => p.av);
    // D'où viennent les samples, album par album (ordre du site)
    var parAlbum = {}; S.forEach(x => [x.al].concat(x.aussi.map(o => o.al)).forEach(al => { if (!(parAlbum[al] = parAlbum[al] || []).includes(x)) parAlbum[al].push(x); }));
    var origines = Object.keys(AL).sort((a, b) => AL[a].i - AL[b].i).filter(al => parAlbum[al]).map(al => {
      var c = {}, inc = 0, l = parAlbum[al]; l.forEach(x => { if (x.iso) c[d.noms[x.iso]] = (c[d.noms[x.iso]] || 0) + 1; else inc++; });
      var tri = Object.entries(c).sort((x, y) => y[1] - x[1]);
      return { al, k: "album:" + AL[al].i, cover: AL[al].cover ? root + AL[al].cover : "", n: l.length, inc, tri, arabe: !inc && tri.length > 0 && tri.every(([p]) => ARABE.includes(p)) };
    });
    // Tous les artistes : samplés et en voix, un nom une fois (sans accents ni casse)
    var vus = {}, artistes = [];
    S.concat(V).forEach(x => x.noms.forEach(nom => { var cle = sansAccent(nom); if (vus[cle]) return; vus[cle] = 1;
      artistes.push({ nom, quoi: x.voix ? "en voix" : "samplé", pays: x.iso ? d.noms[x.iso] : "", ville: x.iso ? villeC(x.v) : "", c: x.c }); }));
    artistes.sort((x, y) => sansAccent(x.nom).localeCompare(sansAccent(y.nom)));
    return { d, root, AL, S, V, P, parS, parV, parA, origines, artistes, sans: { s: S.filter(x => !x.iso), v: V.filter(x => !x.iso) }, ID: Object.fromEntries(S.concat(V).map(x => [x.id, x])) };
  }

  // ---------- La page ----------
  function render(container, siteRoot, ouvrir) {
    var root = siteRoot == null ? "" : String(siteRoot);
    if (root && !root.endsWith("/")) root += "/";
    if (!document.getElementById("cmo-css")) {
      var lk = document.createElement("link"); lk.id = "cmo-css"; lk.rel = "stylesheet"; lk.href = root + "assets/css/credits-monde.css" + (window.INFRA_BUILD_TAG ? "?v=" + window.INFRA_BUILD_TAG : "");
      document.head.appendChild(lk);
    }
    [...container.querySelectorAll(":scope > .cmo")].forEach(x => x.remove());
    var w = document.createElement("div"); w.className = "cmo"; container.appendChild(w);
    return charger(root).then(D => { if (w.isConnected) construire(w, D, ouvrir); return w; })
      .catch(e => { w.remove(); console.warn("Le monde : données indisponibles", e); return null; });
  }

  function equalEarth(lon, lat, Sc) {
    var A1 = 1.340264, A2 = -0.081106, A3 = 0.000893, A4 = 0.003796, Mx = Math.sqrt(3) / 2;
    var l = lon * Math.PI / 180, th = Math.asin(Mx * Math.sin(lat * Math.PI / 180)), t2 = th * th, t6 = t2 * t2 * t2;
    return [Sc * 2 * Math.sqrt(3) * l * Math.cos(th) / (3 * (9 * A4 * t6 * t2 + 7 * A3 * t6 + 3 * A2 * t2 + A1)), -Sc * th * (A4 * t6 * t2 + A3 * t6 + A2 * t2 + A1)];
  }
  var VB = [-296, -200, 696, 350]; // la carte sans les bords vides
  // où poser chaque nom : c = sur le pays, sinon à l'est, à l'ouest (q : un peu plus bas), au sud, au nord
  var POSE = { JP: "es", US: "c", CA: "c", BR: "c", AU: "c", GB: "o", FR: "oq", IT: "se", ES: "o", IE: "o", DE: "e", FI: "e", LB: "e", DZ: "cs", ZA: "s", AR: "oe", MX: "o", CH: "e", NG: "s", DO: "e" };

  function construire(w, D, ouvrir) {
    var mode = "s", retourVers = null;
    var ouvrirK = k => { if (!k || typeof ouvrir !== "function") return; track("credits_monde_lien", { type: String(k).split(":")[0] }); ouvrir(k); };
    w.innerHTML = '<section class="cmo-sec cmo-monde" aria-label="Le monde"><div class="cmo-accueil"></div><div class="cmo-page" hidden></div></section>' +
      '<section class="cmo-sec cmo-lexique" aria-label="Le lexique"></section>';
    var monde = w.querySelector(".cmo-monde"), acc = monde.querySelector(".cmo-accueil"), page = monde.querySelector(".cmo-page");
    var classe = () => mode === "v" ? D.parV : D.parS, fond = (on, extra) => D.d.carte.pays.map(([iso, dd]) => '<path d="' + dd + '"' + (on(iso) || "") + "/>").join("") + (extra || "");
    var ou = iso => { var c = D.d.coord[iso]; return c ? equalEarth(c[1], c[0], D.d.carte.S) : null; };
    var vignette = x => x.img ? '<img src="' + esc(x.img) + '" alt="" loading="lazy" decoding="async">' : '<span class="cmo-vide">' + esc(x.t) + "</span>";
    // une pochette par disque (plusieurs voix viennent souvent du même)
    var pochettes = (l, n) => { var vu = {}; return l.filter(x => x.img && !vu[x.img] && (vu[x.img] = 1)).slice(0, n).map(vignette).join(""); };

    // ---------- L'accueil : la phrase, la carte, les pays ----------
    function accueil() {
      var L = classe(), v = mode === "v", mot = v ? "voix" : "sample";
      var grands = L.filter(p => p[mode].length >= 10), autres = L.filter(p => p[mode].length < 10), sans = D.sans[mode].length;
      var ligne = (p, n) => '<button type="button" class="cmo-pays" data-p="' + p.iso + '"><span class="n"><b>' + esc(p.nom) + "</b><small>" + pl(p[mode].length, mot) + '</small></span><span class="im">' + pochettes(p[mode], n) + "</span></button>";
      acc.innerHTML =
        '<div class="cmo-tete"><div class="cmo-dit"><h2 class="cmo-h2">Le monde.<br><em>D\'où viennent les ' + (v ? "voix" : "samples") + '.</em></h2>' +
          "<p>" + (v ? "Les voix posées sur les morceaux d'INFRA viennent de " + L.length + " pays." : "INFRA a samplé des disques de " + L.length + " pays.") + " Ils sont en rouge. Plus le rouge est vif, plus il y en a.</p>" +
          "<p><b>Touche un pays pour écouter ses " + (v ? "voix" : "disques") + ".</b></p>" +
          '<div class="cmo-modes" role="group" aria-label="Que montrer">' + [["s", "Les samples"], ["v", "Les voix"]].map(([m, t]) => '<button type="button" data-m="' + m + '" aria-pressed="' + (m === mode) + '"' + (m === mode ? ' class="on"' : "") + ">" + t + "</button>").join("") + "</div></div>" +
          '<div class="cmo-map"></div></div>' +
        '<h3 class="cmo-h3">Du plus ' + (v ? "entendu" : "samplé") + " au moins " + (v ? "entendu" : "samplé") + ".</h3>" +
        '<div class="cmo-grands">' + grands.map(p => ligne(p, 8)).join("") + "</div>" +
        '<div class="cmo-petits">' + autres.map(p => ligne(p, 4)).join("") + "</div>" +
        '<h3 class="cmo-h3">Chercher autrement.</h3><div class="cmo-autre">' + ln('data-l="artistes"', "Tous les artistes, de A à Z") + ln('data-l="albums"', "Album par album") + "</div>" +
        (sans ? '<p class="cmo-sans">' + ln('data-l="sans"', pl(sans, mot) + " sans pays trouvé") + "</p>" : "");
      carte();
    }
    // La carte : les noms sont de vrais boutons posés dessus, jamais l'un sur l'autre
    function carte() {
      var el = acc.querySelector(".cmo-map"); if (!el || !el.clientWidth) return;
      var L = classe(), max = L[0][mode].length, N = Object.fromEntries(L.map(p => [p.iso, p[mode].length])), W = el.clientWidth, s = W / VB[2], tel = petit();
      el.dataset.w = W; el.style.height = Math.round(VB[3] * s) + "px";
      el.innerHTML = '<svg viewBox="' + VB.join(" ") + '" aria-hidden="true">' + fond(iso => N[iso] ? ' class="' + (N[iso] >= max / 3 ? "t3" : N[iso] >= 5 ? "t2" : "t1") + '" data-p="' + iso + '"' : "") + "</svg>";
      var svg = el.firstChild, points = "";
      L.forEach(p => { // un pays trop petit pour se voir : un point rouge
        var f = svg.querySelector('path[data-p="' + p.iso + '"]'), b = f && f.getBBox(), o = ou(p.iso);
        if (f) f.insertAdjacentHTML("beforeend", "<title>" + esc(p.nom) + ", " + N[p.iso] + "</title>");
        if (o && (!b || b.width * b.height * s * s < 170)) points += '<circle data-p="' + p.iso + '" cx="' + o[0].toFixed(1) + '" cy="' + o[1].toFixed(1) + '" r="' + (3.6 / s).toFixed(2) + '"><title>' + esc(p.nom) + ", " + N[p.iso] + "</title></circle>"; });
      svg.insertAdjacentHTML("beforeend", points);
      var ctx = document.createElement("canvas").getContext("2d"), pris = [], h = 24, noms = "";
      ctx.font = "800 16px " + getComputedStyle(el).fontFamily;
      // sur iPhone, seulement là où un nom tient sans couvrir le voisin : l'Europe se lit dans la liste
      L.filter((p, i) => tel ? i < 10 && /JP|US|BR|AU|ZA|AR/.test(p.iso) : i < 14 && N[p.iso] > 1).forEach(p => {
        var o = ou(p.iso); if (!o) return;
        var x = (o[0] - VB[0]) * s, y = (o[1] - VB[1]) * s, lg = ctx.measureText(p.nom + " " + N[p.iso]).width + 6, g = 8 + (tel ? 0 : s * 5);
        for (var c of (POSE[p.iso] || "eosn") + (tel ? "s" : "")) {
          var bx = c === "e" ? x + g : c === "o" || c === "q" ? x - g - lg : x - lg / 2, by = c === "s" ? y + g : c === "n" ? y - g - h : c === "q" ? y - 2 : y - h / 2;
          if (c === "s" || c === "c") bx = Math.min(W - lg, Math.max(0, bx));
          if (bx < 0 || bx + lg > W || pris.some(b => bx < b[0] + b[2] + 6 && bx + lg + 6 > b[0] && by < b[1] + h && by + h > b[1])) continue;
          pris.push([bx, by, lg]); noms += '<button type="button" class="cmo-nom" data-p="' + p.iso + '" style="left:' + bx.toFixed(0) + "px;top:" + by.toFixed(0) + 'px"><b>' + esc(p.nom) + "</b> " + N[p.iso] + "</button>"; break;
        }
      });
      el.insertAdjacentHTML("beforeend", noms);
    }

    // ---------- Les disques : la pochette, le titre, l'artiste, et dans quel morceau. Le triangle est là où ça s'écoute. ----------
    function disque(x) {
      var tr = esc(x.tr || x.al), au = x.aussi.map(o => o.al === x.al ? "aussi en " + esc(o.tr) : (o.instru ? "aussi en instrumental sur " : "aussi sur ") + esc(o.al)).join(", ");
      return '<li class="cmo-d"><button type="button" class="p" data-e="' + x.id + '" aria-label="Écouter « ' + esc(x.t) + " », " + esc(x.a) + (x.son ? "" : ", dans " + tr) + '"><span class="im">' + vignette(x) + '</span><b class="t">' + (x.son ? '<i class="tri"></i>' : "") + esc(x.t) + "</b><small>" + esc(x.a || "artiste inconnu") + (+x.an ? ", " + x.an : "") + CONF[x.c] + "</small></button>" +
        '<p>' + (x.son ? "dans " + ln('data-k="' + x.km + '"', tr) : '<button type="button" class="cmo-ln" data-e="' + x.id + '"><i class="tri"></i>dans ' + tr + "</button>") + "<small>" + esc(x.al) + (au ? ", " + au : "") + "</small></p></li>";
    }
    var NB = () => petit() ? 8 : 12;
    var disques = (l, cle) => { var n = NB(), tout = l.length <= n + 4; return '<ul class="cmo-ds">' + (tout ? l : l.slice(0, n)).map(disque).join("") + "</ul>" + (tout ? "" : '<button type="button" class="cmo-ln cmo-plus" data-plus="' + cle + '">Voir les ' + l.length + "</button>"); };
    var PLUS = {};
    function bloc(titre, l, cle) { PLUS[cle] = l; return (titre ? '<h3 class="cmo-h3">' + titre + "</h3>" : "") + disques(l, cle); }

    // ---------- Les pages : à gauche ce qu'on regarde, à droite les images ----------
    function ouvrirPage(gauche, droite) {
      if (page.hidden) retourVers = { y: scrollY, e: document.activeElement && acc.contains(document.activeElement) ? document.activeElement : null };
      // dans la pochette (clavier.js), Échap touche le bouton « .back » ; pas au doigt, où .back déclenche le glissement des fiches
      var back = window.parent !== window && matchMedia("(hover: hover)").matches ? " back" : "";
      page.innerHTML = '<div class="cmo-g"><button type="button" class="cmo-ret' + back + '" data-ret>‹ Tous les pays</button>' + gauche + '</div><div class="cmo-dr">' + droite + "</div>";
      acc.hidden = true; page.hidden = false;
      var haut = window.InfraSections && window.InfraSections.haut ? window.InfraSections.haut() : 0;
      scrollTo({ top: Math.max(0, Math.min(scrollY, scrollY + monde.getBoundingClientRect().top - haut - 24)), behavior: "auto" });
      if (page.animate && !matchMedia("(prefers-reduced-motion: reduce)").matches) page.animate([{ opacity: 0, transform: "translateY(12px)" }, { opacity: 1, transform: "none" }], { duration: 260, easing: "cubic-bezier(.2,.8,.2,1)" });
    }
    function fermer() {
      if (page.hidden) return; page.hidden = true; page.innerHTML = ""; acc.hidden = false; carteSiBesoin();
      var r = retourVers; retourVers = null; if (!r) return;
      scrollTo({ top: r.y, behavior: "auto" }); if (r.e && r.e.isConnected) r.e.focus({ preventScroll: true });
    }
    function pays(iso) {
      var p = D.P[iso]; if (!p) return;
      track("credits_monde", { type: "pays" });
      var L = classe(), i = L.indexOf(p), suite = L[(i + 1) % L.length], avant = L[(i - 1 + L.length) % L.length], s = p.s.length, v = p.v.length, o = ou(iso);
      var vient = (n, mot) => pl(n, mot) + (n > 1 ? " viennent " : " vient ");
      var premier = (R, f) => R[0] === p && (!R[1] || f(R[1]) < f(p));
      var voixD = mode === "v" && v > 0; // ce qu'on regarde d'abord, le reste ensuite
      var ds = s ? "<p>" + (voixD ? "INFRA a aussi pris " + pl(s, "sample") + " là-bas" : vient(s, "sample") + esc(de(p.nom))) + "." + (premier(D.parS, q => q.s.length) ? " C'est le pays le plus samplé." : "") + "</p>" : "";
      var dv = v ? "<p>" + (s && !voixD ? "On entend aussi " + pl(v, "voix") : pl(v, "voix") + (v > 1 ? " viennent " : " vient ") + esc(de(p.nom))) + (p.av < v ? ", de " + pl(p.av, "artiste") : "") + "." +
        (premier(D.parV, q => q.v.length) ? " C'est le pays qu'on entend le plus." : "") + (premier(D.parA, q => q.av) ? " C'est le pays avec le plus d'artistes en voix." : "") + "</p>" : "";
      var sal = D.origines.find(a => a.al === "سَلام" && a.arabe && a.tri.some(([n]) => n === p.nom));
      var villes = [...new Set(p.s.concat(p.v).map(x => villeC(x.v)).filter(Boolean))].slice(0, 12);
      var g = '<h2 class="cmo-nompays">' + esc(p.nom) + '</h2><div class="cmo-txt">' + (voixD ? dv + ds : ds + dv) +
        "<p>" + (voixD || !s ? "Touche une pochette : tu entends la voix, dans le morceau d'INFRA." : "Touche une pochette pour écouter. Dessous, le morceau d'INFRA où est ce disque.") + "</p>" +
        (sal ? "<p>Tous les samples de l'album " + ln('data-k="' + sal.k + '"', sal.al) + " viennent " + et(sal.tri.map(([n]) => esc(de(n)))) + ".</p>" : "") +
        (villes.length ? '<p class="cmo-villes">' + (villes.length > 1 ? "Les villes" : "La ville") + " : " + villes.map(esc).join(", ") + ".</p>" : "") + "</div>" +
        (i >= 0 && L.length > 1 ? '<div class="cmo-suite">' + (i ? ln('data-p="' + avant.iso + '"', "‹ " + esc(avant.nom)) : "") + (i < L.length - 1 ? ln('data-p="' + suite.iso + '"', esc(suite.nom) + " ›") : "") + "</div>" : "") +
        '<svg class="cmo-mini" viewBox="' + VB.join(" ") + '" aria-hidden="true">' + fond(k => k === iso ? ' class="t3"' : "", o ? '<circle cx="' + o[0].toFixed(1) + '" cy="' + o[1].toFixed(1) + '" r="9"/>' : "") + "</svg>";
      var S = s && bloc(mode === "v" && v ? "Les samples." : "", p.s, "s"), V = v && bloc(mode === "v" ? "" : s ? "Les voix." : "", p.v, "v");
      ouvrirPage(g, (mode === "v" ? [V, S] : [S, V]).filter(Boolean).join(""));
    }
    function liste(n) {
      track("credits_monde", { type: n });
      if (n === "sans") return ouvrirPage('<h2 class="cmo-nompays">Sans pays trouvé</h2><div class="cmo-txt"><p>Aucune source sûre ne dit d\'où viennent ces artistes. On ne devine pas : ils ne sont pas sur la carte.</p></div>',
        (mode === "v" ? [["v", "", D.sans.v], ["s", "Les samples.", D.sans.s]] : [["s", "", D.sans.s], ["v", "Les voix.", D.sans.v]]).filter(b => b[2].length).map(b => bloc(b[1], b[2], b[0])).join(""));
      if (n === "albums") return ouvrirPage('<h2 class="cmo-nompays">Album par album</h2><div class="cmo-txt"><p>De quels pays viennent les samples de chaque album d\'INFRA. Touche un album pour ses crédits.</p></div>',
        '<ul class="cmo-ds">' + D.origines.map(o => '<li class="cmo-d"><button type="button" class="p" data-k="' + o.k + '"><span class="im">' + (o.cover ? '<img src="' + esc(o.cover) + '" alt="" loading="lazy" decoding="async">' : "") + '</span><b class="t">' + esc(o.al) + "</b><small>" +
          (!o.inc && o.tri.length === 1 ? (o.n > 1 ? "Tout vient " : "Vient ") + esc(de(o.tri[0][0])) : o.tri.slice(0, 3).map(([p, c]) => esc(p) + " " + c).join(", ") + (o.tri.length > 3 ? " et " + pl(o.tri.length - 3, "autre") + " pays" : "") + (o.inc ? (o.tri.length ? ", " : "") + o.inc + " sans pays trouvé" : "")) + "</small></button></li>").join("") + "</ul>");
      ouvrirPage('<h2 class="cmo-nompays">Tous les artistes</h2><div class="cmo-txt"><p>' + D.artistes.length + " noms : ceux qu'INFRA a samplés, et ceux dont on entend la voix.</p></div>" +
        '<input class="cmo-cherche" type="search" placeholder="Un nom, un pays, une ville" aria-label="Chercher un artiste" autocomplete="off" spellcheck="false">', '<div class="cmo-as"></div>');
      var champ = page.querySelector(".cmo-cherche"), res = page.querySelector(".cmo-as");
      var maj = () => { var q = sansAccent(champ.value).trim(), l = D.artistes.filter(a => !q || sansAccent([a.nom, a.pays, a.ville, a.quoi].join(" ")).includes(q));
        res.innerHTML = l.map(a => '<button type="button" class="cmo-a" data-k="' + esc("artiste:" + a.nom) + '"><b>' + esc(a.nom) + "</b><small>" + a.quoi + ", " + (a.pays ? esc(a.pays) + (a.ville ? " (" + esc(a.ville) + ")" : "") + CONF[a.c] : "sans pays trouvé") + "</small></button>").join("") || "<p>Aucun nom.</p>"; };
      champ.addEventListener("input", maj); maj();
    }

    // ---------- L'écoute : le lecteur des Samples du site ; sans extrait, le morceau d'INFRA où on l'entend ----------
    var donnees = null;
    function preparerSon() { var a = window.InfraSamples; if (a && a.load && !donnees) a.load().then(d => { donnees = d; }).catch(() => {}); }
    function ecouter(x) {
      var api = window.InfraSamples, a = D.AL[x.al];
      if (x.son && api) {
        var al = donnees && donnees.albums.find(o => pareil(o.title, x.al)), i = al ? al.items.filter(o => pareil(o.track, x.tr)).findIndex(o => pareil(o.t, x.t)) : -1;
        track("credits_play", { kind: "sample" }); return api.openTrack(x.al, x.tr, i >= 0 ? i : undefined);
      }
      var lib = window.InfraLibraryPlayback, l = a ? a.t.filter(t => t.src) : [], t = a && a.t[x.n - 1];
      if (!lib || !t || !t.src) return ouvrirK(x.km);
      track("credits_play", { kind: "track" }); lib.playPaths(l.map(o => o.src), l.indexOf(t));
    }

    // ---------- Les gestes ----------
    w.addEventListener("click", e => {
      var b = e.target.closest("[data-ret],[data-plus],[data-m],[data-p],[data-l],[data-k],[data-e]"); if (!b || !w.contains(b)) return;
      var x = b.dataset; preparerSon();
      if (x.ret != null) fermer();
      else if (x.plus) { var u = b.previousElementSibling, n = u.children.length; u.innerHTML = PLUS[x.plus].map(disque).join(""); b.remove(); u.children[n].querySelector("button").focus({ preventScroll: true }); }
      else if (x.m) { if (x.m !== mode) { mode = x.m; accueil(); acc.querySelector('[data-m="' + mode + '"]').focus({ preventScroll: true }); track("credits_monde", { type: "mode", m: mode === "v" ? "voix" : "samples" }); } }
      else if (x.p) pays(x.p);
      else if (x.l) liste(x.l);
      else if (x.k) ouvrirK(x.k);
      else if (x.e) ecouter(D.ID[x.e]);
    });
    // cachée, la carte n'a pas de largeur : elle se dessine quand on la montre, et se refait si la fenêtre change
    function carteSiBesoin() { var m = acc.querySelector(".cmo-map"); if (m && m.clientWidth && m.clientWidth !== +m.dataset.w) carte(); }
    PAGE = { w, page, fermer };
    accueil(); new ResizeObserver(carteSiBesoin).observe(monde);
  }

  window.InfraCreditsMonde = { render, profond: () => !!PAGE && PAGE.w.isConnected && !PAGE.page.hidden, retour: () => { if (PAGE) PAGE.fermer(); } };
})();
