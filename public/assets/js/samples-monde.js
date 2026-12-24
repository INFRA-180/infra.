// Le monde des samples (19/12/2026, Claude) : vues Par pays, Par date, Par genre, Comment ça marche,
// reprises à l'identique des maquettes validées DOCS/maquettes/samples_monde/ (16 à 19, fiche.js, commun.js).
// Données : data/samples-monde.json (samples, a cappella, genres, bios) et data/samples-monde-carte.json
// (Natural Earth 1:110m, domaine public, via world-atlas, ISC ; projection Equal Earth).
// API : window.InfraSamplesMonde.render(container, view, siteRoot) -> Promise.
// Écoute : le bouton « ▶ Écouter le sample » n'apparaît que si le site pose InfraSamplesMonde.ecouter = function (sample) {...}.
(function () {
  "use strict";

  const VIEWS = [["date", "Par date"], ["pays", "Par pays"], ["genre", "Par genre"], ["labels", "Par label"], ["voyage", "Comment ça marche"]];
  const MOIS = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
  const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const jourFr = d => d ? +d.slice(8, 10) + " " + MOIS[+d.slice(5, 7) - 1] + " " + d.slice(0, 4) : "";
  const moisFr = d => d ? MOIS[+d.slice(5, 7) - 1] + " " + d.slice(0, 4) : "date à trouver";
  const pl = (n, m) => n + " " + m + (n > 1 && !/[sxz]$/.test(m) ? (/(eau|au)$/.test(m) ? "x" : "s") : "");
  // « vient de France », « du Japon », « des États-Unis », « d'Argentine »
  const de = p => /^(États-Unis|Pays-Bas|Philippines|Émirats)/.test(p) ? "des " + p : /e$/.test(p) && !/^(Mexique|Cambodge|Mozambique|Zimbabwe)$/.test(p) ? (/^[AEIOUÉÈÎÔ]/i.test(p) ? "d'" : "de ") + p : /^[AEIOUÉÈÎÔ]/i.test(p) ? "d'" + p : "du " + p;
  const reduit = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

  let ROOT = "";
  const ASSET = u => u ? ROOT + u : "";
  let D = null, K = null, pData = null, pCarte = null;
  let SM, PAYS, RANG, SANS, PAYSV, RANGV, GR, GRL, VIL, LAB, LABL;

  function racine(r) { r = r == null ? "" : String(r); return r && !r.endsWith("/") ? r + "/" : r; }
  function charger() {
    if (!pData) pData = fetch(ROOT + "data/samples-monde.json").then(r => { if (!r.ok) throw new Error("samples-monde.json " + r.status); return r.json(); }).then(j => { D = j; preparer(); return j; }).catch(e => { pData = null; throw e; });
    return pData;
  }
  function chargerCarte() {
    if (!pCarte) pCarte = fetch(ROOT + "data/samples-monde-carte.json").then(r => { if (!r.ok) throw new Error("samples-monde-carte.json " + r.status); return r.json(); }).then(j => { K = j; return j; }).catch(e => { pCarte = null; throw e; });
    return pCarte;
  }

  // Préparation (comme fiche.js) : genres, styles, labels, année corrigée par la recherche
  function preparer() {
    SM = D.sm; const G = D.genres || {}, GK = Object.keys(G);
    SM.s.forEach((s, i) => { s.id = i; const g = G[s.a + "|" + s.t] || G[GK.find(k => { const [a, t] = k.split("|"); return a === s.a && t && s.t.startsWith(t); })];
      if (g) { Object.assign(s, { g: g.genre, st: g.styles || [], lb: g.label, gk: g.confiance }); if (+g.annee && (!+s.an || +g.annee < +s.an) && !(s.cr && s.cr.k === "sûr")) { s.anSite = s.an; s.an = String(g.annee); } } });
    (SM.ac || []).forEach((v, i) => v.id = i);
    PAYS = {}; SM.s.forEach(s => { if (!s.iso) return; (PAYS[s.iso] = PAYS[s.iso] || { iso: s.iso, nom: s.p, l: [] }).l.push(s); });
    RANG = Object.values(PAYS).sort((a, b) => b.l.length - a.l.length);
    SANS = SM.s.filter(s => !s.iso);
    PAYSV = {}; (SM.ac || []).forEach(v => { if (v.iso) (PAYSV[v.iso] = PAYSV[v.iso] || { iso: v.iso, nom: v.p, l: [] }).l.push(v); });
    RANGV = Object.values(PAYSV).sort((a, b) => b.l.length - a.l.length);
    // Les villes (INFRA 19/12 : « un point à Marseille, des points à Paris ») : par mode, une ville = ses artistes
    VIL = { s: {}, v: {} };
    [["s", SM.s], ["v", SM.ac || []]].forEach(([m, l]) => l.forEach(x => { const k = cleVille(x); if (!k) return;
      const o = VIL[m][k] = VIL[m][k] || { k, iso: x.iso, nom: k.split("|")[1], l: [], a: new Set() }; o.l.push(x); o.a.add(x.a); }));
    // Les labels (INFRA 19/12 : « une section label, mais que s'il y en a assez ») : crédits du disque, sinon le label du genre (Discogs)
    LAB = {}; SM.s.concat(SM.ac || []).forEach(x => { const nom = (x.cr && x.cr.l) || x.lb, k = nom ? cleLabel(nom, x.iso) : ""; if (!k) return;
      const o = LAB[k] = LAB[k] || { k, l: [], f: {} }, f = nomLabel(nom); o.f[f] = (o.f[f] || 0) + 1; o.l.push(x); x.lk = k; });
    Object.values(LAB).forEach(o => { o.nom = LABEL_NOM[o.k] || Object.entries(o.f).sort((a, b) => b[1] - a[1] || /’/.test(b[0]) - /’/.test(a[0]) || a[0].length - b[0].length)[0][0];
      const an = o.l.map(x => +x.an).filter(Boolean); o.a0 = an.length ? Math.min(...an) : 0; o.a1 = an.length ? Math.max(...an) : 0; });
    LABL = Object.values(LAB).filter(o => o.l.length >= LABEL_MIN).sort((a, b) => b.l.length - a.l.length || a.nom.localeCompare(b.nom, "fr"));
    GR = {}; SM.s.forEach(s => (GR[s.g || "Genre à trouver"] = GR[s.g || "Genre à trouver"] || []).push(s));
    GRL = Object.entries(GR).sort((a, b) => (a[0] === "Genre à trouver") - (b[0] === "Genre à trouver") || b[1].length - a[1].length);
  }

  // Labels : même maison = même nom sans casse, accents, apostrophes, « Records », « Corp »… ; ce qui suit « / » ou « ( » (distributeur) est ignoré
  // MMS = Mangemort Squad, le label de Freeze Corleone ; Columbia : Nippon Columbia (Japon) et Columbia d'EMI (Angleterre) sont deux maisons différentes
  const LABEL_MIN = 3, LABEL_ALIAS = { mangemortsquad: "mms", columbiastudio2stereo: "columbiaemi" }, LABEL_PAYS = { "columbia|JP": "nipponcolumbia", "columbia|GB": "columbiaemi" }, LABEL_NOM = { nipponcolumbia: "Nippon Columbia", columbiaemi: "Columbia (EMI)" };
  const nomLabel = l => String(l).split(/\s*[/(]|,\s*série/)[0].trim();
  const cleLabel = (l, iso) => { const k = nomLabel(l).normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[’']/g, "").replace(/\b(records?|recordings?|reccords|corp|music|entertainment|ent|productions?)\b\.?/gi, " ").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");
    return LABEL_ALIAS[k] || LABEL_PAYS[k + "|" + iso] || k; };
  const labelDe = x => x.lk && LAB[x.lk] && LAB[x.lk].l.length >= LABEL_MIN ? LAB[x.lk] : null;

  function equalEarth(lon, lat) {
    const A1 = 1.340264, A2 = -0.081106, A3 = 0.000893, A4 = 0.003796, M = Math.sqrt(3) / 2, S = K.S;
    const l = lon * Math.PI / 180, th = Math.asin(M * Math.sin(lat * Math.PI / 180)), t2 = th * th, t6 = t2 * t2 * t2;
    return [S * 2 * Math.sqrt(3) * l * Math.cos(th) / (3 * (9 * A4 * t6 * t2 + 7 * A3 * t6 + 3 * A2 * t2 + A1)), -S * th * (A4 * t6 * t2 + A3 * t6 + A2 * t2 + A1)];
  }
  const ouVille = k => equalEarth(SM.villes[k][1], SM.villes[k][0]);
  const ou = s => s.iso && SM.coord[s.iso] ? equalEarth(SM.coord[s.iso][1], SM.coord[s.iso][0]) : null;

  // Le traitement, en mots simples (comme la section Samples du site)
  function traitement(s) {
    const r = [], p = s.pr || {};
    if (p.dt) r.push(p.dt < 0 ? "descendu de " + pl(-p.dt, "demi-ton") : "monté de " + pl(p.dt, "demi-ton"));
    if (p.bpm && p.bpm[0] && p.bpm[1] && p.bpm[0] !== p.bpm[1]) r.push((p.bpm[1] < p.bpm[0] ? "ralenti" : "accéléré") + " de " + p.bpm[0] + " à " + p.bpm[1] + " bpm");
    if (p.passages > 1) r.push(p.passages + " passages à la suite");
    return r;
  }
  const annees = s => +s.an && s.d ? +s.d.slice(0, 4) - +s.an : null;
  const conf = s => s.k === "sûr" ? "" : s.k === "probable" ? " (probable)" : "";
  const deca = s => +s.an ? Math.floor(+s.an / 10) * 10 : null;
  const ville = v => esc(v.split(/ \(|, /)[0]);
  // clé d'une ville « ISO|Ville » si on a ses coordonnées (data : sm.villes, sm.villesAlias)
  const cleVille = x => { if (!x.iso || !x.v || !SM.villes) return ""; let k = x.iso + "|" + String(x.v).split(/ \(|, | puis /)[0].trim(); k = (SM.villesAlias || {})[k] || k; return SM.villes[k] ? k : ""; };
  // Un même couple (morceau d'INFRA, sample ou a cappella) n'existe qu'une fois ; ses autres versions sont dans « aussi »
  const dans = (x, al, tr) => (x.al === al && x.tr === tr) || (x.aussi || []).some(o => o.al === al && o.tr === tr);
  const autres = (x, voix) => (x.aussi || []).filter(o => !(voix && o.instru)).map(o => o.al === x.al ? "aussi en " + esc(o.tr) : o.instru ? "aussi en instrumental sur " + esc(o.al) : "aussi sur " + esc(o.al)).join(" · ");
  const Lk = (k, t) => '<button type="button" class="smo-ln" data-k="' + esc(k) + '">' + t + "</button>";
  const vignette = (u, cls) => u ? '<img src="' + esc(ASSET(u)) + '" alt="" loading="lazy">' : '<span class="smo-vi' + (cls ? " " + cls : "") + '"></span>';
  const ligneS = s => '<button type="button" class="smo-li" data-k="s:' + s.id + '">' + vignette(s.img) +
    '<span><b>« ' + esc(s.t) + " »</b><small>" + esc(s.a) + (s.an ? " · " + s.an : "") + (s.p ? " · " + esc(s.p) : "") + "</small></span><i>›</i></button>";
  const ligneV = v => '<button type="button" class="smo-li" data-k="v:' + v.id + '">' + (v.img ? vignette(v.img) : '<span class="smo-vi smo-vv">' + esc((v.a || "?").slice(0, 1)) + '</span>') + '<span><b>« ' + esc(v.t) + " »</b><small>" + esc(v.a) + (v.alb ? " · " + esc(v.alb) : "") + (v.p ? " · " + esc(v.p) : "") + "</small></span><i>›</i></button>";

  // Expliquer en mots simples ce qu'INFRA a fait au sample
  function apprendre(s) {
    const p = s.pr || {}, r = [];
    if (p.dt) r.push(p.dt < 0 ? "<b>Plus grave</b> : descendu de " + pl(-p.dt, "demi-ton") + ". Un demi-ton, c'est l'écart entre deux touches voisines d'un piano."
      : "<b>Plus aigu</b> : monté de " + pl(p.dt, "demi-ton") + ". Un demi-ton, c'est l'écart entre deux touches voisines d'un piano.");
    if (p.bpm && p.bpm[0] !== p.bpm[1]) r.push("<b>" + (p.bpm[1] < p.bpm[0] ? "Ralenti" : "Accéléré") + "</b> : de " + p.bpm[0] + " à " + p.bpm[1] + " battements par minute (bpm), pour suivre le tempo du morceau.");
    if (p.passages > 1) r.push("<b>Découpé</b> : " + p.passages + " passages du disque, joués l'un après l'autre.");
    if (!r.length && s.src === "site") r.push("Joué presque tel quel : même hauteur, même tempo.");
    return r;
  }
  // Les mots d'INFRA (19/12, dictés) : jamais écrits à sa place
  const MOTS = { "Freeze Corleone": "Emmener ses couplets dans d'autres univers.", "Jul": "Emmener ses couplets dans d'autres univers." };
  const RAPPEUSES = "Montrer qu'il y a des rappeuses hyper fortes.";
  const MOTS_ALBUM = Object.fromEntries(["KALI", "ASASE YAA", "TROU NOIR", "FOND DIFFUS", "MAMI WATA", "GAIA", "BLACK STALLION", "MOREMI AJASORO", "ETOILES", "V-23π56", "𒀭𒉣𒆠", "𒁀𒆷𒂵 𒈜", "سَلام"].map(a => [a, RAPPEUSES]));
  const SENS = { "V-23π56": "L'adresse de la comète Laverna, simplifiée.", "H 1.008": "L'hydrogène, matière première de l'univers.", "He 4.0026": "L'hélium, matière primordiale.", "D 2.0141": "Le deutérium, matière primordiale." };
  const sens = al => SENS[al] ? '<p class="smo-mot"><span>Le titre ' + esc(al) + "</span>« " + esc(SENS[al]) + " »</p>" : "";
  const motAl = al => sens(al) + (MOTS_ALBUM[al] ? '<p class="smo-mot"><span>Le mot d\'INFRA sur ' + esc(al) + "</span>« " + esc(MOTS_ALBUM[al]) + " »</p>" : "");
  const mot = a => MOTS[a] ? '<p class="smo-mot"><span>Le mot d\'INFRA</span>« ' + esc(MOTS[a]) + " »</p>" : "";
  const hote = u => { try { return new URL(u).hostname.replace("www.", ""); } catch (_e) { return ""; } };
  const bio = B => B ? '<p class="smo-tx smo-bio">' + esc(B.qui) + (B.oeuvre ? " " + esc(B.oeuvre) : "") + "</p>" + (B.titres || []).filter(t => t.titre && (t.contexte || t.dit)).map(t => '<p class="smo-tx"><b>« ' + esc(t.titre) + " »</b> : " + esc([t.contexte, t.dit].filter(Boolean).join(" ")) + "</p>").join("") +
    (B.sources && B.sources[0] ? '<p class="smo-tx"><a class="smo-ln" href="' + esc(B.sources[0]) + '" target="_blank" rel="noopener">En savoir plus sur ' + esc(hote(B.sources[0])) + "</a></p>" : "") : '<p class="smo-tx smo-muet2">Mini-biographie à venir (recherche avec sources).</p>';
  // L'arbre d'un artiste (INFRA 19/12) : tous les morceaux d'INFRA où il est, dans l'ordre où INFRA les a faits, groupés par album
  const arbre = (l, quoi) => { const t = l.slice().sort((a, b) => (a.d || "9") < (b.d || "9") ? -1 : 1), g = [];
    t.forEach(x => { const last = g[g.length - 1]; if (last && last.al === x.al) last.l.push(x); else g.push({ al: x.al, cov: x.cov, l: [x] }); });
    return '<h4 class="smo-h4">Son arbre chez INFRA</h4><ol class="smo-arbre">' + g.map(G => '<li><img src="' + esc(ASSET(G.cov)) + '" alt="" loading="lazy"><div><b>' + esc(G.al) + "</b>" +
      G.l.map(x => '<button type="button" data-k="m:' + esc(x.al + "|" + x.tr) + '"><small>' + moisFr(x.d) + "</small>" + esc(x.tr) + "<em>" + quoi + " « " + esc(x.t) + " »" + (autres(x, quoi !== "sample") ? " · " + autres(x, quoi !== "sample") : "") + "</em></button>").join("") + "</div></li>").join("") + "</ol>"; };
  // Les villes d'un pays (fiche pays) : chacune s'ouvre sur ses artistes
  const villesDe = (iso, m) => { const l = Object.values(VIL[m]).filter(o => o.iso === iso).sort((a, b) => b.a.size - a.a.size);
    return l.length ? '<h4 class="smo-h4">Les villes</h4><p class="smo-tx">' + l.map(o => Lk("c:" + m + ";" + o.k, esc(o.nom)) + " " + o.a.size).join(" · ") + "</p>" : ""; };
  // Le disque d'origine (crédits : Wikipédia, Discogs, MusicBrainz…) : seulement les lignes connues
  const liste = l => l.map(esc).join(", ");
  function origine(x) {
    const c = x.cr; if (!c) return "";
    const L = labelDe(x), lb = c.l ? (L ? Lk("l:" + L.k, esc(nomLabel(c.l))) + esc(c.l.slice(nomLabel(c.l).length)) : esc(c.l)) : "";
    const r = [["Album", c.al ? esc(c.al) + (x.an ? " (" + esc(x.an) + ")" : "") : ""], ["Label", lb + (lb && c.ca ? " · " + esc(c.ca) : "")],
      ["Composition", liste(c.c || [])], ["Paroles", liste(c.w || [])], ["Production", liste(c.p || [])], ["Arrangements", liste(c.ar || [])], ["Musiciens", liste(c.m || [])], ["Studio", c.st ? esc(c.st) : ""]].filter(e => e[1]);
    if (!r.length) return "";
    return '<h4 class="smo-h4">Le disque d\'origine' + (c.k === "probable" ? ' <span class="smo-prob">probable</span>' : "") + '</h4><dl class="smo-or">' + r.map(([h, v]) => "<dt>" + h + "</dt><dd>" + v + "</dd>").join("") + "</dl>" +
      (c.src && c.src.length ? '<p class="smo-src">Sources : ' + [...new Map(c.src.map(u => [hote(u), u])).entries()].filter(e => e[0]).map(([h, u]) => '<a href="' + esc(u) + '" target="_blank" rel="noopener">' + esc(h) + "</a>").join(" · ") + "</p>" : "");
  }
  const etapes = l => '<ol class="smo-ch">' + l.map(([h, c]) => "<li><span>" + h + "</span><div>" + c + "</div></li>").join("") + "</ol>";

  // Le tiroir : tout mot souligné s'ouvre ; les fiches s'empilent (chemin, Retour, Échap) comme la page Crédits
  const VUES = {
    s(id) {
      const s = SM.s[+id], an = annees(s), mm = SM.s.filter(x => x.a === s.a && x !== s), co = SM.s.filter(x => dans(x, s.al, s.tr) && x !== s);
      const voix = (SM.ac || []).filter(v => dans(v, s.al, s.tr));
      const ec = typeof API.ecouter === "function" ? '<button type="button" class="smo-ec" data-ecouter="' + s.id + '">▶ Écouter le sample</button>' : "";
      return { label: "« " + s.t + " »", html: '<div class="smo-fh">' + vignette(s.img) +
        '<div><p class="smo-tp">Sample</p><h3 class="smo-h3">« ' + esc(s.t) + " »</h3>" + ec + "</div></div>" +
        etapes([
          ["Le disque", Lk("a:" + s.a, esc(s.a)) + (s.an ? ", " + Lk("d:" + deca(s), s.an) : "") + (s.p ? ", " + Lk("p:" + s.iso, esc(s.p)) + (s.v ? " (" + ville(s.v) + ")" : "") + conf(s) : ", pays à trouver") +
            (s.g ? "<br>" + Lk("g:" + s.g, esc(s.g)) + (s.st && s.st.length ? " · " + s.st.map(esc).join(", ") : "") : "") + (s.lb && !(s.cr && s.cr.l) ? "<br>Label : " + (labelDe(s) ? Lk("l:" + s.lk, esc(s.lb)) : esc(s.lb)) : "")],
          ["Le voyage", (s.p ? esc(s.p) + ", puis Marseille" : "Jusqu'à Marseille") + (an !== null ? ", " + pl(an, "an") + " plus tard" : "")],
          ["Le studio", s.d ? "Samplé le " + jourFr(s.d) + ", à Marseille" : "À Marseille"],
          ["Ce qu'INFRA en fait", apprendre(s).map(x => "<p class='smo-ap'>" + x + "</p>").join("") || "Relu dans le projet Ableton (détail à relever)."],
          ["Le morceau", Lk("m:" + s.al + "|" + s.tr, esc(s.tr)) + " · " + esc(s.al) + (autres(s) ? "<br>" + autres(s).replace(/^a/, "A") : "") + (voix.length ? "<br>Avec la voix de " + [...new Set(voix.map(v => v.a))].map(a => Lk("r:" + a, esc(a))).join(", ") : "")],
        ]) + origine(s) +
        (co.length ? '<h4 class="smo-h4">Dans le même morceau</h4>' + co.map(ligneS).join("") : "") + (mm.length ? '<h4 class="smo-h4">Du même artiste</h4>' + mm.map(ligneS).join("") : "") };
    },
    a(a) { const l = SM.s.filter(s => s.a === a), s0 = l[0], B = (D.bios || {})[a];
      return { label: a, html: '<p class="smo-tp">Artiste</p><h3 class="smo-h3">' + esc(a) + "</h3>" + (B ? '<p class="smo-tx smo-bio">' + esc(B.qui) + (B.oeuvre ? " " + esc(B.oeuvre) : "") + "</p>" + (B.titres || []).filter(t => t.contexte || t.dit).map(t => '<p class="smo-tx"><b>« ' + esc(t.titre) + " »</b> : " + esc([t.contexte, t.dit].filter(Boolean).join(" ")) + "</p>").join("") +
          (B.sources && B.sources[0] ? '<p class="smo-tx"><a class="smo-ln" href="' + esc(B.sources[0]) + '" target="_blank" rel="noopener">En savoir plus (' + esc(hote(B.sources[0])) + ")</a></p>" : "") : '<p class="smo-tx smo-muet2">Mini-biographie à venir (recherche avec sources).</p>') +
        '<p class="smo-tx">Un sample, c\'est d\'abord un artiste. ' + (s0.p ? "Il vient " + Lk("p:" + s0.iso, esc(de(s0.p))) + (s0.v ? ", " + ville(s0.v) : "") + conf(s0) + "." : "Son pays reste à trouver.") +
        " INFRA l'a samplé " + (l.length > 1 ? l.length + " fois" : "une fois") + ".</p>" + (l.some(x => x.al) ? arbre(l.filter(x => x.al), "sample") : "") + '<h4 class="smo-h4">Les disques</h4>' + l.map(ligneS).join("") }; },
    p(iso) { const P = PAYS[iso], l = P.l.slice().sort((a, b) => (+a.an || 9999) - (+b.an || 9999)), arts = new Set(l.map(s => s.a)).size, r = RANG.indexOf(P) + 1, noms = [...new Set(l.map(s => s.a))];
      return { label: P.nom, html: '<p class="smo-tp">Pays</p><h3 class="smo-h3">' + esc(P.nom) + '</h3><p class="smo-tx">' + pl(l.length, "sample") + ", " + pl(arts, "artiste") + ". " + (r === 1 ? "Le pays le plus samplé." : r + "<sup>e</sup> pays le plus samplé.") + "</p>" +
        '<div class="smo-grille">' + l.map(s => '<button type="button" class="smo-vg" data-k="s:' + s.id + '">' + (s.img ? '<img src="' + esc(ASSET(s.img)) + '" alt="" loading="lazy">' : '<span class="smo-vi">' + esc((s.an || "").slice(2) ? "’" + s.an.slice(2) : "") + "</span>") + "<b>" + esc(s.t) + "</b><small>" + esc(s.a) + (s.an ? " · " + s.an : "") + "</small></button>").join("") + "</div>" +
        villesDe(iso, "s") + '<h4 class="smo-h4">Les artistes</h4><p class="smo-tx">' + noms.map(a => Lk("a:" + a, esc(a))).join(" · ") + "</p>" }; },
    d(d) { const l = SM.s.filter(s => deca(s) === +d).sort((a, b) => a.an - b.an), ps = {}; l.forEach(s => s.p && (ps[s.p] = (ps[s.p] || 0) + 1));
      return { label: "Années " + d, html: '<p class="smo-tp">Décennie</p><h3 class="smo-h3">Années ' + String(d).slice(2) + '</h3><p class="smo-tx">' + pl(l.length, "sample") + ". Surtout : " + Object.entries(ps).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([p, n]) => esc(p) + " " + n).join(", ") + ".</p>" + l.map(ligneS).join("") }; },
    g(g) { const l = GR[g] || [], st = {}; l.forEach(s => (s.st || []).forEach(x => st[x] = (st[x] || 0) + 1));
      return { label: g, html: '<p class="smo-tp">Genre</p><h3 class="smo-h3">' + esc(g) + '</h3><p class="smo-tx">' + pl(l.length, "sample") + (Object.keys(st).length ? ". Styles : " + Object.entries(st).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([x, n]) => esc(x) + " " + n).join(", ") : "") + ".</p>" + l.map(ligneS).join("") }; },
    l(k) { const L = LAB[k] || LAB[cleLabel(k)]; if (!L) return { label: k, html: '<p class="smo-tp">Label</p><h3 class="smo-h3">' + esc(k) + "</h3>" };
      const s = L.l.filter(x => SM.s.includes(x)).sort((a, b) => (+a.an || 9999) - (+b.an || 9999)), v = L.l.filter(x => !SM.s.includes(x)), arts = new Set(L.l.map(x => x.a));
      return { label: L.nom, html: '<p class="smo-tp">Label</p><h3 class="smo-h3">' + esc(L.nom) + '</h3><p class="smo-tx">La maison de disques derrière ' + (L.l.length > 1 ? "ces disques" : "ce disque") + " : " + pl(L.l.length, "morceau") + ", " + pl(arts.size, "artiste") + (L.a0 ? ", " + (L.a0 === L.a1 ? "en " + L.a0 : "de " + L.a0 + " à " + L.a1) : "") + ".</p>" +
        (s.length ? '<h4 class="smo-h4">' + (v.length ? "Les samples" : "Les disques") + "</h4>" + s.map(ligneS).join("") : "") + (v.length ? '<h4 class="smo-h4">Les voix</h4>' + v.map(ligneV).join("") : "") }; },
    m(k) { const [al, tr] = k.split("|"), l = SM.s.filter(s => dans(s, al, tr)), vx = (SM.ac || []).filter(v => dans(v, al, tr)), d = (l[0] || vx[0] || {}).d;
      return { label: tr, html: '<p class="smo-tp">Morceau d\'INFRA</p><h3 class="smo-h3">' + esc(tr) + '</h3><p class="smo-tx">' + esc(al) + (d ? " · commencé le " + jourFr(d) + " à Marseille" : "") + ".</p>" + motAl(al) + '<p class="smo-tx">Trois couches :</p>' +
        etapes([["Le sample", l.length ? pl(l.length, "disque") + " d'un autre artiste, la matière de départ." : "Pas de sample musical relevé."],
          ["INFRA", "Le support : les drums, le sample coupé, transformé, le mixage."],
          ["La voix", vx.length ? "Une voix a cappella posée dessus : " + [...new Set(vx.map(v => v.a))].map(a => Lk("r:" + a, esc(a))).join(", ") + "." : "Pas de voix a cappella."]]) +
        (l.length ? '<h4 class="smo-h4">Les samples</h4>' + l.map(ligneS).join("") : "") + (vx.length ? '<h4 class="smo-h4">Les voix</h4>' + vx.map(ligneV).join("") : "") }; },
    v(id) { const v = SM.ac[+id], aussi = SM.ac.filter(x => x.a === v.a && x !== v);
      return { label: "« " + v.t + " »", html: '<div class="smo-fh">' + vignette(v.img) + '<div><p class="smo-tp">A cappella</p><h3 class="smo-h3">« ' + esc(v.t) + ' »</h3></div></div><p class="smo-tx">La voix seule, sans la musique d\'origine, posée par INFRA sur sa propre musique.</p>' + motAl(v.al) +
        etapes([["La voix", Lk("r:" + v.a, esc(v.a)) + (v.p ? ", " + Lk("pv:" + v.iso, esc(v.p)) + (v.v ? " (" + ville(v.v) + ")" : "") + conf(v) : "")],
          ["Le morceau d'origine", "« " + esc(v.t) + " »" + (v.alb ? ", sur " + esc(v.alb) : "") + (v.an ? " (" + esc(v.an) + ")" : "")],
          ["Le morceau d'INFRA", Lk("m:" + v.al + "|" + v.tr, esc(v.tr)) + " · " + esc(v.al) + (autres(v, 1) ? "<br>" + autres(v, 1).replace(/^a/, "A") : "")]]) + origine(v) +
        (aussi.length ? '<h4 class="smo-h4">Aussi de ' + esc(v.a) + "</h4>" + aussi.map(ligneV).join("") : "") }; },
    r(a) { const l = (SM.ac || []).filter(v => v.a === a), v0 = l[0] || {}, alb = [...new Set(l.map(v => v.alb).filter(Boolean))], B = (D.bios || {})[a];
      return { label: a, html: '<p class="smo-tp">Rappeur, rappeuse, chanteur</p><h3 class="smo-h3">' + esc(a) + "</h3>" + mot(a) + bio(B) + '<p class="smo-tx">' + (v0.p ? "Vient " + Lk("pv:" + v0.iso, esc(de(v0.p))) + (v0.v ? ", " + ville(v0.v) : "") + conf(v0) + ". " : "") +
        "Sa voix est dans " + pl(new Set(l.map(v => v.tr)).size, "morceau") + " d'INFRA" + (alb.length ? ", tirée de " + alb.slice(0, 4).map(esc).join(", ") : "") + ".</p>" + arbre(l, "sa voix") }; },
    pv(iso) { const P = PAYSV[iso], arts = new Set(P.l.map(v => v.a));
      return { label: P.nom, html: '<p class="smo-tp">Pays · a cappella</p><h3 class="smo-h3">' + esc(P.nom) + '</h3><p class="smo-tx">' + pl(P.l.length, "voix") + ", " + pl(arts.size, "artiste") + ".</p>" + villesDe(iso, "v") +
        [...arts].map(a => '<button type="button" class="smo-li" data-k="r:' + esc(a) + '"><span class="smo-vi smo-vv">' + esc(a.slice(0, 1)) + "</span><span><b>" + esc(a) + "</b><small>" + pl(P.l.filter(v => v.a === a).length, "voix") + "</small></span><i>›</i></button>").join("") }; },
    c(arg) { const [m, ...ks] = arg.split(";"), L = ks.map(k => ({ k, nom: k.split("|")[1], s: VIL.s[k], v: VIL.v[k] })).filter(o => o.s || o.v);
      const h = L.find(o => HUBS.includes(o.nom)) || L[0], titre = h.nom + (L.length > 1 ? " et alentours" : ""), arts = new Set(), nv = new Set();
      L.forEach(o => [o.s, o.v].forEach(x => x && x.a.forEach(a => arts.add(a)))); L.forEach(o => o.v && o.v.a.forEach(a => nv.add(a)));
      const voixDe = o => o.v ? [...o.v.a].map(a => { const n = o.v.l.filter(v => v.a === a).length; return '<button type="button" class="smo-li" data-k="r:' + esc(a) + '"><span class="smo-vi smo-vv">' + esc(a.slice(0, 1)) + "</span><span><b>" + esc(a) + "</b><small>" + pl(n, "voix") + "</small></span><i>›</i></button>"; }).join("") : "";
      const samplesDe = o => o.s ? o.s.l.map(ligneS).join("") : "";
      const bloc = o => (m === "v" ? voixDe(o) + samplesDe(o) : samplesDe(o) + voixDe(o));
      const poids = o => (o.s ? o.s.a.size : 0) + (o.v ? o.v.a.size : 0);
      return { label: titre, html: '<p class="smo-tp">Ville</p><h3 class="smo-h3">' + esc(titre) + '</h3><p class="smo-tx">' + pl(arts.size, "artiste") + (nv.size ? ", dont " + nv.size + " en voix" : "") + ".</p>" +
        (L.length > 1 ? L.sort((a, b) => (b === h) - (a === h) || poids(b) - poids(a)).map(o => '<h4 class="smo-h4">' + esc(o.nom) + "</h4>" + bloc(o)).join("") : bloc(L[0])) }; },
    sans(m) { return { label: "Pays à trouver", html: '<p class="smo-tp">Pays à trouver</p><h3 class="smo-h3">Sans pays, pour l\'instant.</h3><p class="smo-tx">Rien de sûr trouvé : ils restent hors de la carte plutôt que d\'inventer.</p>' +
      (m === "v" ? SM.ac.filter(v => !v.iso).map(ligneV) : SANS.map(ligneS)).join("") }; },
  };

  let PILE = [], TIROIR = null, FICHE = null, avant = null;
  function tiroir() {
    if (TIROIR && document.body.contains(TIROIR)) return;
    TIROIR = document.createElement("div");
    TIROIR.className = "smo-tiroir";
    TIROIR.innerHTML = '<div class="smo-voile"></div><aside class="smo-fiche" role="dialog" aria-modal="true" aria-label="Fiche" tabindex="-1"></aside>';
    document.body.appendChild(TIROIR);
    FICHE = TIROIR.querySelector(".smo-fiche");
    TIROIR.querySelector(".smo-voile").addEventListener("click", fermer);
    FICHE.addEventListener("click", e => {
      const b = e.target.closest("[data-k],[data-niv],[data-ecouter],.smo-retour,.smo-fermer"); if (!b) return;
      if (b.classList.contains("smo-fermer")) return fermer();
      if (b.classList.contains("smo-retour")) { PILE.pop(); return PILE.length ? rendre() : fermer(); }
      if (b.dataset.ecouter != null) { if (typeof API.ecouter === "function") API.ecouter(SM.s[+b.dataset.ecouter]); return; }
      if (b.dataset.niv != null) { PILE = PILE.slice(0, +b.dataset.niv + 1); return rendre(); }
      ouvrir(b.dataset.k, true);
    });
  }
  function rendre() {
    const e = PILE[PILE.length - 1], i = e.k.indexOf(":"), f = VUES[e.k.slice(0, i)];
    if (!f) return;
    const v = f(e.k.slice(i + 1)); e.label = v.label;
    const chemin = PILE.length > 1 ? '<nav class="smo-chemin">' + PILE.slice(-4).map((x, j, a) => j < a.length - 1 ? '<button type="button" class="smo-ln" data-niv="' + (PILE.length - a.length + j) + '">' + esc(x.label) + "</button>" : "<span>" + esc(x.label) + "</span>").join(" · ") + "</nav>" : "";
    FICHE.innerHTML = '<div class="smo-barre">' + (PILE.length > 1 ? '<button type="button" class="smo-retour">‹ Retour</button>' : "<span></span>") + '<button type="button" class="smo-fermer" aria-label="Fermer">×</button></div>' + chemin + v.html;
    FICHE.scrollTop = 0;
    if (!TIROIR.classList.contains("smo-ouvert")) { avant = document.activeElement; TIROIR.classList.add("smo-ouvert"); }
    // le lien touché vient d'être remplacé : le focus reste dans la fiche (Tab, Échap), pas sur la page
    if (!FICHE.contains(document.activeElement)) FICHE.focus({ preventScroll: true });
  }
  function ouvrir(k, garder) { if (!SM) return; tiroir(); if (!garder) PILE = []; PILE.push({ k }); rendre(); }
  function fermer() { PILE = []; if (!TIROIR) return; TIROIR.classList.remove("smo-ouvert"); if (avant && avant.isConnected && avant.focus) avant.focus({ preventScroll: true });
    if (TIROIR.contains(document.activeElement)) document.activeElement.blur(); avant = null; }
  addEventListener("keydown", e => { if (e.key === "Escape" && PILE.length) { PILE.pop(); PILE.length ? rendre() : fermer(); } });

  const tete = (a, b, sous) => '<h2 class="smo-titre">' + a + '<br><em>' + b + '</em></h2><p class="smo-sous">' + sous + "</p>";

  // 16 · Par pays : la carte Equal Earth (vraies surfaces), un rond par pays, et à la demande les routes jusqu'à Marseille
  const EU = ["FR", "IT", "GB", "DE", "BE", "NL", "CH", "ES", "IE", "DK", "NO", "SE", "FI", "CZ", "GR", "AT", "PT"];
  const POS = { JP: "e", US: "s", GB: "o", FR: "so", IT: "se", LB: "e", DZ: "so", BR: "e", ZA: "e", AU: "e", HT: "o", BE: "n", NL: "ne", DE: "n", CH: "s", DK: "n", NO: "n", SE: "ne", FI: "e", IE: "so", ES: "so", GR: "s", CZ: "se", TN: "e", LY: "s", RW: "e", CG: "o" };
  // Raccourcis par continent : [lon min, lat max, lon max, lat min]
  const VILLE_K = 2.5, HUBS = ["Paris", "Londres", "New York", "Tokyo", "Los Angeles", "Osaka"];
  const CONT = { monde: null, europe: [-14, 67, 36, 33], france: [-5.5, 51.4, 9.8, 41.6], afrique: [-20, 38, 52, -36], ameriques: [-130, 62, -32, -45], asie: [25, 62, 150, -8], oceanie: [105, 5, 180, -48] };
  let CARTE = null; // état de la carte affichée (une seule à la fois)
  addEventListener("pointermove", e => { const c = CARTE; if (!c || !c.tir || !c.el.isConnected) return; const svg = c.el.querySelector("svg"), s = c.VB[2] / svg.clientWidth, dx = e.clientX - c.tir.x, dy = e.clientY - c.tir.y;
    if (Math.hypot(dx, dy) > 4) { c.bouge = true; svg.classList.add("smo-tire"); } if (c.bouge) { c.VB = c.borne([c.tir.v[0] - dx * s, c.tir.v[1] - dy * s, c.VB[2], c.VB[3]]); c.dessus(false); } });
  addEventListener("pointerup", () => { const c = CARTE; if (!c || !c.tir) return; const svg = c.el.querySelector("svg"); if (svg) svg.classList.remove("smo-tire"); setTimeout(() => c.bouge = false, 0); c.tir = null; });

  function vuePays(root) {
    const MRS = equalEarth(SM.marseille[1], SM.marseille[0]);
    root.innerHTML = tete("Par pays.", "D'où vient chaque sample.", "Touche un pays pour voir ses samples. Chaque sample s'ouvre : son artiste, son voyage, ce qu'INFRA en a fait.") +
      // INFRA 20/12 : une seule ligne (samples ou a cappella, puis la région) ; les routes posées sur la carte.
      '<div class="smo-outils smo-ligne"><span class="smo-grp"><button type="button" class="smo-bt smo-on" data-m="s">Samples</button><button type="button" class="smo-bt" data-m="v">A cappella</button></span><span class="smo-sep" aria-hidden="true"></span>' +
      '<span class="smo-grp smo-cont"><button type="button" class="smo-bt smo-on" data-c="monde">Monde</button><button type="button" class="smo-bt" data-c="europe">Europe</button><button type="button" class="smo-bt" data-c="france">France</button><button type="button" class="smo-bt" data-c="afrique">Afrique</button><button type="button" class="smo-bt" data-c="ameriques">Amériques</button><button type="button" class="smo-bt" data-c="asie">Asie</button><button type="button" class="smo-bt" data-c="oceanie">Océanie</button></span></div>' +
      '<div class="smo-carte-z"><div class="smo-outils smo-surcarte"><button type="button" class="smo-bt" data-r="1">Les routes jusqu\'à Marseille</button></div>' +
      '<div class="smo-carte" title="Pincer ou ⌘ + molette pour zoomer, glisser pour se déplacer"></div></div><p class="smo-phrase"></p><div class="smo-rang"></div>' +
      '<p class="smo-muet">Carte : Natural Earth, projection Equal Earth, où chaque pays garde sa vraie surface. Pays des artistes : recherche web, « probable » quand une seule source.</p>';
    const C = root.querySelector(".smo-carte"), VB0 = K.vb.map(Number), RAP = VB0[3] / VB0[2];
    const c = CARTE = { el: C, VB: VB0.slice(), tir: null, bouge: false, m: "s", r: false };
    const boite = q => { if (!q) return VB0.slice(); const [a, b] = equalEarth(q[0], q[1]), [d, e] = equalEarth(q[2], q[3]), [f] = equalEarth(q[0], q[3]), [g] = equalEarth(q[2], q[1]);
      const x0 = Math.min(a, f), x1 = Math.max(d, g); let w = x1 - x0, h = e - b; if (h / w > RAP) w = h / RAP; else h = w * RAP; return [(x0 + x1) / 2 - w / 2, (b + e) / 2 - h / 2, w, h]; };
    c.borne = v => { const w = Math.min(VB0[2], Math.max(VB0[2] / 12, v[2])), h = w * RAP; return [Math.min(VB0[0] + VB0[2] - w, Math.max(VB0[0], v[0])), Math.min(VB0[1] + VB0[3] - h, Math.max(VB0[1], v[1])), w, h]; };
    const contOn = nom => root.querySelectorAll(".smo-cont .smo-bt").forEach(x => x.classList.toggle("smo-on", x.dataset.c === nom));
    function fondDessin() {
      const R = c.m === "v" ? RANGV : RANG, max = R[0].l.length, PP = c.m === "v" ? PAYSV : PAYS, t = n => n >= max / 3 ? "smo-t3" : n >= 5 ? "smo-t2" : "smo-t1";
      C.innerHTML = '<svg viewBox="' + c.VB.join(" ") + '" role="img" aria-label="Carte du monde"><g class="smo-fond">' +
        K.pays.map(([iso, d]) => { const P = PP[iso]; return '<path d="' + d + '"' + (P ? ' data-k="' + (c.m === "v" ? "pv:" : "p:") + iso + '" class="' + t(P.l.length) + '"' : "") + "/>"; }).join("") + '</g><g class="smo-over"></g></svg>';
      c.dessus(true);
    }
    // ronds, routes, noms : même taille à l'écran quel que soit le zoom
    c.dessus = anim => {
      const svg = C.querySelector("svg"); if (!svg) return; svg.setAttribute("viewBox", c.VB.map(v => v.toFixed(2)).join(" "));
      const k = VB0[2] / c.VB[2], u = 1 / k, R = c.m === "v" ? RANGV : RANG, max = R[0].l.length, rr = n => (k < 1.05 ? 2.2 + 10 * Math.sqrt(n / max) : (3 + 18 * Math.sqrt(n / max)) * (k > 1.5 ? 0.75 : 1)) * u, pre = c.m === "v" ? "pv:" : "p:"; // INFRA 20/12 : des points moins gros sur le monde
      svg.querySelector(".smo-fond").style.strokeWidth = (0.5 * u).toFixed(3);
      let r = "";
      if (c.r) R.forEach((P, n) => { const o = ou(P.l[0]); if (!o) return; const [x, y] = o, dx = MRS[0] - x, dy = MRS[1] - y, d = Math.hypot(dx, dy), cx = (x + MRS[0]) / 2 + dy * .25, cy = (y + MRS[1]) / 2 - Math.abs(dx) * .25;
        r += '<path d="M' + x.toFixed(1) + " " + y.toFixed(1) + "Q" + cx.toFixed(1) + " " + cy.toFixed(1) + " " + MRS[0].toFixed(1) + " " + MRS[1].toFixed(1) + '" style="--l:' + Math.ceil(d * 1.4 + 1) + ";--t:" + (n * 0.05).toFixed(2) + "s;stroke-width:" + ((0.6 + 4.8 * Math.sqrt(P.l.length / max)) * u).toFixed(3) + '"/>'; });
      // Les villes (k ≥ 2,5 : Europe, France…) : un point par ville, taille selon le nombre d'artistes ;
      // les villes trop proches à l'écran se regroupent (« Paris et alentours ») et se séparent quand on zoome.
      const VV = k >= VILLE_K ? Object.values(VIL[c.m]) : [], maxV = Math.max(1, ...Object.values(VIL[c.m]).map(o => o.a.size)), ec = Math.min(2.2, Math.max(1, 900 / (svg.clientWidth || 900))), uv = u * ec, rv = n => (2.5 + 6 * Math.sqrt(n / maxV)) * uv;
      const grp = [];
      VV.slice().sort((a, b) => b.a.size - a.a.size).forEach(o => { const [x, y] = ouVille(o.k);
        const g = grp.find(g => Math.hypot(g.x - x, g.y - y) < rv(g.a.size) + rv(o.a.size) + 2 * uv);
        if (g) { g.l.push(o); o.a.forEach(a => g.a.add(a)); } else grp.push({ x, y, l: [o], a: new Set(o.a) }); });
      const isoV = new Set(grp.map(g => g.l[0].iso));
      grp.forEach(g => { const h = g.l.find(o => HUBS.includes(o.nom)) || g.l[0]; g.nom = h.nom + (g.l.length > 1 ? " et alentours" : ""); if (h !== g.l[0]) [g.x, g.y] = ouVille(h.k); });
      const villes = grp.map(g => '<circle class="smo-vpt" data-k="c:' + c.m + ";" + esc(g.l.map(o => o.k).join(";")) + '" cx="' + g.x.toFixed(2) + '" cy="' + g.y.toFixed(2) + '" r="' + rv(g.a.size).toFixed(3) + '" style="stroke-width:' + uv.toFixed(3) + '"><title>' + esc(g.nom) + " · " + pl(g.a.size, "artiste") + "</title></circle>").join("") +
        grp.filter(g => g.a.size >= 2 || k >= 6).map(g => '<text class="smo-vn" style="font-size:' + (11 * uv).toFixed(3) + "px;stroke-width:" + (3 * uv).toFixed(3) + 'px" x="' + (g.x + rv(g.a.size) + 3 * uv).toFixed(2) + '" y="' + (g.y + 4 * uv).toFixed(2) + '">' + esc(g.nom) + ' <tspan class="smo-pc">' + g.a.size + "</tspan></text>").join("");
      const monde = k < 1.05 && !c.r; // ec : déjà calculé plus haut (villes)
      // place les noms un par un (du plus grand pays au plus petit) ; un nom qui chevaucherait est essayé à droite, à gauche, au-dessus, au-dessous, sinon laissé
      const poser = (liste, fz, uu, boites, lim) => liste.map((P, n) => { const o = ou(P.l[0]); if (!o) return ""; const w = (P.nom.length + String(P.l.length).length + 1) * fz * .58, h = fz * 1.15, [x, y] = o, q = rr(P.l.length), g = q + 3 * uu;
        const lo = g + 14 * uu; // repli : un peu plus loin, en diagonale (l'Europe est serrée)
        for (const [bx, by] of [[x + g * .7, y - h - g * .3], [x + g * .7, y + g * .3], [x - w - g * .7, y - h - g * .3], [x - w - g * .7, y + g * .3], [x + g, y - h / 2], [x - w - g, y - h / 2], [x - w - lo, y - h / 2], [x + lo, y - h / 2], [x - w - lo, y - h - lo * .5], [x - w - lo, y + lo * .5]]) {
          if (lim && (bx < lim[0] || by < lim[1] || bx + w > lim[0] + lim[2] || by + h > lim[1] + lim[3])) continue; // le nom reste dans le cadre
          if (boites.some(b => bx < b[0] + b[2] && bx + w > b[0] && by < b[1] + b[3] && by + h > b[1])) continue; boites.push([bx, by, w, h]);
          return '<text class="smo-nm' + (anim ? " smo-pop" : "") + '" data-k="' + pre + P.iso + '" style="animation-delay:' + (anim ? .35 + n * .025 : 0).toFixed(2) + "s;font-size:" + fz.toFixed(3) + "px;stroke-width:" + (3.2 * uu).toFixed(3) + 'px" x="' + bx.toFixed(2) + '" y="' + (by + h * .8).toFixed(2) + '"><tspan class="smo-pn">' + esc(P.nom) + '</tspan> <tspan class="smo-pc">' + P.l.length + "</tspan></text>"; }
        return ""; }).join("");
      // légende (règle des cartes à symboles) : cercles emboîtés posés sur une même ligne, avec leur valeur
      let encart = "";
      if (monde) { const vals = [1, 10, max], fz = 9 * u * ec, R0 = rr(max), bx = VB0[0] + 14 * u, by = VB0[1] + VB0[3] - 12 * u - fz; let x = bx; // en ligne : le cercle, sa valeur dessous
        encart = '<g class="smo-leg"><text class="smo-leg-t" x="' + bx.toFixed(2) + '" y="' + (by - 2 * R0 - 6 * u).toFixed(2) + '" style="font-size:' + fz.toFixed(3) + 'px">' + (c.m === "v" ? "voix" : "samples") + " par pays</text>" +
          vals.map(v => { const q = rr(v), cx = x + Math.max(q, fz); x = cx + Math.max(q, fz) + 10 * u;
            return '<circle cx="' + cx.toFixed(2) + '" cy="' + (by - q).toFixed(2) + '" r="' + q.toFixed(3) + '" style="stroke-width:' + (.8 * u).toFixed(3) + '"/><text text-anchor="middle" x="' + cx.toFixed(2) + '" y="' + (by + fz * 1.1).toFixed(2) + '" style="font-size:' + fz.toFixed(3) + 'px">' + v + "</text>"; }).join("") + "</g>"; }
      const ptsB = monde ? R.map(P => { const o = ou(P.l[0]), q = o && rr(P.l.length); return o ? [o[0] - q, o[1] - q, 2 * q, 2 * q] : [0, 0, 0, 0]; }) : []; // les points : des obstacles pour les noms
      const pts = R.map((P, n) => { const o = ou(P.l[0]); return o ? '<circle class="smo-pt' + (anim ? " smo-pop" : "") + (isoV.has(P.iso) ? " smo-pale" : "") + '" data-k="' + pre + P.iso + '" cx="' + o[0].toFixed(1) + '" cy="' + o[1].toFixed(1) + '" r="' + rr(P.l.length).toFixed(3) + '" style="animation-delay:' + (n * .03).toFixed(2) + 's;stroke-width:' + u.toFixed(3) + '"><title>' + esc(P.nom) + " · " + P.l.length + "</title></circle>" : ""; }).join("");
      // noms : plus on zoome, plus on en montre ; en Europe, seulement quand on est assez près
      const fs = 12 * u, voir = (P, n) => { if (c.r && k < 2 && EU.includes(P.iso)) return false; if (isoV.has(P.iso)) return false; if (k >= 2.5) return true; if (EU.includes(P.iso) && k < 2.5) return P.l.length >= 9 && n < 6; return n < 3 || P.l.length >= 5; };
      const noms = monde ? poser(R.slice(0, 12), 8.5 * u * ec, u, ptsB, c.VB) /* INFRA 20/12 : 12 noms, petits ; les autres au survol */ : R.filter(voir).map((P, n) => { const o = ou(P.l[0]); if (!o) return ""; let [x, y] = o; const Rr = rr(P.l.length), d = POS[P.iso] || "e", g = 4 * u;
        let a = "start"; if (d.includes("o")) { x -= Rr + g; a = "end"; } else if (d === "n" || d === "s") a = "middle"; else x += Rr + g;
        if (d.includes("n")) y -= Rr + g * .7; else if (d.includes("s")) y += Rr + fs; else y += fs / 3;
        return '<text class="' + (k < 1.5 && n > 2 ? "smo-pe" : "") + '" style="font-size:' + fs.toFixed(3) + "px;stroke-width:" + (3 * u).toFixed(3) + 'px" x="' + x.toFixed(2) + '" y="' + y.toFixed(2) + '" text-anchor="' + a + '"><tspan class="smo-pn">' + esc(P.nom) + '</tspan> <tspan class="smo-pc">' + P.l.length + "</tspan></text>"; }).join("");
      const mrs = c.r || k >= 2.5 ? '<g class="smo-mrs"><circle cx="' + MRS[0] + '" cy="' + MRS[1] + '" r="' + (3.2 * u).toFixed(3) + '"/>' + (grp.some(g => g.l.some(o => o.k === "FR|Marseille")) ? "" : '<text style="font-size:' + (11 * u).toFixed(3) + "px;stroke-width:" + (3 * u).toFixed(3) + 'px" x="' + (MRS[0] - 4 * u).toFixed(2) + '" y="' + (MRS[1] + 13 * u).toFixed(2) + '" text-anchor="end">Marseille</text>') + "</g>" : "";
      svg.querySelector(".smo-over").innerHTML = '<g class="smo-routes' + (c.r && anim ? " smo-dessin" : "") + '">' + r + "</g>" + pts + noms + villes + mrs + encart;
    };
    function textes() {
      const R = c.m === "v" ? RANGV : RANG, tot = c.m === "v" ? SM.ac.length : SM.s.length, P0 = R[0], pre = c.m === "v" ? "pv:" : "p:";
      root.querySelector(".smo-phrase").textContent = c.r ? tot + (c.m === "v" ? " voix" : " samples") + ", " + R.length + " pays, un studio à Marseille." : P0.nom + " en tête : " + P0.l.length + (c.m === "v" ? " voix" : " samples") + " sur " + tot + ".";
      const sans = c.m === "v" ? SM.ac.filter(v => !v.iso).length : SANS.length;
      root.querySelector(".smo-rang").innerHTML = R.map(P => '<button type="button" data-k="' + pre + P.iso + '"><b>' + esc(P.nom) + "</b><span>" + P.l.length + "</span></button>").join("") + '<button type="button" class="smo-sp" data-k="sans:' + c.m + '"><b>Pays à trouver</b><span>' + sans + "</span></button>";
      root.querySelectorAll(".smo-outils .smo-bt").forEach(b => { if (b.dataset.m) b.classList.toggle("smo-on", b.dataset.m === c.m); if (b.dataset.r) b.classList.toggle("smo-on", c.r); });
    }
    function allerVers(cible, ms) { // glisse doucement d'un cadrage à l'autre
      const dep = c.VB.slice(), t0 = performance.now(), d = reduit() ? 0 : (ms || 600);
      const pas = now => { const p = d ? Math.min(1, (now - t0) / d) : 1, e = 1 - Math.pow(1 - p, 3); c.VB = dep.map((v, i) => v + (cible[i] - v) * e); c.dessus(false); if (p < 1) requestAnimationFrame(pas); };
      requestAnimationFrame(pas);
    }
    fondDessin(); textes();
    root.querySelectorAll(".smo-outils").forEach(o => o.addEventListener("click", e => { const b = e.target.closest(".smo-bt"); if (!b) return;
      if (b.dataset.m) { c.m = b.dataset.m; fondDessin(); textes(); }
      if (b.dataset.r) { c.r = !c.r; c.dessus(true); textes(); }
      if (b.dataset.c) { contOn(b.dataset.c); allerVers(boite(CONT[b.dataset.c])); } }));
    // Zoom : pincer (trackpad) ou ⌘ + molette ; glisser pour se déplacer
    C.addEventListener("wheel", e => { const svg = C.querySelector("svg"); if (!(e.ctrlKey || e.metaKey)) { if (c.VB[2] < VB0[2] && !e.shiftKey) { e.preventDefault(); c.VB = c.borne([c.VB[0] + e.deltaX * c.VB[2] / svg.clientWidth, c.VB[1] + e.deltaY * c.VB[2] / svg.clientWidth, c.VB[2], c.VB[3]]); c.dessus(false); } return; }
      e.preventDefault(); const b = svg.getBoundingClientRect(), fx = (e.clientX - b.left) / b.width, fy = (e.clientY - b.top) / b.height, f = Math.exp(e.deltaY * 0.01);
      const w = c.VB[2] * f; c.VB = c.borne([c.VB[0] + (c.VB[2] - w) * fx, c.VB[1] + (c.VB[3] - w * RAP) * fy, w, w * RAP]); c.dessus(false);
      root.querySelectorAll(".smo-cont .smo-bt").forEach(x => x.classList.toggle("smo-on", x.dataset.c === "monde" && c.VB[2] >= VB0[2] - 1)); }, { passive: false });
    C.addEventListener("pointerdown", e => { if (c.VB[2] >= VB0[2] - 1) return; c.tir = { x: e.clientX, y: e.clientY, v: c.VB.slice() }; c.bouge = false; });
    const versFiche = e => { if (c.bouge) return; const k = e.target.closest("[data-k]"); if (!k) return; const iso = k.dataset.k.split(":")[1];
      if (k.closest(".smo-carte") && !k.closest(".smo-encart") && EU.includes(iso) && c.VB[2] > VB0[2] / 2.5) { contOn("europe"); return allerVers(boite(CONT.europe)); }
      ouvrir(k.dataset.k); };
    C.addEventListener("click", e => { if (!c.bouge && e.target.closest("[data-europe]")) { contOn("europe"); return allerVers(boite(CONT.europe)); } versFiche(e); });
    // au survol (Mac) : une bulle avec le nom et le nombre
    const bulle = document.createElement("div"); bulle.className = "smo-bulle"; root.querySelector(".smo-carte-z").appendChild(bulle);
    C.addEventListener("pointermove", e => { const t = e.target.closest("[data-k]"), z = root.querySelector(".smo-carte-z").getBoundingClientRect(); const m = t && /^p(v)?:(\w+)$/.exec(t.dataset.k), P = m && (m[1] ? PAYSV : PAYS)[m[2]];
      if (!P || e.pointerType === "touch") { bulle.classList.remove("on"); return; } bulle.textContent = P.nom + " · " + pl(P.l.length, c.m === "v" ? "voix" : "sample"); const bx = e.clientX - z.left; bulle.style.left = (bx > z.width - 220 ? bx - 14 - bulle.offsetWidth : bx + 14) + "px"; bulle.style.top = (e.clientY - z.top + 14) + "px"; bulle.classList.add("on"); });
    C.addEventListener("pointerleave", () => bulle.classList.remove("on"));
    root.querySelector(".smo-rang").addEventListener("click", versFiche);
  }

  // 17 · Par date : une colonne par décennie, une pochette par sample. Le plus vieux à gauche, Marseille au bout.
  function vueDate(root) {
    const avec = SM.s.filter(s => +s.an), vieux = avec.slice().sort((a, b) => a.an - b.an)[0];
    const ecarts = avec.filter(s => annees(s) !== null).map(annees).sort((a, b) => a - b), med = ecarts[Math.floor(ecarts.length / 2)];
    const DEC = {}; avec.forEach(s => (DEC[deca(s)] = DEC[deca(s)] || []).push(s));
    // INFRA 19/12 : « les années 70, c'est plus haut ». Hauteur commune : celle de la 2e décennie la plus chargée sur 4 colonnes ;
    // une décennie plus chargée s'élargit (plus de colonnes) au lieu de monter. Toutes les pochettes restent visibles, même taille.
    const tailles = Object.values(DEC).map(l => l.length).sort((a, b) => b - a), rangs = Math.max(6, Math.ceil((tailles[1] || tailles[0]) / 4));
    const COLS = Object.fromEntries(Object.entries(DEC).map(([d, l]) => [d, Math.max(4, Math.ceil(l.length / rangs))]));
    const reine = Object.entries(DEC).sort((a, b) => b[1].length - a[1].length)[0], poses = SM.s.filter(s => s.d).map(s => s.d).sort();
    root.innerHTML = tete("Par date.", "Soixante ans de disques.", "Chaque carré est un sample, rangé à l'année de son disque. Touche une décennie ou un carré. Tout finit à Marseille, dans un morceau d'INFRA.") +
      '<div class="smo-stats">' + [["Le plus vieux", vieux.an + " · " + esc(vieux.a), "s:" + vieux.id], ["La décennie reine", "Années " + String(reine[0]).slice(2) + " · " + reine[1].length, "d:" + reine[0]],
        ["Entre le disque et Marseille", "souvent " + med + " ans", ""]].map(([l, v, k]) => "<div>" + l + (k ? '<b><button type="button" class="smo-ln smo-fort" data-k="' + k + '">' + v + "</button></b>" : "<b>" + v + "</b>") + "</div>").join("") + "</div>" +
      '<div class="smo-frise"><div class="smo-fg" style="grid-template-columns:' + Object.keys(DEC).sort().map(d => "minmax(calc(" + COLS[d] + " * var(--smo-cel)), " + COLS[d] + "fr)").join(" ") + ' minmax(calc(4 * var(--smo-cel)), 4fr)">' + Object.keys(DEC).sort().map(d => { const l = DEC[d].sort((a, b) => a.an - b.an);
        return '<div class="smo-dec"><div class="smo-pile" style="--c:' + COLS[d] + '">' + l.map(s => '<button type="button" data-k="s:' + s.id + '" class="' + (s.img ? "" : "smo-sv") + '" title="' + esc(s.t + " · " + s.a + " · " + s.an) + '" aria-label="' + esc(s.t + " · " + s.a + " · " + s.an) + '"' + (s.img ? ' style="background-image:url(' + esc(ASSET(s.img)) + ')"' : "") + "></button>").join("") +
          '</div><h3 class="smo-dh" data-k="d:' + d + '">' + (d < 2000 ? "’" + String(d).slice(2) : d) + "<small>" + pl(l.length, "sample") + "</small></h3></div>"; }).join("") +
      '<div class="smo-dec smo-mrsd"><p>' + poses.length + " samples posés en studio, de " + jourFr(poses[0]).replace(/^\d+ /, "") + " à aujourd'hui.</p><h3 class=\"smo-dh\">Marseille<small>chez INFRA</small></h3></div></div></div>" +
      '<p class="smo-muet">Carré rose : pas de pochette pour l\'instant. Années : données du site, corrigées par la recherche quand l\'année était celle de la mise en ligne.</p>';
    // INFRA 20/12 : au clic, la pochette monte et se retourne (comme un disque qu'on sort du bac), puis sa fiche s'ouvre
    root.addEventListener("click", e => { const k = e.target.closest("[data-k]"); if (!k) return;
      if (!reduit() && k.matches(".smo-pile button, .smo-v button") && !k.classList.contains("smo-tourne")) { k.classList.add("smo-tourne"); setTimeout(() => { k.classList.remove("smo-tourne"); ouvrir(k.dataset.k); }, 430); return; }
      ouvrir(k.dataset.k); });
    // INFRA 20/12 : « l'histoire autour, sous la frise » : la chronologie des styles (sections/samples_monde/17_date.html)
    if (window.InfraSections) window.InfraSections.apresDate(root, ROOT);
  }

  // 18 · Par genre : les genres en gros, du plus samplé au moins samplé, avec leurs pochettes
  function vueGenre(root) {
    const max = GRL[0][1].length;
    root.innerHTML = tete("Par genre.", "Du jazz au raï.", "Le genre du disque d'origine. Touche un genre pour tous ses samples, ou une pochette pour son voyage.") +
      '<div class="smo-genres">' + GRL.map(([g, l]) => '<div class="smo-gr"><button type="button" class="smo-nom" data-k="g:' + esc(g) + '" style="font-size:' + Math.round(24 + 34 * Math.sqrt(l.length / max)) + 'px"><span>' + esc(g) + "</span><small>" + pl(l.length, "sample") + "</small></button>" +
        '<div class="smo-v">' + l.filter(s => s.img).slice(0, 14).map(s => '<button type="button" data-k="s:' + s.id + '" title="' + esc(s.t + " · " + s.a) + '" aria-label="' + esc(s.t + " · " + s.a) + '" style="background-image:url(' + esc(ASSET(s.img)) + ')"></button>').join("") + "</div></div>").join("") + "</div>" +
      '<p class="smo-muet">Genres : Discogs, MusicBrainz, Bandcamp ; « Library » = musique d\'illustration (KPM, Bruton, De Wolfe…). Une partie n\'est que probable.</p>';
    root.addEventListener("click", e => { const k = e.target.closest("[data-k]"); if (k) ouvrir(k.dataset.k); });
  }

  // Par label (INFRA 19/12) : les maisons de disques qui reviennent (au moins 3 morceaux), de la plus présente à la moins présente
  function vueLabels(root) {
    // INFRA 20/12 : la section Par label validée (logos, carte), sections/labels/22_labels.html
    if (window.InfraSections) return window.InfraSections.labels(root, ROOT);
    root.innerHTML = tete("Par label.", "Les maisons de disques derrière les samples.", "Le label, c'est la maison qui a sorti le disque d'origine. Ici, celles qui reviennent au moins " + LABEL_MIN + " fois. Touche un label pour ses morceaux.") +
      '<div class="smo-labels">' + LABL.map(L => { const vus = new Set(), im = L.l.filter(x => { const c = x.img || "a:" + x.a; return !vus.has(c) && vus.add(c); }).slice(0, 4);
        return '<button type="button" class="smo-lab" data-k="l:' + esc(L.k) + '"><span class="smo-lab-t"><b>' + esc(L.nom) + "</b><small>" + pl(L.l.length, "morceau") + (L.a0 ? " · " + (L.a0 === L.a1 ? L.a0 : L.a0 + "–" + L.a1) : "") + "</small></span>" +
          '<span class="smo-lab-p">' + im.map(x => x.img ? '<img src="' + esc(ASSET(x.img)) + '" alt="" loading="lazy">' : '<span class="smo-vi smo-vv">' + esc((x.a || "?").slice(0, 1)) + "</span>").join("") + "</span></button>"; }).join("") + "</div>" +
      '<p class="smo-muet">Labels : crédits des disques (Wikipédia, Discogs, MusicBrainz), sinon le label trouvé avec le genre. Le distributeur est mis de côté. Une partie n\'est que probable.</p>';
    root.addEventListener("click", e => { const k = e.target.closest("[data-k]"); if (k) ouvrir(k.dataset.k); });
  }

  // 19 · Comment ça marche : un morceau d'INFRA ouvert en trois couches (le sample, INFRA le support, la voix), pas à pas
  function vueVoyage(root) {
    const MC = {}; SM.s.forEach(s => { const k = s.al + "|" + s.tr; (MC[k] = MC[k] || { al: s.al, tr: s.tr, cov: s.cov, d: s.d, s: [], v: [] }).s.push(s); });
    SM.ac.forEach(v => { const k = v.al + "|" + v.tr; if (MC[k]) MC[k].v.push(v); });
    const L = Object.values(MC).filter(m => m.v.length && m.s.length).sort((a, b) => (traitement(b.s[0]).length - traitement(a.s[0]).length) || a.al.localeCompare(b.al));
    root.innerHTML = tete("Comment ça marche.", "Un morceau, trois couches.", "Un disque d'un autre artiste, la musique d'INFRA, une voix a cappella. Choisis un morceau, puis avance couche par couche.") +
      '<div class="smo-choix"><label>Le morceau : <select class="smo-sel">' + L.map((m, i) => '<option value="' + i + '">' + esc(m.tr) + " · " + esc(m.al) + "</option>").join("") + '</select></label><button type="button" class="smo-ln smo-hasard">Un autre au hasard</button></div>' +
      '<div class="smo-mc"></div>' +
      '<div class="smo-lexique">' +
      "<div><h3>Sampler</h3><p>Prendre un morceau d'un disque existant et s'en servir comme matière pour une nouvelle musique.</p></div>" +
      "<div><h3>A cappella</h3><p>La voix seule, sans la musique d'origine. INFRA la pose sur sa propre musique.</p></div>" +
      "<div><h3>Un demi-ton</h3><p>L'écart entre deux touches voisines d'un piano. Descendre de quelques demi-tons rend le sample plus grave.</p></div>" +
      "<div><h3>Le tempo</h3><p>La vitesse, en battements par minute (bpm). Ralentir ou accélérer le sample le met au pas du morceau.</p></div></div>";
    const bande = n => '<div class="smo-bande">' + Array.from({ length: n }, () => "<i></i>").join("") + "</div>";
    const MCel = root.querySelector(".smo-mc"), sel = root.querySelector(".smo-sel");
    function montrer(i) {
      const m = L[i], s = m.s[0], v = m.v[0], tr = traitement(s), B = (D.bios || {})[s.a], an = annees(s);
      MCel.innerHTML =
        '<div class="smo-morceau"><img src="' + esc(ASSET(m.cov)) + '" alt=""><div><p class="smo-tp smo-tp0">Morceau d\'INFRA<i class="infra-pt" aria-hidden="true"></i></p><h3 class="smo-mt">' + esc(m.tr) + "</h3><p>" + esc(m.al) + (m.d ? " · commencé le " + jourFr(m.d) + " à Marseille" : "") + "</p></div></div>" +
        '<div class="smo-couches">' +
        '<div class="smo-cc smo-sample" data-c="0"><div class="smo-n">1 · Le sample<b>Le disque de départ</b></div><div class="smo-qui">' + Lk("s:" + s.id, "« " + esc(s.t) + " »") + "<small>" + Lk("a:" + s.a, esc(s.a)) + (s.an ? ", " + s.an : "") + (s.p ? ", " + esc(s.p) : "") + (s.g ? " · " + esc(s.g) : "") + "</small>" + bande(16) + "</div>" +
          '<div class="smo-app"><p>Un autre artiste a fait cette musique' + (s.an ? " en " + s.an : "") + (s.p ? " (" + (s.v ? ville(s.v) + ", " : "") + esc(s.p) + ")" : "") + ".</p>" + (B ? "<p>" + esc(B.qui) + "</p>" : "") + (an !== null ? "<p>" + pl(an, "an") + " plus tard, INFRA le trouve.</p>" : "") + "</div></div>" +
        '<div class="smo-cc smo-infra" data-c="1"><div class="smo-n">2 · INFRA<i class="infra-pt" aria-hidden="true"></i><b>Le support</b></div><div class="smo-qui">Il coupe le sample, le transforme, pose les drums, mixe.<small>' + (tr.length ? tr.join(" · ") : "sample joué presque tel quel") + "</small>" + bande(s.pr && s.pr.passages > 1 ? 8 : 16) + "</div>" +
          '<div class="smo-app">' + apprendre(s).map(x => "<p>" + x + "</p>").join("") + "<p>Puis les drums : kick, caisse claire, charleston, posés par-dessus.</p></div></div>" +
        '<div class="smo-cc smo-voix" data-c="2"><div class="smo-n">3 · La voix<b>L\'a cappella</b></div><div class="smo-qui">' + Lk("v:" + v.id, "« " + esc(v.t) + " »") + "<small>" + Lk("r:" + v.a, esc(v.a)) + (v.alb ? ", tiré de " + esc(v.alb) : "") + (v.p ? ", " + esc(v.p) : "") + "</small>" + bande(16) + "</div>" +
          '<div class="smo-app"><p>Un rappeur ou une rappeuse a fait son propre morceau. INFRA en garde la voix seule et la pose sur sa musique.</p>' + mot(v.a) + motAl(m.al) + "</div></div>" +
        '</div><div class="smo-suite"><button type="button" class="smo-ln smo-av">Couche suivante</button><button type="button" class="smo-ln smo-tout">Tout voir</button></div>';
      let c = 0; const voir = () => MCel.querySelectorAll(".smo-cc").forEach(x => x.classList.toggle("smo-vue", +x.dataset.c <= c));
      voir();
      const suivante = () => { c = Math.min(2, c + 1); voir(); };
      MCel.querySelector(".smo-av").onclick = suivante;
      MCel._suivante = suivante; // une couche grisée se touche directement : couche suivante (INFRA, 20/12/2026)
      MCel.querySelector(".smo-tout").onclick = () => { c = 2; voir(); };
    }
    sel.onchange = () => montrer(+sel.value);
    root.querySelector(".smo-hasard").onclick = () => { sel.value = Math.floor(Math.random() * L.length); montrer(+sel.value); };
    montrer(0);
    MCel.addEventListener("click", e => {
      const cc = e.target.closest(".smo-cc");
      if (cc && !cc.classList.contains("smo-vue")) { e.preventDefault(); if (MCel._suivante) MCel._suivante(); return; }
      const k = e.target.closest("[data-k]"); if (k) ouvrir(k.dataset.k);
    });
  }

  const RENDUS = { pays: vuePays, date: vueDate, genre: vueGenre, labels: vueLabels, voyage: vueVoyage };
  let jeton = 0;
  function render(container, view, siteRoot) {
    if (!container) return Promise.reject(new Error("InfraSamplesMonde.render : conteneur manquant"));
    const r = racine(siteRoot);
    if (r !== ROOT) { ROOT = r; pData = pCarte = null; D = K = SM = null; }
    const v = RENDUS[view] ? view : "pays", n = ++jeton;
    if (TIROIR) fermer();
    if (CARTE && CARTE.el && !CARTE.el.isConnected) CARTE = null;
    container.innerHTML = '<div class="smo smo-charge" aria-busy="true"></div>';
    return Promise.all([charger(), v === "pays" ? chargerCarte() : null]).then(() => {
      if (n !== jeton) return;
      const root = document.createElement("div");
      root.className = "smo smo-" + v;
      container.innerHTML = ""; container.appendChild(root);
      RENDUS[v](root);
    }).catch(e => {
      if (n !== jeton) return;
      container.innerHTML = '<div class="smo"><p class="smo-muet">Le monde des samples n\'a pas pu se charger.</p></div>';
      throw e;
    });
  }

  const API = { views: VIEWS, render, ouvrir: k => charger().then(() => ouvrir(k)), fermer, ecouter: null };
  window.InfraSamplesMonde = API;
})();
