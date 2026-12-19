// Onglet Réglages (maquette du 19/12/2026, DOCS/maquettes/reglages/1_reglages.html, INFRA : « ton site, comme tu
// l'aimes »). Couleurs : les 60 thèmes de la charte UI (validés le 18/12), uni ou dégradé ; animations ; transition
// du Mix ; export / import des réglages ET des favoris dans un fichier, pour tout retrouver après avoir effacé ses
// cookies ou sur un autre appareil. Jamais de cadre : mots soulignés, choix en gras + trait rouge ; seuls les ronds
// de couleur sont pleins. Tout reste dans le navigateur (localStorage « infra-reglages-v1 »), rien n'est envoyé.
//
// window.InfraReglages.appliquer() : pose le thème sur TOUT le site (variables du site en !important sur <html>,
// plus reglages.css pour les fonds écrits en dur). À charger tôt dans le <head> : le script s'applique tout seul.
// window.InfraReglages.render(conteneur) : construit la page (racine .rg-page), appelé par bibliotheque.js.
(function () {
  "use strict";
  if (window.InfraReglages) {
    window.InfraReglages.appliquer();
    return;
  }

  // Clés : la page d'essai (DOCS/maquettes/reglages/integration_test.html) passe les siennes pour ne pas toucher
  // aux vrais favoris ; le site n'en passe aucune.
  var OPT = window.InfraReglagesOptions || {};
  var CLE = OPT.cle || "infra-reglages-v1";
  var FAV_CLE = OPT.favCle || "infra_favorites_v1_entries"; // miroir localStorage des favoris (src/js/favorites.js)
  var FAV_MARQUE = "__infra_favorites_reset_audiofix212__"; // marqueur interne de la base, jamais un favori
  var SMP_CLE = "infra-samples"; // préférences des Samples (samples.js) : mixo.dur = transition du Mix
  var ROUGE = "#e52c31";
  var SCRIPT = (document.currentScript && document.currentScript.src) || "";

  // Charte UI (themes.json, 18/12/2026) : [id, nom, [3 couleurs du dégradé], couleur unie, famille, clair]
  var THEMES = [
    ["noir", "Noir pur", ["000000", "0D0D10", "26262D"], "000000", "Sombres", false],
    ["noir_doux", "Noir doux", ["121212", "1F1F23", "36363F"], "121212", "Sombres", false],
    ["graphite", "Graphite", ["11151C", "272D38", "566070"], "272D38", "Sombres", false],
    ["gris", "Gris", ["1A1A1C", "2E2E32", "5A5A62"], "2E2E32", "Sombres", false],
    ["encre", "Encre", ["05070D", "0E1320", "26304A"], "0E1320", "Sombres", false],
    ["noir_bleute", "Noir bleuté", ["05070C", "10172A", "2A3A5C"], "10172A", "Sombres", false],
    ["noir_mac", "Noir Mac", ["1E1E1E", "2B2B2F", "474750"], "1E1E1E", "Sombres", false],
    ["ardoise", "Ardoise", ["1E2530", "3A4556", "7C8AA0"], "3A4556", "Sombres", false],
    ["acier", "Acier", ["1F2A33", "3B4B58", "6F8396"], "3B4B58", "Sombres", false],
    ["bleu_de_prusse", "Bleu de Prusse", ["001C2E", "003153", "2F6A8F"], "003153", "Sombres", false],
    ["noir_foret", "Noir forêt", ["040806", "0E1A13", "23392A"], "0E1A13", "Sombres", false],
    ["noir_prune", "Noir prune", ["0A0508", "1E0F1C", "3E2240"], "1E0F1C", "Sombres", false],
    ["plomb", "Plomb", ["1C1F24", "33383F", "5B626C"], "33383F", "Sombres", false],
    ["taupe", "Taupe", ["3A322C", "5E544B", "948677"], "5E544B", "Sombres", false],
    ["delft", "Delft", ["141F4A", "1F305E", "6D84B8"], "1F305E", "Sombres", false],
    ["blanc", "Blanc", ["FFFFFF", "F3F4F7", "DFE3EA"], "FFFFFF", "Clairs", true],
    ["perle", "Perle", ["FAF8F5", "EEE9E3", "D8D0C6"], "EEE9E3", "Clairs", true],
    ["glacier", "Glacier", ["F4F9FF", "DDEBFF", "B8D4FF"], "DDEBFF", "Clairs", true],
    ["sable", "Sable", ["FDF6EA", "F3E2C4", "E3C796"], "F3E2C4", "Clairs", true],
    ["ciel", "Ciel", ["1E78D6", "4FA8F2", "B9E0FF"], "4FA8F2", "Clairs", false],
    ["blanc_ios", "Blanc iOS", ["F2F2F7", "E4E4EC", "CACAD6"], "F2F2F7", "Clairs", true],
    ["nacre", "Nacre", ["F9F6F0", "EDE6DA", "D9CDB8"], "EDE6DA", "Clairs", true],
    ["givre", "Givre", ["F3F8FA", "DCECF2", "B9D9E6"], "DCECF2", "Clairs", true],
    ["vanille", "Vanille", ["FFF1C2", "FFE6A6", "FFD98A"], "FFE6A6", "Clairs", true],
    ["cote_dazur", "Côte d’Azur", ["0A4D8C", "1B8FD1", "8FE0F5"], "1B8FD1", "Clairs", false],
    ["blanc_mac", "Blanc Mac", ["F5F5F5", "E6E6E8", "CFCFD4"], "ECECEC", "Clairs", true],
    ["coquille", "Coquille", ["FFF8F2", "F6E3D3", "E9C6AA"], "F6E3D3", "Clairs", true],
    ["brume", "Brume", ["F5F7FA", "E4E9F0", "C9D2DE"], "E4E9F0", "Clairs", true],
    ["abricot", "Abricot", ["FFB27A", "FFC896", "FFE0BC"], "FFC896", "Clairs", true],
    ["chefchaouen", "Chefchaouen", ["2D5F9A", "7BAFD4", "E4F1FB"], "7BAFD4", "Clairs", false],
    ["bleu", "Bleu", ["0A1F6B", "1238B0", "3F6BE8"], "1238B0", "Couleurs foncées", false],
    ["vert", "Vert", ["064E3B", "0F8A5F", "4FD1A0"], "0F8A5F", "Couleurs foncées", false],
    ["rouge", "Rouge", ["7A0000", "C81E1E", "FF6B5E"], "C81E1E", "Couleurs foncées", false],
    ["violet", "Violet", ["3A0F6B", "6A24B8", "B07CF2"], "6A24B8", "Couleurs foncées", false],
    ["orange", "Orange", ["A63A00", "F06A1A", "FFB36B"], "F06A1A", "Couleurs foncées", false],
    ["bleu_klein", "Bleu Klein", ["00145E", "002FA7", "3D6BFF"], "002FA7", "Couleurs foncées", false],
    ["vert_bresil", "Vert Brésil", ["005C23", "009C3B", "4FD67A"], "009C3B", "Couleurs foncées", false],
    ["cerise", "Cerise", ["6E0A1E", "B8183A", "F2667F"], "B8183A", "Couleurs foncées", false],
    ["amethyste", "Améthyste", ["4E2390", "6A35B0", "8A55C8"], "6A35B0", "Couleurs foncées", false],
    ["safran", "Safran", ["8A4B00", "D98A0B", "FFC94D"], "D98A0B", "Couleurs foncées", false],
    ["majorelle", "Majorelle", ["2A1F8F", "6050DC", "A79BF2"], "6050DC", "Couleurs foncées", false],
    ["foret", "Forêt", ["0B3D24", "1B6B3E", "58A870"], "1B6B3E", "Couleurs foncées", false],
    ["bordeaux", "Bordeaux", ["4A0A1C", "8A1634", "D45A72"], "8A1634", "Couleurs foncées", false],
    ["prune", "Prune", ["3A0F4F", "6C2389", "B86AD6"], "6C2389", "Couleurs foncées", false],
    ["cuivre", "Cuivre", ["6B2E12", "B5562A", "F0A774"], "B5562A", "Couleurs foncées", false],
    ["menthe", "Menthe", ["0E7C66", "2FBF94", "BDF5DE"], "2FBF94", "Couleurs vives", false],
    ["jaune", "Jaune", ["B07800", "F2B705", "FFE680"], "F2B705", "Couleurs vives", true],
    ["rose", "Rose", ["A01248", "D83A72", "FF9DBB"], "D83A72", "Couleurs vives", false],
    ["lavande", "Lavande", ["4B36B0", "7E62E8", "D3C6FF"], "7E62E8", "Couleurs vives", false],
    ["marseille", "Marseille", ["0062F5", "1AA3FF", "8FE6FF"], "1AA3FF", "Couleurs vives", false],
    ["jade", "Jade", ["00574B", "00897B", "5FCFBF"], "00897B", "Couleurs vives", false],
    ["lime", "Lime", ["00843D", "12A84A", "B5E61D"], "12A84A", "Couleurs vives", false],
    ["hibiscus", "Hibiscus", ["7A0A5C", "C21F8E", "F27AC8"], "C21F8E", "Couleurs vives", false],
    ["lavande_des_champs", "Lavande des champs", ["4B3A8C", "7D68C9", "C5B8F2"], "7D68C9", "Couleurs vives", false],
    ["lagon", "Lagon", ["006A7A", "00A0B4", "7FE3EA"], "00A0B4", "Couleurs vives", false],
    ["menthe_glacee", "Menthe glacée", ["0F6B52", "2BB38A", "9BE8CB"], "2BB38A", "Couleurs vives", false],
    ["miel", "Miel", ["C8851A", "DCA03A", "ECC064"], "DCA03A", "Couleurs vives", true],
    ["rose_bonbon", "Rose bonbon", ["F7A8C4", "FBC6D8", "FFE2EC"], "FBC6D8", "Couleurs vives", true],
    ["lilas", "Lilas", ["F8F5FF", "E6DDFB", "CBBBF2"], "E6DDFB", "Couleurs vives", true],
    ["ocean", "Ocean", ["0A2A7A", "145CBF", "2D9BFF"], "145CBF", "Couleurs vives", false]
  ];
  var FAMS = ["Sombres", "Clairs", "Couleurs foncées", "Couleurs vives"];
  var T = {};
  THEMES.forEach(function (t) {
    T[t[0]] = { id: t[0], nom: t[1], c: t[2], uni: t[3], fam: t[4], clair: t[5] };
  });

  // Défaut = le site tel qu'il est aujourd'hui (« D'origine », animations normales, transition du Mix 4 mesures).
  var DEFAUT = { theme: "origine", finition: "uni", anim: "normales", transition: "4" };
  var VALEURS = {
    finition: ["uni", "degrade"],
    anim: ["normales", "reduites"],
    transition: ["none", "2", "4"]
  };

  function lireR() {
    var r = {};
    try {
      r = JSON.parse(localStorage.getItem(CLE) || "{}") || {};
    } catch (_e) {
      r = {};
    }
    return nettoyer(r);
  }
  // Ne garde que les clés et valeurs connues (fichier importé compris).
  function nettoyer(r) {
    var o = {
      theme: DEFAUT.theme,
      finition: DEFAUT.finition,
      anim: DEFAUT.anim,
      transition: DEFAUT.transition
    };
    if (!r || typeof r !== "object") return o;
    if (r.theme === "origine" || T[r.theme]) o.theme = r.theme;
    ["finition", "anim", "transition"].forEach(function (k) {
      var v = r[k] == null ? "" : String(r[k]);
      if (k === "transition" && v === "0") v = "none"; // maquette : 0 = Aucune
      if (VALEURS[k].indexOf(v) >= 0) o[k] = v;
    });
    return o;
  }
  var R = lireR();

  // ---------- Transition du Mix (vrai réglage du site : samples.js, Aucune · 2 · 4 mesures) ----------
  function lireTransition() {
    try {
      var mix = window.InfraSamples && window.InfraSamples.mix;
      if (mix && typeof mix.getOptions === "function") return String(mix.getOptions().dur);
    } catch (_e) {}
    try {
      var p = JSON.parse(localStorage.getItem(SMP_CLE) || "null");
      var d = p && p.mixo && p.mixo.dur != null ? String(p.mixo.dur) : "";
      if (d === "5") d = "2"; // anciens choix retenus sur l'appareil (samples-mix-core.js, LEGACY)
      if (d === "auto") d = "4";
      if (VALEURS.transition.indexOf(d) >= 0) return d;
    } catch (_e) {}
    return DEFAUT.transition;
  }
  function poserTransition(v) {
    if (VALEURS.transition.indexOf(v) < 0) return;
    try {
      var mix = window.InfraSamples && window.InfraSamples.mix;
      if (mix && typeof mix.setOptions === "function") {
        mix.setOptions({ dur: v });
        return;
      }
    } catch (_e) {}
    // Samples pas encore chargés : même clé que samples.js, lue à son chargement.
    try {
      var p = JSON.parse(localStorage.getItem(SMP_CLE) || "null");
      if (!p || typeof p !== "object") p = {};
      p.mixo = Object.assign({}, p.mixo && typeof p.mixo === "object" ? p.mixo : {}, { dur: v });
      localStorage.setItem(SMP_CLE, JSON.stringify(p));
    } catch (_e) {}
  }

  // ---------- Couleurs ----------
  function grad(t) {
    return "linear-gradient(135deg, #" + t.c[0] + " 0%, #" + t.c[1] + " 55%, #" + t.c[2] + " 115%)";
  }
  // Sur un fond rouge, le point rouge disparaît : il prend la couleur du texte (INFRA 19/12).
  function teinte(h) {
    var r = parseInt(h.slice(0, 2), 16) / 255,
      g = parseInt(h.slice(2, 4), 16) / 255,
      b = parseInt(h.slice(4, 6), 16) / 255,
      mx = Math.max(r, g, b),
      mn = Math.min(r, g, b),
      d = mx - mn;
    if (!d) return { h: 0, s: 0 };
    var hh = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
    hh = (hh * 60 + 360) % 360;
    return { h: hh, s: d / (1 - Math.abs(mx + mn - 1)) };
  }
  function rougeatre(t) {
    return [t.uni, t.c[0], t.c[1]].some(function (c) {
      var x = teinte(c);
      return x.s > 0.35 && (x.h < 22 || x.h > 335);
    });
  }
  // Contraste (WCAG) : le texte gris doit rester lisible (≥ 4,5:1) sur les fonds moyens (Rouge, Lime…), où le
  // gris à 62 % de la maquette tombe à 3:1. On monte l'opacité juste ce qu'il faut ; sur noir, rien ne change.
  function rgbDe(h) {
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  }
  function lumi(c) {
    var f = function (x) {
      x /= 255;
      return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4);
    };
    return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]);
  }
  function contraste(a, b) {
    var x = lumi(a),
      y = lumi(b);
    return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
  }
  function opacitePour(ink, fonds, depart, cible) {
    var a = depart;
    for (; a < 1; a += 0.02) {
      var ok = fonds.every(function (f) {
        var m = [0, 1, 2].map(function (i) {
          return ink[i] * a + f[i] * (1 - a);
        });
        return contraste(m, f) >= cible;
      });
      if (ok) break;
    }
    return Math.min(1, Math.round(a * 100) / 100);
  }
  // Encre : celle de la charte (blanche sur les fonds foncés, noire sur les clairs), sauf si l'autre se lit
  // nettement mieux sur ce fond (Lime, Ciel, Orange, Menthe… : le blanc y tombe à 2,3 – 3,1:1). Mettre
  // ENCRE_AUTO à false pour revenir à la règle de la maquette du 19/12 (blanc partout hors « Clairs »).
  var ENCRE_AUTO = true;
  var BLANC = [255, 255, 255],
    NOIR = [22, 24, 29];
  function pire(c, fonds) {
    return Math.min.apply(
      null,
      fonds.map(function (f) {
        return contraste(c, f);
      })
    );
  }
  function couleursDe(r) {
    var t = T[r.theme];
    if (!t) return null;
    // fonds réellement sous le texte : la couleur unie (panneaux) et, en dégradé, les deux premières teintes
    var fonds = [rgbDe(t.uni)].concat(r.finition === "degrade" ? [rgbDe(t.c[0]), rgbDe(t.c[1])] : []);
    var clair = t.clair;
    if (ENCRE_AUTO) {
      var cB = pire(BLANC, fonds),
        cN = pire(NOIR, fonds);
      if (clair && cN < 4.5 && cB > cN) clair = false;
      else if (!clair && cB < 4.5 && cN > cB) clair = true;
    }
    var ink = clair ? "#16181D" : "#ffffff";
    var bg = "#" + (r.finition === "degrade" ? t.c[0] : t.uni);
    var inkC = clair ? NOIR : BLANC;
    var base = clair ? "rgba(22, 24, 29, " : "rgba(255, 255, 255, ";
    var aG = opacitePour(inkC, fonds, clair ? 0.6 : 0.62, 4.6);
    var aG2 = opacitePour(inkC, fonds, 0.42, 3.1);
    // Point rouge (logo, onglets, ronds de carte) : gardé partout sauf sur les fonds rouges (INFRA 19/12).
    // Mots en rouge (2e ligne des titres…) : gardés s'ils se lisent (≥ 3:1, ce sont de grands titres), sinon
    // couleur du texte (Bleu Klein 2,4:1, Lime 1,4:1).
    var rougeLisible = pire(rgbDe(ROUGE.slice(1)), fonds) >= 3;
    return {
      t: t,
      clair: clair,
      bg: bg,
      panneau: "#" + t.uni,
      grad: r.finition === "degrade" ? grad(t) : "none",
      ink: ink,
      gris: base + aG + ")",
      gris2: base + aG2 + ")",
      trait: clair ? "rgba(0, 0, 0, 0.1)" : "rgba(255, 255, 255, 0.16)",
      ligne: clair ? "rgba(22, 24, 29, 0.2)" : "rgba(255, 255, 255, 0.24)",
      code: clair ? "rgba(22, 24, 29, 0.07)" : "rgba(255, 255, 255, 0.1)",
      accent: rougeatre(t) ? ink : ROUGE,
      accentTexte: rougeatre(t) || !rougeLisible ? ink : ROUGE
    };
  }

  function lienCss() {
    if (!SCRIPT || document.getElementById("css-reglages.js")) return;
    var deja = document.querySelector('link[href*="reglages.css"]');
    if (deja) return;
    try {
      var l = document.createElement("link");
      l.rel = "stylesheet";
      l.id = "css-reglages.js"; // même id que bibliotheque.js (loadModule) : jamais deux fois
      l.href = new URL("../css/reglages.css" + (window.INFRA_BUILD_TAG ? "?v=" + window.INFRA_BUILD_TAG : ""), SCRIPT).href;
      document.head.appendChild(l);
    } catch (_e) {}
  }

  function appliquer() {
    var html = document.documentElement;
    var k = couleursDe(R);
    var st = document.getElementById("rg-vars");
    if (!st) {
      st = document.createElement("style");
      st.id = "rg-vars";
      (document.head || html).appendChild(st);
    }
    if (!k) {
      // D'origine : le site tel qu'il est (thèmes admin compris), seul le point rouge est exposé.
      html.removeAttribute("data-rg-theme");
      html.removeAttribute("data-rg-clair");
      html.removeAttribute("data-rg-point");
      st.textContent = ":root{--infra-accent:" + ROUGE + ";}";
    } else {
      html.setAttribute("data-rg-theme", k.t.id);
      html.setAttribute("data-rg-clair", k.clair ? "1" : "0");
      html.setAttribute("data-rg-point", k.accent === ROUGE ? "rouge" : "texte");
      // !important : passe devant les variables posées en ligne par le thème admin (app.js) sur <html> et <body>.
      var v = {
        "--rg-bg": k.bg,
        "--rg-panneau": k.panneau,
        "--rg-grad": k.grad,
        "--rg-ink": k.ink,
        "--rg-gris": k.gris,
        "--rg-gris2": k.gris2,
        "--rg-trait": k.trait,
        "--rg-ligne": k.ligne,
        "--muted": k.gris,
        "--infra-accent": k.accent,
        "--rg-accent-texte": k.accentTexte,
        "--share-brand-red": k.accent,
        "--accent": k.ink,
        "--ink": k.ink,
        "--ink-soft": k.gris,
        "--line": k.ligne,
        "--bg-glow-1": "transparent",
        "--bg-glow-2": "transparent",
        "--bg-start": k.bg,
        "--bg-mid": k.bg,
        "--bg-end": k.bg,
        "--panel-bg": k.panneau,
        "--panel-border": k.ligne,
        "--code-bg": k.code,
        "--pill-bg": k.ink,
        "--pill-ink": k.panneau,
        "--pwa-status-bg": k.bg,
        // variables propres à certaines feuilles (Samples, fiche crédits, partage)
        "--sx-bar-bg": "color-mix(in srgb, " + k.panneau + " 92%, transparent)",
        "--icr-bg": k.panneau,
        "--icr-ink": k.ink,
        "--share-site-bg": k.panneau
      };
      st.textContent =
        "html[data-rg-theme],html[data-rg-theme] body{" +
        Object.keys(v)
          .map(function (n) {
            return n + ":" + v[n] + " !important;";
          })
          .join("") +
        "}";
    }
    html.setAttribute("data-rg-finition", R.finition);
    html.setAttribute("data-rg-anim", R.anim);
    // Barre d'état (iPhone, PWA) de la couleur du fond.
    try {
      var meta = document.querySelector('meta[name="theme-color"]');
      if (k) {
        if (!meta) {
          meta = document.createElement("meta");
          meta.name = "theme-color";
          document.head.appendChild(meta);
        }
        if (!meta.hasAttribute("data-rg-avant")) meta.setAttribute("data-rg-avant", meta.getAttribute("content") || "");
        meta.setAttribute("content", k.bg);
      } else if (meta && meta.hasAttribute("data-rg-avant")) {
        meta.setAttribute("content", meta.getAttribute("data-rg-avant") || "#ffffff");
        meta.removeAttribute("data-rg-avant");
      }
    } catch (_e) {}
    lienCss();
    peindre();
  }

  function garder() {
    try {
      localStorage.setItem(CLE, JSON.stringify(R));
    } catch (_e) {}
    appliquer();
  }

  function trace(nom, champs) {
    try {
      if (typeof window.InfraTrackEvent === "function") window.InfraTrackEvent(nom, champs || {});
    } catch (_e) {}
  }

  // ---------- Favoris : lus et remis par l'API du site (window.InfraHomeFavorites) ----------
  function favApi() {
    var a = window.InfraHomeFavorites;
    return a && typeof a.toggle === "function" && typeof a.has === "function" ? a : null;
  }
  function favorisLocaux() {
    var l = [];
    try {
      l = JSON.parse(localStorage.getItem(FAV_CLE) || "[]");
    } catch (_e) {
      l = [];
    }
    return (Array.isArray(l) ? l : [])
      .filter(function (e) {
        return e && e.path && e.path !== FAV_MARQUE;
      })
      .map(function (e, i) {
        var s = Number(e.sort_index);
        return { path: String(e.path), s: isFinite(s) ? s : (i + 1) * 1000, a: Number(e.added_at) || 0 };
      })
      .sort(function (x, y) {
        return x.s !== y.s ? x.s - y.s : y.a - x.a;
      });
  }
  function nomDeFichier(p) {
    var n = String(p || "").split("/").pop() || "";
    try {
      n = decodeURIComponent(n);
    } catch (_e) {}
    return n.replace(/\.[a-z0-9]+$/i, "");
  }
  // Liste dans l'ordre de l'onglet Favoris : { path, titre, album }.
  function favorisActuels() {
    var api = favApi();
    var infos = {};
    var liste = [];
    if (api && typeof api.list === "function") {
      try {
        liste = api.list() || [];
      } catch (_e) {
        liste = [];
      }
      liste.forEach(function (f) {
        if (f && f.path) infos[f.path] = f;
      });
    }
    // Ordre de l'onglet Favoris (API) ; les favoris gardés mais sans fiche dans le catalogue (miroir local) suivent.
    var chemins = liste.map(function (f) {
      return f.path;
    });
    favorisLocaux().forEach(function (e) {
      if (chemins.indexOf(e.path) < 0) chemins.push(e.path);
    });
    return chemins.map(function (p) {
      var f = infos[p];
      return { path: p, titre: f ? String(f.title || "") : nomDeFichier(p), album: f ? String(f.album || "") : "" };
    });
  }
  function attendre(ms) {
    return new Promise(function (r) {
      setTimeout(r, ms);
    });
  }
  // Les favoris sont chargés par app.js peu après le démarrage : on attend qu'ils soient en mémoire.
  function favorisPrets() {
    var api = favApi();
    if (!api) return Promise.resolve(null);
    var essai = 0;
    function voir() {
      var locaux = favorisLocaux();
      var enMemoire = !locaux.length || locaux.some(function (e) {
        return api.has(e.path);
      });
      if (enMemoire || essai >= 30) return Promise.resolve(api);
      essai += 1;
      return attendre(100).then(voir);
    }
    return voir();
  }
  // Remet exactement cette liste (même ordre) : retire les favoris absents, puis ajoute du dernier au premier
  // (le site range chaque nouveau favori en tête).
  function poserFavoris(chemins) {
    var voulus = (chemins || []).filter(function (p, i, a) {
      return p && a.indexOf(p) === i;
    });
    return favorisPrets().then(function (api) {
      if (!api) {
        // Page sans le lecteur du site (page d'essai) : même format que src/js/favorites.js.
        var now = Date.now();
        try {
          localStorage.setItem(
            FAV_CLE,
            JSON.stringify(
              voulus.map(function (p, i) {
                return { path: p, added_at: now - i, sort_index: (i + 1) * 1000 };
              })
            )
          );
        } catch (_e) {}
        return;
      }
      var actuels = favorisActuels().map(function (f) {
        return f.path;
      });
      var memeOrdre =
        actuels.length === voulus.length &&
        actuels.every(function (p, i) {
          return p === voulus[i];
        });
      if (memeOrdre) return;
      // Un favori que l'on vient de changer reste « en cours » 220 ms (favorites-ui.js) : on réessaie après.
      function basculer(p, voulu, essai) {
        if (api.has(p) === voulu) return Promise.resolve();
        return Promise.resolve(api.toggle(p)).then(function () {
          if (api.has(p) === voulu || (essai || 0) >= 4) return;
          return attendre(250).then(function () {
            return basculer(p, voulu, (essai || 0) + 1);
          });
        });
      }
      var suite = Promise.resolve();
      // Tout retirer puis tout remettre : l'ordre du fichier est gardé à l'identique.
      actuels.forEach(function (p) {
        suite = suite.then(function () {
          return basculer(p, false);
        });
      });
      suite = suite.then(function () {
        return attendre(250);
      });
      voulus
        .slice()
        .reverse()
        .forEach(function (p) {
          suite = suite.then(function () {
            return basculer(p, true);
          });
        });
      return suite;
    });
  }

  // ---------- Export / import ----------
  function aujourdhui() {
    var d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
  function exporterDonnees() {
    R.transition = lireTransition();
    return {
      site: "INFRA.",
      fichier: "réglages et favoris",
      version: 1,
      date: aujourdhui(),
      reglages: Object.assign({}, R),
      favoris: favorisActuels()
    };
  }
  function exporter() {
    var f = exporterDonnees();
    var a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(f, null, 2)], { type: "application/json" }));
    a.download = "INFRA-reglages-" + f.date + ".json";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () {
      URL.revokeObjectURL(a.href);
    }, 1000);
    trace("reglages_export", { n: f.favoris.length });
    bulle("Fichier enregistré dans Téléchargements.");
    return f;
  }
  function etatActuel() {
    return {
      r: Object.assign({}, R, { transition: lireTransition() }),
      favoris: favorisActuels().map(function (f) {
        return f.path;
      })
    };
  }
  function remettre(etat, avecFavoris) {
    R = nettoyer(etat.r);
    poserTransition(R.transition);
    garder();
    return avecFavoris ? poserFavoris(etat.favoris).then(peindre) : Promise.resolve();
  }
  // d : contenu du fichier (objet). Renvoie une promesse ; refuse tout ce qui n'est pas un export INFRA.
  function importerDonnees(d) {
    if (!d || d.site !== "INFRA." || !d.reglages || typeof d.reglages !== "object") {
      bulle("Ce fichier n'est pas un export des Réglages INFRA.");
      return Promise.resolve(false);
    }
    var avant = etatActuel();
    var fav = (Array.isArray(d.favoris) ? d.favoris : [])
      .map(function (f) {
        return typeof f === "string" ? f : f && f.path ? String(f.path) : "";
      })
      .filter(Boolean);
    return remettre({ r: d.reglages, favoris: fav }, true).then(function () {
      trace("reglages_import", { n: fav.length });
      bulle(
        "Retrouvé : " + fav.length + " favori" + (fav.length > 1 ? "s" : "") + " et tes réglages" +
          (d.date ? " du " + dateLisible(d.date) : "") + ".",
        function () {
          return remettre(avant, true);
        }
      );
      return true;
    });
  }
  function dateLisible(s) {
    var m = String(s).match(/^(\d{4})-(\d{2})-(\d{2})/);
    return m ? m[3] + "/" + m[2] + "/" + m[1] : String(s);
  }
  function importerFichier(fichier) {
    if (!fichier) return Promise.resolve(false);
    return fichier
      .text()
      .then(function (txt) {
        return JSON.parse(txt);
      })
      .then(importerDonnees, function () {
        bulle("Ce fichier n'est pas un export des Réglages INFRA.");
        return false;
      });
  }
  function parDefaut() {
    var avant = etatActuel();
    remettre({ r: DEFAUT, favoris: [] }, false);
    trace("reglages_defaut", {});
    bulle("Réglages remis comme au départ. Tes favoris sont gardés.", function () {
      return remettre(avant, false);
    });
  }

  // ---------- Bulle (avec Annuler) ----------
  var annuler = null;
  var bulleT = 0;
  function bulle(txt, retour) {
    var b = document.getElementById("rg-bulle");
    if (!b) {
      b = document.createElement("div");
      b.id = "rg-bulle";
      b.className = "rg-bulle";
      b.setAttribute("role", "status");
      b.setAttribute("aria-live", "polite");
      b.addEventListener("click", function (e) {
        if (e.target.closest && e.target.closest("[data-rg-annuler]") && annuler) {
          var f = annuler;
          annuler = null;
          b.classList.remove("vue");
          f();
        }
      });
      document.body.appendChild(b);
    }
    annuler = retour || null;
    b.innerHTML = esc(txt) + (retour ? '<button type="button" data-rg-annuler>Annuler</button>' : "");
    b.classList.add("vue");
    clearTimeout(bulleT);
    bulleT = setTimeout(function () {
      b.classList.remove("vue");
    }, retour ? 6000 : 4000);
  }

  // ---------- Page ----------
  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }
  function choix(cle, options) {
    return (
      '<div class="rg-choix" data-rg-r="' + cle + '" role="group">' +
      options
        .map(function (o) {
          return '<button type="button" data-rg-v="' + o[0] + '">' + esc(o[1]) + "</button>";
        })
        .join("") +
      "</div>"
    );
  }
  function ligne(titre, petit, corps, cls) {
    return (
      '<div class="rg-ligne' + (cls ? " " + cls : "") + '"><b>' + esc(titre) +
      (petit ? "<small>" + esc(petit) + "</small>" : "") + "</b>" + corps + "</div>"
    );
  }
  function rond(id, nom, fond) {
    return (
      '<button type="button" class="rg-rond" data-rg-t="' + id + '" title="' + esc(nom) + '" aria-label="' + esc(nom) +
      '" style="background:' + fond + '"></button>'
    );
  }
  function html() {
    var familles = FAMS.map(function (f) {
      return (
        '<div class="rg-fam"><span>' + f + '</span><div class="rg-ronds">' +
        THEMES.filter(function (t) {
          return t[4] === f;
        })
          .map(function (t) {
            return rond(t[0], t[1], grad(T[t[0]]));
          })
          .join("") +
        "</div></div>"
      );
    }).join("");
    return (
      '<div class="rg-page">' +
      '<h1 class="rg-titre">Réglages.<br><em>Ton site, comme tu l\'aimes.</em></h1>' +
      '<h2 class="rg-h">Couleurs</h2>' +
      ligne(
        "Couleur du site",
        "60 couleurs, celles des apps INFRA",
        "<div>" +
          '<div class="rg-fam"><span>D\'origine</span><div class="rg-ronds">' +
          rond("origine", "INFRA (blanc d'origine)", "#fff") +
          "</div></div>" +
          familles +
          '<p class="rg-nom" data-rg-nom></p><p class="rg-sig" data-rg-sig></p></div>'
      ) +
      ligne("Finition", "", choix("finition", [["uni", "Uni"], ["degrade", "Dégradé"]])) +
      ligne("Animations", "", choix("anim", [["normales", "Normales"], ["reduites", "Réduites"]])) +
      '<h2 class="rg-h">Lecture</h2>' +
      ligne(
        "Transition",
        "entre deux morceaux du Mix",
        choix("transition", [["none", "Aucune"], ["2", "2 mesures"], ["4", "4 mesures"]])
      ) +
      '<h2 class="rg-h">Tes données</h2>' +
      ligne("Ce qui est gardé", "", '<p data-rg-garde></p>', "rg-donnees") +
      ligne(
        "Exporter",
        "un fichier à garder",
        '<p><button type="button" class="rg-act" data-rg-exp>Exporter mes réglages et mes favoris</button></p>',
        "rg-donnees"
      ) +
      ligne(
        "Importer",
        "après avoir effacé ses cookies, ou sur un autre appareil",
        '<p><button type="button" class="rg-act" data-rg-imp>Choisir le fichier</button>' +
          '<input type="file" data-rg-fic accept="application/json,.json" hidden></p>',
        "rg-donnees"
      ) +
      ligne(
        "Remettre par défaut",
        "",
        '<p><button type="button" class="rg-act" data-rg-def>Tout remettre comme au départ</button></p>',
        "rg-donnees"
      ) +
      "</div>"
    );
  }

  var racine = null;
  // Met à jour la page affichée (choix en gras, rond choisi, nom, point, ce qui est gardé).
  function peindre() {
    if (!racine || !racine.isConnected) return;
    var page = racine.querySelector(".rg-page");
    if (!page) return;
    var t = T[R.theme];
    var etat = Object.assign({}, R, { transition: lireTransition() });
    page.querySelectorAll(".rg-rond").forEach(function (b) {
      var on = b.getAttribute("data-rg-t") === R.theme;
      b.classList.toggle("on", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    page.querySelectorAll(".rg-choix").forEach(function (c) {
      var k = c.getAttribute("data-rg-r");
      c.querySelectorAll("button").forEach(function (b) {
        var on = etat[k] === b.getAttribute("data-rg-v");
        b.classList.toggle("on", on);
        b.setAttribute("aria-pressed", on ? "true" : "false");
      });
    });
    var nom = page.querySelector("[data-rg-nom]");
    if (nom)
      nom.innerHTML =
        "<b>" + esc(t ? t.nom : "INFRA, d'origine") + "</b>" + (t ? " · " + esc(t.fam.toLowerCase()) : " · blanc, texte noir");
    var sig = page.querySelector("[data-rg-sig]");
    var autre = t && rougeatre(t);
    if (sig)
      sig.innerHTML =
        'INFRA<i></i> <small>' +
        (autre ? "sur ce fond rouge, le point prend la couleur du texte" : "le point rouge, comme dans les crédits") +
        "</small>";
    var garde = page.querySelector("[data-rg-garde]");
    if (garde) {
      var n = favorisActuels().length;
      garde.textContent = n + " favori" + (n > 1 ? "s" : "") + ", la couleur, la lecture. Sur cet appareil seulement.";
    }
  }

  function surClic(e) {
    var cible = e.target;
    if (!cible.closest) return;
    var r = cible.closest(".rg-rond");
    if (r) {
      R.theme = r.getAttribute("data-rg-t");
      garder();
      trace("reglages_theme", { choice: R.theme });
      return;
    }
    var c = cible.closest(".rg-choix button");
    if (c) {
      var k = c.parentElement.getAttribute("data-rg-r");
      var v = c.getAttribute("data-rg-v");
      if (k === "transition") poserTransition(v);
      R[k] = v;
      garder();
      trace("reglages_choix", { opt: k, choice: v });
      return;
    }
    if (cible.closest("[data-rg-exp]")) return void exporter();
    if (cible.closest("[data-rg-imp]")) {
      var fic = racine.querySelector("[data-rg-fic]");
      if (fic) fic.click();
      return;
    }
    if (cible.closest("[data-rg-def]")) parDefaut();
  }
  function surFichier(e) {
    if (!e.target.matches || !e.target.matches("[data-rg-fic]")) return;
    var f = e.target.files && e.target.files[0];
    e.target.value = "";
    importerFichier(f);
  }

  function render(conteneur) {
    if (!conteneur) return;
    racine = conteneur;
    lienCss();
    conteneur.innerHTML = html();
    var page = conteneur.querySelector(".rg-page");
    page.addEventListener("click", surClic);
    page.addEventListener("change", surFichier);
    peindre();
    // Les favoris peuvent arriver juste après : on recompte une fois chargés.
    favorisPrets().then(peindre);
  }

  // Un autre onglet a changé les réglages : on suit.
  window.addEventListener("storage", function (e) {
    if (e.key !== CLE) return;
    R = lireR();
    appliquer();
  });

  window.InfraReglages = {
    appliquer: appliquer,
    render: render,
    // pour la page d'essai et les tests (aucun effet sans appel)
    exporter: exporter,
    exporterDonnees: exporterDonnees,
    importerDonnees: importerDonnees,
    importerFichier: importerFichier,
    parDefaut: parDefaut,
    reglages: function () {
      return Object.assign({}, R, { transition: lireTransition() });
    },
    themes: function () {
      return THEMES.slice();
    }
  };
  appliquer();
})();
