/* Le livret de chaque album, ouvert depuis sa page (22/12/2026, Claude).
   INFRA : « avec toutes les nouvelles informations qu'on a, on peut faire des vrais livrets avec des vraies infos ».
   Repris du livret validé le 21/12 (12 pages, petit texte, grandes images, remerciements détaillés) : mêmes images, encres, polices, mises en page.
   Mac : un carré de 12 cm, double page qu'on tourne, imprimable. iPhone : une page à la fois, plein écran, qu'on glisse. Rien ne défile dans une page.
   Textes et dessins : data/livrets.json. Tout le reste est lu dans les données du site ; ce qui manque ou n'est pas sûr ne s'affiche pas. */
(function () {
  "use strict";
  var JS = (document.currentScript && document.currentScript.src) || "";
  var RACINE = JS.replace(/assets\/js\/album-livret\.js.*$/, "");
  var TAG = "?v=" + encodeURIComponent(window.INFRA_BUILD_TAG || "");
  var SANS = "'Helvetica Neue',Helvetica,Arial,'Hiragino Sans','Geeza Pro','Noto Sans Arabic','Noto Sans Cuneiform',sans-serif";
  // [police, 1 si elle se lit mieux en capitales, 1 si elle sert aussi au texte courant]
  var POLICES = {
    didot: ["Didot,'Bodoni 72'"], bodoni: ["'Bodoni 72',Didot"], futura: ["Futura,'Avenir Next'", 1, 1],
    din: ["'DIN Condensed','Avenir Next Condensed'", 1], avenir: ["'Avenir Next Condensed','Avenir Next'", 1],
    rock: ["Rockwell,'American Typewriter'", 1, 1], cuivre: ["Copperplate,Optima", 1], machine: ["'American Typewriter','Courier New'", 0, 1],
    bask: ["Baskerville,Georgia", 0, 1], optima: ["Optima,'Gill Sans'", 1, 1], gill: ["'Gill Sans',Optima", 0, 1], gillgras: ["'Gill Sans','Arial Black'"],
    hoefler: ["'Hoefler Text',Palatino", 0, 1], palat: ["Palatino,Georgia", 0, 1], main: ["'Snell Roundhand'"], helv: [SANS]
  };
  var MOIS = "janvier février mars avril mai juin juillet août septembre octobre novembre décembre".split(" ");
  var MARQUE = 'INFRA<i class="infra-pt"></i>';

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; });
  }
  function jour(d) { return +d.slice(8, 10) + (d.slice(8, 10) === "01" ? "er " : " ") + MOIS[+d.slice(5, 7) - 1] + " " + d.slice(0, 4); }
  function du(d) { return String(d).replace(":", "′") + "″"; }
  function temps(s) { s = Math.floor(s); return Math.floor(s / 60) + "′" + String(s % 60).padStart(2, "0") + "″"; }
  function fr(s) { return String(s || "").replace(/(\p{L})'(?=\p{L})/gu, "$1’"); }
  function net(s) { return String(s || "").replace(/[\s,]+$/, "").trim(); }
  function cite(s) { return "«\u00a0" + esc(net(s)) + "\u00a0»"; }
  function norm(s) { return String(s || "").toLowerCase().normalize("NFD").replace(/[^\p{L}\p{N}]+/gu, ""); }
  function uniq(l) { return l.filter(function (x, i) { return x && l.indexOf(x) === i; }); }

  /* ---------- les données ---------- */
  var FICHIERS = ["livrets", "tracks", "samples", "samples-monde", "credits", "credits-monde", "pochettes"], donnees = null;
  function charger() {
    if (!donnees) donnees = Promise.all(FICHIERS.map(function (n) {
      return fetch(RACINE + "data/" + n + ".json" + TAG, { credentials: "same-origin" }).then(function (r) { if (!r.ok) throw new Error(n); return r.json(); });
    })).catch(function (e) { donnees = null; throw e; });
    return donnees;
  }
  function estDans(x, nom, n) { return x.al === nom && x.n === n; }
  function aussi(x, nom, n) { return (x.aussi || []).find(function (o) { return o.al === nom && o.n === n; }); }

  // Les samples d'un morceau : la liste du site (passage pris, hauteur), complétée par la recherche (disque, label, pays, année)
  function samplesDe(D, page, nom, n) {
    var album = D[2].albums.find(function (a) { return a.page === page; }), piste = album && album.tracks.find(function (t) { return t.n === n; });
    var monde = D[3].sm.s, vus = [], out = [];
    ((piste && piste.items) || []).forEach(function (i) {
      var memes = monde.filter(function (x) { return norm(x.t) === norm(i.t) && norm(x.a) === norm(i.a); });
      var m = memes.find(function (x) { return estDans(x, nom, n); }) || memes[0] || monde.find(function (x) { return estDans(x, nom, n) && norm(x.t) === norm(i.t); });
      if (m) vus.push(m);
      out.push({ t: titreNet(D, i), a: artiste(D, i.a, m || {}), m: m || {}, s0: i.s0, dt: i.dt, an: (m && m.an) || i.an });
    });
    monde.forEach(function (x) {
      if (vus.indexOf(x) >= 0 || !(estDans(x, nom, n) || aussi(x, nom, n))) return;
      if (out.some(function (o) { return norm(o.t) === norm(x.t); })) return;
      out.push({ t: titreNet(D, x), a: artiste(D, x.a, x), m: x, an: x.an, dt: estDans(x, nom, n) && x.pr ? x.pr.dt : 0 });
    });
    return out;
  }
  function voixDe(D, nom, n) {
    return D[3].sm.ac.filter(function (x) { var o = aussi(x, nom, n); return estDans(x, nom, n) || (o && !o.instru); });
  }
  // Un titre de vidéo devient un titre de chanson : sans l'artiste recopié ni « (video oficial) »
  function titreVoix(x) {
    var t = String(x.t).replace(/\s*[(（][^)）]*(video|vidéo|a cappella|acapella)[^)）]*[)）]/gi, "").trim();
    var p = t.split(/\s+-\s+/);
    if (p.length === 2 && norm(p[0]) === norm(x.a)) t = p[1]; else if (p.length === 2 && norm(p[1]) === norm(x.a)) t = p[0];
    return t;
  }
  // Une vidéo nommée par la personne qui l'a mise en ligne : on rend le disque à ses musiciens
  function titreNet(D, x) { var n = D[0]._noms[x.a]; return n ? x.t.replace(/\s+-\s+[^-]*$/, "") : x.t; }
  // Deux recherches séparées qui ne donnent pas la même année : on n'en montre aucune
  function annee(D, x) {
    var g = x.m && D[3].genres[x.m.a + "|" + x.m.t], an = String(x.an || "");
    return /^\d{4}$/.test(an) && !(g && g.annee && Math.abs(g.annee - an) > 1) ? an : "";
  }
  // Un nom japonais dont l'artiste est aussi connu ici sous son nom en lettres latines
  function artiste(D, a, m) {
    var c = !/[a-z]/i.test(a) && m.cr && m.cr.k === "sûr" && (m.cr.c || []).length === 1 && net(m.cr.c[0]);
    if (D[0]._noms[a]) return D[0]._noms[a];
    return c && D[3].sm.s.some(function (x) { return norm(x.a) === norm(c); }) ? c : a;
  }
  function inconnu(a) { return !a || /inconnu/i.test(a); }
  // Le pays et la ville, seulement quand la recherche en est sûre, et une seule fois par artiste dans le livret
  function lieu(x, vus) {
    if (x.k !== "sûr" || !x.p || vus[norm(x.a)]) return "";
    vus[norm(x.a)] = 1;
    return (String(x.v || "").indexOf(x.p) >= 0 ? [x.v] : [x.v, x.p]).filter(Boolean).map(esc).join(", ") + ".";
  }
  // Le disque et son label : si c'est sûr, ou si deux recherches séparées donnent le même label
  function disque(D, s) {
    var c = s.m.cr || {}, g = D[3].genres[s.m.a + "|" + s.m.t] || {}, l = net(c.l), sur = c.k === "sûr" || (l && g.label && (norm(l).indexOf(norm(g.label)) === 0 || norm(g.label).indexOf(norm(l)) === 0));
    if (!sur) return "";
    // le nom du disque sans les notes de recherche (« face B, piste 3 »)
    var note = /\s*\([^()]*(piste|face [AB]|série|distr\.|réédition|musique d'illustration)[^()]*\)/gi, al = net(c.al).split(" ; ")[0].replace(/^single, puis album /, "").replace(note, "").trim(), o = [];
    l = l.replace(note, "").trim(); if (/à confirmer/.test(c.al)) al = "";
    if (/^(not on label|self.?released|untitled)/i.test(l)) l = "";
    if (al && !/^untitled/i.test(al) && norm(al) !== norm(s.t)) o.push("Disque\u00a0: <i>" + esc(al) + "</i>" + (l ? ", " + esc(l) : "") + ".");
    else if (l) o.push("Label\u00a0: " + esc(l) + ".");
    var auteurs = c.k === "sûr" ? uniq((c.c || []).map(net)).filter(function (n) { return norm(s.a).indexOf(norm(n)) < 0; }) : [];
    if (auteurs.length && auteurs.length < 4) o.push("Écrit par " + auteurs.map(esc).join(", ") + ".");
    return o.join(" ").replace(/\.\.(?= |$)/g, ".");
  }
  function pris(s) {
    var o = [];
    if (typeof s.s0 === "number") o.push(s.s0 < 3 ? "pris au tout début" : "pris à " + temps(s.s0));
    if (s.dt) o.push((s.dt < 0 ? "descendu de " : "monté de ") + Math.abs(s.dt) + " demi-ton" + (Math.abs(s.dt) > 1 ? "s" : ""));
    var p = o.join(", ");
    return p ? p.charAt(0).toUpperCase() + p.slice(1) + "." : "";
  }

  // La première phrase d'une mini-bio, sans se faire couper par une initiale
  function phrase1(q) {
    var re = /[.!?](?=\s+[\p{Lu}«])/gu, m;
    while ((m = re.exec(q))) { if (m.index > 40 && !/(^|[\s.-])\p{Lu}$/u.test(q.slice(0, m.index))) return q.slice(0, m.index + 1); }
    return q;
  }
  function bio(D, a) {
    var B = D[3].bios, k = [a, net(a.replace(/\s*[(（].*$/, ""))].concat(a.split(/\s*(?:,|&|\/)\s*/)).find(function (n) { return B[n] && B[n].qui; });
    return k ? phrase1(B[k].qui) : "";
  }

  /* ---------- le contenu : une liste de sections, chacune faite de petits blocs ---------- */
  function contenu(D, o) {
    var L = D[0][o.slug] || { encres: ["#0a0000", "#ffffff", "#e52c31"], police: "helv", graisse: 700, mise: "temps", capitales: 0, sens: "" }, alb = D[1].albums.find(function (a) { return a.slug === o.slug; }), nom = alb.title, CR = D[4].albums[o.slug] || {}, LX = D[5].lexique, vus = {};
    // un sample ou une voix retrouvés, écrits dans livrets.json tant que les données du site ne les ont pas
    function ajout(n, quoi, deja) {
      return (((L.ajouts || {})[n] || {})[quoi] || []).filter(function (x) { return !deja.some(function (d) { return norm(d.a) === norm(x.a) || norm(d.t) === norm(x.t); }); }).map(function (x) {
        return quoi === "v" ? x : { t: x.t, a: x.a, m: x, an: x.an, s0: x.s0, dt: x.dt };
      });
    }
    var pistes = alb.tracks.map(function (t) {
      var mot = LX.mots.find(function (m) { return m[1] === nom && m[0].toLowerCase() === t.title.toLowerCase(); }), propre = (L.titres || {})[t.index], SA = samplesDe(D, alb.page, nom, t.index), VO = voixDe(D, nom, t.index);
      return { n: t.index, t: t.title, d: t.duration, sec: t.seconds || 0, sens: propre != null ? propre : mot && mot[2][0] !== "doux" ? mot[3] : "", S: SA.concat(ajout(t.index, "s", SA)), V: /instru$/i.test(t.title) ? [] : VO.concat(ajout(t.index, "v", VO)), c: CR[t.index] };
    });
    var motAlbum = LX.mots.find(function (m) { return m[1] === "album" && m[0].toLowerCase() === nom.toLowerCase(); });
    var dates = pistes.flatMap(function (p) { return p.c ? [p.c.s, p.c.e] : []; }).filter(Boolean).sort(), fin = dates[dates.length - 1];
    var min = Math.round(pistes.reduce(function (n, p) { return n + p.sec; }, 0) / 60);
    var bilan = pistes.length + " titres, " + min + " minutes." + (fin ? " Fait du " + (dates[0].slice(0, 4) === fin.slice(0, 4) ? jour(dates[0]).slice(0, -5) : jour(dates[0])) + " au " + jour(fin) + "." : "");

    // l'histoire
    var H = [{ h: '<h2 class="lv-nom">' + esc(nom) + "</h2>", titre: 1 }];
    var dite = L.phrase != null ? esc(L.phrase) : o.phrase; // la phrase du livret, sinon celle de la page
    if (dite) H.push({ h: '<p class="lv-phrase">' + dite + "</p>", av: 0.6 });
    (L.histoire || []).forEach(function (p, i) { H.push({ h: "<p>" + esc(p) + "</p>", av: i ? 0.7 : 1.6 }); });
    var sens = L.sens != null ? L.sens : motAlbum ? motAlbum[3].replace(/^(La|Le|Les|Un|Une|L’|L')(?=\s|\p{L})/u, function (m) { return nom + "\u00a0: " + m.toLowerCase(); }) : "";
    if (sens) H.push({ h: "<p>" + esc(fr(sens)) + "</p>", av: 1.4 });
    H.push({ h: "<p>" + bilan + "</p>", av: 1.4 });

    // les titres
    var P = pistes.map(function (p, i) {
      var h = '<h3><em class="lv-num">' + p.n + "</em><b><bdi>" + esc(p.t) + '</bdi></b> <span class="lv-du">' + du(p.d) + "</span></h3>";
      if (p.sens) h += '<p class="lv-sens">' + esc(fr(p.sens)) + "</p>";
      p.S.forEach(function (s) {
        var a = inconnu(s.a) ? "" : "<b>" + esc(net(s.a)) + "</b>, ";
        h += '<p><span class="lv-quoi">Sample</span> ' + [a + cite(s.t) + (annee(D, s) ? ", " + annee(D, s) : "") + ".", lieu(s.m, vus), disque(D, s), pris(s)].filter(Boolean).join(" ") + "</p>";
      });
      p.V.forEach(function (v) {
        h += '<p><span class="lv-quoi">Voix</span> ' + ["<b>" + esc(net(v.a)) + "</b>, " + cite(titreVoix(v)) + (annee(D, v) ? ", " + annee(D, v) : "") + ".", lieu(v, vus)].filter(Boolean).join(" ") + "</p>";
      });
      return { h: '<div class="lv-m r' + (i % 4) + '">' + h + "</div>", av: 1.5, coupe: (L.coupe || []).indexOf(p.n) >= 0 };
    });

    // merci : à qui, et pour quoi
    function gens(liste) {
      var g = [];
      liste.forEach(function (q) {
        var a = net(q[0]); if (inconnu(a) || a === "INFRA") return;
        var b = bio(D, a), k = g.find(function (x) { return norm(x.a) === norm(a) || (b && x.b === b); });
        if (!k) g.push(k = { a: a, b: b, t: [] });
        if (k.t.indexOf(net(q[1])) < 0) k.t.push(net(q[1]));
      });
      return g.map(function (x) { return { h: "<p><b>" + esc(x.a) + "</b>, pour " + x.t.map(cite).join(", ") + "." + (x.b ? " " + esc(fr(x.b)) : "") + "</p>", av: 0.5 }; });
    }
    function outils(liste) {
      var g = [];
      liste.forEach(function (q) { var a = q[0] || q[1], k = g.find(function (x) { return x.a === a; }); if (!k) g.push(k = { a: a, t: [] }); if (q[0] && q[1] && k.t.indexOf(q[1]) < 0) k.t.push(q[1]); });
      // une longue liste se coupe en morceaux, pour passer d'une page à l'autre
      var l = [], n = 999;
      g.forEach(function (x) { var t = "<b>" + esc(x.a) + "</b>" + (x.t.length ? " pour " + x.t.map(esc).join(", ") : ""); if (n > 200) { l.push([]); n = 0; } l[l.length - 1].push(t); n += t.length; });
      return l.map(function (x) { return { h: "<p>" + x.join("\u00a0; ") + ".</p>", av: 0.3 }; });
    }
    var M = [{ h: '<h2 class="lv-nom lv-merci">Merci</h2>', titre: 1 }, { h: '<p class="lv-phrase">À tous ceux qui ont œuvré pour la musique, pour qu’elle arrive aujourd’hui entre mes mains.</p>', av: 0.5 }];
    function groupe(titre, l) { if (l.length) { M.push({ h: "<h3><b>" + titre + "</b></h3>", titre: 1, av: 1.6 }); M = M.concat(l); } }
    var tous = pistes.map(function (p) { return p.c || {}; });
    groupe("Aux musiques que j’ai samplées", gens(pistes.flatMap(function (p) { return p.S.map(function (s) { return [s.a, s.t]; }); })));
    groupe("Aux voix", gens(pistes.flatMap(function (p) { return p.V.map(function (v) { return [v.a, titreVoix(v)]; }); })));
    groupe("À ceux qui ont créé les VST", outils(uniq(tous.flatMap(function (c) { return (c.m || []).map(String); })).map(function (i) { return D[4].plugins[i]; }).filter(Boolean).map(function (p) { return [p[2], p[0]]; })));
    groupe("À ceux qui ont créé les instruments", outils(tous.flatMap(function (c) { return (c.in || []).map(function (y) { return [y[1], y[0]]; }); })));
    groupe("À ceux qui ont enregistré les sons", outils(tous.flatMap(function (c) { return (c.sp || []).map(function (y) { return [y[0], y[1]]; }); })));

    // les crédits
    var ou = L.lieu != null ? L.lieu : D[4].lieu, mat = String(D[4].materiel || "").split(/\s*·\s*/), K = [{ h: '<h3><b class="infra-nom">' + MARQUE + "</b></h3>", titre: 1 },
      { h: "<p>Production, arrangement, mixage et mastering" + (ou ? ", à " + esc(ou) : "") + ".</p>", av: 0.3 }];
    if (mat.length === 3) K.push({ h: "<p>Fait sur un " + esc(mat[0]) + ", mixé au " + esc(mat[1]) + ", essayé dans la voiture, une " + esc(mat[2].replace(/^.*:\s*/, "")) + ".</p>", av: 0.3 });
    var faits = pistes.filter(function (p) { return p.c && p.c.e; });
    if (faits.length) {
      K.push({ h: "<h3><b>Quand</b></h3>", titre: 1, av: 1.6 });
      faits.forEach(function (p) { K.push({ h: "<p><b><bdi>" + esc(p.t) + "</bdi></b>, fini le " + jour(p.c.e) + (p.c.b ? ", " + String(p.c.b).replace(".", ",") + "\u00a0BPM" : "") + ".</p>", av: 0.15 }); });
    }
    var po = D[6].albums[o.slug] || {}, IM = [];
    if (po.titre && po.confiance !== "non trouvé") IM.push({ h: "<p>Pochette\u00a0: " + [esc(po.titre), esc([po.credit, po.annee].filter(Boolean).join(", ")), esc(String(po.licence || "").split(/[;(]/)[0].trim())].filter(Boolean).join(". ") + (po.confiance === "probable" ? " (source probable)" : "") + ".</p>", av: 0.3 });
    // une liste d'images : un crédit par source, avec tous les endroits où on la voit
    var OU = { panneau: "Rabat", cd: "CD", dos: "Dos" }, vues = [];
    (L.images || []).forEach(function (m) { var ici = OU[m.place] || "Livret", v = vues.find(function (x) { return x.c === m.credit; }); if (!v) vues.push(v = { c: m.credit, ou: [] }); if (v.ou.indexOf(ici) < 0) v.ou.push(ici); });
    vues.forEach(function (v) { IM.push({ h: "<p>" + v.ou.map(function (x, i) { return (i ? i < v.ou.length - 1 ? ", " : " et " : "") + (i && x !== "CD" ? x.toLowerCase() : x); }).join("") + "\u00a0: " + esc(v.c) + ".</p>", av: 0.3 }); });
    if (L.note) IM.push({ h: "<p>" + esc(L.note) + "</p>", av: 0.3 });
    if (L.archive) IM.push({ h: '<p data-archive>Livret\u00a0: ' + esc(L.archive.credit.replace(/\s·\s/g, ". ")) + ".</p>", av: 0.3 });
    if (IM.length) { K.push({ h: "<h3><b>Images</b></h3>", titre: 1, av: 1.6 }); K = K.concat(IM); }
    K.push({ h: "<p>℗ " + (fin ? fin.slice(0, 4) : alb.year) + " " + MARQUE + " Marseille</p>", av: 1.6 });
    return { nom: nom, H: H, P: P, M: M, K: K, L: L, pistes: pistes, dates: dates, ou: ou, an: fin ? fin.slice(0, 4) : alb.year, po: po };
  }

  /* ---------- les images ---------- */
  var num = 0;
  function rgb(h) { return [1, 3, 5].map(function (i) { return parseInt(h.substr(i, 2), 16) / 255; }); }
  function lum(h) { return rgb(h).reduce(function (n, x, i) { return n + (x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4)) * [0.2126, 0.7152, 0.0722][i]; }, 0); }
  function ctr(a, b) { a = lum(a) + 0.05; b = lum(b) + 0.05; return a > b ? a / b : b / a; }
  // négatif, négatif gris, ou deux encres [ombres, lumières] ; cont = contraste
  function filtre(id, enc, cont) {
    if (!enc && !cont) return "";
    var o = '<filter id="' + id + '" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB">', C = ["R", "G", "B"];
    if (enc && enc !== "neg") o += '<feColorMatrix type="matrix" values=".3 .59 .11 0 0 .3 .59 .11 0 0 .3 .59 .11 0 0 0 0 0 1 0"/>';
    if (cont) o += "<feComponentTransfer>" + C.map(function (k) { return "<feFunc" + k + ' type="linear" slope="' + cont + '" intercept="' + ((1 - cont) / 2).toFixed(3) + '"/>'; }).join("") + "</feComponentTransfer>";
    var a = Array.isArray(enc) ? enc.map(rgb) : enc ? [[1, 1, 1], [0, 0, 0]] : null;
    if (a) o += "<feComponentTransfer>" + C.map(function (k, i) { return "<feFunc" + k + ' type="table" tableValues="' + a.map(function (x) { return x[i]; }).join(" ") + '"/>'; }).join("") + "</feComponentTransfer>";
    return o + "</filter>";
  }
  // les images d'un album qui a sa liste, pour un endroit donné ("titres", "cd"…)
  function images(L, place) { return (L.images || []).filter(function (m) { return m.place === place; }).map(function (m) { return Object.assign({ f: [0.5, 0.5, m.W / m.H] }, m, { src: RACINE + m.fichier }); }); }
  // entier : toute l'image ; plus haute que large, elle remplit la page de l'iPhone
  // tel : une autre image, cadrée pour la page haute de l'iPhone
  // une page d'image : im = { src, W, H, f: [centre x, centre y, largeur en fraction de la hauteur], enc, cont }
  // moitie : 0 ou 1 pour une double page ; sinon la page entière. zoom : plus petit = plus près (jamais au point d'être floue).
  function image(im, zoom, moitie, entier) {
    var deux = moitie != null, reel = Math.min(im.W, 2000) / im.W, w = Math.max(im.f[2] * im.H * (zoom || 1), (im.pochette ? 500 : 900) / reel);
    w = Math.min(w, im.W, deux ? im.H * 2 : im.H);
    var h = deux ? w / 2 : w, x = Math.max(0, Math.min(im.W - w, im.f[0] * im.W - w / 2)), y = Math.max(0, Math.min(im.H - h, im.f[1] * im.H - h / 2)), id = "lvf" + num++;
    if (moitie) x += h;
    var f = filtre(id, im.enc, im.cont);
    return '<svg class="lv-im" aria-hidden="true" preserveAspectRatio="xMidYMid ' + (entier && im.H <= im.W ? "meet" : "slice") + '" viewBox="' + (entier ? [0, 0, im.W, im.H] : [x, y, h, h]).map(function (n) { return n.toFixed(1); }).join(" ") + '">' + (f ? "<defs>" + f + "</defs>" : "") +
      '<image href="' + esc(im.src) + '" width="' + im.W + '" height="' + im.H + '" preserveAspectRatio="none"' + (f ? ' filter="url(#' + id + ')"' : "") + "/></svg>";
  }

  /* ---------- la mise en pages ---------- */
  var CSS = ".lv{position:fixed;inset:0;z-index:2147483001;background:#141414;color:#eee;overflow:hidden;opacity:0;transition:opacity .35s;outline:0;font:16px/1.4 " + SANS + ";-webkit-text-size-adjust:100%}.lv.on{opacity:1}" +
    ".lv .infra-pt{background:var(--pt,#e52c31)}.lv *{box-sizing:border-box}.lv .lv-nav button,.lv .lv-fermer{all:unset;box-sizing:border-box;cursor:pointer;min-width:44px;min-height:44px;display:inline-flex;align-items:center;justify-content:center}" +
    ".lv .lv-fermer{position:absolute;top:calc(6px + env(safe-area-inset-top));right:14px;font-size:32px;line-height:1;z-index:5;color:#eee}.lv .lv-nav [data-d]{font-size:30px;line-height:1}.lv button:focus-visible{outline:2px solid #e52c31;outline-offset:2px}" +
    ".lv-nav{position:absolute;left:0;right:0;bottom:env(safe-area-inset-bottom);height:56px;display:flex;align-items:center;justify-content:center;gap:22px;z-index:4;font-size:16px}.lv .lv-nav button[disabled]{opacity:.3;cursor:default}.lv-nav output{min-width:76px;text-align:center;font-variant-numeric:tabular-nums}.lv .lv-nav .lv-imp{position:absolute;left:28px;top:6px;font-size:16px}" +
    // une page : --z = la taille du texte, --u = un millième de page
    ".lv .lv-nav .lv-dos{position:absolute;right:28px;top:6px}.lv.une .lv-nav .lv-dos{right:auto;left:10px}.lv-p{position:relative;overflow:hidden;width:var(--w);height:var(--h);font-size:var(--z);line-height:1.42;font-family:var(--corps);background:var(--f);color:var(--c)}.lv-p p,.lv-p h2,.lv-p h3{margin:0;font-size:1em;font-weight:inherit;line-height:inherit;letter-spacing:0;text-transform:none;color:inherit}.lv-p p{text-wrap:pretty}.lv-p b{font-weight:700}" +
    ".lv-im{position:absolute;inset:0;width:100%;height:100%;display:block}.lv-t{position:absolute;inset:var(--ph) var(--pd) var(--pb) var(--pg);display:flex;flex-direction:column}.lv-t>*{flex:none}" +
    ".lv-p h3{font-family:var(--inter);font-weight:var(--g);font-size:1.22em;line-height:1.2;color:var(--a)}.lv-p h3 b{font-weight:inherit}.lv-p h3 .infra-nom{font-family:'Bricolage Grotesque'," + SANS + ";font-weight:800}.lv-num,.lv-du{font-style:normal;font-weight:400;font-family:var(--corps);font-size:.8em}.lv-num{display:none}.lv-m p{margin-top:.22em}" +
    ".lv-quoi{color:var(--a);font-weight:700;margin-right:.25em}.lv-p .lv-nom{font-family:var(--titre);font-weight:var(--g);color:var(--a);font-size:2.4em;line-height:1.08;overflow-wrap:anywhere}.lv-p .lv-phrase{font-size:1.22em;line-height:1.35}.lv-folio{position:absolute;bottom:calc(var(--pb)*.42);font-style:normal;font-size:max(11px,.78em);line-height:1;opacity:.8}.lv-folio.g{left:var(--pd)}.lv-folio.d{right:var(--pd)}" +
    // les mises en page du 21/12 : le mur en bas à gauche, le poème centré, les durées en marge, l'escalier
    ".lv-t.mur{right:22%;justify-content:flex-end}.lv-t.poeme{text-align:center;justify-content:center}.lv-t.temps .lv-m{position:relative;padding-left:5.6em}.lv-t.temps .lv-du{position:absolute;left:0;top:0;font-family:var(--inter);font-weight:var(--g);font-size:1em}.lv-t.flot .lv-m{padding-left:2em;position:relative}.lv-t.flot .lv-num{display:block;position:absolute;left:0;top:.12em}.lv-t.flot .r1{margin-left:4.4em}.lv-t.flot .r2{margin-left:1.8em}.lv-t.flot .r3{margin-left:6em}" +
    ".lv-t.bas{justify-content:flex-end}.lv.une .lv-t.mur{right:var(--pd)}.lv.une .lv-t.temps .lv-m{padding-left:4em}.lv.une .lv-t.flot .r1{margin-left:1.4em}.lv.une .lv-t.flot .r2{margin-left:.6em}.lv.une .lv-t.flot .r3{margin-left:2em}" +
    ".lv-couv{position:absolute;left:7%;right:7%;font-family:var(--titre);font-weight:var(--g);line-height:1;color:var(--a);white-space:nowrap}.lv-couv.a{top:7%}.lv-couv.b{bottom:7%}.lv-ombre{position:absolute;inset:0}.lv-p .lv-mot{position:absolute;inset:0;display:grid;place-items:center;font-family:var(--titre);font-weight:var(--g);color:var(--a);font-size:1.22em}.lv-sign{position:absolute;font:800 max(15px,1.1em)/1 'Bricolage Grotesque'," + SANS + "}.lv-sign.a{bottom:7%;left:7%}.lv-sign.b{top:7%;left:7%}.lv-sign.m{left:0;right:0;bottom:7%;text-align:center}" +
    // Mac : le livre, ses feuilles qui tournent autour du dos
    ".lv-livre{position:absolute;left:50%;top:calc(50% - 28px);width:0;height:0;perspective:2600px}.lv-corps{position:absolute;left:calc(var(--w)*-1);top:calc(var(--h)/-2);width:calc(var(--w)*2);height:var(--h);transform-style:preserve-3d;transition:transform .75s cubic-bezier(.45,.05,.25,1)}.lv-f{position:absolute;left:50%;top:0;width:50%;height:100%;transform-origin:0 50%;transform-style:preserve-3d;transition:transform .75s cubic-bezier(.45,.05,.25,1);cursor:pointer}" +
    ".lv-f>.lv-p{position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden}.lv-f>.lv-p+.lv-p{transform:rotateY(180deg)}.lv-f>.lv-p::after{content:'';position:absolute;inset:0;pointer-events:none;background:linear-gradient(90deg,rgba(0,0,0,.2),rgba(0,0,0,0) 7%)}.lv-f>.lv-p+.lv-p::after{background:linear-gradient(270deg,rgba(0,0,0,.2),rgba(0,0,0,0) 7%)}" +
    // iPhone : une page à la fois, le doigt tient la page
    ".lv-bande{position:absolute;inset:0;display:flex;overflow-x:auto;overflow-y:hidden;scroll-snap-type:x mandatory;overscroll-behavior:contain;scrollbar-width:none}.lv-bande::-webkit-scrollbar{display:none}.lv-bande>.lv-p{flex:none;scroll-snap-align:center;scroll-snap-stop:always}.lv.une .lv-nav{background:#141414;height:calc(56px + env(safe-area-inset-bottom));bottom:0;padding-bottom:env(safe-area-inset-bottom)}.lv.une .lv-nav .lv-imp{display:none}.lv.une .lv-fermer{top:auto;bottom:calc(6px + env(safe-area-inset-bottom));right:8px}" +
    ".lv-mesure{position:absolute;left:0;top:0;visibility:hidden;pointer-events:none}.lv-mesure .lv-p{height:auto;overflow:visible}.lv-mesure .lv-t{position:relative;inset:auto;margin:0 var(--pd) 0 var(--pg);display:block}.lv-mesure .lv-t.mur{margin-right:22%}.lv.une .lv-mesure .lv-t.mur{margin-right:var(--pd)}.lv-mesure .lv-t>*{display:flow-root}" +
    "@media (prefers-reduced-motion:reduce){.lv,.lv-f,.lv-corps{transition:none}}" +
    // l'impression : une page par feuille, 120 mm
    "@media print{@page{size:120mm 120mm;margin:0}body.lv-ouvert>*:not(.lv){display:none!important}body.lv-ouvert{background:none!important;overflow:visible!important}.lv{position:static;overflow:visible;background:none;--u:.12mm!important}.lv-nav,.lv-fermer{display:none!important}.lv-livre,.lv-corps,.lv-f{position:static;display:block;width:auto;height:auto;transform:none!important;perspective:none;visibility:visible!important;transform-style:flat}.lv-f>.lv-p{position:relative;inset:auto;transform:none!important;break-after:page;print-color-adjust:exact;-webkit-print-color-adjust:exact}.lv-f>.lv-p::after{display:none}}";

  var toile = document.createElement("canvas").getContext("2d");
  function largeur(s, police, w) { toile.font = w + " 100px " + police; return toile.measureText(s).width / 100; }

  // l'archive dans les encres du dos, et l'image d'origine de la pochette ; sans l'une, l'autre sert deux fois
  function sources(L, cover, sansArchive) {
    var CV = images(L, "couverture")[0]; if (CV) return { O: CV, A: CV };
    var A = L.archive, O = L.origine, V = L.encres, IA = null, IO = null;
    if (O) IO = { src: RACINE + O.fichier, W: O.W, H: O.H, f: O.f, enc: O.enc, cont: O.cont };
    if (A && !sansArchive) IA = { src: A.url, W: A.W, H: A.H, f: A.f, enc: "enc" in A ? A.enc : lum(V[0]) < 0.3 ? [V[0], lum(V[2]) > 0.12 ? V[2] : V[1]] : [V[1], V[0]], cont: "cont" in A ? A.cont : 1.15, moitie: A.moitie, tel: A.tel };
    // la pochette elle-même, en dernier recours : son milieu, sans son titre ni son logo
    if (!IO) IO = IA || { src: cover, W: 1200, H: 1200, f: [0.5, 0.47, 0.54], pochette: 1 };
    if (!IA) IA = Object.assign({}, IO, { f: IO.pochette ? [0.5, 0.47, 0.98] : [0.5, 0.5, Math.min(2, IO.W / IO.H * 0.92)] });
    return { O: IO, A: IA };
  }
  // ce que la pochette qui s'ouvre (album-objet.js) écrit au dos : mêmes données que le livret
  function faits(o) {
    return charger().then(function (D) {
      var X = contenu(D, o), L = X.L, n = X.dates.length, po = X.po;
      var im = L.images ? images(L, "dos").map(function (m) { return m.court || m.credit; })[0] || "" : L.archive ? L.archive.credit.replace(/\s·\s/g, ". ") : po.titre && po.confiance !== "non trouvé" ? [po.titre, [po.credit, po.annee].filter(Boolean).join(", "), String(po.licence || "").split(/[;(]/)[0].trim()].filter(Boolean).join(". ") : "";
      return { nom: X.nom, L: L, police: (POLICES[L.police] || POLICES.helv)[0] + "," + SANS, pistes: X.pistes.map(function (p) { return { t: L.capitales && (L.telquel || []).indexOf(p.t) < 0 ? p.t.toUpperCase() : p.t, d: du(p.d), sec: p.sec }; }),
        credits: ["Production, arrangement, mixage et mastering" + (X.ou ? ", à " + X.ou : "") + "." + (n ? " Du " + jour(X.dates[0]) + " au " + jour(X.dates[n - 1]) + "." : ""), im ? "Image\u00a0: " + im + "." : "", "℗ " + X.an + " INFRA Marseille"].filter(Boolean) };
    });
  }

  // o = { slug, phrase (html, celle de la page), retour (élément qui reprend le focus) }
  // vers = la pochette qui s'ouvre tient le livret : elle apprend où aller quand il se ferme ("ouvert", "dos" ou "quitter")
  // o.tel = [largeur, hauteur] : des pages hautes, une par écran, pour l'album tenu debout (24/12/2026)
  // o.pages = b : rend les pages du livret, composées pour un carré de b pixels, sans rien ouvrir
  function ouvrir(o) {
    if (!o.pages && document.querySelector(".lv")) return;
    if (!document.getElementById("lv-css")) { var st = document.createElement("style"); st.id = "lv-css"; st.textContent = CSS; document.head.appendChild(st); }
    var e = document.createElement("div"); e.className = "lv"; e.tabIndex = -1; e.setAttribute("role", "dialog"); e.setAttribute("aria-modal", "true"); e.setAttribute("aria-label", "Le livret");
    e.innerHTML = '<button class="lv-fermer" aria-label="Fermer">×</button><div class="lv-scene"></div><div class="lv-nav" hidden>' + (o.vers ? '<button class="lv-dos">Dos</button>' : "") + '<button class="lv-imp">Imprimer</button><button data-d="-1" aria-label="Page précédente">‹</button><output></output><button data-d="1" aria-label="Page suivante">›</button></div>';
    document.body.appendChild(e); if (o.pages) e.style.visibility = "hidden"; else document.body.classList.add("lv-ouvert");
    var barre = document.body.style.overflow; if (!o.pages) { document.body.style.overflow = "hidden"; e.focus({ preventScroll: true }); }
    if (!o.pages) requestAnimationFrame(function () { e.classList.add("on"); });
    var scene = e.querySelector(".lv-scene"), nav = e.querySelector(".lv-nav"), X = null, pages = [], une = false, large = 0, ici = 0, minuteur = 0;

    function retour() { if (window.InfraRetour) window.InfraRetour.sync(); } // une étape posée en ouvrant, rendue en fermant
    function fermer(ou) {
      removeEventListener("keydown", touche, true); removeEventListener("resize", taille); removeEventListener("popstate", fermer);
      document.body.style.overflow = barre; document.body.classList.remove("lv-ouvert"); e.remove(); retour();
      if (o.retour && o.retour.isConnected) o.retour.focus({ preventScroll: true });
      if (o.vers) o.vers(typeof ou === "string" ? ou : "ouvert");
    }
    function quitter() { fermer("quitter"); }
    e.fermer = fermer; // le bouton Retour (bibliotheque.js) ferme le livret par là

    // --- les pages, refaites quand la fenêtre change de taille
    function composer() {
      var L = X.L, W = innerWidth, H = innerHeight, b = o.pages || Math.min((W - 80) / 2, H - 112), V = L.encres, fond = V[0], c = V[1], acc = V[2], pol = POLICES[L.police] || POLICES.helv;
      une = !!o.tel || (!o.pages && b < 520); if (o.tel) { W = o.tel[0]; H = o.tel[1]; } large = W; e.classList.toggle("une", une);
      var v = { "--titre": pol[0] + "," + SANS, "--inter": pol[0].indexOf("Snell") >= 0 ? SANS : pol[0] + "," + SANS, "--g": L.graisse, "--corps": pol[2] ? pol[0] + "," + SANS : SANS };
      var bas = une && !o.tel ? 56 + (parseFloat(getComputedStyle(nav).paddingBottom) || 0) : 0, w = une ? W : b, h = une ? H - bas : b;
      Object.assign(v, une ? { "--w": W + "px", "--h": h + "px", "--z": "16.5px", "--pg": Math.max(24, (W - 560) / 2) + "px", "--pd": Math.max(24, (W - 560) / 2) + "px", "--ph": "calc(26px + env(safe-area-inset-top))", "--pb": o.tel ? "calc(116px + env(safe-area-inset-bottom))" : "46px" }
        : { "--u": b / 1000 + "px", "--w": "calc(var(--u)*1000)", "--h": "calc(var(--u)*1000)", "--z": "calc(var(--u)*23.5)", "--pg": "calc(var(--u)*90)", "--pd": "calc(var(--u)*90)", "--ph": "calc(var(--u)*84)", "--pb": "calc(var(--u)*88)" });
      Object.keys(v).forEach(function (k) { e.style.setProperty(k, v[k]); });
      // les deux encres : le texte sur le fond du dos, puis l'inverse pour les remerciements
      var inv = [fond, c, "#0d0d0d", "#ffffff"].sort(function (x, y) { return ctr(y, acc) - ctr(x, acc); })[0];
      if (ctr(fond, acc) >= 4.5) inv = fond;
      var E1 = { f: fond, c: c, a: ctr(acc, fond) >= 4.5 ? acc : c }, E2 = { f: acc, c: inv, a: inv };
      function encre(E) { return "--f:" + E.f + ";--c:" + E.c + ";--a:" + E.a + ";--pt:" + (ctr("#e52c31", E.f) < 1.5 ? E.c : "#e52c31"); }
      function page(E, corps) { return '<section class="lv-p" style="' + encre(E) + '">' + (L.police === "hoefler" ? corps.replace(/\u00a0/g, "\u202f") : corps) + "</section>"; } // l'espace insécable de Hoefler est trois fois trop large

      // les images : l'archive dans les encres du dos, et l'image d'origine de la pochette
      var A = L.archive, I = sources(L, o.cover, !!e.dataset.sansArchive), IO = I.O, IA = I.A;
      // les pages d'image seules : l'une puis l'autre, jamais deux fois le même cadrage
      var nues = [[IO, 1.25, 0, 0], [IA, 0.5, IA.moitie ? -0.3 : 0, 0], [IA, 0.42, -0.25, 0.2], [IO, 0.8, 0.2, -0.2], [IA, 0.62, 0.25, 0.1]], ni = 0;
      function nue() { var q = nues[ni++ % nues.length]; if (q[0].pochette) return page(E1, image(IO, 1)); var im = Object.assign({}, q[0], { f: [q[0].f[0] + q[2], q[0].f[1] + q[3], q[0].f[2]] }); return page(E1, image(im, q[1])); }

      // le texte : on mesure chaque bloc une fois, puis on remplit les pages, à hauteurs égales
      var mes = document.createElement("div"); mes.className = "lv-mesure"; e.appendChild(mes);
      mes.innerHTML = '<i style="display:block;height:calc(var(--ph) + var(--pb))"></i>';
      var marges = mes.firstChild.getBoundingClientRect().height;
      function couler(blocs, mise, E, voulu) {
        // une image par page de texte : plutôt que de finir sur une page de trop, tout le chapitre se resserre un peu (Mac)
        var T = couler1(blocs, mise, E, 1), k = 1, M = T;
        while (!une && voulu && T.length > voulu && k > 0.87) { k -= 0.03; T = couler1(blocs, mise, E, k); if (T.length < M.length) M = T; }
        return M;
      }
      function couler1(blocs, mise, E, k) {
        var taille = k < 1 ? '" style="font-size:' + k.toFixed(2) + "em" : "";
        mes.innerHTML = page(E, '<div class="lv-t ' + mise + taille + '">' + blocs.map(function (q) { return "<div>" + q.h + "</div>"; }).join("") + "</div>");
        var z = parseFloat(getComputedStyle(mes.querySelector(".lv-t")).fontSize), haut = h - marges - 6;
        var B = Array.prototype.map.call(mes.querySelectorAll(".lv-t>*"), function (n, i) { return { h: n.getBoundingClientRect().height, av: (blocs[i].av || 0) * z, q: blocs[i] }; });
        function remplir(max) {
          var P = [[]], y = 0;
          B.forEach(function (q, i) {
            var suite = q.q.titre && B[i + 1] ? B[i + 1].av + B[i + 1].h : 0, av = P[P.length - 1].length ? q.av : 0;
            if (P[P.length - 1].length && (q.q.coupe || y + av + q.h + suite > max)) { P.push([]); y = 0; av = 0; }
            P[P.length - 1].push(q); y += av + q.h;
          });
          return P;
        }
        var P = remplir(haut), n = P.length, m = haut;
        while (n > 1 && m > haut * 0.45) { m -= haut * 0.02; var R = remplir(m); if (R.length > n) break; P = R; }
        return P.map(function (l) {
          // un seul titre plus haut que la page (petit iPhone) : lui seul se resserre
          var trop = l.length === 1 && l[0].h > haut ? '" style="font-size:' + (k * Math.sqrt(haut / l[0].h) * 0.97).toFixed(2) + "em" : taille;
          return page(E, '<div class="lv-t ' + mise + trop + '">' + l.map(function (q, i) { return '<div style="margin-top:' + (i ? q.q.av || 0 : 0) + 'em">' + q.q.h + "</div>"; }).join("") + "</div>");
        });
      }

      // 1 la couverture · 2-3 l'image · l'histoire · les titres · merci · les crédits · la dernière page rejoint le dos
      var nom = L.capitales ? X.nom.replace(/[a-zà-ÿ]+/g, function (m) { return m.toUpperCase(); }) : X.nom, place = L.couverture === "a" ? "a" : "b", zn = Math.min((une ? 0.2 : 0.13) * w, w * 0.86 / largeur(nom, v["--titre"], L.graisse));
      var couv = page(E1, image(IO, 1) + '<div class="lv-ombre" style="background:linear-gradient(' + (place === "a" ? 0 : 180) + "deg," + fond + "a6," + fond + "00 22%," + fond + "00 55%," + fond + 'd9)"></div><h2 class="lv-couv ' + place + '" style="font-size:calc(var(--z)*' + (zn / (une ? 16.5 : b * 0.0235)).toFixed(3) + ")" + (o.vers ? ";color:var(--a);font-weight:var(--g)" : "") + '">' + esc(nom) + '</h2><span class="lv-sign ' + place + '">' + MARQUE + "</span>");
      if (L.mot) couv = page(L.motInverse ? E2 : E1, '<p class="lv-mot">' + esc(L.mot) + "</p>");
      var SE = images(L, "couverture")[0]; if (SE && SE.seule) couv = page(E1, image(SE, 1, null, 1)); // une image entière, sans aucun mot
      var tete = o.tel && L.mot && !(SE && SE.seule) ? [] : [couv]; // debout, le livret commence par une image, pas par un mot seul
      var DB = images(L, "double")[0]; if (DB) IA = DB;
      var P = tete.concat(une ? [page(E1, IA.tel ? image(Object.assign({}, IA, IA.tel, { src: RACINE + IA.tel.fichier }), 1, null, true) : IA.moitie != null ? image(IA, 1, IA.moitie) : image(IA, IA.pochette ? 0.55 : 0.52))] : [page(E1, image(IA, 1, 0)), page(E1, image(IA, 1, 1))]);
      var histoire = couler(X.H, "bas", E1, 1), titres = couler(X.P, L.mise, E1, Math.max((L.coupe || []).length + 1, images(L, "titres").length)), merci = couler(X.M, "", E2), credits = couler(X.K, "", E1);
      var suite = [histoire, titres, merci, credits];
      if (L.images) {
        // chaque page de texte a son image en face, tant qu'il y en a (pour les mercis, à la fin) ; puis des pages unies pour finir un cahier de 4
        ["histoire", "titres", "merci", "credits"].forEach(function (q, i) {
          var G = images(L, q).map(function (m) { if (une && m.tel) m = Object.assign({}, m, m.tel, { src: RACINE + m.tel.fichier }); return page(E1, image(m, 1, null, une && m.entier)); });
          suite[i].forEach(function (s, k) { P.push(s); if (G.length && (q !== "merci" || k >= suite[i].length - G.length)) P.push(G.shift()); }); P = P.concat(G);
        });
        while (!une && (P.length + 1) % 4) P.push(page(E1, ""));
        P.push(page(E2, ""));
      } else {
        var total = P.length + suite.reduce(function (n, s) { return n + s.length; }, 0) + 1, nb = une ? 2 : 1;
        while (!une && (total + nb) % 4) nb++;
        suite.forEach(function (s, i) { P = P.concat(s); var k = Math.floor(nb / 4) + (i < nb % 4 ? 1 : 0); while (k--) P.push(nue()); });
        P.push(page(E2, '<span class="lv-sign m">' + MARQUE + "</span>"));
      }
      mes.remove();
      pages = P.map(function (s, i) { return /lv-t/.test(s) ? s.replace("</section>", '<i class="lv-folio ' + (une || i % 2 === 0 ? "d" : "g") + '">' + (i + 1) + "</i></section>") : s; });
      if (une) {
        scene.innerHTML = '<div class="lv-bande">' + pages.join("") + "</div>";
        scene.firstChild.addEventListener("scroll", function () { if (innerWidth !== large || !this.isConnected) return; var n = Math.round(this.scrollLeft / innerWidth); if (n !== ici) { ici = n; dire(); } }, { passive: true });
      } else {
        var F = ""; for (var i = 0; i < pages.length; i += 2) F += '<div class="lv-f">' + pages[i] + (pages[i + 1] || "") + "</div>";
        scene.innerHTML = '<div class="lv-livre"><div class="lv-corps">' + F + "</div></div>";
      }
      // une image d'archive qui ne vient pas (hors ligne) : on reprend l'image de la pochette, et son crédit seul
      if (A && !e.dataset.sansArchive) { var t = new Image(); t.onerror = function () { if (!e.isConnected) return; e.dataset.sansArchive = "1"; X.K = X.K.filter(function (q) { return !/data-archive/.test(q.h); }); refaire(); }; t.src = A.url; }
    }
    function dire() {
      var k = Math.ceil(ici / 2), a = une || k === 0 || ici >= pages.length - 1 ? String(ici + 1) : 2 * k + "-" + (2 * k + 1);
      nav.querySelector("output").textContent = a + " / " + pages.length;
      nav.querySelector('[data-d="-1"]').disabled = !o.vers && ici <= 0; nav.querySelector('[data-d="1"]').disabled = !o.vers && ici >= pages.length - 1;
    }
    function aller(n, sec) {
      ici = Math.max(0, Math.min(pages.length - 1, n));
      if (une) scene.firstChild.scrollTo({ left: ici * innerWidth, behavior: sec || matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" });
      else {
        var k = Math.ceil(ici / 2), F = scene.querySelectorAll(".lv-f"), n2 = F.length; ici = k ? Math.min(pages.length - 1, k * 2 - 1) : 0;
        F.forEach(function (f, i) {
          var t = i < k; f.style.visibility = i >= k - 2 && i <= k + 1 ? "" : "hidden"; f.style.transform = "translateZ(" + (t ? i : n2 - i) * 0.5 + "px) rotateY(" + (t ? -180 : 0) + "deg)";
          f.children[0].setAttribute("aria-hidden", String(i !== k)); if (f.children[1]) f.children[1].setAttribute("aria-hidden", String(i !== k - 1));
        });
        scene.querySelector(".lv-corps").style.transform = "translateX(" + (k === 0 ? -25 : k === n2 ? 25 : 0) + "%)";
      }
      dire();
    }
    function pas(d) {
      if (o.vers && d > 0 && ici >= pages.length - 1) return fermer("dos");
      if (o.vers && d < 0 && ici <= 0) return fermer();
      aller(une ? ici + d : d > 0 ? (ici ? ici + 2 : 1) : ici - 2);
    }
    function refaire() { if (!X || !e.isConnected) return; var r = pages.length ? ici / pages.length : 0, avant = une; composer(); aller(avant === une ? ici : Math.round(r * pages.length), true); }
    function taille() { clearTimeout(minuteur); minuteur = setTimeout(function () { refaire(); }, 200); }
    function touche(ev) {
      if (ev.metaKey || ev.ctrlKey || ev.altKey) return;
      if (ev.key === "Tab") { var B = Array.prototype.filter.call(e.querySelectorAll("button"), function (q) { return !q.disabled && q.offsetParent; }), i = B.indexOf(document.activeElement); ev.preventDefault(); if (B.length) B[(i + (ev.shiftKey ? -1 : 1) + B.length) % B.length].focus(); return; }
      if (ev.key === "Escape") quitter(); else if (!X) return; else if (ev.key === "ArrowRight" || ev.key === "PageDown") pas(1); else if (ev.key === "ArrowLeft" || ev.key === "PageUp") pas(-1); else if (ev.key !== " " && ev.key !== "ArrowUp" && ev.key !== "ArrowDown") return; else if (ev.key === " " && document.activeElement !== e) { ev.stopImmediatePropagation(); return; }
      ev.preventDefault(); ev.stopImmediatePropagation();
    }
    if (o.pages) return charger().then(function (D) { X = contenu(D, o); composer(); var s = e.style.cssText.replace(/visibility[^;]*;?/, "").replace(/"/g, "'"); e.remove(); return { pages: pages, style: s, X: X }; });
    addEventListener("keydown", touche, true); addEventListener("resize", taille); if (!window.InfraRetour) addEventListener("popstate", fermer); retour();
    var x0 = null, glisse = false, bout = 0;
    e.addEventListener("pointerdown", function (ev) { x0 = ev.clientX; glisse = false; });
    // iPhone : la bande défile seule ; on ne regarde que le doigt qui continue après la dernière page, ou avant la première
    e.addEventListener("touchstart", function (ev) { x0 = ev.touches[0].clientX; bout = !o.vers || !une || !X ? 0 : ici >= pages.length - 1 ? 1 : ici <= 0 ? -1 : 0; }, { passive: true });
    e.addEventListener("touchend", function (ev) { var dx = ev.changedTouches[0].clientX - x0; if (bout && dx * bout < -45) { glisse = true; pas(bout); } }, { passive: true });
    e.addEventListener("pointerup", function (ev) { if (x0 == null || une || !X) return; var dx = ev.clientX - x0; x0 = null; if (Math.abs(dx) > 45) { glisse = true; pas(dx < 0 ? 1 : -1); } });
    e.addEventListener("click", function (ev) {
      ev.stopPropagation(); if (glisse) { glisse = false; return; }
      var b = ev.target.closest("button");
      if (b) { if (b.classList.contains("lv-fermer")) quitter(); else if (b.classList.contains("lv-dos")) fermer("dos"); else if (b.classList.contains("lv-imp")) print(); else pas(+b.dataset.d); return; }
      if (!X || String(getSelection()).length) return;
      if (une) { if (o.vers && ev.target.closest(".lv-p")) pas(ev.clientX < innerWidth * 0.3 ? -1 : 1); return; }
      if (ev.target.closest(".lv-f")) pas(ev.clientX > innerWidth / 2 || ici === 0 ? 1 : -1); else fermer();
    });
    return charger().then(function (D) {
      if (!e.isConnected) return;
      X = contenu(D, o); e.setAttribute("aria-label", "Le livret de " + X.nom); nav.hidden = false; composer(); aller(0, true);
    }).catch(function (err) {
      if (e.isConnected && !X) scene.innerHTML = '<p style="padding:30vh 24px;text-align:center">Livret indisponible pour le moment</p>'; else throw err;
    });
  }
  function relier(o, b) { return ouvrir(Object.assign({}, o, { pages: b })); }
  window.INFRA_LIVRET = { relier: relier, ouvrir: ouvrir, faits: faits, liste: images, image: image, filtre: filtre, largeur: largeur, temps: temps, esc: esc, SANS: SANS, racine: RACINE };
})();
