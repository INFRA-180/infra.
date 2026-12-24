// Bibliothèque V3 (maquette validée par INFRA le 08/11/2026 — DOCS/maquettes/archives/MAQUETTE_V3_20261108.md)
// Lot 1 : ligne d'onglets. Lot 2 : vues Albums / Playlists / Titres / Favoris,
// recherche, tri, grille ou liste, nombres, titres écrits tels quels.
// Maquette V5 (validée par INFRA le 09/11/2026, DOCS/maquettes/MAQUETTE_V5_20261109.md) : onglet
// « Apps & clips » retiré ; accueil Playlists, Albums, Vos favoris, Clips, Applications ; Clips et
// Applications repliés par défaut. Maquette V19 (12/11/2026) : titres de section cliquables sur toute la ligne.
// Rien ici ne touche au moteur audio : la lecture d'une liste passe par
// window.InfraLibraryPlayback (favorites-ui.js), le même chemin que les favoris.
(function () {
  "use strict";
  if (typeof document === "undefined" || typeof window === "undefined") return;
  if (typeof document.addEventListener !== "function" || typeof window.addEventListener !== "function")
    return;
  if (window.__infraBibliotheque) return;
  window.__infraBibliotheque = true;
  var scriptUrl = document.currentScript && document.currentScript.src;
  // Réglages du visiteur (19/12/2026) : si une couleur a été choisie, reglages.js est chargé tout de suite pour la poser
  // (l'audit de publication n'autorise que app.js, bibliotheque.js et sphragis.js en balises dans les pages).
  try {
    var rg = JSON.parse(localStorage.getItem("infra-reglages-v1") || "null");
    if (rg && ((rg.theme && rg.theme !== "origine") || rg.anim === "reduites") && !window.InfraReglages && scriptUrl) {
      var rgs = document.createElement("script");
      rgs.src = new URL("reglages.js?v=" + (window.INFRA_BUILD_TAG || ""), scriptUrl).href;
      document.head.appendChild(rgs);
    }
  } catch (_e) {}

  var VIEWS = ["accueil", "albums", "playlists", "titres", "favoris", "samples", "histoire", "inspirations", "credits", "monde", "lexique", "outils", "applications", "reglages"];
  // Navigation en 6 entrées (Inspirations ajoutée le 22/12/2026) (INFRA, 21/12/2026 : « tout lisible, logique, cohérent ») : une question par entrée, ses
  // vues toujours visibles juste dessous. Rien n'est retiré : les 10 anciens onglets sont tous là, à un seul endroit.
  var GROUPES = { albums: ["albums", "playlists", "titres", "favoris"], credits: ["credits", "monde", "lexique", "outils", "applications", "reglages"] };
  // Le monde, le lexique et les outils sont des parties de la page Crédits : même panneau, une seule partie montrée.
  var PARTIES = { monde: 1, lexique: 1, outils: 1 };
  var derniere = {}; // la vue quittée dans une entrée : on y revient
  function groupeDe(v) {
    for (var g in GROUPES) if (GROUPES[g].indexOf(v) >= 0) return g;
    return v;
  }
  function vueCss(v) {
    return PARTIES[v] ? "credits" : v;
  }
  var SORTS = { site: "Ordre du site", az: "A → Z", duree: "Durée", titres: "Nombre de titres" };
  var HOME_ALBUMS = 12; // 12 sur un écran très large (6 par rangée) ; 10 ailleurs (CSS, maquette V19)
  var store = {
    get: function (k, d) {
      try {
        var v = localStorage.getItem("infra-bib-" + k);
        return v == null ? d : JSON.parse(v);
      } catch (_e) {
        return d;
      }
    },
    set: function (k, v) {
      try {
        localStorage.setItem("infra-bib-" + k, JSON.stringify(v));
      } catch (_e) {}
    }
  };
  var state = {
    view: "accueil",
    albumSort: store.get("albumSort", "site"),
    trackSort: store.get("trackSort", "site"),
    // Titres (INFRA, 13/12, maquette « titres-favoris » A validée) : « Par album » (vue d'ensemble) ou « Liste »
    trackView: store.get("trackView", "album"),
    layout: store.get("layout", "grid"),
    sortOpen: false,
    q: "",
    open: { clips: store.get("clipsOpen", false) === true, apps: store.get("appsOpen", false) === true }
  };
  var data = null; // { albums: [{title, page, cover, tracks:[{title, src, seconds}]}], byPage: {} }
  var dataPromise = null;

  // ---------- Outils ----------
  function $(sel, root) {
    return (root || document).querySelector(sel);
  }
  function $$(sel, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(sel));
  }
  function isHome() {
    return !!(document.body && document.body.classList.contains("home-screen"));
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }
  function norm(s) {
    return String(s || "")
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase();
  }
  function fmt(s) {
    s = Math.round(Number(s) || 0);
    return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
  }
  function fmtLong(s) {
    var m = Math.round((Number(s) || 0) / 60);
    return m >= 60 ? Math.floor(m / 60) + " h " + String(m % 60).padStart(2, "0") : m + " min";
  }
  function pageKey(href) {
    return decodeURIComponent(
      String(href || "")
        .split("#")[0]
        .split("?")[0]
        .split("/")
        .pop() || ""
    );
  }
  function reduced() {
    return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }
  // Haut du contenu sous la barre d'onglets (collée en haut : sa propre position ne dit rien une fois défilé).
  // Diagnostic du 19/12/2026 : on calculait avec la barre collée, donc toujours scrollY, et la page n'était jamais recadrée.
  function contentTop() {
    var tabs = $("[data-bib-tabs]"),
      layout = homeLayout();
    if (!layout) return tabs ? tabs.getBoundingClientRect().top + window.scrollY : 0;
    return Math.max(0, layout.getBoundingClientRect().top + window.scrollY - (tabs ? tabs.offsetHeight : 0));
  }
  // Recadrage (19/12/2026, vérification) : en changeant d'onglet, l'ancienne section part et la nouvelle n'affiche
  // parfois que « Chargement… » (Samples, Crédits, Réglages…). Deux défauts mesurés : la page devenait plus courte
  // que l'écran et remontait tout en haut (section sous le grand titre) ; puis, le contenu arrivé, l'ancrage de
  // défilement du navigateur la faisait redescendre (iPhone : 77 → 862 px en arrivant sur Applications).
  // tenir(), AVANT le changement : au moins un écran de haut, et pas d'ancrage jusqu'au prochain geste du visiteur.
  var ancrageCoupe = false;
  function tenir() {
    var lay = homeLayout(),
      html = document.documentElement;
    if (lay) lay.style.minHeight = window.innerHeight + "px";
    if (ancrageCoupe) return;
    ancrageCoupe = true;
    html.style.overflowAnchor = "none";
    var rendre = function (e) {
      if (e && e.type === "wheel" && Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return; // élan du glisser d'onglet
      ancrageCoupe = false;
      html.style.overflowAnchor = "";
      ["wheel", "touchstart", "keydown"].forEach(function (t) {
        window.removeEventListener(t, rendre, true);
      });
    };
    // au geste suivant (après celui qui a changé d'onglet) : défilement vertical, toucher ou clavier
    setTimeout(function () {
      ["wheel", "touchstart", "keydown"].forEach(function (t) {
        window.addEventListener(t, rendre, { capture: true, passive: true });
      });
    }, 400);
  }
  function homeLayout() {
    return $(".home-screen .one-page-layout");
  }
  function module(id) {
    return $('.home-screen .one-page-layout > [data-module-id="' + id + '"]');
  }
  function albumsGrid() {
    return $('.home-screen [data-module-id="albums"] .albums-grid');
  }

  var ICON = {
    sort: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 19V5M4.5 8.5 8 5l3.5 3.5M16 5v14M12.5 15.5 16 19l3.5-3.5"/></svg>',
    grid: '<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="currentColor"><rect x="4" y="4" width="7" height="7" rx="1.6"/><rect x="13" y="4" width="7" height="7" rx="1.6"/><rect x="4" y="13" width="7" height="7" rx="1.6"/><rect x="13" y="13" width="7" height="7" rx="1.6"/></g></svg>',
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l13-7.5z" fill="currentColor"/></svg>',
    list: '<svg viewBox="0 0 24 24" aria-hidden="true"><g stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M9 6.5h11M9 12h11M9 17.5h11"/></g><g fill="currentColor"><circle cx="4.8" cy="6.5" r="1.3"/><circle cx="4.8" cy="12" r="1.3"/><circle cx="4.8" cy="17.5" r="1.3"/></g></svg>'
  };

  // ---------- Données ----------
  function loadData() {
    if (data) return Promise.resolve(data);
    if (dataPromise) return dataPromise;
    var url = scriptUrl
      ? new URL("../../data/tracks.json", scriptUrl)
      : new URL("data/tracks.json", document.baseURI);
    if (window.INFRA_BUILD_TAG) url.searchParams.set("v", window.INFRA_BUILD_TAG);
    dataPromise = fetch(url, { credentials: "same-origin" })
      .then(function (r) {
        if (!r.ok) throw new Error("tracks " + r.status);
        return r.json();
      })
      .then(function (json) {
        var albums = (json && Array.isArray(json.albums) ? json.albums : []).map(function (a, i) {
          var tracks = (Array.isArray(a.tracks) ? a.tracks : [])
            .map(function (t, j) {
              return {
                title: String(t.title || ""),
                src: String(t.src || ""),
                seconds: Number(t.seconds) || 0,
                bpm: Number(t.bpm) || 0,
                index: j
              };
            })
            .filter(function (t) {
              return t.src;
            });
          var secs = tracks.reduce(function (s, t) {
            return s + t.seconds;
          }, 0);
          return {
            order: i,
            title: String(a.title || ""),
            page: String(a.page || ""),
            cover: String(a.cover || ""),
            year: Number(a.year) || 0,
            tracks: tracks,
            secs: secs
          };
        });
        var byPage = {};
        albums.forEach(function (a) {
          byPage[pageKey(a.page)] = a;
        });
        var tracks = [];
        albums.forEach(function (a) {
          a.tracks.forEach(function (t) {
            tracks.push({ title: t.title, src: t.src, seconds: t.seconds, bpm: t.bpm, album: a, order: tracks.length });
          });
        });
        data = { albums: albums, byPage: byPage, tracks: tracks };
        return data;
      })
      .catch(function (err) {
        dataPromise = null;
        throw err;
      });
    return dataPromise;
  }

  // Lecteur de samples ouvert (samples.js) : aucun geste de la bibliothèque à l'intérieur.
  function inSamples(e) {
    return !!(e && e.target && e.target.closest && e.target.closest(".smp-sheet"));
  }

  // ---------- Onglets ----------
  function setCurrent(view) {
    var grp = groupeDe(view);
    if (GROUPES[grp]) derniere[grp] = view;
    sousBarre(view);
    $$("[data-bib-tab]").forEach(function (b) {
      if (b.getAttribute("data-bib-tab") === (b.hasAttribute("data-bib-groupe") ? grp : view)) {
        b.setAttribute("aria-current", "true");
        // L'onglet choisi reste entier dans la ligne qui défile
        var row = b.parentNode;
        if (row && row.scrollWidth > row.clientWidth) {
          // position dans la rangée, indépendante de son positionnement (point rouge : rangée `position: relative`)
          var left =
              Math.round(b.getBoundingClientRect().left - row.getBoundingClientRect().left) + row.scrollLeft,
            right = left + b.offsetWidth;
          if (right > row.scrollLeft + row.clientWidth - 28) row.scrollLeft = right - row.clientWidth + 36;
          else if (left < row.scrollLeft) row.scrollLeft = Math.max(0, left - 8);
        }
      } else b.removeAttribute("aria-current");
    });
    if (tabDot()) placeTabDot(view);
  }
  // Les vues de l'entrée choisie, sur une ligne en haut du contenu (Mac et iPhone) : soulignée comme les époques.
  function sousBarre(view) {
    var lay = homeLayout(),
      vues = GROUPES[groupeDe(view)];
    if (!lay) return;
    var n = $(":scope > .bib-sous", lay);
    if (!vues) {
      if (n) n.hidden = true;
      return;
    }
    if (!n) {
      n = document.createElement("nav");
      n.className = "bib-sous";
      lay.insertBefore(n, lay.firstChild);
    }
    n.hidden = false;
    if (n.getAttribute("data-g") === groupeDe(view)) return;
    n.setAttribute("data-g", groupeDe(view));
    n.setAttribute("aria-label", groupeDe(view) === "albums" ? "Musique" : "À propos");
    n.innerHTML = vues
      .map(function (v) {
        return '<button type="button" data-bib-tab="' + v + '"><span data-t="' + TAB_NAMES[v] + '">' + TAB_NAMES[v] + "</span></button>";
      })
      .join("");
  }
  function favoritesOpen() {
    return !!(document.body && document.body.classList.contains("favorites-view-open"));
  }

  // Navigation Samples (INFRA, 29/11, V13-V16) : l'onglet ouvert survit à un rechargement (mise à jour
  // automatique, retour d'arrière-plan de l'iPhone) ; une visite neuve, plus tard, repart de l'Accueil.
  var LIVE_KEY = "infra-bib-live",
    LIVE_MS = 30 * 60 * 1000;
  function saveLive(view) {
    try {
      localStorage.setItem(LIVE_KEY, JSON.stringify({ view: view, at: Date.now() }));
    } catch (_e) {}
  }
  function isReload() {
    try {
      var nav = performance.getEntriesByType("navigation")[0];
      return !!nav && nav.type === "reload";
    } catch (_e) {
      return false;
    }
  }
  function startView() {
    var h = String(window.location.hash || "");
    if (h === "#favoris") return { view: "favoris", trigger: "link" };
    if (/^#samples(\/|$)/.test(h) && !isReload()) return { view: "samples", trigger: "link" };
    if (/^#applications(\/|$)/.test(h)) return { view: "applications", trigger: "link" };
    try {
      var live = JSON.parse(localStorage.getItem(LIVE_KEY) || "null");
      if (live && VIEWS.indexOf(live.view) >= 0 && live.view !== "favoris" && (isReload() || Date.now() - live.at < LIVE_MS))
        return { view: live.view, trigger: "restore" };
    } catch (_e) {}
    if (/^#samples(\/|$)/.test(h)) return { view: "samples", trigger: "link" };
    return null;
  }
  // Journal (sans contenu privé) : chaque changement d'onglet et sa cause (toucher, glisser, lien, reprise).
  function tabEvent(view, trigger) {
    try {
      if (typeof window.InfraTrackEvent === "function")
        window.InfraTrackEvent("bib_tab", { tab: view, trigger: trigger });
    } catch (_e) {}
    var parts = String(view || "").split(":");
    navWhere(parts[0], parts[1] || "");
  }

  // ---------- Temps passé (maquette navigation-album, 21/12/2026) ----------
  // « nav_temps » : onglet, section (samples:date, fiche…) et temps passé dessus, noté en le quittant.
  // Rien d'autre : ni titre, ni adresse.
  var navCur = null;
  function navFlush() {
    if (!navCur) return;
    var ms = Date.now() - navCur.at;
    if (ms >= 1000) {
      try {
        if (typeof window.InfraTrackEvent === "function")
          window.InfraTrackEvent("nav_temps", { tab: navCur.tab, sec: navCur.sec, ms: ms });
      } catch (_e) {}
    }
    navCur = null;
  }
  function navWhere(tab, sec) {
    if (navCur && navCur.tab === tab && navCur.sec === (sec || "") && !document.hidden) return;
    navFlush();
    if (!document.hidden) navCur = { tab: tab, sec: sec || "", at: Date.now() };
  }
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) {
      if (navCur) navWhere._last = { tab: navCur.tab, sec: navCur.sec };
      navFlush();
    } else if (navWhere._last) navWhere(navWhere._last.tab, navWhere._last.sec);
  });
  window.addEventListener("pagehide", navFlush);

  // ---------- Barre toujours visible (maquette navigation-album, 21/12/2026, registre 129) ----------
  // La barre d'onglets vit dans la couche de l'accueil et disparaissait sur une fiche album ou playlist.
  // Sur une fiche, une même barre est posée hors des couches (Mac en haut, iPhone en bas, au-dessus du
  // lecteur) ; toucher un onglet revient à l'accueil sur cet onglet.
  var TAB_NAMES = {
    accueil: "Accueil", albums: "Albums", playlists: "Playlists", samples: "Samples", histoire: "Histoire", inspirations: "Inspirations", titres: "Titres",
    favoris: "Favoris", credits: "Crédits", monde: "Le monde", lexique: "Le lexique", outils: "Mes outils",
    applications: "Applications", reglages: "Réglages"
  };
  var LOUPE =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="m16 16 4.5 4.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
  var ENTREES = [["accueil", "Accueil"], ["albums", "Musique"], ["samples", "Samples"], ["histoire", "Histoire"], ["inspirations", "Inspirations"], ["credits", "À propos"]];
  var MAISON =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11.2 12 4.5l8 6.7V19a1 1 0 0 1-1 1h-4.6v-5.4H9.6V20H5a1 1 0 0 1-1-1z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>';
  var partout = null,
    barPending = null;
  function ficheTab() {
    return document.body && document.body.classList.contains("playlist-screen") ? "playlists" : "albums";
  }
  function homeHref() {
    var back = $("#infraSpaRouteHost .spa-route-layer[data-spa-route-state='current'] .page > .back");
    var base = back && !back.hasAttribute("data-back-href") && back.href ? back.href : "";
    if (base) return base;
    return scriptUrl ? new URL("../../index.html", scriptUrl).href : "../index.html";
  }
  function goHomeTo(view, search) {
    if (view && VIEWS.indexOf(view) >= 0) {
      if (view !== state.view) tabEvent(view, "barre");
      state.view = view;
      store.set("view", view);
      saveLive(view);
    }
    barPending = { view: state.view, search: !!search };
    var a = document.createElement("a");
    a.href = homeHref();
    a.style.display = "none";
    document.body.appendChild(a);
    a.click();
    a.remove();
  }
  function barrePartout() {
    var root = document.documentElement;
    if (isHome()) {
      if (partout) partout.hidden = true;
      root.classList.remove("nav-partout-on");
      return;
    }
    if (!document.body) return;
    if (!partout) {
      partout = document.createElement("nav");
      partout.className = "bib-tabs nav-partout";
      partout.setAttribute("aria-label", "Bibliothèque");
      partout.innerHTML =
        // la même rangée que l'accueil, copiée (une seule source : ENTREES)
        '<div class="bib-tabs-row">' +
        ENTREES.map(function (e) {
          return (
            '<button class="bib-tab' + (e[0] === "accueil" ? " bib-tab-maison" : "") + '" type="button" data-nav-tab="' + e[0] + '" aria-label="' + e[1] + '">' +
            (e[0] === "accueil" ? MAISON : "") + '<span data-t="' + e[1] + '">' + e[1] + "</span></button>"
          );
        }).join("") +
        '<button class="bib-tab" type="button" data-vers-magazine><span data-t="Magazine">Magazine</span></button>' +
        '</div><button class="bib-ico nav-partout-loupe" type="button" data-nav-tab="recherche" aria-label="Rechercher" title="Rechercher">' +
        LOUPE + "</button>";
      partout.addEventListener("click", function (e) {
        var b = e.target.closest && e.target.closest("[data-nav-tab]");
        if (!b) return;
        var v = b.getAttribute("data-nav-tab");
        if (v === "recherche") goHomeTo(null, true);
        else if (b.getAttribute("aria-current") === "true") goHomeTo(ficheTab());
        else goHomeTo(derniere[v] || v);
      });
    }
    if (!partout.isConnected) document.body.appendChild(partout);
    partout.hidden = false;
    root.classList.add("nav-partout-on");
    var cur = ficheTab();
    $$("[data-nav-tab]", partout).forEach(function (b) {
      if (b.getAttribute("data-nav-tab") === groupeDe(cur)) b.setAttribute("aria-current", "true");
      else b.removeAttribute("aria-current");
    });
    var rg = $(".bib-tabs-row", partout);
    if (rg) rg.classList.toggle("at-end", rg.scrollLeft + rg.clientWidth >= rg.scrollWidth - 2);
    navWhere(cur, "fiche");
  }
  // Deux versions du site (INFRA, 24/12/2026 : « qu'on ait les deux, Legacy et Magazine ») : on quitte l'ancien, le choix est oublié.
  document.addEventListener("click", function (e) {
    if (!e.target.closest || !e.target.closest("[data-vers-magazine]")) return;
    e.preventDefault(); e.stopImmediatePropagation();
    try { localStorage.removeItem("infra:version"); } catch (_e) {}
    var m = document.querySelector('link[rel="manifest"]');
    location.href = new URL("magazine/", m ? m.href : location.href).href;
  }, true);
  function selectView(view, opts) {
    if (VIEWS.indexOf(view) < 0) view = "accueil";
    var options = opts || {};
    if (view === "favoris") {
      // Vue Favoris existante du site (route #favoris) : on la réutilise telle quelle.
      closeSearch(true);
      if (state.view !== "favoris") {
        tabEvent("favoris", options.trigger || "tap");
        if (!options.retour) retour.vue("favoris");
      }
      state.view = "favoris";
      saveLive("favoris");
      document.body.setAttribute("data-bib-view", "favoris");
      setCurrent("favoris");
      // l'adresse est posée par retour.vue ; écrire location.hash ferait recharger tout l'accueil par le routeur
      if (String(window.location.hash || "") !== "#favoris") window.location.hash = "favoris";
      else if (!favoritesOpen()) window.dispatchEvent(new HashChangeEvent("hashchange"));
      return;
    }
    var avant = state.view;
    if (view !== avant && !options.retour) retour.vue(view);
    if (state.view === "favoris" || favoritesOpen()) {
      state.view = view; // l'écouteur « hashchange » plus bas ne doit pas repasser par l'Accueil
      try {
        if (window.location.hash) history.replaceState(history.state, "", window.location.pathname + window.location.search);
      } catch (_e) {}
      window.dispatchEvent(new HashChangeEvent("hashchange"));
    }
    if (!options.keepSearch) closeSearch(true);
    // une playlist ouverte se referme quand on change d'onglet ou qu'on retouche « Playlists »
    if (!options.keepPlaylist) state.pl = null;
    if (view !== avant) tabEvent(view, options.trigger || "tap");
    // Fluidité (19/12/2026, profil ralenti ×4) : la position et la rangée d'onglets se lisent AVANT de changer de
    // section. Lues après data-bib-view, elles forçaient tout le calcul de la nouvelle section en plein clic
    // (166 ms à la 1re ouverture de Samples, 58 ms ensuite). Le haut du contenu ne dépend pas de la section
    // (mesuré : 126 px Mac, 77 px iPhone sur chaque onglet) ; recadrer l'ancienne page revient au même, rien
    // n'est affiché entre les deux.
    if ($("[data-bib-tabs]") && !options.noScroll) {
      var top = contentTop();
      if (window.scrollY > top) window.scrollTo(0, top); // recadré tout de suite : la nouvelle section commence en haut
      // Crédits (Mac) : le navigateur redescendait la page de 84 px au dessin suivant, le titre passait sous la barre
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          if (state.view === view && ancrageCoupe && window.scrollY > top) window.scrollTo(0, top);
        });
      });
    }
    setCurrent(view);
    tenir(); // avant data-bib-view : ce changement-là cache déjà l'Accueil et raccourcit la page
    state.view = view;
    state.sortOpen = false;
    store.set("view", view);
    saveLive(view);
    document.body.setAttribute("data-bib-view", vueCss(view));
    switching = true;
    try {
      render();
    } finally {
      switching = false;
    }
  }

  // ---------- Rendu ----------
  function render() {
    if (!isHome()) return;
    renderCounts();
    decorateAlbums();
    renderAlbumTools();
    renderPlaylistTools();
    renderFoldTools();
    renderHomeFavorites();
    // En quittant Crédits, son tiroir se ferme (il est posé sur toute la page).
    if (vueCss(state.view) !== "credits" || state.q) document.body.classList.remove("cn-ouvert");
    // smo (19/12/2026) : de même, le tiroir des Samples (fiches pays, sample, artiste) se ferme hors de Samples.
    if ((state.view !== "samples" || state.q) && window.InfraSamplesMonde) window.InfraSamplesMonde.fermer();
    if (state.q) renderTracksView();
    else if (reuseKept(vueCss(state.view))) {
      if (vueCss(state.view) === "credits") montrerPartie(); // déjà prête
    } else if (state.view === "titres") renderTracksView();
    else if (state.view === "samples") renderSamplesView();
    else if (vueCss(state.view) === "credits") renderCreditsView();
    else if (state.view === "histoire") renderHistoireView();
    else if (state.view === "inspirations") renderInspirationsView();
    else if (state.view === "applications") renderAppsView();
    else if (state.view === "reglages") renderReglagesView();
    else if (state.view === "playlists" && state.pl) renderPlaylistView();
    else clearPanel();
    if (!state.q) markBuilt(vueCss(state.view));
    document.body.classList.toggle("bib-plopen", state.view === "playlists" && !!state.pl && !state.q);
    if (state.view === "accueil" && !state.q) renderAccueil();
  }

  // Nouvel accueil (maquette V2 du 13/12/2026, INFRA : « Oui, installe ») : accueil.js, chargé au premier rendu.
  var accueilJs = null;
  function loadAccueilJs() {
    if (window.InfraAccueil) return Promise.resolve(window.InfraAccueil);
    if (accueilJs) return accueilJs;
    accueilJs = new Promise(function (resolve, reject) {
      var s = document.createElement("script");
      s.src = scriptUrl
        ? new URL("accueil.js?v=" + (window.INFRA_BUILD_TAG || ""), scriptUrl).href
        : "assets/js/accueil.js";
      s.async = true;
      s.onload = function () {
        if (window.InfraAccueil) resolve(window.InfraAccueil);
        else reject(new Error("accueil"));
      };
      s.onerror = function () {
        accueilJs = null;
        reject(new Error("accueil"));
      };
      document.head.appendChild(s);
    });
    return accueilJs;
  }
  // Qui est INFRA (21/12/2026) : un seul texte pour l'accueil et À propos. Tout vient de ce qui est déjà déclaré
  // (llm/methode.md, credits.json) ; les nombres suivent le catalogue.
  document.addEventListener("click", function (e) {
    if (e.target.closest && e.target.closest("[data-qui-merci]") && window.InfraSections) window.InfraSections.aller("inspirations/merci");
  });
  window.InfraQui = function () {
    var n = data ? data.albums.length + " albums et " + data.tracks.length + " morceaux, produits, mixés et masterisés" : "Des albums produits, mixés et masterisés";
    return (
      '<p class="qui-un">INFRA<i class="infra-pt" aria-hidden="true"></i> est producteur à Marseille.</p>' +
      "<p>De longs samples qui gardent leur harmonie, transformés, qu’on fait respirer : c’est le NAFAS, « le souffle » en arabe, un genre créé ici. " +
      n + " chez INFRA<i class='infra-pt' aria-hidden='true'></i>, sur le label ANEMARE. Les artistes samplés sont nommés : la musique, ça se transmet.</p>" +
      '<p><button type="button" class="qui-merci" data-qui-merci>Merci à J Dilla, Nujabes et Samurai Champloo</button></p>'
    );
  };
  function renderAccueil() {
    loadAccueilJs().then(
      function (api) {
        if (!isHome() || state.view !== "accueil" || state.q) return;
        api.render({ data: data, fmtLong: fmtLong, pageKey: pageKey, loadApps: loadAppsJs,
          choix: function () { return enOrdre(PL_SONS[0]); },
          pochette: function (slug) { var a = data && data.albums.filter(function (x) { return String(x.page || "").indexOf("/" + slug + "-infra") >= 0 || x.slug === slug; })[0]; return a ? albumThumb(a) : ""; } });
      },
      function () {}
    );
  }

  function renderCounts() {
    if (!data) return;
    var n = {
      albums: data.albums.length,
      // seulement l'accueil réel, pas la copie d'écran d'un changement d'onglet (.bib-snap)
      playlists: $$(".home-screen .playlists-grid > li").filter(function (li) {
        return !li.closest(".bib-snap");
      }).length,
      titres: data.tracks.length
    };
    // INFRA 19/11/2026 : plus de nombres à côté des onglets (« on garde ça neutre »).
    void n;
    $$("[data-bib-tab] .n").forEach(function (span) {
      span.parentNode.removeChild(span);
    });
  }

  // Cartes d'album : « 7 titres · 24 min » sous le nom, ordre de tri (CSS order), 10 seulement sur l'accueil.
  function decorateAlbums() {
    var grid = albumsGrid();
    if (!grid) return;
    grid.classList.toggle("bib-list", state.view === "albums" && state.layout === "list");
    var items = $$(":scope > li", grid);
    var rank = {};
    if (data) {
      var sorted = data.albums.slice();
      if (state.albumSort === "az")
        sorted.sort(function (a, b) {
          return a.title.localeCompare(b.title, "fr");
        });
      if (state.albumSort === "duree")
        sorted.sort(function (a, b) {
          return b.secs - a.secs;
        });
      if (state.albumSort === "titres")
        sorted.sort(function (a, b) {
          return b.tracks.length - a.tracks.length;
        });
      sorted.forEach(function (a, i) {
        rank[pageKey(a.page)] = i;
      });
    }
    items.forEach(function (li, i) {
      var card = $("a.album-card", li);
      if (!card) return;
      var album = data && data.byPage[pageKey(card.getAttribute("href"))];
      if (album && !$(".bib-meta", card)) {
        var meta = document.createElement("span");
        meta.className = "bib-meta";
        meta.setAttribute("aria-hidden", "true");
        meta.textContent = album.tracks.length + " titres · " + fmtLong(album.secs);
        card.appendChild(meta);
      }
      if (album && !$(".bib-coverplay", li)) {
        var play = document.createElement("button");
        play.type = "button";
        play.className = "bib-coverplay";
        play.setAttribute("data-bib-albumplay", pageKey(card.getAttribute("href")));
        play.setAttribute("aria-label", "Lire " + album.title);
        play.title = "Lire";
        play.innerHTML = '<span class="bib-coverplay-hit">' + ICON.play + "</span>";
        li.appendChild(play);
      }
      var key = pageKey(card.getAttribute("href"));
      li.style.order = state.view === "albums" && rank[key] != null ? String(rank[key]) : "";
      li.classList.toggle("bib-hide-home", state.view === "accueil" && i >= HOME_ALBUMS);
    });
  }

  // Titre de la section Albums : toute la ligne ouvre l'onglet (accueil) ; somme + tri + grille/liste (onglet).
  function renderAlbumTools() {
    var head = $('.home-screen [data-module-id="albums"] .module-head');
    if (!head) return;
    var tools = $(".bib-sectools", head);
    if (!tools) {
      tools = document.createElement("span");
      tools.className = "bib-sectools";
      head.appendChild(tools);
    }
    var count = data ? data.albums.length : $$("li", albumsGrid() || document.createElement("ul")).length;
    if (state.view === "accueil") {
      tools.innerHTML = headButton('data-bib-goto="albums"', "Tous les albums (" + count + ")");
    } else if (state.view === "albums") {
      var all = data ? data.tracks : [];
      tools.innerHTML =
        (data
          ? headSum(
              count +
                " albums · " +
                fmtLong(
                  all.reduce(function (s, t) {
                    return s + t.seconds;
                  }, 0)
                )
            )
          : "") +
        sortButton(state.albumSort) +
        '<button type="button" class="bib-ico" data-bib-layout="grid" aria-pressed="' +
        (state.layout === "grid") +
        '" aria-label="Afficher en grille" title="Grille">' +
        ICON.grid +
        "</button>" +
        '<button type="button" class="bib-ico" data-bib-layout="list" aria-pressed="' +
        (state.layout === "list") +
        '" aria-label="Afficher en liste" title="Liste">' +
        ICON.list +
        "</button>";
    } else {
      tools.innerHTML = "";
    }
    var row = $('.home-screen [data-module-id="albums"] .bib-sortrow');
    if (state.view === "albums" && state.sortOpen) {
      if (!row) {
        row = document.createElement("div");
        row.className = "bib-sortrow";
        head.parentNode.insertBefore(row, head.nextSibling);
      }
      row.innerHTML = sortRow(["site", "az", "duree", "titres"], state.albumSort, "album");
    } else if (row) {
      row.remove();
    }
  }
  // Accueil : toute la ligne « Playlists » ouvre l'onglet ; onglet Playlists : somme ; durées « 5 h 14 ».
  function renderPlaylistTools() {
    var head = $('.home-screen [data-module-id="playlists"] .module-head');
    if (!head) return;
    var tools = $(".bib-sectools", head);
    if (!tools) {
      tools = document.createElement("span");
      tools.className = "bib-sectools";
      head.appendChild(tools);
    }
    var html = "";
    if (state.view === "accueil") html = headButton('data-bib-goto="playlists"', "Toutes les playlists");
    else if (state.view === "playlists") {
      html = headSum(PL_ORDER.length + " playlists");
    }
    if (tools.innerHTML !== html) tools.innerHTML = html;
    samplePlaylists();
    $$(".home-screen .playlist-card-meta").forEach(function (m) {
      var t = String(m.textContent || ""),
        f = t.replace(/(\d+) h (\d+) min/, function (_x, h, mn) {
          return h + " h " + String(mn).padStart(2, "0");
        });
      if (f !== t) m.textContent = f;
    });
  }
  // Playlists (INFRA, 13/12/2026, maquette « Playlists · 8 nouvelles » validée) : tes 4 playlists d'avant ne sont
  // plus montrées (elles restent dans Musique). 4 de tes morceaux seuls, rangés par tempo (lu dans les projets
  // Ableton ; 32 morceaux sans tempo vont seulement dans Mélange), et 4 avec les samples. Tout est joué en entier,
  // en lecture simple : tes morceaux dans le lecteur du site, les originaux en son seul (ton fichier, 15/12).
  // Ma sélection (INFRA, 22/12/2026 : « une playlist avec tous les sons que j'ai cités, en page d'accueil ») : les morceaux
  // nommés pendant l'interview, d'abord son parcours en 7 titres, dans cet ordre.
  var CHOIX = ("adc-13/08 kali/01 asase-yaa/03 trou-noir/07 naviguer/02 h-1-008/02 adc-13/11 ballades/05 h-1-008/11 kali/04 kali/05 kali/07 " +
    "asase-yaa/01 asase-yaa/09 asase-yaa/08 anunnaki/01 ballades/02 ballades/03 ballades/04 h-1-008/08 h-1-008/10 nahda/01 v-23pi56/01 " +
    "gaia/02 gaia/04 gaia/06 kali/06 kali/08 kali/09 kali/10 kali/11").split(" ");
  function rangChoix(t) {
    var m = String(t.src || "").match(/\/([^/]+\/\d\d)-[^/]*$/);
    return m ? CHOIX.indexOf(m[1]) : -1;
  }
  var PL_SONS = [
    { k: "choix", t: "Ma sélection", sub: "par où commencer", keep: function (t) { return rangChoix(t) >= 0; }, inOrder: true, rang: rangChoix },
    { k: "nuit", t: "Nuit", sub: "lents, moins de 100 BPM", keep: function (t) { return t.bpm > 0 && t.bpm < 100; } },
    { k: "groove", t: "Groove", sub: "100 à 119 BPM", keep: function (t) { return t.bpm >= 100 && t.bpm < 120; } },
    { k: "energie", t: "Énergie", sub: "120 BPM et plus", keep: function (t) { return t.bpm >= 120; } },
    { k: "melange", t: "Mélange", sub: "au hasard", keep: function () { return true; } },
    // 9 à 12 (INFRA, 13/12 : « tu mets 16 playlists… en gardant l'ordre, les premières comme t'as mis »)
    { k: "y2025", t: "2025", sub: "les albums sortis en 2025", keep: function (t) { return t.album.year === 2025; } },
    { k: "y2026", t: "2026", sub: "les albums sortis en 2026", keep: function (t) { return t.album.year === 2026; } },
    { k: "courts", t: "Courts", sub: "moins de 2 min 30", keep: function (t) { return t.seconds > 0 && t.seconds < 150; } },
    { k: "longs", t: "Longs", sub: "4 min et plus", keep: function (t) { return t.seconds >= 240; } },
    // 17 (INFRA, 13/12 : « 6 par ligne, 18 playlists ») : tous tes morceaux, dans l'ordre des albums
    { k: "disco", t: "Discographie", sub: "tous tes morceaux, dans l’ordre des albums", keep: function () { return true; }, inOrder: true }
  ];
  var PL_SMP = [
    { k: "orig", t: "Samples originaux" },
    { k: "duo", t: "Samples + INFRA" },
    { k: "time", t: "Voyage dans le temps" },
    { k: "y70", t: "Années 70" },
    // 13 à 16
    { k: "nuitmix", t: "Nuit mélangée", sub: "tes morceaux lents et leurs originaux" },
    { k: "energiemix", t: "Énergie mélangée", sub: "tes morceaux rapides et leurs originaux" },
    { k: "y8090", t: "Années 80-90", sub: "les originaux de 1980 à 1999, puis tes morceaux" },
    { k: "y2000", t: "Depuis 2000", sub: "les originaux depuis 2000, puis tes morceaux" },
    // 18
    { k: "groovemix", t: "Groove mélangée", sub: "tes morceaux de 100 à 119 BPM et leurs originaux" }
  ];
  // Ordre d'affichage : les 8 premières comme validées, puis les 8 nouvelles
  var PL_ORDER = ["choix", "nuit", "groove", "energie", "melange", "orig", "duo", "time", "y70",
    "y2025", "y2026", "courts", "longs", "nuitmix", "energiemix", "y8090", "y2000", "disco", "groovemix"];
  var SMP_FILTER = {
    y70: function (o) { return o.an >= 1970 && o.an < 1980; },
    y8090: function (o) { return o.an >= 1980 && o.an < 2000; },
    y2000: function (o) { return o.an >= 2000; },
    nuitmix: function (o) { return o.tb > 0 && o.tb < 100; },
    energiemix: function (o) { return o.tb >= 120; },
    groovemix: function (o) { return o.tb >= 100 && o.tb < 120; }
  };
  var PL_SUB = {};
  var SMP_BY_YEAR = { time: 1, y70: 1, y8090: 1, y2000: 1 };
  function shuffled(list) {
    var a = list.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1)),
        x = a[i];
      a[i] = a[j];
      a[j] = x;
    }
    return a;
  }
  // Étapes d'une playlist avec les samples : {smp: original} ou {trk: src, title}. Pour un morceau à plusieurs
  // samples : ses originaux à la suite, puis ton morceau (une seule fois).
  function smpSteps(k, origs) {
    if (k === "orig") return shuffled(origs).map(function (o) { return { smp: o }; });
    var list = SMP_FILTER[k] ? origs.filter(SMP_FILTER[k]) : origs;
    var groups = {},
      order = [];
    list.forEach(function (o) {
      var key = o.album + "|" + o.track;
      if (!groups[key]) {
        groups[key] = { src: o.src, title: o.track, origs: [], year: 9999 };
        order.push(key);
      }
      groups[key].origs.push(o);
      if (o.an && o.an < groups[key].year) groups[key].year = o.an;
    });
    var gs = order.map(function (key) { return groups[key]; });
    if (SMP_BY_YEAR[k])
      gs.sort(function (a, b) { return a.year - b.year; });
    else gs = shuffled(gs);
    var steps = [];
    gs.forEach(function (g) {
      g.origs
        .slice()
        .sort(function (a, b) { return (a.an || 9999) - (b.an || 9999); })
        .forEach(function (o) { steps.push({ smp: o }); });
      if (g.src) steps.push({ trk: g.src, title: g.title });
    });
    return steps;
  }
  function plCard(k, title, meta, covers, sub, rank) {
    var li = document.createElement("li");
    li.className = "bib-smp-pl" + (rank >= 6 ? " bib-pl-more" : "");
    li.innerHTML =
      '<a class="media-card album-card playlist-card" href="#" data-bib-smpmix="' + k + '" aria-label="Ouvrir la playlist ' +
      esc(title) + '" title="' + esc(title + (sub ? " · " + sub : "")) + '"><span class="playlist-thumb" aria-hidden="true">' +
      covers.slice(0, 4).map(function (u) {
        return '<img class="playlist-cover-tile" src="' + esc(u) + '" alt="" loading="lazy" decoding="async">';
      }).join("") +
      '</span><span class="playlist-card-title">' + esc(title) + '</span><span class="playlist-card-meta">' + esc(meta) + "</span></a>";
    return li;
  }
  function samplePlaylists() {
    var grid = $(".home-screen .playlists-grid"),
      api = window.InfraSamples;
    if (!grid) return;
    if (!data) {
      loadData().then(samplePlaylists, function () {});
      return;
    }
    if (!api) {
      // samples.js n'est chargé qu'au premier besoin : ici, pour les playlists avec les samples
      if (!samplePlaylists.script) {
        samplePlaylists.script = true;
        loadSamplesJs().then(samplePlaylists, function () {});
      }
      return;
    }
    if (typeof api.originals !== "function") return;
    var origs = api.originals();
    if (!origs) {
      if (!samplePlaylists.loading && typeof api.load === "function") {
        samplePlaylists.loading = true;
        api.load().then(samplePlaylists, function () {});
      }
      return;
    }
    if ($("[data-bib-smpmix]", grid)) return;
    document.body.classList.add("bib-pl8");
    PL_ORDER.forEach(function (k, rank) {
      var p = PL_SONS.filter(function (x) { return x.k === k; })[0];
      if (p) {
        var list = data.tracks.filter(p.keep),
          secs = list.reduce(function (n, t) { return n + t.seconds; }, 0),
          covers = [];
        (p.rang ? enOrdre(p) : shuffled(list)).forEach(function (t) {
          var u = albumThumb(t.album);
          if (covers.indexOf(u) < 0) covers.push(u);
        });
        grid.appendChild(plCard(p.k, p.t, list.length + " titres · " + fmtLong(secs), covers, p.sub, rank));
        return;
      }
      p = PL_SMP.filter(function (x) { return x.k === k; })[0];
      if (!p) return;
      var steps = smpSteps(p.k, origs),
        nS = steps.filter(function (s) { return s.smp; }).length,
        nT = steps.filter(function (s) { return s.trk; }).length,
        cv = [];
      steps.some(function (s) {
        var tr = s.smp ? null : data.tracks.filter(function (t) { return t.src === s.trk; })[0],
          u = s.smp ? s.smp.cover : tr ? albumThumb(tr.album) : "";
        if (u && cv.indexOf(u) < 0) cv.push(u);
        return cv.length >= 4;
      });
      var meta = p.k === "orig" ? nS + " originaux · en entier" : nS + " + " + nT + " morceaux";
      var sub =
        p.sub ||
        (p.k === "orig" ? "les morceaux d’origine, en entier"
        : p.k === "time" ? "du plus ancien au plus récent, chacun puis le morceau d’INFRA"
        : p.k === "duo" ? "les originaux d’un morceau, puis ton morceau, au hasard"
        : "les originaux des années 70, puis tes morceaux");
      PL_SUB[p.k] = sub;
      grid.appendChild(plCard(p.k, p.t, meta, cv, sub, rank));
    });
  }
  // Lecture d'une playlist : tes morceaux par le lecteur du site ; avec les samples, un enchaîneur passe de
  // l'original (son seul) à ton morceau, et le titre de l'original s'affiche dans le lecteur du site.
  var orch = { steps: [], k: -1, on: false, name: "", expect: "", tick: 0, started: 0, heard: false };
  // Toucher une playlist l'ouvre (INFRA, 13/12 : « tu rentres dedans… tu vois la liste… et après t'appuies sur
  // play ») : sa liste dans l'onglet Playlists ; ▶ ou une ligne lance la lecture à partir de là.
  function plDef(k) {
    return PL_SONS.filter(function (p) { return p.k === k; })[0] || PL_SMP.filter(function (p) { return p.k === k; })[0] || null;
  }
  function enOrdre(p) {
    var l = data.tracks.filter(p.keep);
    return p.rang ? l.sort(function (a, b) { return p.rang(a) - p.rang(b); }) : l;
  }
  function openPlaylist(k) {
    var p = plDef(k);
    if (!p || !data) return;
    var api = window.InfraSamples,
      origs = api && api.originals ? api.originals() : null;
    var sons = PL_SONS.indexOf(p) >= 0;
    if (!sons && !origs) return;
    state.pl = {
      k: k,
      p: p,
      sons: sons,
      tracks: sons ? (p.inOrder ? enOrdre(p) : shuffled(data.tracks.filter(p.keep))) : null,
      steps: sons ? null : smpSteps(k, origs)
    };
    tabEvent("playlist_" + k, "tap");
    if (state.view !== "playlists") selectView("playlists", { keepPlaylist: true });
    else render();
    window.scrollTo(0, 0);
  }
  function closePlaylist() {
    var y = state.pl ? state.pl.y : null;
    state.pl = null;
    render();
    if (y != null) window.scrollTo(0, y); // on retrouve la playlist là où on l'avait touchée
  }
  function playSteps(steps, from) {
    // ton morceau en cours se met en pause : l'original commence
    if (nowState().playing) {
      var tg = $(".global-transport [data-transport-toggle]");
      if (tg) tg.click();
    }
    orch.steps = steps;
    orch.name = state.pl && state.pl.p ? state.pl.p.t : "";
    plq.key = "";
    orch.k = (from || 0) - 1;
    orch.on = true;
    clearInterval(orch.tick);
    orch.tick = setInterval(orchTick, 250);
    orchNext(1);
  }
  var PL_PLAY =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M8 5.5v13a1 1 0 0 0 1.5.86l10.4-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z"/></svg>';
  function stepRow(s, i, now) {
    if (s.trk) {
      var t = data.tracks.filter(function (x) { return x.src === s.trk; })[0];
      if (!t) return "";
      var api = libFavApi(),
        path = api ? api.pathOf(t.src) : "",
        isNow = !!(now && path && now.path === path);
      return (
        '<li class="bib-li bib-plrow' + (isNow ? " now" + (now.playing ? " playing-now" : "") : "") + '" data-bib-path="' + esc(path) +
        '" data-bib-stepi="' + i + '"><button type="button" class="bib-row" data-bib-plstep="' + i + '" aria-label="' +
        esc(t.title + ", " + t.album.title + ", " + fmt(t.seconds)) + '"><span class="bib-lead" aria-hidden="true"><span class="n">' + (i + 1) +
        "</span>" + EQ + '<span class="hp hp-play">' + ICON.play + '</span><span class="hp hp-pause">' + PAUSE + "</span></span>" +
        '<span class="bib-thumb"><img src="' + esc(albumThumb(t.album)) + '" alt="" loading="lazy" decoding="async">' + EQ + "</span>" +
        '<span class="tx"><span class="t">' + esc(t.title) + '</span><span class="a">' + esc(t.album.title) + "</span></span>" +
        '<span class="al" aria-hidden="true">' + esc(t.album.title) + (t.album.year ? '<span class="y"> · ' + t.album.year + "</span>" : "") +
        '</span><span class="d">' + fmt(t.seconds) + "</span></button><span></span></li>"
      );
    }
    var o = s.smp;
    return (
      '<li class="bib-li bib-plrow bib-plsmp" data-bib-stepi="' + i + '"><button type="button" class="bib-row" data-bib-plstep="' + i +
      '" aria-label="' + esc(o.t + ", " + o.a + ", sample de " + o.track) + '"><span class="bib-lead" aria-hidden="true"><span class="n">' + (i + 1) +
      "</span>" + EQ + '<span class="hp hp-play">' + ICON.play + '</span><span class="hp hp-pause">' + PAUSE + "</span></span>" +
      '<span class="bib-thumb">' + (o.cover ? '<img src="' + esc(o.cover) + '" alt="" loading="lazy" decoding="async">' : "") + EQ + "</span>" +
      '<span class="tx"><span class="t">' + esc(o.t) + '</span><span class="a">' + esc(o.a + (o.an ? " · " + o.an : "")) + "</span></span>" +
      '<span class="al" aria-hidden="true">' + esc(o.a + (o.an ? " · " + o.an : "")) + '<span class="y"> · sample de ' + esc(o.track) + "</span></span>" +
      '<span class="d">original</span></button><span></span></li>'
    );
  }
  function renderPlaylistView() {
    var p = panel(),
      pl = state.pl;
    if (!p || !pl) return;
    var now = nowState(),
      rows = "",
      meta = "";
    if (pl.sons) {
      shownTracks = pl.tracks;
      rows = pl.tracks.map(function (t, i) { return trackRow(t, i, now); }).join("");
      meta = pl.tracks.length + " titres · " + fmtLong(pl.tracks.reduce(function (n, t) { return n + t.seconds; }, 0));
    } else {
      rows = pl.steps.map(function (s, i) { return stepRow(s, i, now); }).join("");
      var nS = pl.steps.filter(function (s) { return s.smp; }).length,
        nT = pl.steps.length - nS;
      meta = nS + " originaux en entier" + (nT ? " · " + nT + " de tes morceaux" : "");
    }
    var card = $('.playlists-grid [data-bib-smpmix="' + pl.k + '"] .playlist-thumb');
    p.innerHTML =
      '<div class="bib-plhead"><button type="button" class="bib-link bib-plback" data-bib-plback>‹ Playlists</button>' +
      '<div class="bib-plhero"><span class="playlist-thumb bib-plcover" aria-hidden="true">' + (card ? card.innerHTML.replace(/ loading="lazy"/g, "") : "") + "</span>" +
      '<div class="bib-plinfo"><h2>' + esc(pl.p.t) + "</h2><p>" + esc(pl.p.sub || PL_SUB[pl.k] || "") + '</p><p class="bib-plmeta">' + esc(meta) + "</p>" +
      '<button type="button" class="bib-plplay" data-bib-plstep="0" aria-label="Lire la playlist ' + esc(pl.p.t) + '">' + PL_PLAY +
      "<span>Lecture</span></button></div></div></div>" +
      '<ul class="bib-list-rows bib-pllist">' + rows + "</ul>";
    syncPlRows();
  }
  // Ligne en cours dans une playlist avec les samples : l'original ou ton morceau joué par l'enchaîneur
  function syncPlRows() {
    var p = $("[data-bib-panel]"),
      pl = state.pl;
    if (!p || !pl || pl.sons) return;
    var mine = orch.on && orch.steps === pl.steps,
      b = window.InfraSamples && window.InfraSamples.bgState ? window.InfraSamples.bgState() : null;
    if (!mine) {
      $$("li.bib-plsmp", p).forEach(function (li) { li.classList.remove("now", "playing-now"); });
      return;
    }
    // une seule ligne allumée : l'étape en cours (l'original, ou ton morceau)
    var playingTrack = nowState().playing;
    $$("li[data-bib-stepi]", p).forEach(function (li) {
      var on = Number(li.getAttribute("data-bib-stepi")) === orch.k,
        smp = li.classList.contains("bib-plsmp");
      li.classList.toggle("now", on);
      li.classList.toggle("playing-now", on && (smp ? !!(b && b.playing) : playingTrack));
    });
  }
  function orchStop() {
    if (!orch.on) return;
    orch.on = false;
    clearInterval(orch.tick);
    var api = window.InfraSamples;
    if (api && api.bgStop) api.bgStop();
    var root = $(".global-transport");
    if (root) root.classList.remove("bib-ext");
    extOverlay(null);
    plqSync();
  }
  // Plein écran du site pendant un original (A39, INFRA : « en mode playlist, c'est comme si tu écoutais mes
  // musiques : en plein écran la cover, et juste suivant / précédent, pas tout ce qui est lié au sample ») :
  // le même plein écran que tes morceaux, peint avec la pochette, le titre, l'artiste et le temps de l'original.
  function fmtTime(sec) {
    sec = Math.max(0, Math.floor(sec || 0));
    return Math.floor(sec / 60) + ":" + ("0" + (sec % 60)).slice(-2);
  }
  function extOverlay(o, b) {
    var ov = $("#infraNowPlayingOverlay");
    if (!ov) return;
    // un attribut, pas une classe : le lecteur du site réécrit les classes du plein écran
    if (!o) {
      if (ov.hasAttribute("data-bib-ext")) ov.removeAttribute("data-bib-ext");
      return;
    }
    if (!ov.hasAttribute("data-bib-ext")) ov.setAttribute("data-bib-ext", "");
    var cv = $("[data-now-playing-cover]", ov),
      tt = $("[data-now-playing-title]", ov),
      al = $("[data-now-playing-album]", ov),
      cu = $("[data-now-playing-current]", ov),
      du = $("[data-now-playing-duration]", ov),
      fi = $("[data-now-playing-fill]", ov),
      pa = $("[data-now-playing-panel]", ov),
      t = b ? b.time : 0,
      d = b ? b.dur : 0,
      artist = String(o.a || "").replace(/[\s,]+$/, ""),
      line = artist + (o.an ? " · " + o.an : "");
    if (cv && o.cover && cv.getAttribute("src") !== o.cover) {
      cv.removeAttribute("srcset");
      cv.setAttribute("src", o.cover);
      cv.setAttribute("alt", "Pochette " + o.t);
    }
    if (tt && tt.textContent !== o.t) tt.textContent = o.t;
    if (al && al.textContent !== line) {
      al.textContent = line;
      al.removeAttribute("href");
    }
    if (cu) cu.textContent = fmtTime(t);
    if (du) du.textContent = "-" + fmtTime(d - t);
    if (fi) fi.style.width = (d > 0 ? Math.min(100, (t / d) * 100) : 0) + "%";
    if (pa) pa.classList.toggle("is-playing", !!(b && b.playing));
    var pp = $("[data-now-playing-toggle]", ov),
      on = !!(b && b.playing);
    if (pp && pp.classList.contains("is-on") !== on) {
      pp.classList.toggle("is-on", on);
      pp.setAttribute("aria-label", on ? "Pause" : "Lecture");
    }
  }
  function orchNext(dir) {
    if (!orch.on) return;
    orch.k += dir;
    if (orch.k < 0) orch.k = 0;
    var s = orch.steps[orch.k];
    if (!s) return orchStop();
    var api = window.InfraSamples,
      lib = window.InfraLibraryPlayback;
    orch.started = Date.now();
    orch.heard = false;
    if (s.smp) {
      orch.expect = "";
      // précédent depuis ton morceau : il se met en pause, l'original commence (sinon la playlist s'arrêtait)
      if (nowState().playing) {
        var tg0 = $(".global-transport [data-transport-toggle]");
        orch.own = true;
        if (tg0) tg0.click();
        orch.own = false;
      }
      if (!api || !api.playOriginal(s.smp.y, function () { orchNext(1); })) return orchNext(dir || 1);
    } else {
      if (api && api.bgStop) api.bgStop();
      var fav = libFavApi();
      orch.expect = fav ? fav.pathOf(s.trk) : "";
      if (!lib || !lib.playPaths([s.trk], 0)) return orchNext(dir || 1);
    }
    orchTick();
  }
  // « À suivre » de la playlist (A41, INFRA : « fais afficher À suivre, comme si c'était mes musiques ») : le
  // lecteur du site ne connaît qu'un titre à la fois pendant une playlist ; on montre la suite de la playlist
  // (originaux et tes morceaux) dans un « À suivre » identique au sien, à la même place. Toucher une ligne y saute.
  var plq = { open: false, key: "", gen: 0 };
  function plqRow(st0, i, pos, cur) {
    var t = st0.trk ? data.tracks.filter(function (x) { return x.src === st0.trk; })[0] : null,
      o = st0.smp,
      title = o ? o.t : t ? t.title : "",
      sub = o ? String(o.a || "").replace(/[\s,]+$/, "") + (o.an ? " · " + o.an : "") : t ? t.album.title : "",
      img = o ? o.cover : t ? albumThumb(t.album) : "",
      dur = t ? fmt(t.seconds) : "";
    if (!title) return "";
    return (
      '<button type="button" class="now-playing-up-next-item' + (cur ? " is-current" : "") + '" data-bib-plq="' + i + '" aria-label="' +
      esc((cur ? "En lecture " : "Lire ") + title) + '"' + (cur ? ' aria-current="true"' : "") + ">" +
      (cur
        ? '<span class="now-playing-up-next-number now-playing-up-next-eq-wrap" aria-hidden="true"><span class="now-playing-up-next-eq" aria-hidden="true"><span></span><span></span><span></span><span></span></span></span>'
        : '<span class="now-playing-up-next-number">' + ("0" + pos).slice(-2) + "</span>") +
      '<span class="now-playing-up-next-thumb-wrap"><img class="now-playing-up-next-thumb" alt="" decoding="async" loading="' + (pos < 6 ? "eager" : "lazy") + '" src="' + esc(img) + '"></span>' +
      '<span class="now-playing-up-next-meta"><span class="now-playing-up-next-title">' + esc(title) + "</span>" +
      (sub ? '<span class="now-playing-up-next-album">' + esc(sub) + "</span>" : "") + "</span>" +
      '<span class="now-playing-up-next-duration">' + esc(dur) + "</span></button>"
    );
  }
  function plqSync() {
    var ov = $("#infraNowPlayingOverlay");
    if (!ov) return;
    if (!orch.on) {
      if (ov.hasAttribute("data-bib-pl")) ov.removeAttribute("data-bib-pl");
      plq.open = false;
      return;
    }
    if (!ov.hasAttribute("data-bib-pl")) ov.setAttribute("data-bib-pl", "");
    var coreSec = $("[data-now-playing-queue]", ov),
      coreSheet = $("[data-now-playing-queue-sheet]", ov),
      sec = $(".bib-plq-sec", ov),
      sheet = $(".bib-plq-sheet", ov);
    if (!sec && coreSec) {
      sec = document.createElement("section");
      sec.className = "now-playing-up-next bib-plq-sec";
      sec.setAttribute("aria-label", "Titres suivants de la playlist");
      sec.innerHTML =
        '<button class="now-playing-up-next-toggle" type="button" data-bib-plq-toggle aria-expanded="false"><span>À suivre</span>' +
        '<span class="now-playing-up-next-count" data-bib-plq-count></span></button>';
      coreSec.parentNode.insertBefore(sec, coreSec.nextSibling);
    }
    if (!sheet && coreSheet) {
      sheet = document.createElement("div");
      sheet.className = "now-playing-queue-sheet bib-plq-sheet";
      sheet.hidden = true;
      sheet.innerHTML =
        '<div class="now-playing-queue-dim" data-bib-plq-close aria-hidden="true"></div>' +
        '<div class="now-playing-queue-panel" role="dialog" aria-label="À suivre">' +
        '<button class="now-playing-queue-handle" type="button" data-bib-plq-close aria-label="Fermer À suivre"><span aria-hidden="true"></span></button>' +
        '<div class="now-playing-queue-header"><div><div class="now-playing-up-next-heading">À suivre</div>' +
        '<div class="now-playing-queue-subtitle" data-bib-plq-name></div></div>' +
        '<button class="now-playing-queue-close" type="button" data-bib-plq-close aria-label="Fermer À suivre">Fermer</button></div>' +
        '<div class="now-playing-up-next-list" data-bib-plq-list></div></div>';
    }
    // même place que celui du site : sous le lecteur sur ordinateur, feuille qui monte sur téléphone
    if (sheet && coreSheet && (sheet.parentNode !== coreSheet.parentNode || sheet.previousSibling !== coreSheet))
      coreSheet.parentNode.insertBefore(sheet, coreSheet.nextSibling);
    if (!sec || !sheet) return;
    var inline = ov.classList.contains("is-queue-inline"),
      show = inline || (plq.open && document.body.classList.contains("now-playing-open"));
    // Entrée et sortie jouées en entier (14/12/2026) : reflow forcé avant is-visible (un seul rAF pouvait sauter la
    // transition) ; à la fermeture, caché seulement à la fin de la transition du panneau (jeton : réouverture).
    if (!sheet.hidden && sheet.classList.contains("is-visible") !== show) {
      sheet.setAttribute("aria-hidden", show ? "false" : "true");
      plqSheetShow(sheet, show, inline);
    } else if (sheet.hidden && show) {
      sheet.setAttribute("aria-hidden", "false");
      plqSheetShow(sheet, true, inline);
    }
    var tgl = $("[data-bib-plq-toggle]", sec);
    if (tgl) tgl.setAttribute("aria-expanded", show && !inline ? "true" : "false");
    var left = Math.max(0, orch.steps.length - orch.k - 1),
      cnt = $("[data-bib-plq-count]", sec);
    if (cnt && cnt.textContent !== String(left || "")) {
      cnt.textContent = left ? String(left) : "";
      cnt.hidden = !left;
    }
    var nm = $("[data-bib-plq-name]", sheet);
    if (nm && nm.textContent !== (orch.name || "Playlist")) nm.textContent = orch.name || "Playlist";
    var key = orch.k + "|" + orch.steps.length + "|" + (orch.steps[0] && (orch.steps[0].trk || orch.steps[0].smp.y));
    if (key === plq.key || !show) return;
    plq.key = key;
    var html = "";
    for (var i = orch.k, pos = 0; i < orch.steps.length && pos <= 48; i++, pos++)
      html += plqRow(orch.steps[i], i, pos, i === orch.k);
    var list = $("[data-bib-plq-list]", sheet);
    if (list) {
      list.innerHTML = html;
      list.scrollTop = 0;
    }
  }
  function plqSheetShow(sheet, show, inline) {
    var gen = ++plq.gen;
    if (show) {
      sheet.hidden = false;
      void sheet.offsetWidth;
      sheet.classList.add("is-visible");
      return;
    }
    sheet.classList.remove("is-visible");
    var panel = $(".now-playing-queue-panel", sheet);
    if (!panel || inline || reduced()) {
      sheet.hidden = true;
      return;
    }
    var t = 0;
    function finish(e) {
      if (e && (e.target !== panel || e.propertyName !== "transform")) return;
      panel.removeEventListener("transitionend", finish);
      clearTimeout(t);
      if (gen === plq.gen) sheet.hidden = true;
    }
    panel.addEventListener("transitionend", finish);
    t = setTimeout(finish, 320);
  }
  function orchArrows() {
    // lecture / pause compris : lors d'une première visite, le site les grisait (aucun de tes morceaux chargé)
    $$("[data-transport-next],[data-transport-prev],[data-now-playing-next],[data-now-playing-prev],[data-transport-toggle],[data-now-playing-toggle]").forEach(function (b) {
      if (b.disabled) b.disabled = false;
      if (b.getAttribute("aria-disabled") === "true") b.removeAttribute("aria-disabled");
    });
  }
  function orchTick() {
    syncPlRows();
    if (!orch.on) return;
    var s = orch.steps[orch.k],
      api = window.InfraSamples,
      root = $(".global-transport"),
      now = nowState();
    if (!s) return orchStop();
    orchArrows();
    plqSync();
    if (s.smp) {
      var b = api && api.bgState ? api.bgState() : null;
      // tu as lancé autre chose dans le site : la playlist s'arrête
      if (now.playing && Date.now() - orch.started > 2500) return orchStop();
      if (b && b.playing) orch.heard = true;
      // iPhone : la vidéo ne démarre pas sans toucher l'écran ; on passe à ton morceau plutôt que d'attendre
      if (!orch.heard && Date.now() - orch.started > 12000) return orchNext(1);
      extOverlay(s.smp, b);
      // visite neuve : la barre « en attente » (ton dernier morceau) réécrivait son titre par-dessus l'original
      if (root && root.classList.contains("bib-idle")) clearIdleMark();
      if (root) {
        root.classList.add("bib-ext");
        root.classList.toggle("is-playing", !!(b && b.playing));
        var wrap = $("[data-transport-now]", root),
          tt = $("[data-transport-now-title]", root),
          al = $("[data-transport-now-album]", root);
        if (wrap) wrap.hidden = false;
        if (tt && tt.textContent !== s.smp.t) tt.textContent = s.smp.t;
        // temps et barre d'avancée de l'original (avant : ceux de ton morceau précédent restaient affichés)
        var mc = $("[data-transport-mini-current]", root),
          md = $("[data-transport-mini-duration]", root),
          mf = $("[data-transport-mini-fill]", root),
          bt = b ? b.time || 0 : 0,
          bd = b ? b.dur || 0 : 0;
        if (mc) mc.textContent = fmtTime(bt);
        if (md) md.textContent = fmtTime(bd);
        if (mf) mf.style.width = (bd > 0 ? Math.min(100, (bt / bd) * 100) : 0) + "%";
        var line = s.smp.a + (s.smp.an ? " · " + s.smp.an : "") + " · sample de " + s.smp.track;
        if (al && al.textContent !== line) {
          al.textContent = line;
          al.hidden = false;
          al.removeAttribute("href");
        }
      }
    } else {
      if (root) root.classList.remove("bib-ext");
      extOverlay(null);
      // un autre titre que celui de la playlist : tu as choisi autre chose, la playlist s'arrête
      if (now.path && orch.expect && now.path !== orch.expect && Date.now() - orch.started > 3000) orchStop();
    }
  }
  window.InfraPlaylistOrchestrator = {
    // état lisible (tests, diagnostic) : rien de privé
    state: function () {
      var st0 = orch.steps[orch.k];
      return { on: orch.on, k: orch.k, n: orch.steps.length, original: !!(st0 && st0.smp), queueOpen: plq.open };
    },
    onTrackEnded: function () {
      if (!orch.on || !orch.steps[orch.k] || !orch.steps[orch.k].trk) return false;
      setTimeout(function () { orchNext(1); }, 0);
      return true;
    }
  };
  // Pendant un original : lecture / pause, suivant et précédent du lecteur du site pilotent la playlist.
  document.addEventListener(
    "click",
    function (e) {
      if (!orch.on || orch.own || !e.target || !e.target.closest) return;
      var qt = e.target.closest("[data-bib-plq-toggle]"),
        qc = e.target.closest("[data-bib-plq-close]"),
        qr = e.target.closest("[data-bib-plq]");
      if (qt || qc || qr) {
        e.preventDefault();
        e.stopImmediatePropagation();
        var ovq = $("#infraNowPlayingOverlay"),
          shq = ovq && $(".bib-plq-sheet", ovq),
          pnq = ovq && $("[data-now-playing-panel]", ovq);
        if (qt && ovq && ovq.classList.contains("is-queue-inline") && shq && pnq) {
          // ordinateur : comme le sien, le bouton descend à « À suivre », un 2e clic remonte
          var tq = Math.max(0, shq.offsetTop - 66);
          pnq.scrollTo({ top: pnq.scrollTop >= tq - 4 ? 0 : tq, behavior: reduced() ? "auto" : "smooth" });
        } else if (qt) plq.open = !plq.open;
        else if (qc) plq.open = false;
        else {
          var to = Number(qr.getAttribute("data-bib-plq"));
          if (to !== orch.k) {
            orch.k = to - 1;
            orchNext(1);
          }
        }
        plqSync();
        return;
      }
      var nx = e.target.closest("[data-transport-next],[data-now-playing-next]"),
        pv = e.target.closest("[data-transport-prev],[data-now-playing-prev]"),
        tg = e.target.closest("[data-transport-toggle],[data-now-playing-toggle]"),
        s = orch.steps[orch.k];
      if (s && s.smp) {
        // barre touchée : le plein écran s'ouvre (celui du site), on le repeint aussitôt sur l'original
        if (e.target.closest(".global-transport [data-transport-now]")) {
          setTimeout(orchTick, 0);
          setTimeout(orchTick, 120);
        }
        // pas d'avance dans l'original ni de favori : ce n'est pas un de tes morceaux
        if (e.target.closest("[data-now-playing-progress],[data-now-playing-favorite],[data-transport-mini-progress],[data-transport-favorite]")) {
          e.preventDefault();
          e.stopImmediatePropagation();
          return;
        }
      }
      if (!nx && !pv && !(tg && s && s.smp)) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      if (nx) orchNext(1);
      else if (pv) orchNext(-1);
      else if (window.InfraSamples && window.InfraSamples.bgToggle) {
        window.InfraSamples.bgToggle();
        setTimeout(orchTick, 300);
      }
    },
    true
  );
  // ---------- Un sample dans la barre du bas (INFRA, 21/12/2026) ----------
  // La barre montre toujours ce qu'on entend : titre, artiste, temps, pause, suivant, précédent ; la toucher rouvre le
  // sample en grand. À la fin du sample, elle reprend ton morceau là où il en était.
  var smpBarre = { on: false, avant: null };
  // La selekta de la page Merci (selekta.js) passe par la même barre ; un morceau ou un sample qui démarre la ferme.
  function sourceBarre() {
    var se = window.InfraSelekta,
      sm = window.InfraSamples,
      b = sm && sm.barre ? sm.barre() : null;
    if (se && se.barre()) {
      if (orch.on || (se.depuis() > 900 && (nowState().playing || (b && b.playing)))) se.fermer();
      else return se;
    }
    return sm;
  }
  // Tout se tait avant un autre son (saufSelekta : c'est elle qui reprend)
  window.InfraSilence = function (saufSelekta) {
    var sm = window.InfraSamples,
      b = sm && sm.barre ? sm.barre() : null,
      tg = $(".global-transport [data-transport-toggle]"),
      se = window.InfraSelekta;
    if (b && b.playing) sm.basculer();
    if (!saufSelekta && se) se.fermer();
    if (nowState().playing && tg) {
      var on = smpBarre.on;
      smpBarre.on = false; // la barre peut montrer un sample : le clic doit atteindre le morceau
      tg.click();
      smpBarre.on = on;
    }
  };
  function smpTick() {
    var api = sourceBarre(),
      root = $(".global-transport"),
      b = !orch.on && api && api.barre ? api.barre() : null;
    if (!root) return;
    var tt = $("[data-transport-now-title]", root),
      al = $("[data-transport-now-album]", root),
      mc = $("[data-transport-mini-current]", root),
      md = $("[data-transport-mini-duration]", root),
      mf = $("[data-transport-mini-fill]", root);
    if (!b) {
      if (!smpBarre.on) return;
      smpBarre.on = false;
      root.classList.remove("bib-ext", "bib-smp");
      // un morceau vient de démarrer et a déjà écrit son nom : on ne remet pas l'ancien (22/12/2026)
      if (tt && tt.textContent !== smpBarre.ecrit) {
        root.classList.toggle("is-playing", nowState().playing);
        return;
      }
      var a = smpBarre.avant || {};
      if (tt && a.t != null) tt.textContent = a.t;
      if (al) {
        al.textContent = a.al || "";
        al.hidden = !a.al;
        if (a.href) al.setAttribute("href", a.href);
      }
      if (mc) mc.textContent = a.mc || "";
      if (md) md.textContent = a.md || "";
      if (mf) mf.style.width = a.mf || "0%";
      root.classList.toggle("is-playing", nowState().playing);
      return;
    }
    if (!smpBarre.on) {
      smpBarre.on = true;
      if (root.classList.contains("bib-idle")) clearIdleMark();
      smpBarre.avant = {
        t: tt && tt.textContent, al: al && al.textContent, href: al && al.getAttribute("href"),
        mc: mc && mc.textContent, md: md && md.textContent, mf: mf && mf.style.width
      };
      root.classList.add("bib-ext", "bib-smp");
    }
    orchArrows();
    root.classList.toggle("is-playing", !!b.playing);
    var wrap = $("[data-transport-now]", root),
      ligne = b.phase === "track" ? "INFRA" : String(b.a || "").replace(/[\s,]+$/, "") + (b.track ? " · samplé dans " + b.track : "");
    if (wrap) wrap.hidden = false;
    if (tt && tt.textContent !== b.t) tt.textContent = b.t;
    smpBarre.ecrit = tt && tt.textContent;
    if (al && al.textContent !== ligne) {
      al.textContent = ligne;
      al.hidden = false;
      al.removeAttribute("href");
    }
    if (mc) mc.textContent = fmtTime(b.time);
    if (md) md.textContent = fmtTime(b.dur);
    if (mf) mf.style.width = (b.dur > 0 ? Math.min(100, (b.time / b.dur) * 100) : 0) + "%";
  }
  setInterval(smpTick, 250);
  document.addEventListener(
    "click",
    function (e) {
      if (!smpBarre.on || orch.on || !e.target || !e.target.closest) return;
      // un clic envoyé par le code (samples.js met ton morceau en pause) n'est pas un geste
      if (!e.isTrusted && !e.infraGeste) return;
      var bar = e.target.closest(".global-transport"),
        api = sourceBarre();
      if (!bar || !api) return;
      var pris = true;
      if (e.target.closest("[data-transport-toggle]")) api.basculer();
      else if (e.target.closest("[data-transport-next]")) api.aller(1);
      else if (e.target.closest("[data-transport-prev]")) api.aller(-1);
      else if (e.target.closest("[data-transport-now]")) api.agrandir();
      else if (!e.target.closest("[data-transport-mini-progress],[data-transport-favorite]")) pris = false;
      if (!pris) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      setTimeout(smpTick, 60);
    },
    true
  );
  // Un seul son à la fois : une comparaison A/B des Crédits ou un clip met le sample en pause.
  document.addEventListener("infra:autre-son", function () {
    var api = sourceBarre(),
      b = api && api.barre ? api.barre() : null;
    if (b && b.playing) api.basculer();
  });
  // Clips et Applications : repliés par défaut ; toute la ligne du titre déplie / replie.
  function renderFoldTools() {
    ["clips", "apps"].forEach(function (id) {
      var open = !!state.open[id];
      document.body.classList.toggle("bib-" + id + "-open", open);
      var head = $('.home-screen [data-module-id="' + id + '"] .module-head');
      if (!head) return;
      var tools = $(".bib-sectools", head);
      if (!tools) {
        tools = document.createElement("span");
        tools.className = "bib-sectools";
        head.appendChild(tools);
      }
      var html = headButton('data-bib-fold="' + id + '"', id === "clips" ? "Clips" : "Applications", open);
      if (tools.innerHTML !== html) tools.innerHTML = html;
    });
  }
  function toggleFold(id) {
    state.open[id] = !state.open[id];
    store.set(id + "Open", state.open[id]);
    if (id === "clips" && !state.open.clips) {
      var close = $('.home-screen [data-module-id="clips"] [data-clip-close]');
      var player = $('.home-screen [data-module-id="clips"] [data-clip-shell]');
      if (close && player && !player.hidden) close.click();
    }
    renderFoldTools();
    var again = $('[data-bib-fold="' + id + '"]');
    if (again) again.focus({ preventScroll: true });
  }

  // « Favoris » : les 4 premiers favoris, toute la ligne ouvre l'onglet Favoris ; absente sans favori.
  var HOME_FAVS = 4;
  var HEART =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 20s-7.5-4.4-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.6-7.5 10-7.5 10z"/></svg>';
  var homeFavs = [];
  function renderHomeFavorites() {
    var layout = homeLayout();
    if (!layout) return;
    var api = window.InfraHomeFavorites;
    var all = api && typeof api.list === "function" ? api.list() : [];
    homeFavs = all.slice(0, HOME_FAVS);
    var section = module("favoris");
    if (!homeFavs.length) {
      if (section) section.hidden = true;
      return;
    }
    if (!section) {
      section = document.createElement("section");
      section.className = "module one-col bib-favs";
      section.setAttribute("data-module-id", "favoris");
      layout.appendChild(section);
    }
    section.hidden = false;
    var html =
      '<div class="module-head bib-head"><h2>Favoris</h2><span class="bib-sectools">' +
      headButton('data-bib-goto="favoris"', "Tous les favoris") +
      "</span></div>" +
      '<ul class="bib-list-rows">' +
      homeFavs
        .map(function (t, i) {
          return (
            '<li><button type="button" class="bib-row" data-bib-favplay="' +
            i +
            '" aria-label="' +
            esc(t.title + ", " + t.album) +
            '">' +
            (t.cover
              ? '<img src="' + esc(t.cover) + '" alt="" loading="lazy" decoding="async">'
              : '<span class="bib-noimg"></span>') +
            '<span class="tx"><span class="t">' +
            esc(t.title) +
            '</span><span class="a">' +
            esc(t.album) +
            '</span></span><span class="d">' +
            esc(t.duration) +
            "</span></button>" +
            '<button type="button" class="bib-heart" data-bib-favheart="' +
            i +
            '" aria-pressed="true" aria-label="Retirer ' +
            esc(t.title) +
            ' des favoris" title="Retirer des favoris">' +
            HEART +
            "</button></li>"
          );
        })
        .join("") +
      "</ul>";
    if (section.innerHTML !== html) section.innerHTML = html;
  }

  // Maquette V14-V15 (validée par INFRA le 12/11/2026) : le titre de section est le bouton, toute la ligne
  // est cliquable, sans « Tout voir » ni flèche. Bouton invisible étendu sur la ligne (le titre <h2> reste
  // tel quel pour l'éditeur) ; VoiceOver lit son nom (« Tous les albums »).
  function headButton(attr, label, expanded) {
    return (
      '<button type="button" class="bib-headbtn" ' +
      attr +
      (expanded == null ? "" : ' aria-expanded="' + expanded + '"') +
      ' aria-label="' +
      esc(label) +
      '"></button>'
    );
  }
  // En-tête d'un onglet : la somme sans redire le nombre déjà affiché dans l'onglet (maquette V14).
  function headSum(text) {
    return '<span class="bib-sum">' + esc(text) + "</span>";
  }

  function sortButton(current) {
    var label = "Trier : " + SORTS[current];
    return (
      '<button type="button" class="bib-ico' +
      (current !== "site" ? " set" : "") +
      '" data-bib-sortbtn aria-expanded="' +
      state.sortOpen +
      '" aria-label="' +
      esc(label) +
      '" title="' +
      esc(label) +
      '">' +
      ICON.sort +
      "</button>"
    );
  }
  function sortRow(keys, current, scope) {
    return (
      '<span class="k">Trier par</span>' +
      keys
        .map(function (k) {
          return (
            '<button type="button" role="radio" aria-checked="' +
            (k === current) +
            '" data-bib-sort="' +
            k +
            '" data-bib-scope="' +
            scope +
            '">' +
            SORTS[k] +
            "</button>"
          );
        })
        .join("")
    );
  }

  // Onglet Samples (maquette Samples v2, validée par INFRA le 18/11/2026) : samples.js, chargé au premier besoin.
  var samplesJs = null;
  function loadSamplesJs() {
    if (window.InfraSamples) return Promise.resolve(window.InfraSamples);
    if (samplesJs) return samplesJs;
    samplesJs = new Promise(function (resolve, reject) {
      // Déjà demandé par la page Crédits (écoute des samples) : on attend le même script.
      var deja = document.querySelector('script[src*="assets/js/samples.js"]');
      if (deja) {
        deja.addEventListener("load", function () {
          if (window.InfraSamples) resolve(window.InfraSamples);
          else reject(new Error("samples"));
        });
        deja.addEventListener("error", function () {
          samplesJs = null;
          reject(new Error("samples"));
        });
        return;
      }
      var s = document.createElement("script");
      s.src = scriptUrl
        ? new URL("samples.js?v=" + (window.INFRA_BUILD_TAG || ""), scriptUrl).href
        : "assets/js/samples.js";
      s.async = true;
      s.onload = function () {
        if (window.InfraSamples) resolve(window.InfraSamples);
        else reject(new Error("samples"));
      };
      s.onerror = function () {
        samplesJs = null;
        reject(new Error("samples"));
      };
      document.head.appendChild(s);
    });
    return samplesJs;
  }
  // Samples : une sous-navigation (maquettes validées par INFRA le 19/12/2026 : « tu peux naviguer soit par date,
  // soit par pays, soit par genre ») au-dessus du contenu. « Par album » = l'onglet Samples d'avant (samples.js),
  // les autres vues viennent de samples-monde.js (carte du monde, dates, genres, « Comment ça marche »).
  var SMO_VUES = [["album", "Par album"], ["date", "Par date"], ["pays", "Par pays"], ["genre", "Par genre"], ["labels", "Par label"], ["voyage", "Comment ça marche"]],
    smoVue = "album",
    mondeJs = null;
  try { smoVue = localStorage.getItem("infra-samples-vue") || "album"; } catch (_e) {}
  if (!SMO_VUES.some(function (v) { return v[0] === smoVue; })) smoVue = "album";
  function siteRoot() {
    return scriptUrl ? new URL("../../", scriptUrl).href : "";
  }
  function loadCss(href, id) {
    if (document.getElementById(id)) return;
    var l = document.createElement("link");
    l.rel = "stylesheet";
    l.id = id;
    l.href = href;
    document.head.appendChild(l);
  }
  function loadModule(nom, globale, css) {
    if (window[globale]) return Promise.resolve(window[globale]);
    var v = "?v=" + (window.INFRA_BUILD_TAG || "");
    if (css) loadCss(scriptUrl ? new URL("../css/" + css + v, scriptUrl).href : "assets/css/" + css, "css-" + nom);
    return new Promise(function (resolve, reject) {
      var s = document.createElement("script");
      s.src = scriptUrl ? new URL(nom + v, scriptUrl).href : "assets/js/" + nom;
      s.async = true;
      s.onload = function () {
        if (window[globale]) resolve(window[globale]);
        else reject(new Error(nom));
      };
      s.onerror = function () {
        reject(new Error(nom));
      };
      document.head.appendChild(s);
    });
  }
  // Style de la sous-navigation posé ici : elle s'affiche avant que les feuilles des vues soient chargées.
  // Comme les onglets : mots gris, le choisi en gras souligné de rouge ; jamais de cadre.
  function smoStyle() {
    if (document.getElementById("smo-vues-css")) return;
    var st = document.createElement("style");
    st.id = "smo-vues-css";
    // INFRA 19/12 : « pas aligné aux sections, elles sont plus grandes, respecte les échelles » : même taille, graisse,
    // couleur et pas (24 px) que les onglets du site (.bib-tab) ; le choisi en gras comme l'onglet choisi, sans trait.
    st.textContent =
      ".smo-vues{display:flex;flex-wrap:wrap;gap:0 24px;margin:0 0 8px;font-size:16px}" +
      ".smo-vues button{-webkit-appearance:none;appearance:none;border:0;background:none;padding:6px 0 10px;margin:0;font:inherit;font-size:16px;line-height:normal;color:var(--ink-soft,rgba(17,17,17,.66));white-space:nowrap;cursor:pointer;outline:none}" +
      ".smo-vues button.on{color:var(--ink,#111);font-weight:700}" +
      "@media (hover:hover) and (pointer:fine){.smo-vues button:hover{color:var(--ink,#111)}}" +
      ".smo-vues button:focus-visible{color:var(--ink,#111);text-decoration:underline;text-decoration-color:var(--infra-accent,#e52c31);text-decoration-thickness:2px;text-underline-offset:4px}";
    document.head.appendChild(st);
  }
  function samplesCadre(p) {
    smoStyle();
    var nav = p.querySelector(":scope > .smo-vues"),
      corps = p.querySelector(":scope > .smo-corps");
    if (!nav || !corps) {
      p.innerHTML =
        '<nav class="smo-vues" aria-label="Samples">' +
        SMO_VUES.map(function (v) {
          return '<button type="button" data-smo-vue="' + v[0] + '">' + v[1] + "</button>";
        }).join("") +
        '</nav><div class="smo-corps" data-smo-page></div>';
      nav = p.querySelector(".smo-vues");
      corps = p.querySelector(".smo-corps");
      nav.addEventListener("click", function (e) {
        var b = e.target.closest("[data-smo-vue]");
        if (!b || b.getAttribute("data-smo-vue") === smoVue) return;
        smoVue = b.getAttribute("data-smo-vue");
        try { localStorage.setItem("infra-samples-vue", smoVue); } catch (_e) {}
        tabEvent("samples:" + smoVue, "touch");
        renderSamplesView();
      });
    }
    Array.prototype.forEach.call(nav.querySelectorAll("[data-smo-vue]"), function (b) {
      var on = b.getAttribute("data-smo-vue") === smoVue;
      b.classList.toggle("on", on);
      if (on) b.setAttribute("aria-current", "true");
      else b.removeAttribute("aria-current");
    });
    return corps;
  }
  function renderSamplesView() {
    var p = panel();
    if (!p) return;
    var corps = samplesCadre(p);
    if (smoVue !== "album") {
      if (!corps.querySelector("[data-smo-ok]")) corps.innerHTML = '<p class="bib-empty">Chargement…</p>';
      mondeJs = mondeJs || loadModule("samples-monde.js", "InfraSamplesMonde", "samples-monde.css");
      mondeJs
        .then(function (api) {
          if (state.view === "samples" && !state.q && smoVue !== "album") {
            // ▶ d'une fiche : le lecteur des Samples du site, sur le morceau d'INFRA du sample. Le lecteur est
            // préparé ici pour qu'au toucher la lecture parte dans le geste (iPhone).
            loadSamplesJs()
              .then(function (smp) {
                if (smp.load) return smp.load();
              })
              .catch(function () {});
            api.ecouter = function (sm) {
              var smp = window.InfraSamples;
              if (smp && smp.openTrack) return smp.openTrack(sm.al, sm.tr);
              loadSamplesJs().then(function (x) {
                return Promise.resolve(x.load && x.load()).then(function () {
                  x.openTrack(sm.al, sm.tr);
                });
              });
            };
            api.render(corps, smoVue, siteRoot());
            corps.setAttribute("data-smo-ok", "");
          }
        })
        .catch(function () {
          mondeJs = null;
          corps.innerHTML = '<p class="bib-empty">Cette vue n\'a pas pu être chargée.</p>';
        });
      return;
    }
    corps.removeAttribute("data-smo-ok");
    if (window.InfraSamples) return window.InfraSamples.render(corps);
    corps.innerHTML = '<p class="bib-empty">Chargement…</p>';
    loadSamplesJs()
      .then(function (api) {
        if (state.view === "samples" && !state.q && smoVue === "album") api.render(corps);
      })
      .catch(function () {
        corps.innerHTML = '<p class="bib-empty">Les samples n\'ont pas pu être chargés.</p>';
      });
  }

  // Onglet Réglages (maquette du 19/12/2026 : couleurs de la charte, lecture, export / import des favoris) : reglages.js.
  var reglagesJs = null;
  function renderReglagesView() {
    var p = panel();
    if (!p) return;
    if (!p.querySelector(".rg-page")) p.innerHTML = '<p class="bib-empty">Chargement…</p>';
    reglagesJs = reglagesJs || loadModule("reglages.js", "InfraReglages", "reglages.css");
    reglagesJs
      .then(function (api) {
        if (state.view === "reglages" && !state.q) api.render(panel());
      })
      .catch(function () {
        reglagesJs = null;
        var q = panel();
        if (q) q.innerHTML = '<p class="bib-empty">Les réglages n\'ont pas pu être chargés.</p>';
      });
  }

  // Onglet Crédits (maquette V26, validée par INFRA le 28/11/2026) : credits.js, chargé au premier besoin.
  var creditsJs = null;
  function loadCreditsJs() {
    if (window.InfraCredits) return Promise.resolve(window.InfraCredits);
    if (creditsJs) return creditsJs;
    creditsJs = new Promise(function (resolve, reject) {
      var s = document.createElement("script");
      s.src = scriptUrl
        ? new URL("credits.js?v=" + (window.INFRA_BUILD_TAG || ""), scriptUrl).href
        : "assets/js/credits.js";
      s.async = true;
      s.onload = function () {
        if (window.InfraCredits) resolve(window.InfraCredits);
        else reject(new Error("credits"));
      };
      s.onerror = function () {
        creditsJs = null;
        reject(new Error("credits"));
      };
      document.head.appendChild(s);
    });
    return creditsJs;
  }
  // Crédits, Le monde, Le lexique, Mes outils : la partie choisie, seule (les autres restent prêtes, cachées).
  function montrerPartie() {
    var p = panel(),
      v = PARTIES[state.view] ? state.view : "credits";
    if (!p) return;
    p.setAttribute("data-partie", v);
    if (window.InfraSections && window.InfraSections.partie) window.InfraSections.partie(p, v);
  }
  function renderCreditsView() {
    var p = panel();
    if (!p) return;
    montrerPartie();
    if (!p.querySelector(".icr-page")) p.innerHTML = '<p class="bib-empty">Chargement…</p>';
    loadCreditsJs()
      .then(function (api) {
        if (vueCss(state.view) === "credits" && !state.q)
          return api.renderPage(panel()).then(function (ok) {
            // Crédits des applications sous ceux des albums (INFRA, 13/12/2026 : « Oui, ajoute »).
            if (ok && vueCss(state.view) === "credits" && !state.q)
{
              montrerPartie();
              return loadAppsJs().then(function (apps) {
                if (apps.credits) return apps.credits(panel());
              });
            }
          });
      })
      .catch(function () {
        var q = panel();
        if (q) q.innerHTML = '<p class="bib-empty">Les crédits n\'ont pas pu être chargés.</p>';
      });
  }

  // Onglet Histoire (maquette « histoire », 21/12/2026, registre 128) : les instruments et les styles, sortis des Crédits
  // (qui ne gardent que ce qu'INFRA produit). Deux sections posées par sections-cadre.js (app.js), sans les samples.
  function renderHistoireView() {
    var p = panel();
    if (!p) return;
    if (p.querySelector("[data-ihi]")) return;
    p.innerHTML = "";
    if (window.InfraSections && window.InfraSections.histoire) window.InfraSections.histoire(p, "");
    else p.innerHTML = '<p class="bib-empty">L\'histoire n\'a pas pu être chargée.</p>';
  }

  // Onglet Inspirations (INFRA, 22/12/2026 : « un nouvel onglet comme histoire ») : son parcours, puis la page Merci.
  function renderInspirationsView() {
    var p = panel();
    if (!p || p.querySelector("[data-iin]")) return;
    p.innerHTML = "";
    if (window.InfraSections && window.InfraSections.inspirations) window.InfraSections.inspirations(p, "");
    else p.innerHTML = '<p class="bib-empty">Les inspirations n\'ont pas pu être chargées.</p>';
  }

  // Onglet Applications (maquette V2 du 13/12/2026, INFRA : « Les 6 apps prêtes ») : applications.js, chargé au premier besoin.
  var appsJs = null;
  function loadAppsJs() {
    if (window.InfraApps) return Promise.resolve(window.InfraApps);
    if (appsJs) return appsJs;
    appsJs = new Promise(function (resolve, reject) {
      var s = document.createElement("script");
      s.src = scriptUrl
        ? new URL("applications.js?v=" + (window.INFRA_BUILD_TAG || ""), scriptUrl).href
        : "assets/js/applications.js";
      s.async = true;
      s.onload = function () {
        if (window.InfraApps) resolve(window.InfraApps);
        else reject(new Error("apps"));
      };
      s.onerror = function () {
        appsJs = null;
        reject(new Error("apps"));
      };
      document.head.appendChild(s);
    });
    return appsJs;
  }
  function renderAppsView() {
    var p = panel();
    if (!p) return;
    if (!p.querySelector(".iap-page")) p.innerHTML = '<p class="bib-empty">Chargement…</p>';
    loadAppsJs()
      .then(function (api) {
        if (state.view === "applications" && !state.q) return api.render(panel());
      })
      .catch(function () {
        var q = panel();
        if (q) q.innerHTML = '<p class="bib-empty">Les applications n\'ont pas pu être chargées.</p>';
      });
  }

  // Panneau des titres (onglet Titres et résultats de recherche)
  // ---------- Sections gardées toutes prêtes (INFRA, 18/12/2026 : « garde les sections toutes prêtes ») ----------
  // Titres, Samples, Crédits et Applications ont chacun leur panneau, construit une fois puis caché quand on
  // change d'onglet. Revenir dessus le remontre tel quel : plus rien à reconstruire pendant le glissement.
  // Le panneau visible est toujours le seul à porter [data-bib-panel] : tout le reste du code le trouve pareil.
  // La recherche et les autres onglets gardent le panneau commun (slot "").
  var KEEP = { titres: ".bib-list-rows, .bib-alb", samples: "[data-sx-page], [data-smo-page]", credits: ".cnp", histoire: "[data-ihi]", inspirations: "[data-iin]", applications: ".iap-page", reglages: ".rg-page" },
    kept = {},
    switching = false;
  function slotOf() {
    var v = vueCss(state.view);
    return !state.q && KEEP[v] ? v : "";
  }
  function stashPanel(p) {
    var s = p.getAttribute("data-bib-slot") || "";
    p.removeAttribute("data-bib-panel");
    p.removeAttribute("aria-live");
    // !important : la règle « playlist ouverte » affiche tous les .bib-panel en !important.
    p.style.setProperty("display", "none", "important");
    if (s) {
      kept[s] = kept[s] || {};
      kept[s].el = p;
      kept[s].shown = shownTracks;
    } else kept[""] = { el: p };
  }
  function slotPanel(want, create) {
    var cur = $("[data-bib-panel]"),
      layout = homeLayout();
    // Un panneau d'une ancienne page (retour de navigation) ne compte plus : seul celui de la page d'accueil actuelle.
    if (cur && layout && !layout.contains(cur)) cur = null;
    if (cur && (cur.getAttribute("data-bib-slot") || "") === want) return cur;
    var k = kept[want],
      p = k && k.el && layout && layout.contains(k.el) ? k.el : null;
    if (!p && !create) {
      if (cur) stashPanel(cur);
      return null;
    }
    if (!layout) return null;
    if (cur) stashPanel(cur);
    if (!p) {
      p = document.createElement("section");
      p.className = "module one-col bib-panel";
      if (want) p.setAttribute("data-bib-slot", want);
      layout.appendChild(p);
      if (k) k.built = null;
    } else if (want && k.shown) shownTracks = k.shown;
    p.style.removeProperty("display");
    p.setAttribute("data-bib-panel", "");
    p.setAttribute("aria-live", "polite");
    return p;
  }
  function panel() {
    return slotPanel(slotOf(), true);
  }
  function clearPanel() {
    var p = slotPanel("", false);
    if (p) p.innerHTML = "";
  }
  // Remontre une section déjà construite (seulement en changeant d'onglet) ; false = à construire.
  function reuseKept(view) {
    if (!switching || state.q || !KEEP[view]) return false;
    var p = panel(),
      k = kept[view];
    if (!p || !k || k.el !== p || k.data !== data || !p.querySelector(KEEP[view])) return false;
    syncNowRows();
    syncTrackHearts();
    return true;
  }
  function markBuilt(view) {
    if (!KEEP[view]) return;
    kept[view] = kept[view] || {};
    kept[view].data = data;
  }

  // Ligne de titre (maquette V9-V19, validée par INFRA le 12/11/2026) : sur ordinateur, numéro · pochette ·
  // titre · album · durée · cœur ; le numéro devient ▶ au survol (❚❚ sur le titre en cours), l'onde rouge
  // remplace le numéro du titre en cours ; cœur au survol, sauf s'il est plein. Téléphone : pochette (onde
  // dessus si en cours), titre et album, durée, cœur.
  var EQ = '<span class="bib-eq" aria-hidden="true"><i></i><i></i><i></i></span>';
  var PAUSE =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="currentColor"><rect x="6" y="4.5" width="4" height="15" rx="1"/><rect x="14" y="4.5" width="4" height="15" rx="1"/></g></svg>';
  var HEART_OUTLINE =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" d="M19.5 12.572 12 20l-7.5-7.428A5 5 0 1 1 12 6.006a5 5 0 1 1 7.5 6.566Z"/></svg>';
  function libFavApi() {
    var api = window.InfraHomeFavorites;
    return api && typeof api.has === "function" ? api : null;
  }
  function nowState() {
    var api = libFavApi();
    return api ? { path: api.current(), playing: api.playing() } : { path: "", playing: false };
  }
  function trackRow(t, i, now) {
    var label = t.title + ", " + t.album.title + ", " + fmt(t.seconds);
    var api = libFavApi(),
      path = api ? api.pathOf(t.src) : "",
      isNow = !!(now && path && now.path === path),
      fav = !!(api && api.has(t.src));
    return (
      '<li class="bib-li' +
      (isNow ? " now" + (now.playing ? " playing-now" : "") : "") +
      '" data-bib-path="' +
      esc(path) +
      '"><button type="button" class="bib-row" data-bib-play="' +
      i +
      '" aria-label="' +
      esc(label) +
      '">' +
      '<span class="bib-lead" aria-hidden="true"><span class="n">' +
      (i + 1) +
      "</span>" +
      EQ +
      '<span class="hp hp-play">' +
      ICON.play +
      '</span><span class="hp hp-pause">' +
      PAUSE +
      "</span></span>" +
      '<span class="bib-thumb"><img src="' +
      esc(t.album.cover) +
      '" alt="" loading="lazy" decoding="async">' +
      EQ +
      "</span>" +
      '<span class="tx"><span class="t">' +
      esc(t.title) +
      '</span><span class="a">' +
      esc(t.album.title) +
      "</span></span>" +
      '<span class="al" aria-hidden="true">' +
      esc(t.album.title) +
      (t.album.year ? '<span class="y"> · ' + t.album.year + "</span>" : "") +
      "</span>" +
      '<span class="d">' +
      fmt(t.seconds) +
      "</span></button>" +
      '<button type="button" class="bib-heart bib-trackheart" data-bib-trackheart="' +
      i +
      '" aria-pressed="' +
      fav +
      '" aria-label="' +
      (fav ? "Retirer " : "Ajouter ") +
      esc(t.title) +
      (fav ? " des favoris" : " aux favoris") +
      '" title="' +
      (fav ? "Retirer des favoris" : "Ajouter aux favoris") +
      '">' +
      (fav ? HEART : HEART_OUTLINE) +
      "</button></li>"
    );
  }
  // Titre en cours et lecture / pause : seules les classes changent (pas de nouveau rendu de la liste).
  function syncNowRows() {
    var p = $("[data-bib-panel]");
    if (!p) return;
    var now = nowState();
    $$("li.bib-li", p).forEach(function (li) {
      var isNow = !!now.path && li.getAttribute("data-bib-path") === now.path;
      li.classList.toggle("now", isNow);
      li.classList.toggle("playing-now", isNow && now.playing);
    });
  }
  function syncTrackHearts() {
    var p = $("[data-bib-panel]"),
      api = libFavApi();
    if (!p || !api) return;
    $$("[data-bib-trackheart]", p).forEach(function (b) {
      var t = shownTracks[Number(b.getAttribute("data-bib-trackheart"))];
      if (!t) return;
      var on = api.has(t.src);
      if (String(on) === b.getAttribute("aria-pressed")) return;
      b.setAttribute("aria-pressed", String(on));
      b.setAttribute(
        "aria-label",
        (on ? "Retirer " : "Ajouter ") + t.title + (on ? " des favoris" : " aux favoris")
      );
      b.title = on ? "Retirer des favoris" : "Ajouter aux favoris";
      b.innerHTML = on ? HEART : HEART_OUTLINE;
    });
  }

  // Titres « Par album » : la pochette (lien vers l'album), le titre, « année · N titres · durée », puis les titres
  // en colonnes. Chaque ligne garde le même bouton que la liste (data-bib-play = rang dans shownTracks), donc
  // lecture, titre en cours et cœur marchent pareil.
  // Petite pochette (400 px) prise sur la carte d'album de l'accueil, sinon la grande (1200 px)
  function albumThumb(a) {
    var card = $('.home-screen a.album-card[href="' + a.page + '"] img'),
      set = card ? card.getAttribute("srcset") || card.getAttribute("data-cover-srcset") || "" : "",
      m = /([^\s,]+)\s+400w/.exec(set);
    return m ? m[1] : a.cover;
  }
  function albumBlocks(now) {
    var api = libFavApi(),
      out = "",
      i = 0;
    data.albums.forEach(function (a) {
      var rows = "";
      a.tracks.forEach(function (tr, j) {
        var t = shownTracks[i],
          path = api ? api.pathOf(t.src) : "",
          isNow = !!(now && path && now.path === path),
          fav = !!(api && api.has(t.src));
        rows +=
          '<li class="bib-li bib-ali' + (isNow ? " now" + (now.playing ? " playing-now" : "") : "") +
          '" data-bib-path="' + esc(path) + '"><button type="button" class="bib-row" data-bib-play="' + i +
          '" aria-label="' + esc(t.title + ", " + a.title + ", " + fmt(t.seconds)) + '">' +
          '<span class="bib-lead" aria-hidden="true"><span class="n">' + (j + 1) + "</span>" + EQ +
          '<span class="hp hp-play">' + ICON.play + '</span><span class="hp hp-pause">' + PAUSE + "</span></span>" +
          '<span class="t">' + esc(t.title) + '</span><span class="d">' + fmt(t.seconds) + "</span></button>" +
          '<button type="button" class="bib-heart bib-trackheart" data-bib-trackheart="' + i + '" aria-pressed="' + fav +
          '" aria-label="' + (fav ? "Retirer " : "Ajouter ") + esc(t.title) + (fav ? " des favoris" : " aux favoris") +
          '" title="' + (fav ? "Retirer des favoris" : "Ajouter aux favoris") + '">' + (fav ? HEART : HEART_OUTLINE) +
          "</button></li>";
        i++;
      });
      out +=
        '<section class="bib-alb"><a class="bib-alb-cover" href="' + esc(a.page) + '" aria-label="Ouvrir l’album ' +
        esc(a.title) + '"><img src="' + esc(albumThumb(a)) + '" alt="" loading="lazy" decoding="async"></a>' +
        '<div class="bib-alb-body"><h3><a href="' + esc(a.page) + '">' + esc(a.title) + "</a></h3>" +
        '<p class="bib-alb-meta">' + (a.year ? a.year + " · " : "") + a.tracks.length + " titres · " + fmtLong(a.secs) +
        '</p><ol class="bib-list-rows bib-alb-rows">' + rows + "</ol></div></section>";
    });
    return out;
  }

  var shownTracks = [];
  function renderTracksView() {
    var p = panel();
    if (!p) return;
    if (!data) {
      p.innerHTML = '<p class="bib-empty">Chargement…</p>';
      return;
    }
    var q = norm(state.q.trim());
    var html = "";
    var now = nowState();
    if (q) {
      var albums = data.albums.filter(function (a) {
        return norm(a.title).indexOf(q) >= 0;
      });
      var playlists = $$(".home-screen .playlists-grid a.playlist-card:not([data-bib-smpmix])").filter(function (a) {
        return (
          norm(a.getAttribute("aria-label")).indexOf(q) >= 0 || norm(a.getAttribute("href")).indexOf(q) >= 0
        );
      });
      shownTracks = data.tracks.filter(function (t) {
        return norm(t.title).indexOf(q) >= 0 || norm(t.album.title).indexOf(q) >= 0;
      });
      if (!albums.length && !playlists.length && !shownTracks.length) {
        p.innerHTML =
          '<p class="bib-empty"><b>Aucun résultat</b>Rien ne correspond à « ' + esc(state.q) + " ».</p>";
        return;
      }
      if (albums.length) {
        html +=
          '<h2 class="bib-h">Albums <span>' +
          albums.length +
          '</span></h2><ul class="bib-list-rows">' +
          albums
            .map(function (a) {
              return (
                '<li><a class="bib-row" href="' +
                esc(a.page) +
                '" aria-label="' +
                esc(a.title + ", " + a.tracks.length + " titres") +
                '"><img src="' +
                esc(a.cover) +
                '" alt="" loading="lazy" decoding="async"><span class="tx"><span class="t">' +
                esc(a.title) +
                '</span><span class="a">' +
                a.tracks.length +
                ' titres</span></span><span class="d">' +
                fmtLong(a.secs) +
                "</span></a></li>"
              );
            })
            .join("") +
          "</ul>";
      }
      if (playlists.length) {
        html +=
          '<h2 class="bib-h">Playlists</h2><ul class="bib-list-rows">' +
          playlists
            .map(function (a) {
              var name = String(a.getAttribute("aria-label") || "").replace(/^Ouvrir la playlist\s*/, "");
              return (
                '<li><a class="bib-row noimg" href="' +
                esc(a.getAttribute("href")) +
                '"><span class="tx"><span class="t">' +
                esc(name) +
                "</span></span></a></li>"
              );
            })
            .join("") +
          "</ul>";
      }
      if (shownTracks.length)
        html +=
          '<h2 class="bib-h">Titres <span>' +
          shownTracks.length +
          '</span></h2><ul class="bib-list-rows">' +
          shownTracks
            .map(function (t, i) {
              return trackRow(t, i, now);
            })
            .join("") +
          "</ul>";
      p.innerHTML = html;
      return;
    }
    shownTracks = data.tracks.slice();
    if (state.trackSort === "az")
      shownTracks.sort(function (a, b) {
        return a.title.localeCompare(b.title, "fr");
      });
    if (state.trackSort === "duree")
      shownTracks.sort(function (a, b) {
        return b.seconds - a.seconds;
      });
    var total = shownTracks.reduce(function (s, t) {
      return s + t.seconds;
    }, 0);
    var byAlbum = state.trackView === "album" && state.trackSort === "site";
    var viewBtns =
      '<span class="bib-viewsw" role="group" aria-label="Affichage des titres">' +
      '<button type="button" class="bib-link" data-bib-trackview="album" aria-pressed="' + byAlbum + '">Par album</button>' +
      '<button type="button" class="bib-link" data-bib-trackview="liste" aria-pressed="' + !byAlbum + '">Liste</button></span>';
    if (byAlbum) {
      p.innerHTML =
        '<div class="module-head bib-panel-head"><h2>' +
        shownTracks.length + " titres · " + fmtLong(total) +
        '</h2><span class="bib-sectools">' + viewBtns +
        '<button type="button" class="bib-link" data-bib-playall>Tout lire</button></span></div>' +
        '<div class="bib-albs">' + albumBlocks(now) + "</div>";
      return;
    }
    var rows = "",
      last = "";
    shownTracks.forEach(function (t, i) {
      if (state.trackSort === "az") {
        var L = (norm(t.title).charAt(0) || "#").toUpperCase();
        var k = /[A-Z]/.test(L) ? L : "#";
        if (k !== last) {
          rows += '<li class="bib-letter" role="presentation">' + k + "</li>";
          last = k;
        }
      }
      rows += trackRow(t, i, now);
    });
    html =
      '<div class="module-head bib-panel-head"><h2>' +
      fmtLong(total) +
      '</h2><span class="bib-sectools">' +
      viewBtns +
      '<button type="button" class="bib-link" data-bib-playall>Tout lire</button>' +
      sortButton(state.trackSort) +
      "</span></div>" +
      (state.sortOpen
        ? '<div class="bib-sortrow">' + sortRow(["site", "az", "duree"], state.trackSort, "track") + "</div>"
        : "") +
      '<ul class="bib-list-rows">' +
      rows +
      "</ul>";
    p.innerHTML = html;
  }

  // ---------- Recherche ----------
  function openSearch() {
    var bar = $("[data-bib-tabs]");
    if (!bar) return;
    bar.classList.add("searching");
    var input = $("[data-bib-search]", bar);
    if (input)
      setTimeout(function () {
        input.focus();
      }, 0);
  }
  function closeSearch(silent) {
    var bar = $("[data-bib-tabs]");
    if (!bar) return;
    bar.classList.remove("searching");
    var input = $("[data-bib-search]", bar);
    if (input) input.value = "";
    var had = !!state.q;
    state.q = "";
    document.body.classList.remove("bib-searching");
    if (had && !silent) render();
  }

  // ---------- Événements ----------
  // Pour le point rouge (src/js/point.js) : jouer un album, connaître le tempo du morceau en cours (0 : rien ne joue).
  window.InfraJouerAlbum = function (href) {
    var pb = window.InfraLibraryPlayback;
    loadData().then(
      function (d) {
        var al = d.byPage[pageKey(href)];
        if (al && pb && typeof pb.playPaths === "function")
          pb.playPaths(
            al.tracks.map(function (t) {
              return t.src;
            }),
            0
          );
      },
      function () {}
    );
  };
  var tempoDe = { path: "", bpm: 0 };
  window.InfraTempo = function () {
    var n = nowState();
    if (!n.playing || !n.path || !data) return 0;
    if (tempoDe.path !== n.path) {
      var api = libFavApi(),
        t = data.tracks.find(function (x) {
          return api.pathOf(x.src) === n.path;
        });
      tempoDe = { path: n.path, bpm: (t && t.bpm) || 90 };
    }
    return tempoDe.bpm;
  };
  // Battement du logo (styles.css, « Clic sur le logo INFRA ») : un nouveau clic relance
  // l'animation depuis le début au lieu de l'empiler ; la classe tombe après l'onde.
  function beatLogo(logo) {
    if (reduced()) return;
    // En haut de page, l'onde passe devant la barre d'onglets collante (sinon elle est coupée net) ;
    // plus bas, l'en-tête ne doit jamais recouvrir la barre pendant la remontée.
    var hero = logo.closest(".hero");
    logo.classList.remove("is-logo-beat");
    void logo.offsetWidth;
    logo.classList.add("is-logo-beat");
    if (hero && window.scrollY < 4) hero.classList.add("is-logo-beat-top");
    clearTimeout(logo.__infraBeat);
    logo.__infraBeat = setTimeout(function () {
      logo.classList.remove("is-logo-beat");
      if (hero) hero.classList.remove("is-logo-beat-top");
    }, 950);
  }

  // Logo INFRA : toujours vers l'accueil, depuis n'importe quel onglet (INFRA, 13/12/2026).
  document.addEventListener("click", function (event) {
    if (!isHome() || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey) return;
    var logo = event.target && event.target.closest ? event.target.closest(".hero-title-link") : null;
    if (!logo) return;
    event.preventDefault();
    beatLogo(logo);
    if (window.InfraPoint) window.InfraPoint.ouvrir(); // cercles blancs au contour rouge (INFRA, 21/12/2026)
    if (window.InfraApps) window.InfraApps.accueil();
    if (state.view !== "accueil" || state.q) selectView("accueil", { trigger: "logo", noScroll: true });
    window.scrollTo({ top: 0, behavior: reduced() ? "auto" : "smooth" });
  }, true);

  document.addEventListener("click", function (event) {
    if (!isHome()) return;
    var el =
      event.target && event.target.closest
        ? event.target.closest(
            "[data-bib-tab],[data-bib-goto],[data-bib-trackview],[data-bib-smpmix],[data-bib-plback],[data-bib-plstep],[data-bib-sortbtn],[data-bib-sort],[data-bib-layout],[data-bib-play],[data-bib-playall],[data-bib-albumplay],[data-bib-searchbtn],[data-bib-cancel],[data-bib-fold],[data-bib-favplay],[data-bib-favheart],[data-bib-trackheart]"
          )
        : null;
    if (!el) return;
    if (el.closest("summary")) event.preventDefault(); // les outils sont dans le titre de section (<summary>)
    if (el.hasAttribute("data-bib-tab")) {
      var v = el.getAttribute("data-bib-tab");
      // Toucher l'onglet déjà actif : remonte en haut (convention iPhone ; maquette V7, INFRA 11/11/2026)
      var bar = $("[data-bib-tabs]");
      // playlist ouverte : retoucher « Playlists » ramène aux cartes
      if (v === "playlists" && state.view === "playlists" && state.pl && !state.q) {
        closePlaylist();
        return;
      }
      // retoucher l'entrée depuis une page en profondeur (album des Samples, fiche d'app) : sa liste
      if (el.getAttribute("aria-current") === "true" && homeSubBack()) return homeSubBack()();
      if (
        el.getAttribute("aria-current") === "true" &&
        !state.q &&
        !(bar && bar.classList.contains("searching"))
      ) {
        var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
        return;
      }
      if (el.hasAttribute("data-bib-groupe")) v = derniere[v] || v; // on retrouve la vue quittée
      selectView(v === "top" ? "accueil" : v);
      return;
    }
    if (el.hasAttribute("data-bib-goto")) {
      selectView(el.getAttribute("data-bib-goto"));
      return;
    }
    if (el.hasAttribute("data-bib-smpmix")) {
      event.preventDefault();
      openPlaylist(el.getAttribute("data-bib-smpmix"));
      return;
    }
    if (el.hasAttribute("data-bib-plback")) {
      closePlaylist();
      return;
    }
    if (el.hasAttribute("data-bib-plstep") && state.pl) {
      var si = Number(el.getAttribute("data-bib-plstep")) || 0,
        lp = window.InfraLibraryPlayback;
      if (state.pl.sons) {
        orchStop();
        if (lp && typeof lp.playPaths === "function") lp.playPaths(state.pl.tracks.map(function (t) { return t.src; }), si);
      } else {
        var rowNow = el.closest("li.now"),
          sb = window.InfraSamples,
          mine = orch.on && orch.steps === state.pl.steps;
        // ligne en cours : pause / reprise (l'original, ou ton morceau dans le lecteur du site)
        if (rowNow && mine && rowNow.classList.contains("bib-plsmp") && sb && sb.bgToggle) sb.bgToggle();
        else if (rowNow && mine && !rowNow.classList.contains("bib-plsmp")) {
          var tgl = $(".global-transport [data-transport-toggle]");
          if (tgl) tgl.click();
        } else playSteps(state.pl.steps, si);
      }
      setTimeout(syncPlRows, 400);
      return;
    }
    if (el.hasAttribute("data-bib-trackview")) {
      state.trackView = el.getAttribute("data-bib-trackview");
      store.set("trackView", state.trackView);
      // « Par album » suit l'ordre du site : on remet le tri sur l'ordre du site
      if (state.trackView === "album" && state.trackSort !== "site") {
        state.trackSort = "site";
        store.set("trackSort", "site");
      }
      state.sortOpen = false;
      render();
      return;
    }
    if (el.hasAttribute("data-bib-sortbtn")) {
      state.sortOpen = !state.sortOpen;
      render();
      return;
    }
    if (el.hasAttribute("data-bib-sort")) {
      var scope = el.getAttribute("data-bib-scope"),
        key = el.getAttribute("data-bib-sort");
      if (scope === "album") {
        state.albumSort = key;
        store.set("albumSort", key);
      } else {
        state.trackSort = key;
        store.set("trackSort", key);
        // trier (A → Z, durée) n'a de sens qu'en liste
        if (key !== "site") {
          state.trackView = "liste";
          store.set("trackView", "liste");
        }
      }
      render();
      return;
    }
    if (el.hasAttribute("data-bib-layout")) {
      state.layout = el.getAttribute("data-bib-layout");
      store.set("layout", state.layout);
      render();
      return;
    }
    if (el.hasAttribute("data-bib-play")) {
      // Titre en cours : pause / reprise (convention Apple Music, Spotify ; maquette V9)
      var row = el.closest("li.bib-li"),
        toggle = $(".global-transport [data-transport-toggle]");
      if (row && row.classList.contains("now") && toggle) {
        toggle.click();
        return;
      }
    }
    if (el.hasAttribute("data-bib-trackheart")) {
      var hApi = libFavApi(),
        ht = shownTracks[Number(el.getAttribute("data-bib-trackheart"))];
      if (hApi && ht && typeof hApi.toggle === "function") hApi.toggle(hApi.pathOf(ht.src));
      return;
    }
    if (el.hasAttribute("data-bib-play") || el.hasAttribute("data-bib-playall")) {
      var api = window.InfraLibraryPlayback;
      if (!api || typeof api.playPaths !== "function") return;
      var index = el.hasAttribute("data-bib-play") ? Number(el.getAttribute("data-bib-play")) : 0;
      api.playPaths(
        shownTracks.map(function (t) {
          return t.src;
        }),
        index
      );
      return;
    }
    if (el.hasAttribute("data-bib-albumplay")) {
      event.preventDefault();
      var pb = window.InfraLibraryPlayback;
      loadData().then(
        function (d) {
          var al = d.byPage[el.getAttribute("data-bib-albumplay")];
          if (al && pb && typeof pb.playPaths === "function")
            pb.playPaths(
              al.tracks.map(function (t) {
                return t.src;
              }),
              0
            );
        },
        function () {}
      );
      return;
    }
    if (el.hasAttribute("data-bib-fold")) {
      toggleFold(el.getAttribute("data-bib-fold"));
      return;
    }
    if (el.hasAttribute("data-bib-favplay")) {
      var lib = window.InfraLibraryPlayback;
      if (lib && typeof lib.playPaths === "function")
        lib.playPaths(
          homeFavs.map(function (t) {
            return t.src;
          }),
          Number(el.getAttribute("data-bib-favplay"))
        );
      return;
    }
    if (el.hasAttribute("data-bib-favheart")) {
      var favApi = window.InfraHomeFavorites,
        item = homeFavs[Number(el.getAttribute("data-bib-favheart"))];
      if (favApi && item && typeof favApi.toggle === "function") favApi.toggle(item.path);
      return;
    }
    if (el.hasAttribute("data-bib-searchbtn")) {
      openSearch();
      return;
    }
    if (el.hasAttribute("data-bib-cancel")) {
      closeSearch();
      return;
    }
  });

  document.addEventListener("input", function (event) {
    var input = event.target;
    if (!input || !input.matches || !input.matches("[data-bib-search]")) return;
    state.q = String(input.value || "");
    document.body.classList.toggle("bib-searching", !!state.q.trim());
    if (state.q.trim()) loadData().then(render, render);
    else render();
  });

  // ---------- Une seule règle « retour » au clavier (maquette V7, INFRA 11/11/2026) ----------
  // Échap, Alt + ← et Cmd + [ : grand lecteur, puis fiche ouverte, puis recherche. « / » : recherche.
  window.addEventListener(
    "keydown",
    function (event) {
      if (event.defaultPrevented) return;
      if (document.querySelector(".ta-menu")) return; // menu d'un morceau ouvert : Échap le ferme, sans quitter la page
      if (document.querySelector("#infraShareDialog[open]")) return; // carte de partage ouverte : Échap la ferme (audit 19/11)
      var target = event.target,
        typing =
          target &&
          (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(String(target.tagName || "")));
      var isEscape = event.key === "Escape",
        isBack =
          isEscape || (event.altKey && event.key === "ArrowLeft") || (event.metaKey && event.key === "[");
      if (event.key === "/" && !typing && !event.metaKey && !event.ctrlKey && !event.altKey && isHome()) {
        event.preventDefault();
        openSearch();
        return;
      }
      if (!isBack || (typing && !isEscape)) return;
      var playerOpen = document.body.classList.contains("now-playing-open");
      var modalOpen = !!document.querySelector(".is-open[aria-hidden='false']");
      if (playerOpen || modalOpen) {
        // Échap est déjà traité par le lecteur et les fenêtres ; Alt + ← / Cmd + [ font pareil.
        if (!isEscape) {
          event.preventDefault();
          document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
        }
        return;
      }
      // Lecteur des Samples en plein écran (son bouton dit « Retour (Échap) », Échap ne faisait rien, 19/12/2026).
      // La carte des années ouverte dessus garde Échap.
      var sheet = samplesSheet();
      if (sheet) {
        if (isEscape && document.querySelector(".sx-yp")) return;
        var sc = sheet.querySelector("[data-smp-close]");
        event.preventDefault();
        event.stopPropagation(); // le tiroir ouvert dessous reste ouvert
        if (sc) sc.click();
        return;
      }
      // Tiroir (Crédits, Samples « Par pays ») : Échap y est déjà traité ; Alt + ← / Cmd + [ font pareil.
      var drawer = openDrawer();
      if (drawer) {
        if (!isEscape) {
          event.preventDefault();
          drawer.up();
        }
        return;
      }
      if (isHome()) {
        var bar = $("[data-bib-tabs]");
        if (!isEscape && (state.q || (bar && bar.classList.contains("searching")))) {
          event.preventDefault();
          closeSearch();
          return;
        }
        // Page en profondeur de l'onglet : Alt + ← / Cmd + [ (et Échap pour une fiche d'app ; l'album des
        // Samples traite déjà Échap dans samples.js) = retour.
        var sub = !state.q && homeSubBack();
        if (sub && (!isEscape || state.view === "applications" || state.view === "monde" || state.pl)) {
          event.preventDefault();
          sub();
        }
        return; // Échap sur l'accueil : recherche et tri, gérés plus bas
      }
      var layer = document.querySelector(".spa-route-layer[data-spa-route-state='current']") || document.body,
        back = layer.querySelector(".back");
      if (back) {
        event.preventDefault();
        back.click();
      }
    },
    true
  );

  document.addEventListener("keydown", function (event) {
    if (!isHome()) return;
    if (
      event.key === "Escape" &&
      (state.q || ($("[data-bib-tabs]") && $("[data-bib-tabs]").classList.contains("searching")))
    ) {
      closeSearch();
      return;
    }
    if (event.key === "Escape" && state.sortOpen) {
      state.sortOpen = false;
      render();
    }
  });

  document.addEventListener("infra:favorites-sync", function () {
    if (!isHome()) return;
    renderHomeFavorites();
    syncTrackHearts();
  });
  // Les événements des balises audio ne remontent pas : on les écoute à la descente.
  ["play", "playing", "pause", "ended", "emptied"].forEach(function (type) {
    document.addEventListener(
      type,
      function (event) {
        if (event.target && event.target.tagName === "AUDIO" && isHome()) syncNowRows();
      },
      true
    );
  });

  // La vue Favoris du site se ferme par son propre bouton retour : on remet l'onglet Accueil.
  window.addEventListener("hashchange", function () {
    if (!isHome()) return;
    if (String(window.location.hash || "") === "#favoris") {
      document.body.setAttribute("data-bib-view", "favoris");
      setCurrent("favoris");
      state.view = "favoris";
    } else if (state.view === "favoris") {
      selectView("accueil", { noScroll: true });
    }
  });

  // L'accueil peut reconstruire la grille d'albums (catalogue en direct) : on redécore.
  var observed = null;
  function watchGrid() {
    var grid = albumsGrid();
    if (!grid || grid === observed) return;
    observed = grid;
    if (typeof MutationObserver === "function") {
      new MutationObserver(function () {
        decorateAlbums();
      }).observe(grid, { childList: true });
    }
    return true;
  }

  // ---------- Lecteur au repos (maquette V4, INFRA 08/11/2026) ----------
  // Tant que rien n'est chargé, la barre du bas montre la dernière écoute (sinon le 1er titre du 1er album)
  // et Lecture la lance directement, avec la suite de son album.
  var IDLE_KEY = "last";
  function transport() {
    return $("[data-transport-pip-root]") || $(".global-transport");
  }
  function idleTrack(d) {
    var last = store.get(IDLE_KEY, null);
    if (last && last.src) {
      for (var i = 0; i < d.tracks.length; i += 1) {
        if (d.tracks[i].src === last.src) return d.tracks[i];
      }
    }
    return d.tracks[0] || null;
  }
  function paintIdle() {
    var t = transport();
    if (!t || !data || orch.on) return;
    var title = $("[data-transport-now-title]", t),
      album = $("[data-transport-now-album]", t);
    if (!title || !album) return;
    if (String(title.textContent || "").trim() && !title.hasAttribute("data-bib-idle")) {
      t.classList.remove("bib-idle");
      return;
    }
    var tr = idleTrack(data);
    if (!tr) return;
    t.classList.add("bib-idle");
    title.setAttribute("data-bib-idle", "");
    if (title.textContent !== tr.title) title.textContent = tr.title;
    if (album.textContent !== tr.album.title) album.textContent = tr.album.title;
    if (album.hidden) {
      album.hidden = false;
      album.setAttribute("data-bib-idle", "");
    }
  }
  function clearIdleMark() {
    var t = transport();
    if (!t) return;
    var title = $("[data-transport-now-title]", t);
    if (title) title.removeAttribute("data-bib-idle");
    var album = $("[data-transport-now-album]", t);
    if (album && album.hasAttribute("data-bib-idle")) album.removeAttribute("data-bib-idle");
    t.classList.remove("bib-idle");
  }
  document.addEventListener(
    "click",
    function (event) {
      var t = transport();
      if (!t || !t.classList.contains("bib-idle")) return;
      // une playlist joue un original : ses boutons pilotent la playlist, pas l'album en attente
      if (orch.on) return;
      var btn =
        event.target && event.target.closest
          ? event.target.closest("[data-transport-toggle],[data-transport-next],[data-transport-prev]")
          : null;
      if (!btn || !t.contains(btn) || !data) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      var tr = idleTrack(data),
        pb = window.InfraLibraryPlayback;
      if (!tr || !pb || typeof pb.playPaths !== "function") return;
      var srcs = tr.album.tracks.map(function (x) {
        return x.src;
      });
      clearIdleMark();
      pb.playPaths(srcs, Math.max(0, srcs.indexOf(tr.src)));
    },
    true
  );
  // Retient la dernière écoute (pour la retrouver à la prochaine visite).
  document.addEventListener(
    "play",
    function (event) {
      var a = event.target;
      if (!a || a.tagName !== "AUDIO") return;
      clearIdleMark();
      loadData().then(
        function (d) {
          var src = decodeURIComponent(String(a.currentSrc || a.src || ""));
          for (var i = 0; i < d.tracks.length; i += 1) {
            var s2 = d.tracks[i].src.replace(/^(\.\.\/|\.\/)+/, "");
            if (s2 && src.indexOf(s2) >= 0) {
              store.set(IDLE_KEY, { src: d.tracks[i].src });
              return;
            }
          }
        },
        function () {}
      );
    },
    true
  );
  // ---------- Toucher la barre (INFRA, 08/11/2026) ----------
  // Toute la barre ouvre le grand lecteur, sauf Précédent / Lecture / Suivant et la ligne de progression.
  // Au repos (rien de chargé), toucher la barre lance la dernière écoute puis ouvre le grand lecteur.
  var BAR_SKIP =
    "[data-transport-prev],[data-transport-toggle],[data-transport-next],[data-transport-mini-progress],[data-transport-favorite],[data-transport-mode],[data-transport-shuffle]";
  var openingFromBar = false;
  function openBigPlayer() {
    var t = transport();
    if (!t) return;
    var title = $("[data-transport-now-title]", t);
    if (!title) return;
    openingFromBar = true;
    try {
      title.click();
    } finally {
      openingFromBar = false;
    }
  }
  document.addEventListener(
    "click",
    function (event) {
      if (openingFromBar) return;
      var t = transport();
      if (!t) return;
      var target = event.target;
      if (!target || !target.closest || !t.contains(target) || target.closest(BAR_SKIP)) return;
      if (document.documentElement.classList.contains("now-playing-open")) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      if (t.classList.contains("bib-idle")) {
        var toggle = $("[data-transport-toggle]", t);
        if (toggle) toggle.click();
        window.setTimeout(openBigPlayer, 350);
        return;
      }
      openBigPlayer();
    },
    true
  );
  document.addEventListener(
    "pointerdown",
    function (event) {
      var t = transport();
      if (
        !t ||
        !event.target ||
        !event.target.closest ||
        !t.contains(event.target) ||
        event.target.closest(BAR_SKIP)
      )
        return;
      t.classList.add("bib-press");
      var off = function () {
        t.classList.remove("bib-press");
        document.removeEventListener("pointerup", off, true);
        document.removeEventListener("pointercancel", off, true);
      };
      document.addEventListener("pointerup", off, true);
      document.addEventListener("pointercancel", off, true);
    },
    true
  );

  var idleWatched = null;
  function watchIdle() {
    var t = transport();
    if (!t || t === idleWatched || typeof MutationObserver !== "function") return;
    idleWatched = t;
    new MutationObserver(function () {
      if (data) paintIdle();
    }).observe(t, { childList: true, subtree: true, characterData: true });
  }

  var booted = false;
  function boot() {
    loadData().then(
      function () {
        watchIdle();
        paintIdle();
      },
      function () {}
    );
    var first = !booted;
    booted = true;
    barrePartout();
    if (!isHome() || !watchGrid()) return;
    if (first) {
      var sv = startView();
      if (sv && sv.view !== state.view) {
        tabEvent(sv.view, sv.trigger);
        state.view = sv.view;
      }
    }
    if (String(window.location.hash || "") === "#favoris") state.view = "favoris";
    setCurrent(state.view);
    document.body.setAttribute("data-bib-view", vueCss(state.view));
    render();
    loadData().then(render, function () {});
    if (!barPending) navWhere(state.view, "");
    else {
      // Retour par la barre d'une fiche : l'onglet choisi, en haut de son contenu (et la recherche ouverte).
      var bp = barPending;
      barPending = null;
      if (bp.view === "favoris") selectView("favoris", { trigger: "barre" });
      else navWhere(state.view, "");
      var recadre = function () {
        var top = contentTop();
        if (Math.abs(window.scrollY - top) > 2) window.scrollTo(0, top);
      };
      recadre();
      setTimeout(recadre, 360); // après l'animation de retour (spa-renderer, 320 ms) qui remet l'ancien défilement
      if (bp.search) setTimeout(openSearch, 380);
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
  // Retour à l'accueil par la navigation interne : la couche d'accueil est réinsérée.
  if (typeof MutationObserver === "function" && document.body) {
    new MutationObserver(boot).observe(document.body, { attributes: true, attributeFilter: ["class"] });
  }

  // ---------- Gestes iPhone (INFRA, 09/11/2026 ; pile d'écrans 11/11/2026, maquette V7) ----------
  // 1. Fiche album/playlist : glisser depuis le bord gauche = retour. La fiche suit le doigt et laisse
  //    voir l'écran du dessous (accueil gardé peint, spa-renderer.js), qui s'éclaircit ; lâcher au-delà
  //    d'un tiers de l'écran (ou d'un geste vif) = retour, sinon la fiche revient.
  // 2. Barre du lecteur : glisser ← / → = titre suivant / précédent ; glisser ↑ = grand lecteur.
  var edgeGesture = {}; // dessin du « retour » partagé avec le trackpad (maquette V11)

  // ---------- Les niveaux de « retour » (INFRA, 19/12/2026 : « vérifie les retours ») ----------
  // Ce qui s'ouvre par-dessus, du plus haut au plus bas : grand lecteur, lecteur des Samples (plein écran),
  // tiroir des Samples (« Par pays »…), tiroir des Crédits, puis la page (album, fiche d'app, album Samples).
  // Le trackpad (deux doigts → ou ↓) et le doigt (bord gauche, tirer vers le bas) remontent d'un seul niveau.
  function samplesSheet() {
    var s = document.querySelector(".smp-sheet.on:not([hidden]):not(.sx-inline)");
    return s && s.querySelector(".sx-panel") ? s : null;
  }
  // Tiroir ouvert : sa fiche, son voile, et ses boutons (« ‹ Retour » = fiche d'avant de sa pile, × = fermer).
  function openDrawer() {
    var smo = document.querySelector(".smo-tiroir.smo-ouvert"),
      cn = document.body.classList.contains("cn-ouvert") ? document.getElementById("cn-fiche") : null;
    var d = smo
      ? { fiche: smo.querySelector(".smo-fiche"), voile: smo.querySelector(".smo-voile"), back: ".smo-retour", close: ".smo-fermer" }
      : cn
        ? { fiche: cn, voile: document.getElementById("cn-voile"), back: ".retour", close: ".fermer" }
        : null;
    if (!d || !d.fiche) return null;
    d.deep = function () {
      return !!d.fiche.querySelector(d.back);
    };
    // Un niveau : la fiche d'avant si la pile en a une, sinon le tiroir se ferme.
    d.up = function () {
      var b = d.fiche.querySelector(d.back) || d.fiche.querySelector(d.close);
      if (b) b.click();
    };
    return d;
  }
  // Page de l'accueil ouverte « en profondeur » (album des Samples, fiche d'une app, licences) : son retour.
  function homeSubBack() {
    if (!isHome()) return null;
    if (samplesAlbumOpen())
      return function () {
        window.InfraSamples.back("swipe");
      };
    if (state.view === "playlists" && state.pl && !state.q) return closePlaylist;
    // (pas de clic sur « ← Applications » : le clic qui suit un glisser au doigt est avalé, plus bas)
    var apps = window.InfraApps;
    if (state.view === "applications" && !state.q && apps && apps.profond && apps.profond())
      return function () {
        apps.retour();
      };
    // Le monde : un pays ouvert (24/12/2026)
    var lieu = window.InfraCreditsMonde;
    if (state.view === "monde" && !state.q && lieu && lieu.profond()) return lieu.retour;
    return null;
  }
  // ---------- Le bouton Retour (INFRA, 21/12/2026 : « penser à chaque geste qu'un humain va faire ») ----------
  // Avant, « retour » depuis un onglet, une fiche ou le lecteur faisait quitter le site. Maintenant il ferme ce qui
  // est ouvert, du dessus vers le dessous, puis revient à la vue d'avant, à la même hauteur.
  // Chaque chose ouverte vaut une étape (infraCouche), chaque vue aussi (infraVue, infraY). Fermée par sa croix,
  // son étape est rendue tout de suite : « retour » ne tombe jamais dans le vide.
  var retour = (function () {
    var posees = 0,
      attendu = 0,
      dernierSync = 0;
    function st() {
      return history.state && typeof history.state === "object" ? history.state : {};
    }
    function ecrire(mode, plus) {
      try {
        history[mode](Object.assign({}, st(), plus), "", window.location.href);
      } catch (_e) {}
    }
    // Ce qui est ouvert, du dessous vers le dessus ; chaque entrée est sa fonction pour fermer.
    function couches() {
      var l = [],
        root = document.documentElement,
        bar = $("[data-bib-tabs]");
      if (isHome()) {
        if (state.q || (bar && bar.classList.contains("searching")))
          l.push(function () {
            closeSearch();
          });
        else if (homeSubBack() && !samplesAlbumOpen()) l.push(homeSubBack());
      }
      $$("iframe.isc-cadre").forEach(function (f) {
        if (!f.offsetParent) return;
        try {
          var w = f.contentWindow,
            d = f.contentDocument;
          if (d.body.classList.contains("ouvert"))
            l.push(function () {
              var b = d.querySelector(".fermer");
              if (b) b.click();
            });
          if (w.coucheOuverte && w.coucheOuverte()) l.push(w.fermerCouche);
        } catch (_e) {}
      });
      var t = openDrawer();
      if (t) l.push(t.up);
      if (root.classList.contains("now-playing-open"))
        l.push(function () {
          var b = $("#infraNowPlayingOverlay [data-now-playing-close]");
          if (b) b.click();
        });
      if (root.classList.contains("icr-open"))
        l.push(function () {
          // fiche des crédits : d'abord la fiche d'avant, puis fermer
          var b = $(".icr [data-icr-back]:not([hidden])") || $(".icr [data-icr-close]");
          if (b) b.click();
        });
      if (samplesSheet())
        l.push(function () {
          window.InfraSamples.reduire();
        });
      var ph = $("[data-infra-photo]");
      if (ph)
        l.push(function () {
          ph.fermer();
        });
      var q = document.getElementById("infraShareDialog");
      if (q && q.open)
        l.push(function () {
          q.close();
        });
      if ($(".ta-menu"))
        l.push(function () {
          document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
        });
      return l;
    }
    // la hauteur de la page, notée sur l'étape qu'on quitte
    function noter() {
      if (isHome()) ecrire("replaceState", { infraVue: state.view, infraY: Math.round(window.scrollY) });
    }
    function sync() {
      if (attendu) return;
      var n = couches().length;
      if (n > posees) {
        noter();
        while (posees < n) ecrire("pushState", { infraCouche: ++posees });
      } else if (n < posees) {
        var trop = posees - n,
          dessus = (st().infraCouche || 0) === posees;
        posees = n;
        if (!dessus) return; // une autre page s'est posée dessus entre-temps : ses étapes seront sautées au retour
        attendu = Date.now();
        history.go(-trop);
      }
    }
    // l'adresse est bien celle de l'accueil affiché (pas le retour d'une fiche album)
    function surAccueil() {
      return isHome() && !/\/(albums|playlists)\//.test(window.location.pathname);
    }
    // Appelé en premier par track-actions.js (dans app.js) : les autres écouteurs ne voient que ce qui les concerne.
    window.InfraRetourPop = function (e) {
        var s = st(),
          n = s.infraCouche || 0,
          l;
        if (attendu) {
          var frais = Date.now() - attendu < 1500;
          attendu = 0;
          if (frais) return e.stopImmediatePropagation(); // notre propre étape rendue
        }
        l = couches();
        if (l.length > n) {
          e.stopImmediatePropagation();
          posees = n;
          l[l.length - 1]();
          setTimeout(sync, 420);
          return;
        }
        if (n && !l.length && surAccueil()) {
          // étape d'une chose déjà fermée : on la saute
          e.stopImmediatePropagation();
          posees = 0;
          history.back();
          return;
        }
        posees = l.length;
        if (surAccueil() && s.infraVue && s.infraVue !== state.view) {
          e.stopImmediatePropagation();
          selectView(s.infraVue, { trigger: "retour", noScroll: true, retour: true });
          var y = s.infraY || 0;
          window.scrollTo(0, y);
          setTimeout(function () {
            window.scrollTo(0, y);
          }, 60);
        }
    };
    function bientot() {
      var t = Date.now();
      setTimeout(sync, 0);
      if (t - dernierSync < 200) return;
      dernierSync = t;
      setTimeout(sync, 450);
    }
    ["click", "keydown", "touchend"].forEach(function (t) {
      document.addEventListener(t, bientot, { passive: true });
    });
    if (typeof MutationObserver === "function")
      new MutationObserver(bientot).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    window.InfraRetour = {
      sync: bientot,
      ouvertes: function () {
        return couches().length;
      }
    };
    return {
      noter: noter,
      vue: function (v) {
        noter();
        var s = Object.assign({}, st(), { infraVue: v, infraY: 0 });
        delete s.smpAlbum;
        delete s.infraCouche;
        posees = 0;
        try {
          history.pushState(s, "", window.location.pathname + window.location.search + (v === "favoris" ? "#favoris" : ""));
        } catch (_e) {}
      }
    };
  })();
  // Une rangée qui défile de côté sous le doigt garde le geste « retour » tant qu'elle n'est pas à son début.
  function rowKeepsBack(el, stop) {
    for (var n = el; n && n !== stop && n !== document.body; n = n.parentElement) {
      if (n.scrollWidth > n.clientWidth + 2 && n.scrollLeft > 1) {
        var ox = window.getComputedStyle(n).overflowX;
        if (ox === "auto" || ox === "scroll") return true;
      }
    }
    return false;
  }
  // La zone sous le pointeur est-elle tout en haut de son défilement ? (plein écran : ↓ ferme seulement là)
  function atTop(el, stop) {
    for (var n = el; n && n !== document.body; n = n.parentElement) {
      if (n.scrollTop > 1 && n.scrollHeight > n.clientHeight + 2) return false;
      if (n === stop) break;
    }
    return true;
  }
  // Glisser une feuille plein écran hors de l'écran puis la fermer (lecteur des Samples) : pas de saut.
  function slideOut(panel, axis, close) {
    if (reduced()) {
      panel.style.transition = panel.style.transform = "";
      close();
      return;
    }
    panel.style.transition = "transform 240ms " + EASE;
    panel.style.transform = axis === "y" ? "translate3d(0, 100vh, 0)" : "translate3d(100vw, 0, 0)";
    close(); // le fondu du lecteur part en même temps
    window.setTimeout(function () {
      panel.style.transition = panel.style.transform = "";
    }, 320);
  }
  // Tiroir : la fiche suit le geste, puis remonte d'un niveau ou revient en place.
  function drawerFollow(d, axis) {
    var f = d.fiche,
      v = d.voile,
      deep = d.deep(),
      size = axis === "y" ? f.offsetHeight : f.offsetWidth;
    f.style.transition = "none";
    f.style.willChange = "transform";
    if (v) v.style.transition = "none";
    return {
      move: function (px) {
        f.style.transform = axis === "y" ? "translate3d(0, " + px + "px, 0)" : "translate3d(" + px + "px, 0, 0)";
        // fermer : le voile s'efface avec le doigt ; fiche d'avant : il reste
        if (v && (!deep || axis === "y")) v.style.opacity = String(Math.max(0, 1 - px / Math.max(1, size)).toFixed(3));
      },
      commit: function () {
        f.style.willChange = "";
        if (axis === "x" && deep) {
          d.up(); // la fiche d'avant arrive, la feuille revient en place
          f.style.transition = reduced() ? "none" : "transform 260ms " + EASE;
          f.style.transform = "";
          if (v) v.style.transition = v.style.opacity = "";
          window.setTimeout(function () {
            f.style.transition = "";
          }, 280);
          return;
        }
        // Fermer : la transition du tiroir (CSS) part de là où est le doigt.
        f.style.transition = f.style.transform = "";
        if (v) v.style.transition = v.style.opacity = "";
        if (axis === "y") {
          var c = f.querySelector(d.close);
          if (c) c.click();
        } else d.up();
      },
      cancel: function () {
        f.style.willChange = "";
        f.style.transition = reduced() ? "none" : "transform 260ms " + EASE;
        f.style.transform = "";
        if (v) {
          v.style.transition = reduced() ? "none" : "opacity 260ms " + EASE;
          v.style.opacity = "";
        }
        window.setTimeout(function () {
          f.style.transition = "";
          if (v) v.style.transition = "";
        }, 280);
      }
    };
  }
  (function gestures() {
    var g = null;
    function currentLayer() {
      return document.querySelector(".spa-route-layer[data-spa-route-state='current']") || document.body;
    }
    document.addEventListener(
      "touchstart",
      function (e) {
        // Tiroir ou lecteur ouvert par-dessus : ses propres gestes (plus bas), pas le retour de la page dessous.
        if (!e.touches || e.touches.length !== 1 || inSamples(e) || openDrawer() || samplesSheet()) {
          g = null;
          return;
        }
        var t = e.touches[0],
          target = e.target && e.target.closest ? e.target : null;
        var bar = transport();
        if (
          bar &&
          target &&
          bar.contains(target) &&
          !target.closest("[data-transport-mini-progress], input")
        ) {
          g = { kind: "bar", x: t.clientX, y: t.clientY };
        } else if (t.clientX < 24 && currentLayer().querySelector(".back")) {
          g = { kind: "edge", x: t.clientX, y: t.clientY, t: Date.now(), horiz: null, dx: 0 };
        } else g = null;
      },
      { passive: true, capture: true }
    );
    function underLayer() {
      // Pile d'écrans : l'écran juste dessous est la première couche gardée (la plus récente).
      return document.querySelector(".spa-route-layer[data-spa-route-state='retained']");
    }
    // Fiche du dessous qui avait reculé de 28 % (fiche ouverte depuis une fiche, V7 point 2,
    // spa-renderer.js) : elle revient avec le doigt. ratio 1 = reculée, 0 = en place.
    function underTransform(under, ratio) {
      var top = Number(under.getAttribute("data-spa-retained-top")) || 0;
      return "translate3d(" + -28 * ratio + "%, " + top + "px, 0)";
    }
    // Voile noir de l'écran du dessous (15/12/2026, styles.css .spa-dim) : opacité 0,22 = l'ancienne
    // luminosité 0,78, sans repeindre tout l'écran à chaque mouvement du doigt.
    function dimVeil(el) {
      var v = el.querySelector(":scope > .spa-dim");
      if (!v) {
        v = document.createElement("div");
        v.className = "spa-dim";
        v.setAttribute("aria-hidden", "true");
        el.appendChild(v);
      }
      return v;
    }
    function paintEdge(layer, dx) {
      var p = Math.min(1, Math.max(0, dx / Math.max(1, window.innerWidth)));
      layer.style.transform = "translate3d(" + dx + "px, 0, 0)";
      var under = underLayer();
      if (!under) return;
      dimVeil(under).style.opacity = (0.22 * (1 - p)).toFixed(3);
      if (under.hasAttribute("data-spa-receded")) under.style.transform = underTransform(under, 1 - p);
    }
    function settleEdge(layer, toX, done) {
      var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      var under = underLayer();
      layer.style.transition = reduce ? "none" : "transform 260ms cubic-bezier(.2,.8,.2,1)";
      layer.style.transform = "translate3d(" + toX + "px, 0, 0)";
      if (under) {
        // Les transitions CSS de la couche gardée sont coupées : animation du navigateur.
        var receded = under.hasAttribute("data-spa-receded");
        var veil = dimVeil(under);
        var fromT = under.style.transform,
          fromD = veil.style.opacity || "0";
        var toT = receded ? underTransform(under, toX > 0 ? 0 : 1) : fromT;
        var toD = toX > 0 ? "0" : "0.22";
        if (!reduce && typeof under.animate === "function") {
          under.animate([{ transform: fromT || "none" }, { transform: toT || "none" }], {
            duration: 260,
            easing: "cubic-bezier(.2,.8,.2,1)"
          });
          veil.animate([{ opacity: fromD }, { opacity: toD }], { duration: 260, easing: "cubic-bezier(.2,.8,.2,1)" });
        }
        under.style.transform = toT;
        veil.style.opacity = toD;
        // Retour confirmé : la fiche du dessous est déjà en place, pas de deuxième animation au retour.
        if (toX > 0) under.removeAttribute("data-spa-receded");
      }
      window.setTimeout(
        function () {
          if (under && toX <= 0 && !under.hasAttribute("data-spa-receded")) dimVeil(under).style.opacity = "";
          done();
        },
        reduce ? 0 : 270
      );
    }
    edgeGesture.layer = currentLayer;
    edgeGesture.under = underLayer;
    edgeGesture.paint = paintEdge;
    edgeGesture.settle = settleEdge;
    document.addEventListener(
      "touchmove",
      function (e) {
        if (!g || g.kind !== "edge" || !e.touches || !e.touches[0]) return;
        var t = e.touches[0],
          mx = t.clientX - g.x,
          my = t.clientY - g.y;
        if (g.horiz === null && Math.abs(mx) + Math.abs(my) > 8) {
          g.horiz = mx > 0 && Math.abs(mx) > Math.abs(my);
          if (g.horiz) {
            g.layer = currentLayer();
            g.layer.style.transition = "none";
            g.layer.style.willChange = "transform";
          }
        }
        if (!g.horiz) return;
        if (e.cancelable) e.preventDefault(); // pas de défilement vertical pendant le geste
        g.dx = Math.max(0, mx);
        paintEdge(g.layer, g.dx);
      },
      { passive: false, capture: true }
    );
    document.addEventListener(
      "touchend",
      function (e) {
        if (!g || !e.changedTouches || !e.changedTouches[0]) {
          g = null;
          return;
        }
        var t = e.changedTouches[0],
          dx = t.clientX - g.x,
          dy = t.clientY - g.y,
          kind = g.kind,
          edge = g;
        g = null;
        if (kind === "edge" && edge.horiz && edge.layer) {
          var layer = edge.layer,
            fast = edge.dx / Math.max(1, Date.now() - edge.t) > 0.6;
          if (edge.dx > window.innerWidth / 3 || (fast && edge.dx > 40)) {
            settleEdge(layer, window.innerWidth, function () {
              // La page est sortie de l'écran : le retour la retire sans la reposer par-dessus.
              layer.setAttribute("data-spa-swiped-out", "");
              var back = layer.querySelector(".back");
              if (back) back.click();
            });
          } else {
            settleEdge(layer, 0, function () {
              layer.style.transform = "";
              layer.style.transition = "";
              layer.style.willChange = "";
            });
          }
        } else if (kind === "edge" && dx > 70 && Math.abs(dy) < dx / 2) {
          var backBtn = currentLayer().querySelector(".back");
          if (backBtn) backBtn.click();
        } else if (kind === "bar") {
          var bar = transport();
          if (!bar) return;
          var btn = null;
          if (Math.abs(dx) > 60 && Math.abs(dy) < Math.abs(dx) / 2)
            btn = bar.querySelector(dx < 0 ? "[data-transport-next]" : "[data-transport-prev]");
          else if (dy < -50 && Math.abs(dx) < -dy / 2) btn = bar.querySelector("[data-transport-now]");
          if (btn) {
            btn.click();
            if (e.cancelable) e.preventDefault();
          }
        }
      },
      { passive: false, capture: true }
    );
    document.addEventListener(
      "touchcancel",
      function () {
        if (g && g.kind === "edge" && g.horiz && g.layer) {
          var layer = g.layer;
          settleEdge(layer, 0, function () {
            layer.style.transform = "";
            layer.style.transition = "";
            layer.style.willChange = "";
          });
        }
        g = null;
      },
      true
    );
  })();

  // Journal (sans contenu privé) : quel retour, par quel geste.
  function backEvent(what, how) {
    try {
      if (typeof window.InfraTrackEvent === "function") window.InfraTrackEvent("swipe_back", { what: what, how: how });
    } catch (_e) {}
  }

  // ---------- Tiroirs au doigt (Crédits, Samples « Par pays »…) — INFRA, 19/12/2026 ----------
  // Un seul moteur pour les deux tiroirs : depuis le bord gauche de la fiche, glisser → = fiche d'avant (ou
  // fermer) ; sur iPhone (feuille du bas), tirer vers le bas quand la fiche est en haut = fermer. La fiche
  // suit le doigt ; lâchée trop tôt, elle revient.
  (function drawerTouch() {
    var g = null;
    function small() {
      return window.matchMedia && window.matchMedia("(max-width: 700px)").matches;
    }
    document.addEventListener(
      "touchstart",
      function (e) {
        g = null;
        var d = openDrawer();
        if (!d || !e.touches || e.touches.length !== 1 || !d.fiche.contains(e.target)) return;
        var t = e.touches[0],
          r = d.fiche.getBoundingClientRect(),
          target = e.target.closest ? e.target : d.fiche;
        if (target.closest("input, textarea, select")) return;
        g = {
          d: d,
          x: t.clientX,
          y: t.clientY,
          edge: t.clientX - r.left < 28,
          top: small() && (d.fiche.scrollTop <= 0 || !!target.closest(".barre, .smo-barre")),
          axis: null,
          px: 0,
          pts: [[Date.now(), 0]]
        };
        if (!g.edge && !g.top) g = null;
      },
      { passive: true, capture: true }
    );
    document.addEventListener(
      "touchmove",
      function (e) {
        if (!g || !e.touches || !e.touches[0]) return;
        var t = e.touches[0],
          mx = t.clientX - g.x,
          my = t.clientY - g.y;
        if (!g.axis) {
          if (Math.abs(mx) < 8 && Math.abs(my) < 8) return;
          g.axis = g.edge && mx > 0 && mx > Math.abs(my) ? "x" : g.top && my > 0 && my > Math.abs(mx) ? "y" : "";
          if (!g.axis) {
            g = null;
            return;
          }
          g.x = t.clientX; // le geste part d'ici : pas de saut de la zone morte
          g.y = t.clientY;
          mx = my = 0;
          g.f = drawerFollow(g.d, g.axis);
        }
        if (e.cancelable) e.preventDefault();
        e.stopPropagation(); // ni défilement, ni onglet derrière
        g.px = Math.max(0, g.axis === "x" ? mx : my);
        g.pts.push([Date.now(), g.px]);
        if (g.pts.length > 6) g.pts.shift();
        g.f.move(g.px);
      },
      { passive: false, capture: true }
    );
    function end(cancel) {
      var x = g;
      g = null;
      if (!x || !x.f) return;
      var a = x.pts[0],
        z = x.pts[x.pts.length - 1],
        v = (z[1] - a[1]) / Math.max(1, z[0] - a[0]),
        size = x.axis === "x" ? x.d.fiche.offsetWidth : x.d.fiche.offsetHeight;
      if (!cancel && (x.px > size * (x.axis === "x" ? 0.33 : 0.3) || (v > 0.5 && x.px > 30))) {
        backEvent(x.d.back === ".retour" ? "credits" : "samples_tiroir", x.axis === "x" ? "edge" : "pull_down");
        x.f.commit();
      } else x.f.cancel();
    }
    document.addEventListener(
      "touchend",
      function () {
        end(false);
      },
      true
    );
    document.addEventListener(
      "touchcancel",
      function () {
        end(true);
      },
      true
    );
  })();

  // ---------- Fondu à droite des onglets seulement s'il reste des onglets cachés (V8) ----------
  (function tabsRowEnd() {
    function update() {
      $$(".bib-tabs-row").forEach(function (row) {
        row.classList.toggle("at-end", row.scrollLeft + row.clientWidth >= row.scrollWidth - 2);
      });
    }
    document.addEventListener(
      "scroll",
      function (e) {
        if (e.target && e.target.classList && e.target.classList.contains("bib-tabs-row")) update();
      },
      true
    );
    window.addEventListener("resize", update);
    // Fluidité (19/12/2026, profil ralenti ×4) : relu juste après un changement d'onglet, il forçait le calcul
    // complet de la nouvelle section (143 ms à la 1re ouverture de Samples). Relu maintenant après l'image
    // suivante, dans un temps mort, quand la page est déjà calculée : la lecture ne coûte presque plus rien.
    var pending = false;
    function later() {
      if (pending) return;
      pending = true;
      var go = function () {
        pending = false;
        update();
      };
      requestAnimationFrame(function () {
        if (window.requestIdleCallback) window.requestIdleCallback(go, { timeout: 300 });
        else window.setTimeout(go, 0);
      });
    }
    document.addEventListener("click", later);
    if (typeof MutationObserver === "function" && document.body) {
      new MutationObserver(later).observe(document.body, {
        attributes: true,
        attributeFilter: ["data-bib-view"]
      });
    }
    update();
  })();

  // ---------- Point rouge des onglets : un seul point qui glisse (maquette V13, validée V19) ----------
  // Il part de l'onglet quitté (ou de là où le geste l'a laissé) au lieu de réapparaître sous le nouvel onglet.
  function tabDot() {
    var row = $(".home-screen .bib-tabs-row") || $(".bib-tabs-row");
    if (!row) return null;
    var dot = $(".bib-tabdot", row);
    if (!dot) {
      dot = document.createElement("i");
      dot.className = "bib-tabdot";
      dot.setAttribute("aria-hidden", "true");
      row.appendChild(dot);
      row.classList.add("has-dot");
      placeTabDot(state.view, true);
    }
    return dot;
  }
  function tabDotPos(view) {
    var b = $('.bib-tabs-row [data-bib-tab="' + groupeDe(view) + '"]');
    if (!b || !b.offsetWidth) return null;
    var row = b.parentNode,
      br = b.getBoundingClientRect(),
      rr = row.getBoundingClientRect(); // positions exactes (offsetLeft arrondit au pixel)
    return {
      x: br.left - rr.left + row.scrollLeft + br.width / 2 - 2.5,
      y: br.bottom - rr.top + row.scrollTop - 5
    };
  }
  function placeTabDot(view, instant, x) {
    var dot = $(".bib-tabdot"),
      p = tabDotPos(view);
    if (!dot || !p) return;
    dot.style.transition = instant || reduced() ? "none" : "";
    dot.style.transform = "translate(" + (x == null ? p.x : x) + "px, " + p.y + "px)";
    if (instant) void dot.offsetWidth;
  }
  function dotBetween(fromView, toView, ratio) {
    var a = tabDotPos(fromView),
      z = tabDotPos(toView);
    if (!a || !z) return;
    placeTabDot(fromView, true, a.x + (z.x - a.x) * Math.max(0, Math.min(1, ratio)));
  }
  window.addEventListener("resize", function () {
    placeTabDot(state.view, true);
  });
  if (document.fonts && document.fonts.ready)
    document.fonts.ready.then(function () {
      placeTabDot(state.view, true);
    });

  // ---------- Changer d'onglet comme le retour (maquette V19, validée par INFRA le 12/11/2026) ----------
  // L'onglet visé est déjà dessous, décalé de 28 % et assombri (0,78), jamais transparent ; une copie de
  // l'écran quitté part au-dessus dans le sens des doigts. 0,26 s, même courbe que le retour.
  var EASE = "cubic-bezier(.2,.8,.2,1)";
  var slideEnd = null,
    slideTimer = 0;
  function homeMain() {
    var layer = document.querySelector(".spa-route-layer[data-spa-route-state='current']") || document;
    return layer.querySelector("main.one-page-layout") || layer.querySelector("main");
  }
  function finishTabSlide() {
    window.clearTimeout(slideTimer);
    var f = slideEnd;
    slideEnd = null;
    if (f) f();
  }
  function samplesAlbumOpen() {
    return (
      state.view === "samples" &&
      !state.q &&
      !!window.InfraSamples &&
      typeof window.InfraSamples.albumOpen === "function" &&
      window.InfraSamples.albumOpen()
    );
  }
  // Copie de l'écran quitté (18/12/2026) : seulement ce qui est à l'écran. Copier toute la liste des Titres
  // (4 000 éléments) figeait l'iPhone au moment de lâcher le doigt. Ce qui est sous l'écran n'est pas copié
  // (rien ne vient après) ; ce qui est au-dessus reste, pour garder la mise en page.
  function cloneVisible(root) {
    var limit = window.innerHeight + 40;
    function copy(n) {
      var c = n.cloneNode(false);
      for (var k = n.firstChild; k; k = k.nextSibling) {
        if (k.nodeType === 1) {
          if (k.style.display === "none") continue; // section gardée, cachée
          var b = k.getBoundingClientRect();
          if (b.top > limit) continue;
          if (b.bottom < -40 && b.height > 0) {
            // Au-dessus de l'écran : une boîte vide de la même taille suffit.
            var e = k.cloneNode(false);
            e.style.boxSizing = "border-box";
            e.style.height = b.height + "px";
            e.style.width = b.width + "px";
            e.style.visibility = "hidden";
            c.appendChild(e);
          } else c.appendChild(!k.firstElementChild ? k.cloneNode(true) : copy(k));
        } else c.appendChild(k.cloneNode(false));
      }
      return c;
    }
    return copy(root);
  }
  // L'onglet d'à côté se prépare dès que le doigt part de côté : scripts chargés avant de lâcher.
  function prepareTab(view) {
    if (view === "samples")
      loadSamplesJs()
        .then(function (api) {
          if (api.load) return api.load();
        })
        .catch(function () {});
    if (view === "credits")
      loadCreditsJs()
        .then(function (api) {
          if (api.preload) api.preload();
        })
        .catch(function () {});
  }
  function slideToTab(view, dir, main) {
    finishTabSlide();
    main = main || homeMain();
    if (!main || reduced()) {
      if (main) {
        main.style.transition = "";
        main.style.transform = "";
        main.style.willChange = "";
      }
      selectView(view, { trigger: "swipe" });
      return;
    }
    var r = main.getBoundingClientRect(),
      snap = cloneVisible(main);
    snap.removeAttribute("id");
    snap.setAttribute("aria-hidden", "true");
    snap.setAttribute("inert", "");
    snap.classList.add("bib-snap");
    $$("[id]", snap).forEach(function (n) {
      n.removeAttribute("id");
    });
    $$("iframe, audio, video", snap).forEach(function (n) {
      n.remove();
    });
    snap.style.cssText =
      "position:fixed;top:" +
      r.top +
      "px;left:" +
      r.left +
      "px;width:" +
      r.width +
      "px;height:" +
      Math.max(0, window.innerHeight - r.top) +
      "px;margin:0;overflow:hidden;z-index:15;pointer-events:none;will-change:transform;transition:none;transform:none";
    document.body.appendChild(snap);
    // Contenu remis en place AVANT de changer d'onglet : Favoris change l'adresse (#favoris) et Safari peut
    // reconstruire la page depuis une copie de l'écran (page blanche vue le 11/11 avec un contenu décalé).
    main.style.transition = "none";
    main.style.transform = "";
    main.style.opacity = "";
    var y = window.scrollY,
      top = $("[data-bib-tabs]") ? contentTop() : 0; // lu avant de changer de section (sinon calcul forcé)
    if (y > top) window.scrollTo(0, top); // même endroit, sans défilement animé pendant le geste
    selectView(view, { noScroll: true, trigger: "swipe" });
    var m = homeMain();
    if (!m || !m.isConnected) {
      snap.remove();
      return;
    }
    // Voile (15/12/2026) au lieu de filter: brightness(.78) : même couleur, sans repeindre la page.
    var mv = m.querySelector(":scope > .spa-dim");
    if (!mv) {
      mv = document.createElement("div");
      mv.className = "spa-dim";
      mv.setAttribute("aria-hidden", "true");
      m.appendChild(mv);
    }
    m.style.transition = "none";
    mv.style.transition = "none";
    m.style.willChange = "transform";
    m.style.transform = "translate3d(" + dir * window.innerWidth * 0.28 + "px, 0, 0)";
    mv.style.opacity = "0.22";
    // point de départ posé par un calcul de style seul (offsetWidth calculait aussi toute la mise en page)
    void getComputedStyle(m).transform;
    void getComputedStyle(mv).opacity;
    m.style.transition = "transform 260ms " + EASE;
    mv.style.transition = "opacity 260ms " + EASE;
    m.style.transform = "";
    mv.style.opacity = "";
    snap.style.transition = "transform 260ms " + EASE;
    snap.style.transform = "translate3d(" + -dir * window.innerWidth + "px, 0, 0)";
    slideEnd = function () {
      snap.remove();
      m.style.transition = "";
      m.style.transform = "";
      m.style.willChange = "";
      mv.remove();
    };
    slideTimer = window.setTimeout(finishTabSlide, 270);
  }
  function slideBackInPlace(main, view) {
    finishTabSlide();
    main.style.transition = reduced() ? "none" : "transform 260ms " + EASE;
    main.style.transform = "";
    placeTabDot(view || state.view);
    slideEnd = function () {
      main.style.transition = "";
      main.style.willChange = "";
    };
    slideTimer = window.setTimeout(finishTabSlide, 270);
  }

  // ---------- Réglages du glisser d'onglet (maquette V14, valeurs documentées d'Android) ----------
  //   zone morte 16 px ; geste franchement de côté (|x| > 2 × |y|) ; changement si plus de la moitié de
  //   l'écran, ou geste vif (≥ 25 px et ≥ 500 px/s, vitesse des 80 dernières ms) ; LANCER (≥ 2 500 px/s et
  //   ≥ 120 px) = jusqu'au premier / dernier onglet.
  var SWIPE = { slop: 16, ratio: 2, half: 0.5, flingDist: 25, flingV: 0.5, throwV: 2.5, throwDist: 120 };
  function swipeTarget(i, dir, dist, v, count) {
    var next = i + dir;
    if (next < 0 || next >= count) return null;
    // Depuis Samples, un lancé ne saute plus à l'Accueil : onglet voisin seulement (INFRA, 29/11, V13-V16).
    if (v >= SWIPE.throwV && dist >= SWIPE.throwDist && state.view !== "samples") return dir > 0 ? count - 1 : 0;
    if (dist > window.innerWidth * SWIPE.half || (dist >= SWIPE.flingDist && v >= SWIPE.flingV)) return next;
    return null;
  }
  function tabOrder() {
    return VIEWS.slice(); // l'ordre de lecture : chaque vue d'une entrée, puis l'entrée suivante
  }
  function scrollsSideways(el, stop) {
    for (var n = el; n && n !== stop && n !== document.body; n = n.parentElement) {
      if (n.scrollWidth > n.clientWidth + 2) {
        var ox = window.getComputedStyle(n).overflowX;
        if (ox === "auto" || ox === "scroll") return true;
      }
    }
    return false;
  }

  // ---------- Glisser entre les onglets au doigt (maquette V8 → V19) ----------
  // Bibliothèque : glisser ← = onglet suivant, → = onglet précédent. Le contenu suit le doigt, le point rouge
  // glisse ; premier et dernier onglet : élastique. Capté sur toute la page (sauf barre d'onglets, lecteur,
  // bord gauche), pas depuis une rangée qui défile de côté, ni avec la recherche ou le grand lecteur ouverts.
  (function tabSwipe() {
    var g = null,
      swallowUntil = 0,
      raf = 0;
    // Une écriture par image (14/12/2026) : écrire transform puis relire 4 rectangles (tabDotPos) à chaque
    // touchmove forçait une mise en page par mouvement. Positions du point lues une fois, au début du geste.
    function paintSwipe() {
      raf = 0;
      if (!g || !g.horiz) return;
      g.main.style.transform = "translate3d(" + g.dx + "px, 0, 0)";
      var a = g.pos[g.i],
        z = g.to == null ? null : g.pos[g.to];
      if (!g.dot || !a || !z) return;
      g.dot.style.transition = "none";
      g.dot.style.transform =
        "translate(" + (a.x + (z.x - a.x) * Math.max(0, Math.min(1, g.ratio))) + "px, " + a.y + "px)";
    }
    function canStart(e, main) {
      if (!isHome() || !main || !e.touches || e.touches.length !== 1) return false;
      var bar = $("[data-bib-tabs]");
      if (state.q || (bar && bar.classList.contains("searching"))) return false;
      if (document.body.classList.contains("now-playing-open")) return false;
      if (openDrawer() || samplesSheet()) return false; // tiroir ouvert : glisser de côté ne change pas d'onglet
      var t = e.touches[0],
        target = e.target && e.target.closest ? e.target : null;
      // Bord gauche : réservé au retour ; une page en profondeur de l'onglet (album Samples, fiche d'app) le prend ici.
      if (!target || (t.clientX < 24 && !homeSubBack())) return false;
      if (
        target.closest(
          "input, textarea, select, .bib-sortrow, [data-bib-tabs], .global-transport, .now-playing-overlay"
        )
      )
        return false;
      return !scrollsSideways(target, document.body);
    }
    document.addEventListener(
      "touchstart",
      function (e) {
        var main = homeMain();
        if (inSamples(e) || !canStart(e, main)) {
          g = null;
          return;
        }
        finishTabSlide();
        var order = tabOrder(),
          t0 = Date.now();
        g = {
          main: main,
          x: e.touches[0].clientX,
          y: e.touches[0].clientY,
          dx: 0,
          horiz: null,
          order: order,
          i: order.indexOf(state.view),
          sub: !!homeSubBack(),
          pts: [[t0, e.touches[0].clientX]]
        };
        if (g.i < 0) g = null;
      },
      { passive: true, capture: true }
    );
    document.addEventListener(
      "touchmove",
      function (e) {
        if (!g || !e.touches || !e.touches[0]) return;
        // Menu d'un morceau ouvert par l'appui long : le doigt qui glisse ne change pas d'onglet derrière (audit 19/11).
        if (document.querySelector(".ta-menu")) {
          finishTabSlide();
          g = null;
          return;
        }
        var cx = e.touches[0].clientX,
          mx = cx - g.x,
          my = e.touches[0].clientY - g.y,
          now = Date.now();
        g.pts.push([now, cx]);
        while (g.pts.length > 2 && now - g.pts[0][0] > 80) g.pts.shift();
        if (g.horiz === null && Math.sqrt(mx * mx + my * my) > SWIPE.slop) {
          g.horiz = Math.abs(mx) > Math.abs(my) * SWIPE.ratio;
          if (!g.horiz) {
            g = null;
            return;
          }
          g.x = cx; // le geste part d'ici (pas de saut de la zone morte)
          mx = 0;
          g.dot = $(".bib-tabdot");
          g.pos = {};
          for (var k = g.i - 1; k <= g.i + 1; k++) if (k >= 0 && k < g.order.length) g.pos[k] = tabDotPos(g.order[k]);
          g.main.style.transition = "none";
          g.main.style.willChange = "transform";
          if (g.order[g.i + 1]) prepareTab(g.order[g.i + 1]);
          if (g.order[g.i - 1]) prepareTab(g.order[g.i - 1]);
        }
        if (!g.horiz) return;
        if (e.cancelable) e.preventDefault(); // pas de défilement vertical pendant le geste
        var next = g.i + (mx < 0 ? 1 : -1),
          atEdge = next < 0 || next >= g.order.length;
        if (g.sub && mx > 0) atEdge = false; // retour dans l'onglet : la page suit le doigt
        g.dx = atEdge ? mx / 3 : mx; // élastique au premier et au dernier onglet
        g.to = atEdge || (g.sub && mx > 0) ? null : next; // au bord (ou retour), le point ne bouge pas
        g.ratio = Math.abs(mx) / (window.innerWidth * SWIPE.half);
        if (!raf) raf = requestAnimationFrame(paintSwipe);
      },
      { passive: false, capture: true }
    );
    function end() {
      // Dernière image en attente appliquée tout de suite : la suite part de là où est le doigt.
      if (raf) {
        cancelAnimationFrame(raf);
        paintSwipe();
      }
      if (!g || !g.horiz) {
        g = null;
        return;
      }
      var main = g.main,
        dx = g.dx,
        // vitesse au moment de lever le doigt, sur les 80 dernières ms (comme le VelocityTracker d'Android) :
        // un doigt resté posé immobile avant de se lever = vitesse nulle (pas un lancé)
        liftAt = Date.now(),
        pts = g.pts.concat([[liftAt, g.pts[g.pts.length - 1][1]]]).filter(function (p) {
          return liftAt - p[0] <= 80;
        }),
        first = pts[0],
        last = pts[pts.length - 1],
        v = pts.length < 2 ? 0 : Math.abs(last[1] - first[1]) / Math.max(1, last[0] - first[0]),
        dir = dx < 0 ? 1 : -1,
        target = swipeTarget(g.i, dir, Math.abs(dx), v, g.order.length),
        order = g.order;
      g = null;
      swallowUntil = Date.now() + 450; // le toucher qui suit le glisser n'ouvre pas la pochette
      var sub = dir < 0 ? homeSubBack() : null;
      if (sub && target == null) target = swipeTarget(1, dir, Math.abs(dx), v, 3); // retour possible même au 1er onglet
      if (target == null) slideBackInPlace(main);
      else if (sub) {
        // Page d'un album de Samples, fiche d'une app : glisser vers la droite = retour, pas l'onglet d'avant.
        slideBackInPlace(main);
        sub();
      } else slideToTab(order[target], dir, main);
    }
    document.addEventListener("touchend", end, true);
    document.addEventListener("touchcancel", end, true);
    // Sur la fenêtre, en capture : avant le gestionnaire de liens du site (page-init.js, document).
    window.addEventListener(
      "click",
      function (e) {
        if (Date.now() > swallowUntil) return;
        swallowUntil = 0;
        e.preventDefault();
        e.stopImmediatePropagation();
      },
      true
    );
  })();

  // ---------- Gestes à deux doigts au trackpad (maquette V11 → V19) ----------
  // Un seul moteur : l'écran suit les doigts et l'action part dès que le geste est assez long (sans attendre
  // la fin de l'élan) ; un geste trop court revient en place après 80 ms sans événement ; l'élan qui suit est
  // absorbé tant qu'il décroît (de nouveaux doigts = nouveau geste tout de suite).
  //   Grand lecteur : doigts vers le bas (page du lecteur en haut) ou vers la droite = fermer.
  //   Album / playlist : doigts vers la droite = retour.  Bibliothèque : ← onglet suivant, → précédent.
  // Souris : rien (une molette ne fait pas de geste de côté).
  (function trackpadGestures() {
    var s = null,
      timer = 0,
      pre = { x: 0, y: 0, t: 0 }, // geste pas encore décidé (INFRA, 13/12 : la page glissait de côté en descendant)
      quietUntil = 0,
      quietAxis = "",
      lastNpScroll = 0,
      streamT0 = 0, // début du flot d'événements en cours (doigts posés)
      lastScrollX = -1, // dernier défilement de côté / vertical d'une zone de la page (heure d'événement)
      lastScrollY = -1,
      scrollPos = typeof WeakMap === "function" ? new WeakMap() : null;
    var lastAbs = 0,
      rising = 0,
      peak = 0,
      fading = false,
      lastEvt = 0;
    function now() {
      return window.performance && performance.now ? performance.now() : Date.now();
    }
    function horiz(e) {
      return Math.abs(e.deltaX) > Math.abs(e.deltaY) * 1.5;
    }
    function leansX(e) {
      return Math.abs(e.deltaX) > 0 && Math.abs(e.deltaX) >= Math.abs(e.deltaY);
    }
    function vert(e) {
      return Math.abs(e.deltaY) > Math.abs(e.deltaX) * 1.5;
    }
    document.addEventListener(
      "scroll",
      function (e) {
        if (e.target && e.target.classList && e.target.classList.contains("now-playing-panel"))
          lastNpScroll = now();
        var n = e.target;
        if (!scrollPos || !n || n.nodeType !== 1) return;
        var p = scrollPos.get(n) || { l: 0, t: 0 },
          at = e.timeStamp || now();
        if (n.scrollLeft !== p.l) lastScrollX = at;
        if (n.scrollTop !== p.t) lastScrollY = at;
        scrollPos.set(n, { l: n.scrollLeft, t: n.scrollTop });
      },
      true
    );
    function npPanel() {
      return $(".now-playing-overlay:not([hidden]) .now-playing-panel");
    }
    function npSession(axis) {
      var panel = npPanel();
      panel.style.transition = "none";
      return {
        axis: axis,
        limit: 150,
        delta: function (e) {
          return axis === "y" ? -e.deltaY : -e.deltaX;
        },
        move: function (d) {
          panel.style.transform =
            axis === "y" ? "translate3d(0, " + d + "px, 0)" : "translate3d(" + d + "px, 0, 0)";
        },
        // Fermeture (14/12/2026) : la position laissée n'est plus remise au centre avant le clic, la fermeture
        // du lecteur (now-playing.js) part de panel.style.transform ; remise au centre, elle sautait.
        commit: function () {
          var close = $("[data-now-playing-close]");
          function closeFromHere() {
            panel.style.transition = "";
            if (close) close.click();
            // Pas de fermeture lancée (aucune animation) : le lecteur revient en place, visible.
            if (!close || (typeof panel.getAnimations === "function" && !panel.getAnimations().length)) {
              panel.style.transform = "";
              panel.style.opacity = "";
            }
          }
          if (axis === "x" && !reduced()) {
            panel.style.transition = "transform 260ms " + EASE;
            panel.style.transform = "translate3d(100vw, 0, 0)";
            window.setTimeout(function () {
              // Déjà hors de l'écran : la fermeture n'est plus qu'un fondu du voile.
              panel.style.opacity = "0";
              closeFromHere();
            }, 260);
            return;
          }
          closeFromHere();
        },
        cancel: function () {
          panel.style.transition = reduced() ? "none" : "transform 260ms " + EASE;
          panel.style.transform = "";
          window.setTimeout(function () {
            panel.style.transition = "";
          }, 270);
        }
      };
    }
    function sheetSession() {
      var layer = edgeGesture.layer();
      layer.style.transition = "none";
      layer.style.willChange = "transform";
      return {
        axis: "x",
        limit: 150,
        delta: function (e) {
          return -e.deltaX;
        },
        move: function (d) {
          edgeGesture.paint(layer, d);
        },
        commit: function () {
          edgeGesture.settle(layer, window.innerWidth, function () {
            layer.setAttribute("data-spa-swiped-out", "");
            var back = layer.querySelector(".back");
            if (back) back.click();
          });
        },
        cancel: function () {
          edgeGesture.settle(layer, 0, function () {
            layer.style.transform = "";
            layer.style.transition = "";
            layer.style.willChange = "";
          });
        }
      };
    }
    function tabSession(dir) {
      finishTabSlide();
      var main = homeMain(),
        order = tabOrder(),
        i = order.indexOf(state.view),
        next = i + dir,
        atEdge = next < 0 || next >= order.length;
      if (!main || i < 0) return null;
      main.style.transition = "none";
      main.style.willChange = "transform";
      var sub = dir < 0 ? homeSubBack() : null; // retour dans l'onglet : le point rouge ne bouge pas
      if (sub) atEdge = false;
      return {
        axis: "x",
        limit: atEdge ? Infinity : 160,
        delta: function (e) {
          return dir * e.deltaX;
        },
        move: function (d) {
          main.style.transform = "translate3d(" + -dir * (atEdge ? d / 3 : d) + "px, 0, 0)";
          if (!atEdge && !sub) dotBetween(order[i], order[next], d / 110);
        },
        // lancé (≈ 2 500 px/s au seuil : > 40 px par événement) = jusqu'au premier / dernier onglet
        commit: function (_fast) {
          if (sub) {
            slideBackInPlace(main);
            return sub();
          }
          var far = false; // un glisser = une section (un lancé allait jusqu'au bout : Albums → Applications)
          slideToTab(order[far ? (dir > 0 ? order.length - 1 : 0) : next], dir, main);
        },
        cancel: function () {
          slideBackInPlace(main);
        }
      };
    }
    // Lecteur des Samples en plein écran (Samples, Mix, Les originaux) : → ou ↓ le ferme, comme le grand lecteur.
    function fsSession(sheet, axis) {
      var panel = sheet.querySelector(".sx-panel");
      panel.style.transition = "none";
      return {
        axis: axis,
        limit: 150,
        delta: function (e) {
          return axis === "y" ? -e.deltaY : -e.deltaX;
        },
        move: function (d) {
          panel.style.transform = axis === "y" ? "translate3d(0, " + d + "px, 0)" : "translate3d(" + d + "px, 0, 0)";
          // le fond noir s'éclaircit avec le geste : la page du dessous apparaît
          sheet.style.transition = "none";
          sheet.style.opacity = (1 - Math.min(0.45, d / 400)).toFixed(3);
        },
        commit: function () {
          sheet.style.transition = sheet.style.opacity = ""; // le fondu de fermeture part d'ici
          slideOut(panel, axis, function () {
            var c = sheet.querySelector("[data-smp-close]");
            if (c) c.click();
          });
        },
        cancel: function () {
          panel.style.transition = reduced() ? "none" : "transform 260ms " + EASE;
          panel.style.transform = "";
          sheet.style.transition = reduced() ? "none" : "opacity 260ms " + EASE;
          sheet.style.opacity = "";
          window.setTimeout(function () {
            panel.style.transition = sheet.style.transition = "";
          }, 270);
        }
      };
    }
    // Tiroir (Crédits, Samples « Par pays »…) : → = fiche d'avant de sa pile, ou fermer s'il n'y en a qu'une.
    function drawerSession(d) {
      var f = drawerFollow(d, "x");
      return {
        axis: "x",
        limit: 120,
        delta: function (e) {
          return -e.deltaX;
        },
        move: f.move,
        commit: f.commit,
        cancel: f.cancel
      };
    }
    // Un plein écran ne se ferme vers le bas que si ce geste a commencé tout en haut : un défilement qui
    // remonte la liste puis bute en haut (élan compris) ne ferme rien.
    function freshAtTop(e, stop) {
      return atTop(e.target && e.target.nodeType === 1 ? e.target : stop, stop) && lastScrollY < streamT0;
    }
    function backBlocked(e) {
      var target = e.target && e.target.closest ? e.target : null;
      return lastScrollX >= streamT0 || (target && rowKeepsBack(target, document.body));
    }
    function start(e) {
      if (document.body.classList.contains("now-playing-open")) {
        var panel = npPanel();
        if (!panel) return null;
        if (vert(e) && e.deltaY < 0 && panel.scrollTop <= 0 && now() - lastNpScroll > 250 && freshAtTop(e, panel))
          return npSession("y");
        if (horiz(e) && e.deltaX < 0) return npSession("x");
        return null;
      }
      if ($(".is-open[aria-hidden='false']")) return null; // fenêtre ouverte (partage, installation…)
      var sheet = samplesSheet();
      if (sheet) {
        if (vert(e) && e.deltaY < 0 && freshAtTop(e, sheet.querySelector(".sx-panel"))) return fsSession(sheet, "y");
        if (horiz(e) && e.deltaX < 0 && !backBlocked(e)) return fsSession(sheet, "x");
        return null;
      }
      if (!leansX(e)) return null;
      // Tiroir ouvert : le geste lui revient, jamais à l'onglet de dessous (avant : → changeait d'onglet).
      var drawer = openDrawer();
      if (drawer) return e.deltaX < 0 && !backBlocked(e) ? drawerSession(drawer) : null;
      if (!isHome()) {
        var layer = edgeGesture.layer();
        return e.deltaX < 0 && layer && layer.querySelector(".back") && !backBlocked(e) ? sheetSession() : null;
      }
      // Samples : le glissement d'onglet revient (INFRA, 16/12 : « à partir de Samples ça marche plus »).
      // Coupé le 13/12 parce que la page glissait en descendant ; le seuil ci-dessous (12 px, deux fois plus
      // de côté que de vertical) règle désormais ce cas partout.
      var bar = $("[data-bib-tabs]");
      if (state.q || (bar && bar.classList.contains("searching"))) return null;
      var target = e.target && e.target.closest ? e.target : null;
      if (target && target.closest("input, textarea, select")) return null;
      // Page en profondeur (album des Samples, fiche d'app) : → = retour, une rangée au début n'y fait pas obstacle.
      if (e.deltaX < 0 && homeSubBack()) return backBlocked(e) ? null : tabSession(-1);
      if (target && scrollsSideways(target, document.body)) return null;
      return tabSession(e.deltaX > 0 ? 1 : -1);
    }
    function end(how) {
      var x = s;
      s = null;
      window.clearTimeout(timer);
      if (!x) return;
      quietAxis = x.axis;
      quietUntil = now() + 180;
      lastAbs = Infinity;
      rising = 0;
      peak = 0;
      fading = false;
      if (how === "commit")
        x.commit(
          x.fast
            ? x.fast.reduce(function (a, b) {
                return a + b;
              }, 0) / x.fast.length
            : 0
        );
      else x.cancel();
    }
    window.addEventListener(
      "wheel",
      function (e) {
        if (e.ctrlKey) return; // pincer = zoom
        // Déjà pris par la zone sous le pointeur (molette des années, carte zoomée…) : rien.
        if (e.defaultPrevented) return;
        // Heure de l'événement, pas du traitement : une section lourde à construire (51 ms) faisait croire à un
        // nouveau geste, et un seul glisser sautait une section (diagnostic du 19/12/2026).
        var t = e.timeStamp || now(),
          gap = t - lastEvt;
        lastEvt = t;
        if (gap > 150) streamT0 = t; // doigts levés puis reposés (l'élan suit les doigts sans blanc)
        if (!s && t < quietUntil && gap > 60) quietUntil = 0; // un blanc = les doigts se sont levés
        if (!s && t < quietUntil) {
          // élan du geste précédent : absorbé tant qu'il décroît ; des valeurs qui remontent deux fois de suite
          // (une fois l'élan bien entamé) = de nouveaux doigts → nouveau geste tout de suite.
          var abs = Math.abs(quietAxis === "x" ? e.deltaX : e.deltaY);
          peak = Math.max(peak, abs);
          if (abs < peak * 0.5) fading = true;
          rising = fading && abs > lastAbs + 0.5 ? rising + 1 : 0;
          lastAbs = abs;
          if (rising < 2 && (quietAxis === "x" ? leansX(e) : vert(e))) {
            e.preventDefault();
            quietUntil = t + 120;
            return;
          }
          quietUntil = 0;
        }
        if (!s) {
          // Rien ne bouge tant que le geste n'est pas franchement de côté : au moins 12 px, et deux fois plus
          // de côté que de vertical (avant : un seul événement à peine penché suffisait, la page tremblait).
          if (!document.body.classList.contains("now-playing-open") && !samplesSheet()) {
            if (t - pre.t > 80) pre.x = pre.y = 0;
            pre.t = t;
            pre.x += Math.abs(e.deltaX);
            pre.y += Math.abs(e.deltaY);
            if (pre.x < 12 || pre.x < pre.y * 2) return;
          }
          s = start(e);
          if (!s) return;
          pre.x = pre.y = 0;
          s.d = 0;
          s.dy = 0;
          s.dx = 0;
        }
        e.preventDefault();
        // geste de côté qui tourne au vertical dans ses premiers px : rendu au défilement
        if (s.axis === "x" && s.d < 60) {
          s.dx += Math.abs(e.deltaX);
          s.dy += Math.abs(e.deltaY);
          if (s.dy * SWIPE.ratio > s.dx && s.dy > 8) {
            var x = s;
            s = null;
            window.clearTimeout(timer);
            x.cancel();
            return;
          }
        }
        var step = s.delta(e);
        s.d = Math.max(0, s.d + step);
        s.fast = (s.fast || []).concat(step).slice(-3);
        s.move(s.d);
        if (s.d >= s.limit) {
          end("commit");
          return;
        }
        // geste vif mais court (pichenette)
        var flick =
          s.limit !== Infinity &&
          s.d > 90 &&
          s.fast.length === 3 &&
          s.fast.reduce(function (a, b) {
            return a + b;
          }, 0) /
            3 >
            25;
        window.clearTimeout(timer);
        timer = window.setTimeout(function () {
          end(flick ? "commit" : "cancel");
        }, 80);
      },
      { passive: false }
    );
  })();
})();
