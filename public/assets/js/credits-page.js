// Onglet Crédits, page « 14 · Le chemin » (maquette validée par INFRA le 17-18/12/2026 : « Oui », « vas-y »).
// Maquettes : DOCS/maquettes/credits/ (12_symetrique, 13_navigation, 14_chemin). Reproduit à l'identique, avec :
// - le studio « Chez INFRA, à Marseille » (INFRA, 18/12 : « c'était fait chez moi ») ;
// - les voix regroupées par artiste (noms écrits autrement et featurings comptés : Freeze Corleone, pas Jul) ;
// - l'écoute par le vrai lecteur du site (InfraLibraryPlayback), pas un lecteur à part.
// Données : les trois fichiers déjà chargés par credits.js (credits.json, samples.json, tracks.json). Rien d'écrit à la main.
// Chargé à la demande par credits.js ; expose window.InfraCreditsPage.render(el, data, root).
(function () {
  "use strict";
  if (window.InfraCreditsPage) return;
  // Un onglet ouvert avant une mise à jour garde l'ancien styles.css, mais ce fichier arrive à jour (GitHub Pages ignore ?v=) :
  // sans ces règles, les ▶ s'affichaient en boutons encadrés (vu par INFRA le 19/12). Jamais de cadre.
  if (!document.getElementById("cn-sur")) {
    var st = document.createElement("style"); st.id = "cn-sur";
    st.textContent = ".cnf .tr2l{display:grid;grid-template-columns:32px minmax(0,1fr);align-items:stretch;border-top:1px solid rgba(0,0,0,.09)}.cnf .tr2l .tr2{border-top:0}" +
      ".cnf .tr2p,.cnf .ecouter{-webkit-appearance:none;appearance:none;border:0;background:none;padding:0;margin:0;font:inherit;color:inherit;cursor:pointer}" +
      ".cnf .tr2p{display:flex;align-items:center;justify-content:flex-start;font-size:0}.cnf .tr2p::before{content:\"\";border-left:12px solid currentColor;border-top:7px solid transparent;border-bottom:7px solid transparent;margin-left:0}" +
      ".cnf .ecouter{display:inline-flex;align-items:center;gap:20px;margin:16px 0 4px;font-size:19px;font-weight:800}.cnf .ecouter span{display:inline-block;flex:none;width:0;height:0;font-size:0;background:none;border-left:12px solid currentColor;border-top:7px solid transparent;border-bottom:7px solid transparent}" +
      ".cnp .c:focus-visible,.cnf .tr2p:focus-visible,.cnf .ecouter:focus-visible{outline:none}.cnf .bl p.lj{position:relative;padding-left:32px}.cnf .bl p.lj .tr2p{position:absolute;left:0;top:0;bottom:0;width:32px}" +
      ".cnf .fh{align-items:end}.cnf .fh p{margin:8px 0 0;line-height:1}.cnf .fh>div{padding-bottom:1px}" +
      ".cnf .fc{row-gap:0}.cnf .fc>div{display:grid;grid-row:span 2;grid-template-rows:subgrid;align-content:start;padding-bottom:12px}.cnf .fc+.h4{margin-top:20px}.cnf .barre+*{margin-top:0!important}.cnf .tr2 .g b,.cnf .tr2 .g small{white-space:normal;overflow:visible;overflow-wrap:anywhere}" +
      ".cn-pt{display:inline-block;width:.68em;height:.68em;border-radius:50%;background:#e0353b;margin-left:.1em;vertical-align:-.02em}";
    document.head.appendChild(st);
  }

  // « INFRA » signé d'un point rouge, comme dans les crédits des applications (INFRA, 19/12 : « c'est beau, comme pour les logiciels »).
  var MOI = 'INFRA<i class="infra-pt" aria-hidden="true"></i>';
  var MOIS = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
  var COUL = { FabFilter: "#f2a33a", "Universal Audio": "#8d8d8d", Soundtoys: "#e2474b", Arturia: "#3d7be0", "Analog Obsession": "#6aa36f",
    "Plugin Alliance": "#c9a227", Ableton: "#5a5a5a", Sonnox: "#5aa6d8", Cableguys: "#9a62d6", "SIR Audio Tools": "#5fbfb0", Korg: "#d9772b", "": "#cfcfcf" };
  var esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  var moisAn = d => d ? MOIS[+d.slice(5, 7) - 1] + " " + d.slice(0, 4) : "";
  var duree = m => m >= 60 ? Math.floor(m / 60) + " h " + String(m % 60).padStart(2, "0") : m + " min";
  var mille = n => n.toLocaleString("fr").replace(/\s/g, "\u00a0"); // espace insécable ordinaire : l'espace fine manque à certaines polices
  var pluriel = (n, m) => n + " " + m + (n > 1 ? "s" : "");
  var coul = m => COUL[m] || "#b8b8b8";
  var sansAccent = s => String(s ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  var jourFr = d => +d.slice(8, 10) + " " + MOIS[+d.slice(5, 7) - 1] + " " + d.slice(0, 4);
  var track = (n, x) => { try { if (window.InfraTrackEvent) window.InfraTrackEvent(n, x || {}); } catch (_e) { /* télémétrie seulement */ } };

  // ---------- Voix : un artiste = un nom, featurings compris (18/12, INFRA : « Freeze Corleone… vérifie bien ») ----------
  // Les noms connus sont ceux écrits seuls dans un champ « artiste ». Une voix compte pour chaque nom connu trouvé
  // dans son champ artiste ou dans le « feat. » de son titre. L'orthographe la plus fréquente sert d'affichage (Jul, pas JuL).
  function artistesDesVoix(credits) {
    var seuls = {}, toutes = [];
    Object.values(credits.albums || {}).forEach(al => Object.values(al).forEach(e => (e.vx || []).forEach(v => {
      toutes.push(v);
      var a = (v[1] || "").trim();
      if (a && !/,|&| feat\.?| ft\.?| x /i.test(a)) { var k = sansAccent(a); seuls[k] = seuls[k] || {}; seuls[k][a] = (seuls[k][a] || 0) + 1; }
    })));
    var noms = Object.keys(seuls).map(k => ({ k, nom: Object.entries(seuls[k]).sort((x, y) => y[1] - x[1])[0][0],
      re: new RegExp("(^|[^a-z0-9])" + k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "($|[^a-z0-9])") }));
    return function (v) {
      var champ = sansAccent(v[1] || ""), feat = (/\((?:feat|ft)\.?([^)]*)\)/i.exec(v[0] || "") || [])[1];
      var dans = champ + (feat ? " , " + sansAccent(feat) : ""), r = noms.filter(n => n.re.test(dans)).map(n => n.nom);
      if (!r.length && v[1]) r.push(v[1].trim());
      return r;
    };
  }

  // ---------- Les données (même calcul que DOCS/maquettes/credits/preparer2.js, fait ici dans le navigateur) ----------
  function preparer(data, root) {
    var C = data.credits, T = data.tracks, S = data.samples, PL = C.plugins || [];
    var sAlb = {}; (S.albums || []).forEach(a => sAlb[a.title.toLowerCase()] = a);
    var nomPl = id => PL[id] ? PL[id][0] : null, qui = artistesDesVoix(C);
    var G = { heures: Array(24).fill(0), jours: {}, instances: 0, master: {}, usage: {}, instruments: {}, versions: {} };
    var quand = d => { if (!d) return; var p = d.split(" "); G.jours[p[0]] = (G.jours[p[0]] || 0) + 1; if (p[1]) G.heures[+p[1].slice(0, 2)]++; };
    var albums = (T.albums || []).map(a => {
      var sa = sAlb[a.title.toLowerCase()];
      var titres = a.tracks.map((t, i) => {
        var c = (C.albums[a.slug] || {})[String(i + 1)];
        var st = sa && sa.tracks.find(x => x.title.toLowerCase() === t.title.toLowerCase());
        var smp = st ? st.items.map(x => ({ t: x.t, a: x.a || "", an: x.an || "" })) : [];
        var r = { n: i + 1, titre: t.title, duree: t.duration, sec: t.seconds || 0, samples: smp, src: t.src };
        if (!c) return r;
        var voix = (c.vx || []).map(v => { var aa = qui(v); return { t: v[0], a: aa[0] || "", aa }; });
        if (!c.p) return Object.assign(r, { voix });
        quand(c.h || c.s); if (c.he && c.he !== c.h) quand(c.he);
        if (c.v) G.versions[c.v] = (G.versions[c.v] || 0) + 1;
        var m = (c.m || []).map(nomPl).filter(Boolean);
        if (m.length) { var k = m.join(" → "); G.master[k] = (G.master[k] || 0) + 1; }
        var vu = {}, inst = m.length;
        var pistes = (c.p || []).map(p => { inst += p[1].length; p[1].forEach(id => vu[id] = 1); return [p[0], p[1].map(nomPl).filter(Boolean)]; }).filter(p => p[1].length);
        (c.m || []).forEach(id => vu[id] = 1); G.instances += inst;
        Object.keys(vu).forEach(id => { if (PL[id]) G.usage[id] = (G.usage[id] || 0) + 1; });
        (c.in || []).forEach(x => { var n = x[0] + (x[1] ? " · " + x[1] : ""); G.instruments[n] = (G.instruments[n] || 0) + 1; });
        return Object.assign(r, { bpm: c.b || null, debut: c.h || c.s, fin: c.he || c.e || null, version: c.v || "", k: c.k || null,
          master: m, pistes, nbPlugins: Object.keys(vu).length, instances: inst,
          instruments: (c.in || []).map(x => x[0] + (x[1] ? " · " + x[1] : "")),
          sons: (c.sp || []).map(x => x[1] ? x[0] + " — " + x[1] : x[0]), voix });
      });
      var d = titres.map(t => t.debut).filter(Boolean).sort(), f = titres.map(t => t.fin || t.debut).filter(Boolean).sort();
      return { slug: a.slug, titre: a.title, annee: a.year, pochette: a.cover ? root + a.cover : "", titres,
        minutes: Math.round(titres.reduce((s, t) => s + t.sec, 0) / 60), debut: d[0] || null, fin: f.pop() || null };
    });
    var tri = o => Object.entries(o).sort((a, b) => b[1] - a[1]);
    return { lieu: C.lieu || "Marseille", morceaux: albums.reduce((s, a) => s + a.titres.length, 0),
      heures: G.heures, jours: G.jours, instances: G.instances, versions: tri(G.versions), masters: tri(G.master).slice(0, 5),
      plugins: Object.keys(G.usage).sort((a, b) => G.usage[b] - G.usage[a]).map(id => ({ nom: PL[id][0], marque: PL[id][2], famille: PL[id][3], morceaux: G.usage[id] })),
      instruments: tri(G.instruments), albums };
  }

  function statistiques(D) {
    var T = []; D.albums.forEach((a, ai) => a.titres.forEach(t => T.push(Object.assign({ album: a.titre, ai }, t))));
    var C = T.filter(t => t.bpm !== undefined);
    var J = a => Math.round((Date.parse(a.fin.slice(0, 10)) - Date.parse(a.debut.slice(0, 10))) / 864e5) + 1;
    var al = D.albums.map((a, i) => Object.assign({ i }, a)).filter(a => a.debut).sort((a, b) => J(a) - J(b));
    var samples = T.flatMap(t => t.samples.map(s => Object.assign({ titre: t.titre, album: t.album, ai: t.ai }, s)));
    var dates = samples.filter(s => +s.an).sort((a, b) => a.an - b.an);
    var vx = {}, nVoix = 0;
    T.forEach(t => { if (t.voix && t.voix.length) nVoix++; (t.voix || []).forEach(v => v.aa.forEach(a => (vx[a] = vx[a] || []).push(v))); });
    var H = D.heures, tot = H.reduce((a, b) => a + b, 0), nuit = H.filter((v, h) => h >= 22 || h < 5).reduce((a, b) => a + b, 0);
    var bp = C.filter(t => t.bpm).sort((a, b) => a.bpm - b.bpm);
    var debuts = al.map(a => a.debut.slice(0, 10)).sort(), fins = al.map(a => a.fin.slice(0, 10)).sort();
    var unJour = C.filter(t => t.debut && t.fin && t.debut.slice(0, 10) === t.fin.slice(0, 10));
    return { T, C, J, samples, joursStudio: Object.keys(D.jours).length,
      anneeMin: debuts[0].slice(0, 4), anneeMax: fins[fins.length - 1].slice(0, 4), premier: moisAn(debuts[0]), dernier: moisAn(fins[fins.length - 1]),
      vieux: dates[0], recent: dates[dates.length - 1], artistesSamples: new Set(samples.map(s => s.a).filter(Boolean)).size,
      voixArtistes: Object.entries(vx).map(([a, l]) => [a, l.length]).sort((a, b) => b[1] - a[1]), nVoix,
      pcNuit: Math.round(nuit / tot * 100), heureReine: H.indexOf(Math.max(...H)),
      vite: { j: J(al[0]), a: al[0] }, long: { j: J(al[al.length - 1]), a: al[al.length - 1] }, unJourN: unJour.length,
      bpmMin: bp[0], bpmMax: bp[bp.length - 1], record: C.filter(t => t.instances).sort((a, b) => b.instances - a.instances)[0] };
  }

  // ---------- La page ----------
  var CACHE = null;
  // Les samples du site (samples.json par samples.js) : quel sample a un son, et son rang dans le morceau.
  var SMP = { idx: {}, pret: null, data: null };
  var memeNom = (x, y) => String(x || "").normalize("NFC").trim().toLocaleUpperCase("fr") === String(y || "").normalize("NFC").trim().toLocaleUpperCase("fr");
  // Crédit des pochettes (maquette « pochettes », 20/12/2026) : data/pochettes.json, chargé à la demande.
  var POCH = { pret: null, data: null };
  function chargerPochettes(root) {
    if (POCH.pret) return POCH.pret;
    POCH.pret = fetch(root + "data/pochettes.json?v=" + (window.INFRA_BUILD_TAG || "")).then(r => r.ok ? r.json() : null)
      .then(d => { POCH.data = d && d.albums ? d : null; return POCH.data; }).catch(() => { POCH.pret = null; return null; });
    return POCH.pret;
  }
  function chargerSamples(root) {
    if (SMP.pret) return SMP.pret;
    var js = () => window.InfraSamples ? Promise.resolve(window.InfraSamples) : new Promise((ok, ko) => {
      var deja = document.querySelector('script[src*="assets/js/samples.js"]'), sc = deja || document.createElement("script");
      sc.addEventListener("load", () => window.InfraSamples ? ok(window.InfraSamples) : ko(new Error("samples")));
      sc.addEventListener("error", ko);
      if (!deja) { sc.src = root + "assets/js/samples.js?v=" + (window.INFRA_BUILD_TAG || ""); sc.async = true; document.head.appendChild(sc); }
    });
    SMP.pret = js().then(api => api.load()).then(d => { SMP.data = d; return d; }).catch(() => { SMP.pret = null; return null; });
    return SMP.pret;
  }
  // "s|ai|j|titre" : a un son (le fichier entier ou un extrait) ? Rang retenu pour ouvrir le lecteur dessus.
  function aSampleDe(D) {
    return c => {
      if (!SMP.data || !c || !c.startsWith("s|")) return false;
      if (c in SMP.idx) return SMP.idx[c] >= 0;
      var p = c.split("|"), a = D.albums[+p[1]], t = a && a.titres[+p[2]], titre = p.slice(3).join("|"), r = -1;
      var al = t && SMP.data.albums.find(x => memeNom(x.title, a.titre));
      if (al) { var it = al.items.filter(i => memeNom(i.track, t.titre)); r = it.findIndex(i => memeNom(i.t, titre) && (i.e || (i.x && i.x.length))); }
      SMP.idx[c] = r;
      return r >= 0;
    };
  }
  function render(el, data, root) {
    // Calculs gardés : revenir sur l'onglet ne refait pas tout (glissement entre sections plus fluide).
    if (!CACHE || CACHE.data !== data || CACHE.root !== root) { var D0 = preparer(data, root); CACHE = { data, root, D: D0, S: statistiques(D0) }; }
    var D = CACHE.D, S = CACHE.S, marqueDe = {}, aSample = aSampleDe(D);
    // Les samples se chargent pendant qu'on lit la page ; une fiche ouverte avant se refait avec ses ▶.
    if (!POCH.data) chargerPochettes(root).then(d => { if (d && document.body.classList.contains("cn-ouvert") && PILE.length) rendre(); });
    if (!SMP.data) chargerSamples(root).then(d => { if (d && document.body.classList.contains("cn-ouvert") && PILE.length) rendre(); });
    D.plugins.forEach(p => marqueDe[p.nom] = p.marque);
    var STUDIO = "Chez INFRA";

    var CR = [
      ["Production · Arrangement", "INFRA", D.albums.length + " albums, " + D.morceaux + " morceaux", "albums"],
      ["Ingénieur du son", "INFRA", "le mixage de chaque morceau", "albums"],
      ["Mastering", "INFRA", "la même suite d'effets sur " + D.masters[0][1] + " morceaux", "chaine"],
      ["Studio", STUDIO, "à " + D.lieu + ", " + S.joursStudio + " jours de studio", "studio"],
      ["Années", S.anneeMin + " – " + S.anneeMax, "de " + S.premier + " à " + S.dernier, "annees"],
      ["Samples", S.samples.length + " samples", S.artistesSamples + " artistes, de " + S.vieux.an + " à " + S.recent.an, "samples"],
      ["Voix", S.voixArtistes.length + " artistes", S.nVoix + " morceaux avec une voix a cappella", "voix"],
      ["Matériel", "Mac M1 Max", "Ableton Live 11 · casque Beyerdynamic · test en Golf 4 GTI", "materiel"]
    ];
    // 24/12/2026 : chaque fait dit d'abord de quoi il parle, comme les crédits au-dessus (« 5 jours, le plus rapide » ne se comprenait pas).
    var FA = [
      ["Le travail de nuit", S.pcNuit + " %", "des sessions commencent ou finissent entre 22 h et 5 h", "nuit"],
      ["L'album fait le plus vite", S.vite.j + " jours", "pour <b>" + esc(S.vite.a.titre) + "</b>, de la première à la dernière session", "album:" + S.vite.a.i],
      ["L'album le plus long à faire", S.long.j + " jours", "pour <b>" + esc(S.long.a.titre) + "</b>, de la première à la dernière session", "album:" + S.long.a.i],
      ["Faits en un jour", S.unJourN + " morceaux", "commencés et finis le même jour", "unjour"],
      ["La voix qui revient le plus", esc(S.voixArtistes[0][0]), "on l'entend " + S.voixArtistes[0][1] + " fois", "artiste:" + S.voixArtistes[0][0]],
      ["Le sample le plus ancien", S.vieux.an, "un disque de <b>" + esc(S.vieux.a) + "</b>", "sample:" + S.vieux.t + "|" + (S.vieux.a || "")],
      ["La vitesse des morceaux", Math.round(S.bpmMin.bpm) + " à " + Math.round(S.bpmMax.bpm) + " bpm", "du plus lent au plus rapide, en battements par minute", "tempo:" + Math.round(S.bpmMax.bpm)],
      ["Les effets et les instruments", mille(D.instances) + " plugins", "posés en tout, dont " + S.record.instances + " sur <b>" + esc(S.record.titre) + "</b>, le record", "materiel"]
    ];
    el.innerHTML = '<div class="cnp"><h1 class="cn-h1">Crédits</h1>' + (window.InfraQui ? '<div class="qui">' + window.InfraQui() + "</div>" : "") +
      '<h2 class="cn-h2">Qui a fait quoi.</h2><p class="cn-aide">Touche une case pour voir le détail.</p><div class="bloc4">' + CR.map(([l, v, s, t]) => '<button type="button" class="c" data-t="' + t + '"><span class="l">' + l + '</span><span class="v">' + (/INFRA$/.test(v) ? esc(v).replace("INFRA", MOI) : esc(v)) + '</span><span class="s">' + esc(s) + "</span></button>").join("") + "</div>" +
      '<h2 class="cn-h2">Le travail en chiffres.</h2><div class="bloc4">' + FA.map(([l, v, s, t]) => '<button type="button" class="c fa" data-t="' + esc(t) + '"><span class="l">' + l + '</span><span class="v">' + v + '</span><span class="s">' + s + "</span></button>").join("") + "</div>" +
      '<h2 class="cn-h2">Se promener dans les crédits.</h2><div class="bas">' + [["pochettes", "Les pochettes", "D'où vient l'image de chaque album."], ["hasard", "Au hasard", "Un sample, un artiste ou un morceau, au hasard."], ["jeu", "Le chemin", "Un jeu : aller d'un nom à un autre en touchant les mots."]]
        .map(([k, t, s]) => '<button type="button" data-cn="' + k + '"><b>' + t + "</b><span>" + s + "</span></button>").join("") + "</div></div>";

    // Le tiroir : un seul pour la page, posé sur <body>.
    var voile = document.getElementById("cn-voile"), fiche = document.getElementById("cn-fiche");
    if (!fiche) {
      document.body.insertAdjacentHTML("beforeend", '<div class="cn-voile" id="cn-voile"></div><aside class="cnf" id="cn-fiche" aria-label="Crédits"></aside>');
      voile = document.getElementById("cn-voile"); fiche = document.getElementById("cn-fiche");
    }

    // ---------- Navigation au clic (13) ----------
    var NAV = (() => {
      var TR = [], SMP = {}, ART = {}, PLG = {}, INS = {}, SON = {}, JOUR = {}, AN = {};
      var add = (m, k, v) => (m[k] = m[k] || []).push(v);
      D.albums.forEach((a, ai) => a.titres.forEach((t, j) => {
        var tr = Object.assign({ ai, j, album: a.titre, cle: "morceau:" + ai + ":" + j }, t); TR.push(tr);
        t.samples.forEach(s => {
          var sk = s.t + "|" + (s.a || "");
          if (!SMP[sk]) { SMP[sk] = { t: s.t, a: s.a, an: s.an, k: "sample:" + sk, uses: [] }; if (+s.an) add(AN, s.an, SMP[sk]); }
          SMP[sk].uses.push(tr);
          if (s.a) { ART[s.a] = ART[s.a] || { s: new Set(), v: [] }; ART[s.a].s.add(sk); }
        });
        (t.voix || []).forEach(v => v.aa.forEach(a => { ART[a] = ART[a] || { s: new Set(), v: [] }; ART[a].v.push({ v, tr }); }));
        var cpt = {}; (t.pistes || []).forEach(p => p[1].forEach(n => cpt[n] = (cpt[n] || 0) + 1)); (t.master || []).forEach(n => cpt[n] = (cpt[n] || 0) + 1);
        Object.entries(cpt).forEach(([n, c]) => add(PLG, n, { tr, c }));
        (t.instruments || []).forEach(n => add(INS, n, tr));
        (t.sons || []).forEach(n => add(SON, n, tr));
        if (t.debut) add(JOUR, t.debut.slice(0, 10), { tr, r: "commencé" });
        if (t.fin && (!t.debut || t.fin.slice(0, 10) !== t.debut.slice(0, 10))) add(JOUR, t.fin.slice(0, 10), { tr, r: "dernière session" });
      }));
      // Index gardés (fluidité 19/12/2026) : les banques d'un même éditeur et les morceaux avec tempo, calculés une fois.
      var SONLAB = {}; Object.keys(SON).forEach(n => add(SONLAB, n.split(" — ")[0], n));
      return { TR, SMP, ART, PLG, INS, SON, SONLAB, JOUR, AN, BPM: TR.filter(x => x.bpm), infoPlg: Object.fromEntries(D.plugins.map(p => [p.nom, p])) };
    })();

    var L = (k, txt) => '<button type="button" class="ln" data-k="' + esc(k) + '">' + txt + "</button>";
    var nM = n => n + (n > 1 ? " morceaux" : " morceau");
    var jourL = d => L("jour:" + d.slice(0, 10), jourFr(d.slice(0, 10)));
    var bpmK = b => "tempo:" + Math.round(b);
    var ligneM = (tr, d) => ["<b>" + esc(tr.titre) + "</b><small>" + esc(tr.album) + "</small>", d || "", tr.titre + " " + tr.album + " " + (d || ""), tr.cle];
    var rebond = (txt, k) => k ? ["<b>" + txt + "</b>", "", txt, k] : null;
    var pres = (arr, n) => arr.filter(Boolean).slice(0, n || 4);
    // Le plus proche (le premier de la liste à égalité, comme l'ancien tri stable) : un passage, sans trier.
    var proche = (liste, cle, val, sauf) => { var m, d = Infinity; for (var x of liste) { if (x === sauf) continue; var e = Math.abs(cle(x) - val); if (e < d) { d = e; m = x; } } return m; };
    var bouton = (cle, txt) => '<button type="button" class="ecouter" data-ecoute="' + cle + '"><span>▶</span> ' + txt + "</button>";
    var aSon = (ai, j) => !!(D.albums[ai] && D.albums[ai].titres[j] && D.albums[ai].titres[j].src);
    // Écouter partout (INFRA, 18/12 : « toujours avoir possibilité d'écouter un son, le samplé ou le sample »).
    // Clé d'écoute : "ai:j" = le morceau d'INFRA ; "s|ai|j|titre" = le sample (ou la voix) de ce morceau.
    var smpK = (tr, t) => "s|" + tr.ai + "|" + tr.j + "|" + t;
    var sonDe = k => {
      if (!k) return "";
      var p = k.split(/:(.*)/s);
      if (p[0] === "morceau") { var q = p[1].split(":").map(Number); return aSon(q[0], q[1]) ? q[0] + ":" + q[1] : ""; }
      if (p[0] === "sample") { var sm = NAV.SMP[p[1]]; return sm && sm.uses[0] && aSample(smpK(sm.uses[0], sm.t)) ? smpK(sm.uses[0], sm.t) : ""; }
      return "";
    };
    var jouer = (son, quoi) => aSample(son) || /^\d+:\d+$/.test(son) ? '<button type="button" class="tr2p" data-ecoute="' + esc(son) + '" aria-label="' + esc(quoi || "Écouter") + '">▶</button>' : "";

    // ---------- Pochettes : une image, d'où elle vient, à qui elle est ----------
    var PO = s => POCH.data && POCH.data.albums[s];
    var trouvee = p => p && p.titre && p.confiance !== "non trouvé";
    var pochetteCourte = s => { var p = PO(s); if (!p) return ""; return trouvee(p) ? L("pochette:" + s, esc(p.titre)) + (p.credit ? " · " + esc(p.credit) : "") : L("pochette:" + s, "source à retrouver"); };
    var VUES = {
      pochette(s) {
        var i = D.albums.findIndex(a => a.slug === s), a = D.albums[i], p = PO(s) || {}, ok = trouvee(p);
        var memes = ok && p.groupe ? D.albums.map((x, k) => [x, k]).filter(([x]) => x.slug !== s && (PO(x.slug) || {}).groupe === p.groupe) : [];
        return {
          label: "Pochette",
          html: '<div class="fh"><img src="' + esc(a ? a.pochette : "") + '" alt=""><div><p class="tp">Pochette de ' + (a ? L("album:" + i, esc(a.titre)) : "") + '</p><h3>' + (ok ? esc(p.titre) : "Source à retrouver") + "</h3></div></div>" +
            '<dl class="fc">' + [["Auteur", ok ? esc(p.credit) : ""], ["Date", ok ? esc(p.annee || "") : ""], ["Droits", ok ? esc(p.licence || "") : ""],
              ["D'où", p.source ? '<a class="ln" href="' + esc(p.source) + '" target="_blank" rel="noopener">' + esc(p.site || "la page d'origine") + "</a>" : "pas encore retrouvée"],
              ["Sûr ?", p.confiance === "sûr" ? "oui, même image" : p.confiance === "probable" ? "probable, à confirmer" : "non"]]
              .filter(r => r[1]).map(r => "<div><dt>" + r[0] + "</dt><dd>" + r[1] + "</dd></div>").join("") + "</dl>" + (p.note ? '<p class="tp">' + esc(p.note) + "</p>" : ""),
          rebonds: pres(memes.slice(0, 3).map(([x]) => rebond("Aussi " + esc(p.groupe) + " : " + esc(PO(x.slug).titre) + ", " + esc(x.titre), "pochette:" + x.slug))
            .concat([rebond("Toutes les pochettes", "liste:pochettes")]))
        };
      },
      album(i) {
        var a = D.albums[+i], T = NAV.TR.filter(t => t.ai === +i), smp = T.reduce((s, t) => s + t.samples.length, 0);
        var ord = D.albums.map((x, k) => [x, k]).filter(([x]) => x.debut).sort((x, y) => x[0].debut.localeCompare(y[0].debut)), p = ord.findIndex(([, k]) => k === +i);
        var vite = T.filter(t => t.bpm).sort((x, y) => y.bpm - x.bpm)[0];
        return {
          label: a.titre,
          html: '<div class="fh"><img src="' + esc(a.pochette) + '" alt=""><div><h3>' + esc(a.titre) + "</h3><p>" + [L("annee-album:" + a.annee, a.annee), pluriel(T.length, "titre"), duree(a.minutes)].join(" · ") + "</p></div></div>" +
            (T.some(t => aSon(t.ai, t.j)) ? bouton("album:" + i, "Écouter l'album") : "") +
            '<dl class="fc">' + [["Production · Arrangement", MOI], ["Ingénieur du son", MOI], ["Mastering", L("liste:chaine", MOI)], ["Studio", L("liste:studio", esc(STUDIO + ", " + D.lieu))],
              ["En studio", a.debut ? "du " + jourL(a.debut) + " au " + jourL(a.fin || a.debut) : ""], ["Samples", smp ? pluriel(smp, "sample") : "aucun"], ["Pochette", pochetteCourte(a.slug)]]
              .filter(r => r[1]).map(r => "<div><dt>" + r[0] + "</dt><dd>" + r[1] + "</dd></div>").join("") + "</dl><h4 class='h4'>Les titres</h4>",
          rows: T.map(t => ["<b>" + t.n + ". " + esc(t.titre) + "</b>", [t.bpm ? Math.round(t.bpm) + " bpm" : "", t.duree].filter(Boolean).join(" · "), t.titre, t.cle]),
          rebonds: pres([p > 0 && rebond("L'album d'avant : " + esc(ord[p - 1][0].titre), "album:" + ord[p - 1][1]),
            p >= 0 && p < ord.length - 1 && rebond("L'album d'après : " + esc(ord[p + 1][0].titre), "album:" + ord[p + 1][1]),
            vite && rebond("Le plus rapide de l'album : " + esc(vite.titre) + ", " + Math.round(vite.bpm) + " bpm", vite.cle)])
        };
      },
      morceau(cle) {
        var [ai, j] = cle.split(":").map(Number), t = NAV.TR.find(x => x.ai === ai && x.j === j), sec = [];
        var lj = son => aSample(son) ? '<p class="lj">' + jouer(son, "Écouter le sample") : "<p>";
        if (t.samples.length) sec.push(["Samples", t.samples.map(s => { var sk = s.t + "|" + (s.a || ""); return lj(smpK(t, s.t)) + L("sample:" + sk, "« " + esc(s.t) + " »") + " · " + (s.a ? L("artiste:" + s.a, esc(s.a)) : "") + (+s.an ? " · " + L("annee:" + s.an, s.an) : "") + "</p>"; }).join("")]);
        if (t.voix && t.voix.length) sec.push(["Voix", t.voix.map(v => lj(smpK(t, v.t)) + "« " + esc(v.t) + " »" + v.aa.filter(a => NAV.ART[a]).map(a => " · " + L("artiste:" + a, esc(a))).join("") + "</p>").join("")]);
        var ses = [t.debut && "Commencé le " + jourL(t.debut) + (t.debut.length > 10 ? " à " + t.debut.slice(11, 13) + " h" : ""), t.fin && t.fin !== t.debut && "Dernière session le " + jourL(t.fin),
          t.bpm && "Tempo : " + L(bpmK(t.bpm), Math.round(t.bpm) + " bpm"), t.k && "Pistes : " + [t.k[0] && t.k[0] + " audio", t.k[1] && t.k[1] + " MIDI", t.k[2] && pluriel(t.k[2], "retour")].filter(Boolean).join(", "),
          t.version && "Ableton Live " + esc(t.version)].filter(Boolean);
        if (ses.length) sec.push(["Session", ses.map(x => "<p>" + x + "</p>").join("")]);
        if (t.master && t.master.length) sec.push(["Master, dans l'ordre", '<ol class="etapes">' + t.master.map(n => '<li style="--c:' + coul(marqueDe[n]) + '">' + L("plugin:" + n, esc(n)) + "</li>").join("") + "</ol>"]);
        if (t.instruments && t.instruments.length) sec.push(["Instruments", "<p>" + t.instruments.map(n => L("instrument:" + n, esc(n.split(" · ")[0]))).join(" · ") + "</p>"]);
        if (t.pistes && t.pistes.length) sec.push(["Pistes et plugins", t.pistes.map(p => '<p><b class="pn">' + esc(p[0]) + "</b> " + p[1].map(n => L("plugin:" + n, esc(n))).join(" · ") + "</p>").join("")]);
        if (t.sons && t.sons.length) sec.push(["Banques de sons", "<p>" + t.sons.map(n => L("son:" + n, esc(n))).join(" · ") + "</p>"]);
        var memeT = t.bpm && proche(NAV.BPM, x => x.bpm, t.bpm, t);
        var memeJ = t.debut && (NAV.JOUR[t.debut.slice(0, 10)] || []).map(x => x.tr).find(x => x !== t);
        var arts = t.samples.map(s => s.a).concat((t.voix || []).flatMap(v => v.aa)).filter(Boolean), memeA = null;
        for (var a of arts) { var o = NAV.ART[a].v.map(x => x.tr).concat([...NAV.ART[a].s].flatMap(sk => NAV.SMP[sk].uses)).find(x => x !== t); if (o) { memeA = [a, o]; break; } }
        var suiv = NAV.TR.find(x => x.ai === t.ai && x.j === t.j + 1);
        return {
          label: t.titre,
          html: '<h3 class="ti">' + esc(t.titre) + '</h3><p class="tp">' + L("album:" + t.ai, esc(t.album)) + " · titre " + t.n + " · " + esc(t.duree) + "</p>" +
            (aSon(ai, j) ? bouton(ai + ":" + j, "Écouter") : "") +
            sec.map(([h, c]) => '<h4 class="h4">' + h + '</h4><div class="bl">' + c + "</div>").join(""),
          rebonds: pres([memeT && rebond("Même tempo : " + esc(memeT.titre) + ", " + Math.round(memeT.bpm) + " bpm", memeT.cle),
            memeJ && rebond("Le même jour en studio : " + esc(memeJ.titre), memeJ.cle),
            memeA && rebond("Aussi avec " + esc(memeA[0]) + " : " + esc(memeA[1].titre), memeA[1].cle),
            suiv && rebond("Juste après sur l'album : " + esc(suiv.titre), suiv.cle)])
        };
      },
      sample(sk) {
        var s = NAV.SMP[sk], memeA = s.a && [...NAV.ART[s.a].s].filter(x => x !== sk).map(x => NAV.SMP[x])[0];
        var memeAn = +s.an && NAV.AN[s.an].find(x => x !== s), autres = Object.keys(NAV.AN).map(Number), proAn = +s.an && autres.filter(y => y !== +s.an).sort((a, b) => Math.abs(a - s.an) - Math.abs(b - s.an))[0];
        return {
          label: "« " + s.t + " »",
          html: '<p class="tp">Sample</p><h3 class="ti">« ' + esc(s.t) + ' »</h3><p class="tp big">' + (s.a ? L("artiste:" + s.a, esc(s.a)) : "Artiste inconnu") + (+s.an ? " · " + L("annee:" + s.an, s.an) : "") + "</p>" +
            (s.uses[0] && aSample(smpK(s.uses[0], s.t)) ? bouton(smpK(s.uses[0], s.t), "Écouter le sample") : "") + "<h4 class='h4'>Chez INFRA</h4>",
          rows: s.uses.map(tr => ligneM(tr)),
          rebonds: pres([memeA && rebond("Du même artiste : « " + esc(memeA.t) + " »", memeA.k), memeAn && rebond("Aussi de " + s.an + " : « " + esc(memeAn.t) + " », " + esc(memeAn.a || ""), memeAn.k),
            proAn && rebond("L'année la plus proche : " + proAn, "annee:" + proAn)])
        };
      },
      artiste(a) {
        var A = NAV.ART[a], Sa = [...A.s].map(sk => NAV.SMP[sk]);
        // Les voix a cappella d'origine ne sont pas sur le site : ▶ joue alors le morceau d'INFRA.
        var ou = (k, tr) => aSample(k) ? k : (tr && aSon(tr.ai, tr.j) ? tr.ai + ":" + tr.j : "-");
        var rows = Sa.flatMap(s => s.uses.map(tr => ["<b>« " + esc(s.t) + " »</b><small>sample" + (+s.an ? ", " + s.an : "") + "</small>", "dans " + esc(tr.titre), s.t + " " + tr.titre, s.k, ou(smpK(tr, s.t))]))
          .concat(A.v.map(({ v, tr }) => ["<b>« " + esc(v.t) + " »</b><small>voix</small>", "dans " + esc(tr.titre), v.t + " " + tr.titre + " voix", tr.cle, ou(smpK(tr, v.t), tr)]));
        var voisins = {};
        Sa.flatMap(s => s.uses).concat(A.v.map(x => x.tr)).forEach(tr => tr.samples.map(s => s.a).concat((tr.voix || []).flatMap(v => v.aa)).forEach(b => { if (b && b !== a) voisins[b] = (voisins[b] || 0) + 1; }));
        return {
          label: a,
          html: '<p class="tp">Artiste</p><h3 class="ti">' + esc(a) + '</h3><p class="tp">' + [Sa.length && pluriel(Sa.length, "sample"), A.v.length && A.v.length + " voix a cappella"].filter(Boolean).join(" · ") + " chez INFRA.</p>",
          rows, aide: "Un titre, un morceau…",
          rebonds: pres(Object.entries(voisins).sort((x, y) => y[1] - x[1]).slice(0, 3).map(([b]) => rebond("Dans les mêmes morceaux : " + esc(b), "artiste:" + b)))
        };
      },
      plugin(n) {
        var P = NAV.infoPlg[n] || {}, U = (NAV.PLG[n] || []).slice().sort((x, y) => y.c - x.c), tot = U.reduce((s, x) => s + x.c, 0);
        var memeF = D.plugins.filter(p => p.famille === P.famille && p.nom !== n && p.morceaux).sort((x, y) => y.morceaux - x.morceaux).slice(0, 2);
        var memeM = D.plugins.filter(p => p.marque === P.marque && p.nom !== n && p.morceaux && !memeF.includes(p)).sort((x, y) => y.morceaux - x.morceaux)[0];
        return {
          label: n,
          html: '<p class="tp">Plugin</p><h3 class="ti">' + esc(n) + '</h3><p class="tp">' + [P.marque && esc(P.marque), P.famille && esc(P.famille)].filter(Boolean).join(" · ") + "<br>Sur " + nM(U.length) + ", posé " + tot + " fois.</p>",
          rows: U.map(x => ligneM(x.tr, x.c > 1 ? x.c + " fois" : "")), aide: "Un morceau, un album…",
          rebonds: pres(memeF.map(p => rebond("Même famille : " + esc(p.nom), "plugin:" + p.nom)).concat([memeM && rebond("Même marque : " + esc(memeM.nom), "plugin:" + memeM.nom)]))
        };
      },
      instrument(n) {
        var U = NAV.INS[n] || [], autres = D.instruments.filter(x => x[0] !== n).slice(0, 3);
        return { label: n.split(" · ")[0], html: '<p class="tp">Instrument</p><h3 class="ti">' + esc(n.split(" · ")[0]) + '</h3><p class="tp">' + esc(n.split(" · ")[1] || "") + ", sur " + nM(U.length) + ".</p>",
          rows: U.map(tr => ligneM(tr)), rebonds: pres(autres.map(([m, c]) => rebond("Autre instrument : " + esc(m.split(" · ")[0]) + ", " + nM(c), "instrument:" + m))) };
      },
      son(n) {
        var U = NAV.SON[n] || [], lab = n.split(" — ")[0], meme = (NAV.SONLAB[lab] || []).filter(x => x !== n).slice(0, 3);
        return { label: n.split(" — ")[1] || n, html: '<p class="tp">Banque de sons · ' + esc(lab) + '</p><h3 class="ti">' + esc(n.split(" — ")[1] || n) + '</h3><p class="tp">Sur ' + nM(U.length) + ".</p>",
          rows: U.map(tr => ligneM(tr)), rebonds: pres(meme.map(x => rebond("Aussi chez " + esc(lab) + " : " + esc(x.split(" — ")[1] || x), "son:" + x))) };
      },
      jour(d) {
        var U = NAV.JOUR[d] || [], js = Object.keys(D.jours).sort(), p = js.indexOf(d);
        return { label: jourFr(d), html: '<p class="tp">En studio</p><h3 class="ti">' + jourFr(d) + '</h3><p class="tp">' + nM(U.length) + " ce jour-là. " + L("mois:" + d.slice(0, 7), "Tout " + moisAn(d)) + "</p>",
          rows: U.map(x => ligneM(x.tr, x.r)),
          rebonds: pres([p > 0 && rebond("Le jour de studio d'avant : " + jourFr(js[p - 1]), "jour:" + js[p - 1]), p >= 0 && p < js.length - 1 && rebond("Le jour d'après : " + jourFr(js[p + 1]), "jour:" + js[p + 1])]) };
      },
      mois(m) {
        var js = Object.keys(NAV.JOUR).filter(d => d.startsWith(m)).sort(), ms = [...new Set(Object.keys(NAV.JOUR).map(d => d.slice(0, 7)))].sort(), p = ms.indexOf(m);
        return { label: moisAn(m + "-01"), html: '<p class="tp">En studio</p><h3 class="ti">' + moisAn(m + "-01") + '</h3><p class="tp">' + pluriel(js.length, "jour") + " de studio.</p>",
          rows: js.map(d => ["<b>" + jourFr(d) + "</b>", nM(NAV.JOUR[d].length), jourFr(d), "jour:" + d]),
          rebonds: pres([p > 0 && rebond("Le mois d'avant : " + moisAn(ms[p - 1] + "-01"), "mois:" + ms[p - 1]), p < ms.length - 1 && rebond("Le mois d'après : " + moisAn(ms[p + 1] + "-01"), "mois:" + ms[p + 1])]) };
      },
      tempo(b) {
        b = +b; var U = NAV.TR.filter(t => t.bpm && Math.abs(t.bpm - b) <= 2).sort((x, y) => Math.abs(x.bpm - b) - Math.abs(y.bpm - b));
        var tous = [...new Set(NAV.TR.filter(t => t.bpm).map(t => Math.round(t.bpm)))].sort((x, y) => x - y), plus = tous.find(x => x > b + 2), moins = tous.filter(x => x < b - 2).pop();
        return { label: b + " bpm", html: '<p class="tp">Tempo</p><h3 class="ti">' + b + ' bpm</h3><p class="tp">' + nM(U.length) + " entre " + (b - 2) + " et " + (b + 2) + ".</p>",
          rows: U.map(t => ligneM(t, Math.round(t.bpm) + " bpm")),
          rebonds: pres([moins && rebond("Plus lent : " + moins + " bpm", "tempo:" + moins), plus && rebond("Plus rapide : " + plus + " bpm", "tempo:" + plus)]) };
      },
      annee(y) {
        var Sy = NAV.AN[y] || [], ys = Object.keys(NAV.AN).sort(), p = ys.indexOf(String(y));
        return { label: String(y), html: '<p class="tp">Samples de</p><h3 class="ti">' + y + '</h3><p class="tp">' + pluriel(Sy.length, "sample") + " sorti" + (Sy.length > 1 ? "s" : "") + " en " + y + ".</p>",
          rows: Sy.map(s => ["<b>« " + esc(s.t) + " »</b><small>" + esc(s.a || "") + "</small>", "dans " + esc(s.uses[0].titre), s.t + " " + s.a, s.k]),
          rebonds: pres([p > 0 && rebond("L'année d'avant : " + ys[p - 1], "annee:" + ys[p - 1]), p < ys.length - 1 && rebond("L'année d'après : " + ys[p + 1], "annee:" + ys[p + 1])]) };
      },
      "annee-album"(y) {
        var A = D.albums.map((a, i) => [a, i]).filter(([a]) => String(a.annee) === String(y));
        return { label: String(y), html: '<p class="tp">Albums de</p><h3 class="ti">' + y + '</h3><p class="tp">' + pluriel(A.length, "album") + ".</p>",
          rows: A.map(([a, i]) => ["<b>" + esc(a.titre) + "</b>", pluriel(a.titres.length, "titre"), a.titre, "album:" + i]), rebonds: [] };
      },
      liste(n) {
        if (n === "pochettes") { var P = D.albums.map(a => [a, 0, PO(a.slug) || {}]), nOk = P.filter(x => trouvee(x[2])).length;
          return { label: "Pochettes", html: '<h3 class="ti">Les pochettes.</h3><p class="tp">' + D.albums.length + " albums, " + nOk + " images retrouvées. Touche une pochette pour voir d'où elle vient.</p>",
            rows: P.map(([a, , p]) => ["<b>" + esc(a.titre) + "</b><small>" + (trouvee(p) ? esc(p.titre) + " · " + esc(p.credit || "") : "source à retrouver") + "</small>", trouvee(p) ? esc(p.annee || "") : "", [a.titre, p.titre, p.credit, p.groupe].join(" "), "pochette:" + a.slug]),
            aide: "NASA, Hubble, un album…" }; }
        if (n === "albums") return { label: "Albums", html: '<h3 class="ti">Les albums.</h3><p class="tp">' + D.albums.length + " albums, " + D.morceaux + " morceaux.</p>",
          rows: D.albums.map((a, i) => ["<b>" + esc(a.titre) + "</b><small>" + pluriel(a.titres.length, "titre") + "</small>", a.debut ? moisAn(a.debut) : String(a.annee), a.titre + " " + a.annee, "album:" + i]), aide: "Un album, une année…" };
        if (n === "annees") return { label: "Années", html: '<h3 class="ti">Les années.</h3><p class="tp">Du premier jour en studio, ' + S.premier + ", au dernier, " + S.dernier + ".</p>",
          rows: D.albums.map((a, i) => [a, i]).filter(([a]) => a.debut).sort((x, y) => x[0].debut.localeCompare(y[0].debut)).map(([a, i]) => ["<b>" + esc(a.titre) + "</b><small>" + moisAn(a.debut) + " – " + moisAn(a.fin) + "</small>", pluriel(S.J(a), "jour"), a.titre + " " + moisAn(a.debut), "album:" + i]), aide: "2025, juin, un album…" };
        if (n === "studio") { var ms = [...new Set(Object.keys(NAV.JOUR).map(d => d.slice(0, 7)))].sort();
          return { label: STUDIO, html: '<h3 class="ti">' + STUDIO + ".</h3><p class=\"tp\">À " + esc(D.lieu) + ", " + S.joursStudio + " jours de studio. Touche un mois.</p>",
            rows: ms.map(m => ["<b>" + moisAn(m + "-01") + "</b>", pluriel(Object.keys(NAV.JOUR).filter(d => d.startsWith(m)).length, "jour"), moisAn(m + "-01"), "mois:" + m]), aide: "Un mois, une année…" }; }
        if (n === "chaine") { var f = D.masters[0][0].split(" → ");
          return { label: "Mastering", html: '<h3 class="ti">La chaîne de mastering.</h3><p class="tp">La même sur ' + D.masters[0][1] + ' morceaux, dans cet ordre :</p><ol class="etapes">' + f.map(x => '<li style="--c:' + coul(marqueDe[x]) + '">' + L("plugin:" + x, esc(x)) + "</li>").join("") + "</ol><h4 class='h4'>Les morceaux qui ont une autre chaîne</h4>",
            rows: S.C.filter(t => t.master && t.master.join(" → ") !== D.masters[0][0]).map(t => ligneM(NAV.TR.find(x => x.ai === t.ai && x.titre === t.titre), pluriel(t.master.length, "plugin"))), aide: "Un morceau, un album…" }; }
        if (n === "samples") return { label: "Samples", html: '<h3 class="ti">Les samples.</h3><p class="tp">' + S.samples.length + " samples, " + S.artistesSamples + " artistes, de " + S.vieux.an + " à " + S.recent.an + ".</p>",
          rows: Object.values(NAV.SMP).map(s => ["<b>« " + esc(s.t) + " »</b><small>" + esc([s.a, s.an].filter(Boolean).join(" · ")) + "</small>", "dans " + esc(s.uses[0].titre), [s.t, s.a, s.an, s.uses[0].titre].join(" "), s.k]), aide: "Un artiste, un titre, une année…" };
        if (n === "voix") return { label: "Voix", html: '<h3 class="ti">Les voix.</h3><p class="tp">' + S.nVoix + " morceaux avec une voix a cappella, " + S.voixArtistes.length + " artistes.</p>",
          rows: S.voixArtistes.map(([a, c]) => ["<b>" + esc(a) + "</b>", c + " voix", a, "artiste:" + a]), aide: "Un artiste…" };
        if (n === "materiel") return { label: "Matériel", html: '<h3 class="ti">Le matériel.</h3><p class="tp">' + mille(D.instances) + " plugins posés, " + D.plugins.filter(p => p.morceaux).length + " différents.</p>",
          rows: [["<b>Mac M1 Max</b><small>l'ordinateur</small>", "", "mac ordinateur"], ["<b>Ableton Live 11</b><small>" + D.versions.map(v => v[0]).join(", ") + "</small>", "", "ableton live"],
            ["<b>Beyerdynamic</b><small>le casque</small>", "", "casque beyerdynamic"], ["<b>Golf 4 GTI</b><small>le test en voiture</small>", "", "voiture golf"]]
            .concat(D.instruments.map(([m, c]) => ["<b>" + esc(m.split(" · ")[0]) + "</b><small>instrument · " + esc(m.split(" · ")[1] || "") + "</small>", nM(c), m + " instrument synthe", "instrument:" + m]))
            .concat(D.plugins.filter(p => p.morceaux).map(p => ["<b>" + esc(p.nom) + "</b><small>" + esc(p.marque + " · " + p.famille) + "</small>", nM(p.morceaux), [p.nom, p.marque, p.famille].join(" "), "plugin:" + p.nom])), aide: "Pro-Q, Korg, compresseur…" };
        if (n === "nuit") { var nuit = d => d && d.length > 10 && (+d.slice(11, 13) >= 22 || +d.slice(11, 13) < 5);
          return { label: "La nuit", html: '<h3 class="ti">La nuit.</h3><p class="tp">' + S.pcNuit + " % des sessions commencent ou finissent entre 22 h et 5 h. L'heure qui revient le plus : " + S.heureReine + " h du matin.</p>",
            rows: NAV.TR.filter(t => nuit(t.debut) || nuit(t.fin)).map(t => ligneM(t, (nuit(t.debut) ? t.debut : t.fin).slice(11, 13) + " h")), aide: "Un morceau, un album…" }; }
        if (n === "unjour") return { label: "En un jour", html: '<h3 class="ti">En un jour.</h3><p class="tp">' + S.unJourN + " morceaux commencés et finis le même jour.</p>",
          rows: NAV.TR.filter(t => t.debut && t.fin && t.debut.slice(0, 10) === t.fin.slice(0, 10)).map(t => ligneM(t, jourFr(t.debut.slice(0, 10)))), aide: "Un morceau, un mois…" };
        return { label: "Tempos", html: '<h3 class="ti">Les tempos.</h3><p class="tp">Du plus lent au plus rapide.</p>',
          rows: NAV.TR.filter(t => t.bpm).sort((x, y) => x.bpm - y.bpm).map(t => ligneM(t, Math.round(t.bpm) + " bpm")), aide: "Un morceau, un tempo…" };
      }
    };
    var vue = k => { var p = k.split(/:(.*)/s); return VUES[p[0]](p[1]); };

    // ---------- La pile ----------
    // (role et aria-modal seulement ouvert : la pochette, clavier.js, laisse alors Échap et les flèches au tiroir)
    var PILE = [], JEU = null, foyer = null;
    function rendre() {
      var e = PILE[PILE.length - 1], v = vue(e.k);
      e.label = v.label;
      var chemin = PILE.length > 1 ? '<nav class="chemin">' + PILE.map((x, i) => [x, i]).filter(([, i]) => PILE.length <= 5 || i === 0 || i >= PILE.length - 3)
        .map(([x, i], m, arr) => (m === 1 && arr[1][1] > 1 ? "<i>…</i><i> · </i>" : "") + (i < PILE.length - 1 ? '<button type="button" class="ln" data-niv="' + i + '">' + esc(x.label) + "</button>" : "<span>" + esc(x.label) + "</span>")).join("<i> · </i>") + "</nav>" : "";
      var cherche = v.rows && v.rows.length > 12;
      fiche.innerHTML = '<div class="barre">' + (PILE.length > 1 ? '<button type="button" class="retour" aria-label="Retour">‹ Retour</button>' : "<span></span>") + '<button type="button" class="fermer" aria-label="Fermer">×</button></div>' +
        bandeauJeu(e.k) + chemin + v.html +
        (v.rows ? (cherche ? '<input class="tq" type="search" placeholder="' + esc(v.aide || "Chercher") + '" aria-label="Chercher">' : "") + '<p class="tn"></p><div class="tl"></div>' : "") +
        (v.rebonds && v.rebonds.length ? '<h4 class="h4 pa">Pareil ailleurs</h4><div class="rb">' + v.rebonds.map(r => '<button type="button" class="tr2" data-k="' + esc(r[3]) + '"><span class="g">' + r[0] + '</span><span class="d">›</span></button>').join("") + "</div>" : "");
      if (v.rows) {
        var q = fiche.querySelector(".tq"), liste = fiche.querySelector(".tl"), n = fiche.querySelector(".tn");
        var maj = () => {
          var mots = sansAccent(q ? q.value : "").split(/\s+/).filter(Boolean), ok = v.rows.filter(l => mots.every(m => sansAccent(l[2]).includes(m)));
          n.textContent = mots.length ? pluriel(ok.length, "résultat") : (cherche ? pluriel(v.rows.length, "ligne") : "");
          liste.innerHTML = ok.map(([g, d, , k, son]) => {
            var ligne = (k ? '<button type="button" class="tr2" data-k="' + esc(k) + '">' : '<div class="tr2">') + '<span class="g">' + g + '</span><span class="d">' + (d || "") + (k ? " ›" : "") + "</span>" + (k ? "</button>" : "</div>");
            son = son === "-" ? "" : son || sonDe(k);
            return son ? '<div class="tr2l">' + jouer(son) + ligne + "</div>" : ligne;
          }).join("") || '<p class="tv">Rien trouvé.</p>';
        };
        if (q) { q.value = e.q || ""; q.addEventListener("input", () => { e.q = q.value; maj(); }); }
        maj();
      }
      fiche.scrollTop = e.y || 0;
      // Fondu court d'une fiche à l'autre (le tiroir déjà ouvert), la barre du haut ne bouge pas.
      if (document.body.classList.contains("cn-ouvert") && fiche.animate && !matchMedia("(prefers-reduced-motion: reduce)").matches)
        [...fiche.children].forEach(c => { if (!c.classList.contains("barre")) c.animate([{ opacity: 0, transform: "translateY(6px)" }, { opacity: 1, transform: "none" }], { duration: 180, easing: "cubic-bezier(.2,.8,.2,1)" }); });
      // Le tiroir s'arrête au-dessus du lecteur du site (toujours en bas), qui reste visible et utilisable.
      var gt = document.querySelector(".global-transport"), r = gt && getComputedStyle(gt).display !== "none" ? gt.getBoundingClientRect() : null;
      document.body.style.setProperty("--cn-bas", (r && r.bottom >= innerHeight - 2 ? Math.round(innerHeight - r.top) : 0) + "px");
      if (!document.body.classList.contains("cn-ouvert")) { foyer = document.activeElement; document.body.classList.add("cn-ouvert"); fiche.setAttribute("role", "dialog"); fiche.setAttribute("aria-modal", "true"); }
      if (!fiche.contains(document.activeElement)) { fiche.tabIndex = -1; fiche.focus({ preventScroll: true }); }
    }
    function aller(k) {
      if (JEU && !JEU.fini) { JEU.pas++; if (k === JEU.arr) JEU.fini = true; }
      if (PILE.length) PILE[PILE.length - 1].y = fiche.scrollTop;
      PILE.push({ k }); rendre();
      track("credits_nav", { type: k.split(":")[0], niveau: PILE.length });
    }
    function retour() { if (PILE.length > 1) { PILE.pop(); rendre(); } else fermer(); }
    function fermer() { PILE = []; JEU = null; document.body.classList.remove("cn-ouvert"); fiche.removeAttribute("role"); fiche.removeAttribute("aria-modal"); if (foyer && foyer.isConnected) foyer.focus({ preventScroll: true }); foyer = null; }
    function ouvrir(k) { k = String(k); if (!k.includes(":")) k = "liste:" + k; JEU = null; PILE = []; aller(k); }

    // ---------- L'écoute : le vrai lecteur du site (même chemin que la Bibliothèque) ----------
    function ecouter(c) {
      if (c.startsWith("s|")) return ecouterSample(c);
      var api = window.InfraLibraryPlayback; if (!api || typeof api.playPaths !== "function") return;
      var p = c.split(":"), ai = p[0] === "album" ? +p[1] : +p[0], j = p[0] === "album" ? 0 : +p[1], a = D.albums[ai];
      var srcs = a.titres.map(t => t.src).filter(Boolean), deb = srcs.indexOf(a.titres[j].src);
      api.playPaths(srcs, Math.max(0, deb));
      track("credits_play", { kind: p[0] === "album" ? "album" : "track" });
    }

    // Le sample : le lecteur des Samples du site (plein écran, par-dessus le tiroir), lancé dans le geste (iPhone).
    function ecouterSample(c) {
      var p = c.split("|"), tr = NAV.TR.find(x => x.ai === +p[1] && x.j === +p[2]), api = window.InfraSamples;
      if (!tr || !api) return;
      var i = SMP.idx[c];
      api.openTrack(tr.album, tr.titre, i >= 0 ? i : undefined);
      track("credits_play", { kind: "sample" });
    }

    // ---------- Le jeu « Le chemin » (14) ----------
    var ADJ = CACHE.ADJ || (CACHE.ADJ = {}), deEsc = s => s.replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
    function voisins(k) {
      if (ADJ[k]) return ADJ[k];
      var v = vue(k), s = new Set();
      for (var m of (v.html || "").matchAll(/data-k="([^"]*)"/g)) s.add(deEsc(m[1]));
      (v.rows || []).forEach(r => r[3] && s.add(r[3]));
      (v.rebonds || []).forEach(r => r && r[3] && s.add(r[3]));
      s.delete(k);
      return (ADJ[k] = [...s]);
    }
    function parcours(dep) {
      var dist = { [dep]: 0 }, par = {}, file = [dep];
      for (var i = 0; i < file.length; i++) for (var n of voisins(file[i])) if (!(n in dist)) { dist[n] = dist[file[i]] + 1; par[n] = file[i]; file.push(n); }
      return { dist, par };
    }
    var nom = k => [{ artiste: "l'artiste ", sample: "le sample ", morceau: "le morceau ", plugin: "le plugin ", instrument: "l'instrument ", annee: "l'année " }[k.split(":")[0]] || "", vue(k).label];
    var dit = (p, [a, l]) => (a.startsWith("le ") ? (p === "De" ? "Du " : "au ") + a.slice(3) : p + " " + a) + "<b>" + esc(l) + "</b>";
    var hasardDe = a => a[Math.floor(Math.random() * a.length)];
    function nouveauChemin() {
      var departs = Object.keys(NAV.ART).map(a => "artiste:" + a).concat(Object.values(NAV.SMP).map(s => s.k), NAV.TR.map(t => t.cle));
      var parlant = /^(artiste|sample|morceau|plugin|instrument|annee):/;
      for (var essai = 0; essai < 20; essai++) {
        var dep = hasardDe(departs), r = parcours(dep), loin = Math.min(5, Math.max(...Object.values(r.dist)));
        if (loin < 3) continue;
        var vise = 3 + Math.floor(Math.random() * (loin - 2)), cand = Object.keys(r.dist).filter(k => r.dist[k] === vise && parlant.test(k));
        if (!cand.length) continue;
        var arr = hasardDe(cand), court = [arr]; while (court[0] !== dep) court.unshift(r.par[court[0]]);
        JEU = null; PILE = []; aller(dep);
        JEU = { dep, arr, court, pas: 0, fini: false, abandon: false, nDep: nom(dep), nArr: nom(arr) };
        rendre(); track("credits_chemin", { pas: court.length - 1 });
        return;
      }
    }
    function bandeauJeu(ici) {
      if (!JEU) return "";
      var nPas = n => n + " pas", lc = JEU.court.length - 1;
      var suite = JEU.court.map((k, i) => i === 0 || i === lc ? "<b>" + esc(vue(k).label) + "</b>" : '<button type="button" class="ln" data-k="' + esc(k) + '">' + esc(vue(k).label) + "</button>").join("<i> · </i>");
      if (JEU.fini && !JEU.abandon && ici === JEU.arr) return '<div class="jeu fini"><p class="jt">Le chemin</p><h3 class="ti">Arrivé, en ' + nPas(JEU.pas) + ".</h3>" +
        '<p class="jp">' + (JEU.pas <= lc ? "C'est le plus court. Bravo." : "Le plus court en faisait " + lc + " :") + "</p>" + (JEU.pas > lc ? '<p class="jc">' + suite + "</p>" : "") +
        '<p class="jb"><button type="button" class="ln" data-jeu="rejouer">Rejouer</button></p></div>';
      if (JEU.abandon) return '<div class="jeu fini"><p class="jt">Le chemin</p><p class="jp">Le plus court, en ' + nPas(lc) + ' :</p><p class="jc">' + suite + '</p><p class="jb"><button type="button" class="ln" data-jeu="rejouer">Rejouer</button></p></div>';
      if (JEU.fini) return "";
      return '<div class="jeu"><p class="jt">Le chemin</p><p class="jq">' + dit("De", JEU.nDep) + " " + dit("à", JEU.nArr) + ".</p>" +
        '<p class="jp">' + (JEU.pas ? nPas(JEU.pas) : "Touche les mots pour y aller") + " · le plus court : " + lc + ' · <button type="button" class="ln" data-jeu="abandon">Voir le chemin</button></p></div>';
    }
    function auHasard() {
      var k = Math.floor(Math.random() * 3);
      ouvrir(k === 0 ? hasardDe(Object.values(NAV.SMP)).k : k === 1 ? "artiste:" + hasardDe(Object.keys(NAV.ART)) : hasardDe(NAV.TR).cle);
    }

    // ---------- Les gestes ----------
    el.querySelector(".cnp").addEventListener("click", e => {
      var c = e.target.closest(".c"); if (c) { track("credits_case", { t: c.dataset.t.split(":")[0] }); return ouvrir(c.dataset.t); }
      var b = e.target.closest("[data-cn]"); if (!b) return;
      if (b.dataset.cn === "jeu") nouveauChemin(); else if (b.dataset.cn === "pochettes") ouvrir("liste:pochettes"); else auHasard();
    });
    fiche.onclick = e => {
      var b = e.target.closest("[data-k],[data-niv],[data-jeu],[data-ecoute],.retour,.fermer"); if (!b) return;
      if (b.dataset.ecoute) return ecouter(b.dataset.ecoute);
      if (b.dataset.jeu === "rejouer") return nouveauChemin();
      if (b.dataset.jeu === "abandon") { JEU.abandon = true; JEU.fini = true; return rendre(); }
      if (b.classList.contains("fermer")) return fermer();
      if (b.classList.contains("retour")) return retour();
      if (b.dataset.niv != null) { PILE = PILE.slice(0, +b.dataset.niv + 1); return rendre(); }
      aller(b.dataset.k);
    };
    voile.onclick = fermer;
    // Échap = retour ; sur iPhone, glisser depuis le bord gauche du tiroir = retour.
    if (window.__cnEchap) window.removeEventListener("keydown", window.__cnEchap, true);
    // (le lecteur des Samples ouvert par-dessus se ferme seul avec Échap : le tiroir reste ; réduit en bas, il ne compte pas)
    var lecteurDevant = () => !!document.querySelector(".smp-sheet.on:not([hidden]):not(.sx-inline)");
    window.__cnEchap = e => { if (e.key === "Escape" && document.body.classList.contains("cn-ouvert") && !lecteurDevant()) { e.stopPropagation(); retour(); }
      else flecher(e); };
    // Les flèches ↑ ↓ vont d'une chose à l'autre dans le tiroir (24/12/2026)
    function flecher(e) {
      if (!/^Arrow(Down|Up)$/.test(e.key) || e.metaKey || e.ctrlKey || e.altKey || !document.body.classList.contains("cn-ouvert") || lecteurDevant()) return;
      var l = [...fiche.querySelectorAll("button, input, a[href]")].filter(b => b.getClientRects().length && !b.matches(".fermer")), i = l.indexOf(document.activeElement), b = l[Math.max(0, Math.min(l.length - 1, i + (e.key === "ArrowDown" ? 1 : -1)))];
      if (!b) return; e.preventDefault(); e.stopPropagation(); b.focus({ preventScroll: true }); b.scrollIntoView({ block: "center", behavior: "smooth" });
    }
    window.addEventListener("keydown", window.__cnEchap, true);

    // « Le monde » et « Le lexique » (maquettes 15 et 16, INFRA 19/12/2026 : « envoie tout… tu le connectes ») :
    // credits-monde.js, chargé à la demande, ajouté sous les faits. Une clé inconnue de la page n'ouvre rien.
    var cnp = el.querySelector(".cnp"), ouvrirSur = k => { try { vue(k); } catch (_e) { return; } ouvrir(k); };
    var monde = () => window.InfraCreditsMonde && cnp && cnp.isConnected && Promise.resolve(window.InfraCreditsMonde.render(cnp, root, ouvrirSur)).then(() => window.InfraSections && window.InfraSections.credits(el, root));
    if (window.InfraCreditsMonde) monde();
    else if (cnp) {
      var sm = document.createElement("script");
      sm.src = root + "assets/js/credits-monde.js" + (window.INFRA_BUILD_TAG ? "?v=" + window.INFRA_BUILD_TAG : "");
      sm.async = true;
      sm.onload = monde;
      document.head.appendChild(sm);
    }
    // Gestes du tiroir au doigt (bord gauche = retour, tirer vers le bas = fermer) : bibliotheque.js
    // (drawerTouch, INFRA 19/12/2026), le même moteur que le tiroir des Samples. Anciens écouteurs retirés.
    fiche.ontouchstart = fiche.ontouchend = null;
    (fiche.__cnG || []).forEach(([t, f]) => fiche.removeEventListener(t, f));
    fiche.__cnG = [];
    // Le jeu se prépare en avance, par petits morceaux, pendant qu'on lit la page : « Le chemin » s'ouvre sans attendre.
    // Fluidité (19/12/2026, profil ralenti ×4) : seulement dans les temps morts du navigateur (requestIdleCallback,
    // 4 ms au plus par tranche), et en pause tant que l'onglet Crédits n'est pas affiché (avant : des blocs de
    // 57 à 79 ms qui continuaient sur les autres onglets et pendant les animations).
    (function chauffer() {
      var file = Object.keys(NAV.ART).map(a => "artiste:" + a).concat(Object.values(NAV.SMP).map(s => s.k), NAV.TR.map(t => t.cle)), vu = new Set(file);
      var jeton = (el.__cnChauffe = (el.__cnChauffe || 0) + 1);
      var ric = window.requestIdleCallback ? f => window.requestIdleCallback(f, { timeout: 2000 }) : f => setTimeout(() => f(null), 60);
      var affiche = () => { var v = document.body.getAttribute("data-bib-view"); return !v || v === "credits"; };
      var pas = dl => {
        if (!el.isConnected || el.__cnChauffe !== jeton) return;
        if (!affiche()) return void setTimeout(() => ric(pas), 1500); // onglet quitté : on attend son retour
        var t = performance.now(), fin = t + Math.min(4, dl && !dl.didTimeout ? dl.timeRemaining() : 4);
        do { for (var n of voisins(file.pop())) if (!vu.has(n)) { vu.add(n); file.push(n); } } while (file.length && performance.now() < fin);
        if (file.length) ric(pas);
      };
      setTimeout(() => ric(pas), 1200);
    })();
    // Quitter l'onglet ferme le tiroir.
    fermer();
    return { ouvrir, fermer, nouveauChemin, _vue: vue, _jeu: () => JEU, _pile: () => PILE, _parcours: parcours, _stats: S };
  }

  // Chiffres du générique de fin de l'accueil (accueil.js) : les mêmes calculs que les cases Studio, Samples et Voix.
  function chiffres(data, root) {
    if (!CACHE || CACHE.data !== data || CACHE.root !== root) { var D0 = preparer(data, root); CACHE = { data, root, D: D0, S: statistiques(D0) }; }
    return { lieu: CACHE.D.lieu, albums: CACHE.D.albums.length, artistesSamples: CACHE.S.artistesSamples, voixArtistes: CACHE.S.voixArtistes.length };
  }
  window.InfraCreditsPage = { render, chiffres };
})();
