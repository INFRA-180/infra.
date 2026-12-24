// Nouvel accueil (maquette V2 du 13/12/2026, INFRA : « Oui, installe »). Ordre : le dernier album en grand avec
// les playlists à côté, les albums sur une ligne, les samples, les clips, les applications, puis le générique de fin.
// Sans cadre ni carte. Les albums, les playlists et les clips restent ceux du site (mêmes liens, même lecture) :
// ce fichier ajoute seulement la tête de page, la ligne des samples et la ligne des applications.
// Chargé par bibliotheque.js, qui l'appelle à chaque rendu de l'accueil.
(function () {
  "use strict";
  if (window.InfraAccueil) return;

  var BUILD = window.INFRA_BUILD_TAG || "";
  var scriptUrl = document.currentScript && document.currentScript.src;
  function url(rel) {
    var u = scriptUrl ? new URL("../../" + rel, scriptUrl) : new URL(rel, document.baseURI);
    return u.href;
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function layout() {
    return document.querySelector(".home-screen .one-page-layout");
  }
  function section(id, cls) {
    var lay = layout();
    if (!lay) return null;
    var s = lay.querySelector(':scope > [data-module-id="' + id + '"]');
    if (!s) {
      s = document.createElement("section");
      s.className = "module one-col acc " + cls;
      s.setAttribute("data-module-id", id);
      lay.appendChild(s);
    }
    return s;
  }
  function head(titre, attr, label) {
    return (
      '<div class="module-head bib-head acc-head"><h2>' + esc(titre) + "</h2>" +
      (attr ? '<span class="bib-sectools"><button type="button" class="bib-headbtn" ' + attr + ' aria-label="' + esc(label) + '"></button></span>' : "") +
      "</div>"
    );
  }

  // 1. Tête (22/12/2026) : « Ma sélection » en grand, les 4 playlists à côté. Le dernier album ouvre la ligne des albums.
  function une(ctx) {
    var s = section("une", "acc-une");
    if (!s) return;
    var key = "choix";
    // Playlists du site (INFRA, v522) : les cartes .bib-smp-pl, ajoutées par bibliotheque.js après le premier rendu.
    var lis = Array.prototype.slice
      .call(document.querySelectorAll('.home-screen [data-module-id="playlists"] .playlists-grid > li.bib-smp-pl'))
      .filter(function (li) { return !li.closest(".bib-snap") && !li.querySelector('[data-bib-smpmix="choix"]'); })
      .slice(0, 4);
    if (!lis.length) attendrePlaylists(ctx);
    var plKey = lis.map(function (li) { var a = li.querySelector("[data-bib-smpmix]"); return a ? a.getAttribute("data-bib-smpmix") : ""; }).join(",");
    if (s.getAttribute("data-acc-key") === key && (!ctx.data || s.getAttribute("data-acc-meta")) && s.getAttribute("data-acc-pls") === plKey) return;
    var choix = ctx.data && ctx.choix ? ctx.choix() : null;
    var meta = choix ? choix.length + " titres · " + ctx.fmtLong(choix.reduce(function (n, t) { return n + t.seconds; }, 0)) : "";
    var n = ctx.data ? ctx.data.albums.length : document.querySelectorAll('.home-screen [data-module-id="albums"] .albums-grid > li').length;
    var pls = lis
      .map(function (li) {
        var c = li.cloneNode(true);
        Array.prototype.forEach.call(c.querySelectorAll("img"), function (im) {
          if (!im.getAttribute("src") && im.getAttribute("data-cover-src")) im.setAttribute("src", im.getAttribute("data-cover-src"));
          if (!im.getAttribute("srcset") && im.getAttribute("data-cover-srcset")) im.setAttribute("srcset", im.getAttribute("data-cover-srcset"));
          im.setAttribute("sizes", "(max-width: 760px) 45vw, 200px");
          im.removeAttribute("loading");
        });
        return c.outerHTML;
      })
      .join("");
    s.setAttribute("data-acc-key", key);
    s.setAttribute("data-acc-pls", plKey);
    if (meta) s.setAttribute("data-acc-meta", "1");
    s.innerHTML =
      '<a class="acc-poch quatre" href="#" data-bib-smpmix="choix" aria-label="Ouvrir la playlist Ma sélection">' +
      ["adc-13", "kali", "asase-yaa", "trou-noir"].map(function (a) { return '<img src="' + esc(ctx.pochette ? ctx.pochette(a) : "") + '" alt="" width="400" height="400" decoding="async">'; }).join("") + "</a>" +
      '<div class="acc-txt"><p class="acc-lab">Par où commencer</p><h2 class="acc-titre">Ma sélection</h2>' +
      (meta ? '<p class="acc-meta">' + esc(meta) + "</p>" : "") +
      '<div class="acc-actions"><button type="button" class="acc-jouer" data-acc-choix><i aria-hidden="true"></i>Écouter</button>' +
      '<button type="button" class="acc-lien" data-bib-goto="albums">Tous les albums (' + n + ")</button></div>" +
      (pls ? '<p class="acc-lab">Playlists</p><ul class="acc-pls" aria-label="Playlists">' + pls + "</ul>" : "") +
      "</div>";
  }

  // Les playlists arrivent après le premier rendu : on refait la tête quand la grille change.
  var obs = null;
  function attendrePlaylists(ctx) {
    var grid = document.querySelector('.home-screen [data-module-id="playlists"] .playlists-grid');
    if (obs || !grid || typeof MutationObserver !== "function") return;
    obs = new MutationObserver(function () {
      if (!grid.querySelector("li.bib-smp-pl")) return;
      obs.disconnect();
      obs = null;
      if (document.body.getAttribute("data-bib-view") === "accueil") une(ctxLast || ctx);
    });
    obs.observe(grid, { childList: true });
  }

  // 3. Samples : le premier sample de chaque titre des premiers albums, reliés à mon titre.
  var samples = null, samplesLoading = false;
  function chargerSamples(again) {
    if (samples || samplesLoading) return;
    samplesLoading = true;
    var u = new URL(url("data/samples.json"));
    if (BUILD) u.searchParams.set("v", BUILD);
    fetch(u, { credentials: "same-origin" })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) {
        var out = [];
        ((j && j.albums) || []).some(function (al) {
          (al.tracks || []).some(function (tr) {
            var it = tr.items && tr.items[0];
            if (it && it.y) out.push({ t: it.t, a: it.a, an: it.an, y: it.y, titre: tr.title });
            return out.length >= 16;
          });
          return out.length >= 16;
        });
        samples = out;
        samplesLoading = false;
        again();
      })
      .catch(function () { samplesLoading = false; });
  }
  function rangSamples() {
    var s = section("samplesrow", "acc-samples");
    if (!s || s.getAttribute("data-acc-ok")) return;
    if (!samples) {
      chargerSamples(rangSamples);
      return;
    }
    if (!samples.length) return;
    s.setAttribute("data-acc-ok", "1");
    s.innerHTML =
      head("Samples", 'data-bib-goto="samples"', "Tous les samples") +
      '<p class="acc-sous">Les morceaux d\'origine, cachés dans mes sons.</p><ul class="acc-rang acc-smp" aria-label="Samples">' +
      samples.map(function (x) {
        return '<li><button type="button" data-bib-goto="samples" aria-label="' + esc(x.t + " — " + x.a + ", samplé dans " + x.titre) + '">' +
          '<img src="' + esc(url("assets/samples/" + x.y + ".webp")) + '" alt="" loading="lazy" decoding="async" width="300" height="300">' +
          "<b>" + esc(x.t) + "</b><span>" + esc(x.a + (x.an ? " · " + x.an : "")) + "</span><u>" + esc(x.titre) + "</u></button></li>";
      }).join("") + "</ul>";
  }

  // 5. Applications : une ligne d'icônes, plus petites qu'une pochette ; un clic ouvre la fiche de l'app.
  function rangApps(ctx) {
    var s = section("appsrow", "acc-apps");
    if (!s) return;
    var ton = sombre() ? "blanc" : "noir";
    if (s.getAttribute("data-acc-ok") === ton) return;
    ctx.loadApps().then(function (api) {
      if (!api.liste || s.getAttribute("data-acc-ok") === ton) return;
      s.setAttribute("data-acc-ok", ton);
      s.innerHTML =
        head("Applications", 'data-bib-goto="applications"', "Toutes les applications") +
        '<p class="acc-sous">Gratuites, sur ton Mac et ton iPhone.</p><ul class="acc-rang acc-ic" aria-label="Applications">' +
        api.liste().filter(function (a) { return !a.bientot; }).concat(api.liste().filter(function (a) { return a.bientot; })).map(function (a) {
          return '<li><button type="button" data-acc-app="' + esc(a.id) + '" aria-label="' + esc(a.nom) + '">' +
            '<img class="' + (a.ios ? "ios" : "") + '" src="' + esc(url("assets/apps/unis/" + a.id + "-" + ton + ".png" + (BUILD ? "?v=" + BUILD : ""))) + '" alt="" loading="lazy" width="256" height="256">' +
            "<b>" + esc(a.nom) + "</b><span>" + (a.bientot ? "<em>bientôt</em>" : esc(a.ligne)) + "</span></button></li>";
        }).join("") + "</ul>";
    }, function () {});
  }

  // 6. Générique de fin (19/12, proposition A) : une courte colonne de crédits, à gauche, dans le style des titres
  // de section, puis « 100 % local » · « Licences et sources » · « © INFRA ». Chaque crédit ouvre sa fiche dans
  // l'onglet Crédits. Les nombres viennent des mêmes calculs que l'onglet Crédits (credits-page.js, chiffres()),
  // chargés seulement quand le bas de page approche. Les pays : data/samples-monde.json s'il est publié.
  var LIGNES = [
    ["musique", "Musique", "albums"],
    ["prod", "Production · Mixage · Mastering", "chaine"],
    ["studio", "Studio", "studio"],
    ["samples", "Samples", "samples"],
    ["voix", "Voix", "voix"]
  ];
  var MOI = 'INFRA<i class="infra-pt" aria-hidden="true"></i>';
  var chiffres = null, chiffresEnCours = false, obsFin = null;
  function fin() {
    var s = section("fin", "acc-fin");
    if (!s) return;
    if (!s.querySelector(".acc-cr")) {
      s.innerHTML = '<div class="qui"></div><h2 class="acc-cn-h">Crédits</h2><ul class="acc-cr" aria-label="Crédits">' +
        LIGNES.map(function (l) {
          return '<li><span class="acc-k">' + esc(l[1]) + '</span> <span class="acc-vv"><span class="acc-tiret" aria-hidden="true">— </span>' +
            '<button type="button" class="acc-v" data-acc-cr="' + l[2] + '" data-acc-l="' + l[0] + '">' + (l[0] === "musique" || l[0] === "prod" ? MOI : "&nbsp;") + "</button></span></li>";
        }).join("") + "</ul>" +
        '<p class="acc-pied"><u>100 % local</u><span aria-hidden="true"> · </span><button type="button" data-acc-lic>Licences et sources</button><span aria-hidden="true"> · </span>© ' + new Date().getFullYear() + " " + MOI + "</p>";
    }
    var q = s.querySelector(".qui"), qh = window.InfraQui ? window.InfraQui() : "";
    if (q && q.innerHTML !== qh) q.innerHTML = qh; // refait quand le catalogue arrive (nombres)
    if (chiffres) return remplir(s);
    if (obsFin || typeof IntersectionObserver !== "function") return chargerChiffres();
    obsFin = new IntersectionObserver(function (en) {
      if (!en.some(function (e) { return e.isIntersecting; })) return;
      obsFin.disconnect();
      chargerChiffres();
    }, { rootMargin: "800px 0px" });
    obsFin.observe(s);
  }
  function script(nom, pret) {
    if (pret()) return Promise.resolve();
    return new Promise(function (ok, ko) {
      var deja = document.querySelector('script[src*="assets/js/' + nom + '"]'), sc = deja || document.createElement("script");
      sc.addEventListener("load", function () { pret() ? ok() : ko(new Error(nom)); });
      sc.addEventListener("error", ko);
      if (!deja) { sc.src = url("assets/js/" + nom + (BUILD ? "?v=" + BUILD : "")); sc.async = true; document.head.appendChild(sc); }
    });
  }
  function chargerChiffres() {
    if (chiffres || chiffresEnCours) return;
    chiffresEnCours = true;
    var pays = (function () {
      // Pays comptés sur les seuls samples du site (254, comme les Crédits), pas sur ceux trouvés en plus dans les projets.
      var u = new URL(url("data/credits-monde.json"));
      if (BUILD) u.searchParams.set("v", BUILD);
      return fetch(u, { credentials: "same-origin" })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (j) {
          var l = j && j.s;
          if (!Array.isArray(l)) return 0;
          var p = {};
          l.forEach(function (x) { if (x && x[8] && x[3]) p[x[3]] = 1; });
          return Object.keys(p).length;
        })
        .catch(function () { return 0; });
    })();
    script("credits.js", function () { return !!window.InfraCredits; })
      .then(function () { return window.InfraCredits.preload(); })
      .then(function () { return window.InfraCredits.load(); })
      .then(function (data) {
        if (!window.InfraCreditsPage || !window.InfraCreditsPage.chiffres) throw new Error("chiffres");
        var c = window.InfraCreditsPage.chiffres(data, url(""));
        return pays.then(function (n) { c.pays = n; return c; });
      })
      .then(function (c) {
        chiffres = c;
        chiffresEnCours = false;
        var s = layout() && layout().querySelector(':scope > [data-module-id="fin"]');
        if (s) remplir(s);
      }, function () { chiffresEnCours = false; });
  }
  function remplir(s) {
    var c = chiffres, pl = function (n, m) { return n + " " + m + (n > 1 ? "s" : ""); };
    var v = {
      studio: "Chez " + MOI + ", " + esc(c.lieu),
      samples: esc(pl(c.artistesSamples, "artiste") + (c.pays ? " de " + c.pays + " pays" : "")),
      voix: esc(pl(c.voixArtistes, "artiste"))
    };
    Object.keys(v).forEach(function (k) {
      var b = s.querySelector('[data-acc-l="' + k + '"]');
      if (b && b.innerHTML !== v[k]) b.innerHTML = v[k];
    });
  }
  // Un crédit touché : l'onglet Crédits, puis la case du même nom (sa fiche s'ouvre dans le tiroir).
  function ouvrirCredit(t) {
    var tab = document.querySelector('[data-bib-tab="credits"]');
    if (!tab) return;
    tab.click();
    var n = 0;
    (function essai() {
      var c = document.querySelector('.cnp .c[data-t="' + t + '"]');
      if (c) { window.scrollTo(0, 0); return c.click(); }
      if (++n < 60) setTimeout(essai, 100);
    })();
  }
  function sombre() {
    var c = getComputedStyle(document.body).color.match(/\d+/g);
    if (!c) return false;
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2] > 140;
  }

  var ctxLast = null;
  document.addEventListener("click", function (e) {
    var ch = e.target && e.target.closest ? e.target.closest("[data-acc-choix]") : null;
    if (ch && ctxLast && ctxLast.choix && window.InfraLibraryPlayback)
      return window.InfraLibraryPlayback.playPaths(ctxLast.choix().map(function (t) { return t.src; }), 0);
    var cr = e.target && e.target.closest ? e.target.closest("[data-acc-cr]") : null;
    if (cr) return ouvrirCredit(cr.getAttribute("data-acc-cr"));
    var lic = e.target && e.target.closest ? e.target.closest("[data-acc-lic]") : null;
    if (lic && ctxLast) {
      ctxLast.loadApps().then(function (api) {
        if (api.licences) api.licences();
        var tab = document.querySelector('[data-bib-tab="applications"]');
        if (tab) tab.click();
        window.scrollTo(0, 0);
      }, function () {});
      return;
    }
    var b = e.target && e.target.closest ? e.target.closest("[data-acc-app]") : null;
    if (!b || !ctxLast) return;
    var id = b.getAttribute("data-acc-app");
    ctxLast.loadApps().then(function (api) {
      if (api.ouvrir) api.ouvrir(id);
      var tab = document.querySelector('[data-bib-tab="applications"]');
      if (tab) tab.click();
    }, function () {});
  });

  window.InfraAccueil = {
    render: function (ctx) {
      ctxLast = ctx;
      une(ctx);
      rangSamples();
      rangApps(ctx);
      fin();
    }
  };
})();
