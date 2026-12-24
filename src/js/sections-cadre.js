// Les nouvelles sections dans le site (maquette « monde-outils », 20/12/2026, Claude).
// INFRA 20/12 : « refais-moi une maquette complète pour que je puisse vraiment naviguer de section en section »,
// puis règle des maquettes : une copie complète du site. Les sections validées (DOCS/maquettes/) sont posées telles quelles
// dans public/sections/, chacune dans un cadre à la hauteur de son contenu (pas de double défilement) :
//   Samples › Par date : la frise du site, puis la chronologie des styles (17_date, seul=chrono)
//   Samples › Par label : 22_labels (logos, carte)
//   À propos : Le lexique (16), Mes outils (20), chacun sa vue
//   Histoire (maquette « histoire », 21/12/2026, registre 128 : « Crédits = seulement ce qu'INFRA produit ») :
//     sections/histoire/ : une époque à la fois, les styles puis les instruments
//   Inspirations (22/12/2026) : sections/inspirations/ (son parcours) et sections/merci/ (l'hommage)
(function () {
  "use strict";
  var ROOT = "";
  function cadre(url, nom) {
    var f = document.createElement("iframe");
    f.className = "isc-cadre"; f.title = nom || "Section"; f.loading = "eager";
    f.src = ROOT + "sections/" + url + (url.indexOf("?") < 0 ? "?" : "&") + "dans=1&v=" + (window.INFRA_BUILD_TAG || Date.now());
    f.style.cssText = "display:block;width:100%;border:0;height:600px;background:transparent";
    f.addEventListener("load", function () {
      var d = f.contentDocument; if (!d) return;
      var haut = function () { var h = Math.max(d.documentElement.scrollHeight, d.body ? d.body.scrollHeight : 0); if (Math.abs(f.offsetHeight - h) > 2) f.style.height = h + "px"; };
      haut(); new ResizeObserver(haut).observe(d.body); setTimeout(haut, 800); setTimeout(haut, 2500);
      if (f.__attente) { var a = f.__attente; f.__attente = null; setTimeout(function () { appeler(f, a); }, 300); }
    });
    return f;
  }
  function appeler(f, a) { try { var w = f.contentWindow; if (typeof w[a[0]] === "function") w[a[0]](a[1]); } catch (_e) {} }
  function racine(r) { r = r == null ? "" : String(r); ROOT = r && !r.endsWith("/") ? r + "/" : r; }

  // Samples › Par date : sous la frise du site
  function apresDate(root, r) { racine(r); var c = document.createElement("div"); c.className = "isc-chrono"; c.appendChild(cadre("samples_monde/17_date.html?seul=chrono", "Comment la musique a changé")); root.appendChild(c); }
  // Samples › Par label : la section entière
  function labels(root, r) { racine(r); root.innerHTML = ""; root.appendChild(cadre("labels/22_labels.html", "Par label")); }

  // À propos : Crédits, Le monde, Le lexique, Mes outils (ligne des vues de bibliotheque.js). Chaque cadre se charge
  // quand sa partie est montrée : un cadre caché n'a pas de hauteur.
  function credits(page, r) {
    racine(r); if (!page || page.querySelector("#isc-outils")) return;
    var lex = page.querySelector(".cmo-lexique"); if (lex) { lex.innerHTML = ""; lex.id = "isc-lexique"; }
    var monde = page.querySelector(".cmo-monde"); if (monde) monde.id = "isc-monde";
    var so = document.createElement("section"); so.id = "isc-outils"; so.className = "isc-sec";
    (page.querySelector(".cnp") || page).appendChild(so);
    var p = page.closest("[data-partie]"); if (p) partie(p, p.dataset.partie);
  }
  function partie(p, v) {
    var s = p.querySelector("#isc-" + v), url = { lexique: "credits/16_lexique.html", outils: "outils_monde/20_outils.html" }[v];
    if (s && url && !s.querySelector("iframe")) s.appendChild(cadre(url, v === "lexique" ? "Le lexique" : "Mes outils"));
  }
  function styleVues() {
    if (!document.getElementById("isc-css")) { var st = document.createElement("style"); st.id = "isc-css";
      st.textContent = ".isc-vues{position:sticky;top:0;z-index:5;display:flex;gap:24px;overflow-x:auto;scrollbar-width:none;padding:12px 0;margin-bottom:8px;background:var(--rg-bg,#fff);font-size:17px}" +
        ".isc-vues::-webkit-scrollbar{display:none}.isc-vues button{all:unset;cursor:pointer;white-space:nowrap;color:var(--ink-soft,#555)}" +
        ".isc-vues button.on{color:inherit;font-weight:800;text-decoration:underline;text-decoration-color:#e52c31;text-decoration-thickness:3px;text-underline-offset:6px}" +
        ".isc-sec{margin-top:40px}.isc-chrono{margin-top:56px}@media(max-width:700px){.isc-vues{gap:18px;font-size:16px}}" +
        ".ihi-h1{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);margin:0;font-size:clamp(32px,3.4vw,50px);line-height:.98;font-weight:800;letter-spacing:-.035em}";
      document.head.appendChild(st); }
  }

  // Histoire (INFRA, 21/12/2026 : « simplifier sans perdre le fond ») : une époque à la fois ; la ligne des époques reste
  // collée sous les onglets (même dessin que celle des Crédits).
  var EPO = [1950, 1960, 1970, 1980, 1990, 2000, 2010, 2020];
  function cadreHistoire() { var s = document.getElementById("ihi-epoque"); return s && s.offsetParent ? s.querySelector('iframe[title="Histoire"]') : null; }
  function dessus(s) { var nv = navSite(), lv = s.parentNode.querySelector(".isc-vues"); return (nv && getComputedStyle(nv).position === "sticky" ? nv.offsetHeight : 0) + (lv ? lv.offsetHeight + 8 : 56); }
  // Le contenu change : on revient à son début si on était plus bas, sans jamais descendre
  function remonter(s) { scrollTo({ top: Math.max(0, Math.min(scrollY, scrollY + s.getBoundingClientRect().top - dessus(s))), behavior: "auto" }); }
  function suivi(nom) { try { window.InfraTrackEvent("bib_tab", { tab: nom, trigger: "tap" }); } catch (_e) { /* télémétrie absente */ } }
  // La ligne collée sous les onglets, commune à Histoire et à Inspirations. choix : [[clé, nom]…]
  function ligne(page, titre, aria, attr, choix, choisir) {
    styleVues();
    page.innerHTML = '<h1 class="ihi-h1">' + titre + "</h1>";
    var v = document.createElement("nav"); v.className = "isc-vues"; v.setAttribute("aria-label", aria);
    v.innerHTML = choix.map(function (c) { return '<button type="button" data-' + attr + '="' + c[0] + '">' + c[1] + "</button>"; }).join("");
    page.appendChild(v);
    v.addEventListener("click", function (e) { var b = e.target.closest("[data-" + attr + "]"); if (b) choisir(b.getAttribute("data-" + attr)); });
    addEventListener("scroll", function () { if (!v.isConnected || !v.offsetParent) return; var n = navSite(), nb = n ? n.getBoundingClientRect() : null; v.style.top = (nb && getComputedStyle(n).position === "sticky" ? Math.max(0, nb.bottom) : 0) + "px"; }, { passive: true });
    return function (d) { v.querySelectorAll("button").forEach(function (b) { var on = b.getAttribute("data-" + attr) === String(d); b.classList.toggle("on", on); if (on) { b.setAttribute("aria-current", "true"); v.scrollLeft = b.offsetLeft - v.offsetLeft - v.clientWidth / 2 + b.offsetWidth / 2; } else b.removeAttribute("aria-current"); }); };
  }
  function choisirEpoque(d) {
    var f = cadreHistoire(); if (!f) return; var s = f.parentNode;
    if (s.marquer) s.marquer(d);
    appeler(f, ["montrerEpoque", +d]);
    remonter(s); suivi("histoire:" + d);
  }
  function histoire(page, r) {
    racine(r); if (!page || page.querySelector(".isc-vues")) return;
    var marquer = ligne(page, "Histoire", "Les époques", "ihi", EPO.map(function (d) { return [d, d < 2000 ? "’" + String(d).slice(2) : d]; }), choisirEpoque);
    var s = document.createElement("section"), f = cadre("histoire/histoire.html", "Histoire"); s.id = "ihi-epoque"; s.appendChild(f); page.appendChild(s);
    s.marquer = marquer;
    f.addEventListener("load", function () { var w = f.contentWindow; w.surEpoque = marquer; w.choisirEpoque = choisirEpoque; w.ouvrirInspirations = function () { aller("inspirations"); }; if (w.epoqueCourante) marquer(w.epoqueCourante()); });
  }

  // Inspirations (INFRA, 22/12/2026 : « un nouvel onglet comme histoire, tout le cheminement de ma production ») :
  // son parcours, puis la page Merci (venue d'Histoire). Un cadre n'est chargé qu'à son premier passage.
  // 22/12/2026 : quatorze chapitres devenus neuf (« des sections qu'on pourrait fusionner »), Merci à la fin.
  var INSPI = [["parcours", "Parcours"], ["enfance", "Enfance"], ["college", "Collège"], ["au-lycee", "Lycée"], ["dre", "Dr. Dre et la soul"], ["beat", "House et beatmakers"], ["francais", "Rap français et voix"], ["jour", "Aujourd’hui"], ["moi", "Ma musique"], ["merci", "Merci"]];
  function choisirInspi(d) {
    var s = document.getElementById("iin-page"); if (!s) return; if (!INSPI.some(function (c) { return c[0] === d; })) d = "parcours";
    var merci = d === "merci", nom = merci ? "Merci" : "Inspirations", f = s.querySelector('iframe[title="' + nom + '"]');
    if (!f) { f = cadre(merci ? "merci/merci.html" : "inspirations/inspirations.html", nom); f.addEventListener("load", function () { f.contentWindow.choisirInspi = choisirInspi; if (f.contentWindow.montrerChapitre) f.contentWindow.montrerChapitre(f.chapitre); }); s.appendChild(f); }
    s.querySelectorAll("iframe").forEach(function (x) { x.style.display = x === f ? "block" : "none"; });
    if (!merci) { f.chapitre = d; if (f.contentWindow && f.contentWindow.montrerChapitre) f.contentWindow.montrerChapitre(d); }
    s.marquer(d); remonter(s); suivi("inspirations:" + d);
  }
  function inspirations(page, r) {
    racine(r); if (!page || page.querySelector(".isc-vues")) return;
    var marquer = ligne(page, "Inspirations", "Les chapitres", "iin", INSPI, choisirInspi);
    var s = document.createElement("section"); s.id = "iin-page"; s.marquer = marquer; page.appendChild(s);
    choisirInspi("parcours");
  }

  // Aller d'une section à l'autre : « histoire/instruments|ficheMachine|Distressor EL8 », « samples/date|versDecennie|1970 »
  function onglet(vue) { var b = document.querySelector('.bib-sous [data-bib-tab="' + vue + '"]') || document.querySelector('[data-bib-tabs] [data-bib-tab="' + vue + '"]'); if (b) b.click(); return !!b; }
  function aller(cible) {
    var p = cible.split("|"), ou = p[0].split("/"), fn = p[1] ? [p[1], p[2]] : null;
    if (ou[0] === "credits") {
      var part = { morceaux: "credits", monde: "monde", lexique: "lexique", outils: "outils" }[ou[1]] || "credits";
      if (!onglet(part)) { onglet("credits"); onglet(part); }
      if (!fn) return; var n = 0, t = setInterval(function () { var f = document.querySelector("#isc-" + part + " iframe"); if (!f && ++n < 40) return; clearInterval(t); if (!f) return;
        if (f.contentWindow && typeof f.contentWindow[fn[0]] === "function") setTimeout(function () { appeler(f, fn); }, 200); else f.__attente = fn; }, 150);
      return;
    }
    if (ou[0] === "inspirations" || cible === "histoire/merci") {
      var n2 = 0, vaI = function () { var i = document.getElementById("iin-page"); if (!i || !i.offsetParent) return false; choisirInspi(ou[1] || "parcours"); return true; };
      if (!vaI()) { onglet("inspirations"); var ti = setInterval(function () { if (vaI() || ++n2 > 40) clearInterval(ti); }, 100); }
      return;
    }
    if (ou[0] === "histoire") {
      var va = function () { var f = cadreHistoire(); if (!f) return false;
        var s = f.parentNode; scrollTo({ top: Math.max(0, scrollY + s.getBoundingClientRect().top - dessus(s)), behavior: "auto" });
        if (fn) { choisirEpoque(+((f.contentWindow.epoqueCourante && f.contentWindow.epoqueCourante()) || 1950)); if (f.contentWindow && f.contentWindow.montrerEpoque) appeler(f, fn); else f.__attente = fn; } return true; };
      if (!va()) { onglet("histoire"); var h = 0, th = setInterval(function () { if (va() || ++h > 40) clearInterval(th); }, 150); }
      return;
    }
    if (ou[0] === "samples") {
      onglet("samples"); var vue = { date: "Par date", label: "Par label", pays: "Par pays", genre: "Par genre" }[ou[1]] || "Par date", m = 0;
      var t2 = setInterval(function () { var b = Array.prototype.find.call(document.querySelectorAll("button, a"), function (e) { return e.textContent.trim() === vue && e.offsetParent; });
        if (b || ++m > 40) { clearInterval(t2); if (b) b.click(); if (fn) { var k = 0, t3 = setInterval(function () { var f = document.querySelector(".isc-chrono iframe, .isc-cadre"); if (f || ++k > 40) { clearInterval(t3); if (f) { if (f.contentDocument && f.contentDocument.readyState === "complete") setTimeout(function () { appeler(f, fn); }, 600); else f.__attente = fn; } } }, 150); } } }, 150);
    }
  }
  // ce qui reste collé en haut de l'écran (les onglets du site, la ligne des crédits) : la fiche commence dessous
  function navSite() { return document.querySelector(".home-screen [data-bib-tabs]"); }
  function haut() { var b = 0, n = navSite(), l = [n].concat(Array.prototype.slice.call(document.querySelectorAll(".bib-sous, .isc-vues")));
    l.forEach(function (x) { if (!x || !x.offsetParent && getComputedStyle(x).position !== "fixed") return; var r = x.getBoundingClientRect(); if (r.top <= b + 2 && r.bottom < innerHeight / 2) b = Math.max(b, r.bottom); }); return Math.max(0, b); }
  window.InfraSections = { haut: haut, apresDate: apresDate, labels: labels, credits: credits, partie: partie, histoire: histoire, inspirations: inspirations, aller: aller, cadre: cadre };
})();
