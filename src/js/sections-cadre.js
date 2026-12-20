// Les nouvelles sections dans le site (maquette « monde-outils », 20/12/2026, Claude).
// INFRA 20/12 : « refais-moi une maquette complète pour que je puisse vraiment naviguer de section en section »,
// puis règle des maquettes : une copie complète du site. Les sections validées (DOCS/maquettes/) sont posées telles quelles
// dans public/sections/, chacune dans un cadre à la hauteur de son contenu (pas de double défilement) :
//   Samples › Par date : la frise du site, puis la chronologie des styles (17_date, seul=chrono)
//   Samples › Par label : 22_labels (logos, carte)
//   Crédits : Le lexique (16, zoom et mouvement), Mes outils (20), Le temps (21), avec une ligne pour aller de l'un à l'autre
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

  // Crédits : lexique remplacé, puis Mes outils et Le temps ; une ligne en haut pour y aller
  var CR = [["morceaux", "Mes morceaux"], ["monde", "Le monde"], ["lexique", "Le lexique"], ["outils", "Mes outils"], ["temps", "Le temps"]];
  function credits(page, r) {
    racine(r); if (!page || page.querySelector(".isc-vues")) return;
    var lex = page.querySelector(".cmo-lexique");
    if (lex) { lex.innerHTML = ""; lex.id = "isc-lexique"; lex.appendChild(cadre("credits/16_lexique.html", "Le lexique")); }
    var monde = page.querySelector(".cmo-monde"); if (monde) monde.id = "isc-monde";
    ["outils", "temps"].forEach(function (k) {
      var s = document.createElement("section"); s.id = "isc-" + k; s.className = "isc-sec";
      s.appendChild(cadre(k === "outils" ? "outils_monde/20_outils.html" : "outils_monde/21_temps.html", k === "outils" ? "Mes outils" : "Le temps"));
      (page.querySelector(".cnp") || page).appendChild(s);
    });
    var v = document.createElement("nav"); v.className = "isc-vues"; v.setAttribute("aria-label", "Les parties des crédits");
    v.innerHTML = CR.map(function (x, i) { return '<button type="button" data-isc="' + x[0] + '"' + (i ? "" : ' class="on"') + ">" + x[1] + "</button>"; }).join("");
    page.insertBefore(v, page.firstChild);
    v.addEventListener("click", function (e) { var b = e.target.closest("[data-isc]"); if (!b) return; aller("credits/" + b.dataset.isc); });
    // la partie à l'écran est soulignée
    var parts = function () { return CR.map(function (x) { return [x[0], x[0] === "morceaux" ? page : document.getElementById("isc-" + x[0])]; }).filter(function (p) { return p[1]; }); };
    addEventListener("scroll", function () { if (!v.isConnected) return; var n = navSite(), nb = n ? n.getBoundingClientRect() : null; v.style.top = (nb && getComputedStyle(n).position === "sticky" ? Math.max(0, nb.bottom) : 0) + "px"; var on = "morceaux"; parts().forEach(function (p) { if (p[0] !== "morceaux" && p[1].getBoundingClientRect().top < innerHeight * .35) on = p[0]; });
      v.querySelectorAll("button").forEach(function (b) { b.classList.toggle("on", b.dataset.isc === on); }); }, { passive: true });
    if (!document.getElementById("isc-css")) { var st = document.createElement("style"); st.id = "isc-css";
      st.textContent = ".isc-vues{position:sticky;top:0;z-index:5;display:flex;gap:24px;overflow-x:auto;scrollbar-width:none;padding:12px 0;margin-bottom:8px;background:var(--bg,#fff);font-size:17px}" +
        ".isc-vues::-webkit-scrollbar{display:none}.isc-vues button{all:unset;cursor:pointer;white-space:nowrap;color:#555}" +
        ".isc-vues button.on{color:inherit;font-weight:800;text-decoration:underline;text-decoration-color:#e52c31;text-decoration-thickness:3px;text-underline-offset:6px}" +
        ".isc-sec{margin-top:40px}.isc-chrono{margin-top:56px}@media(max-width:700px){.isc-vues{gap:18px;font-size:16px}}";
      document.head.appendChild(st); }
  }

  // Aller d'une section à l'autre : « credits/temps|ficheMachine|Distressor EL8 », « samples/date|versDecennie|1970 »
  function onglet(nom) { var b = Array.prototype.find.call(document.querySelectorAll("nav a, nav button, [role=tab]"), function (e) { return e.textContent.trim() === nom && e.offsetParent; }); if (b) b.click(); return !!b; }
  function aller(cible) {
    var p = cible.split("|"), ou = p[0].split("/"), fn = p[1] ? [p[1], p[2]] : null;
    if (ou[0] === "credits") {
      var go = function () { var s = ou[1] === "morceaux" ? document.querySelector(".isc-vues") : document.getElementById("isc-" + ou[1]);
        if (!s) return false; var nv = navSite(), lv = document.querySelector(".isc-vues"), dessus = (nv && getComputedStyle(nv).position === "sticky" ? nv.offsetHeight : 0) + (lv ? lv.offsetHeight + 16 : 56);
        var y = scrollY + s.getBoundingClientRect().top - (ou[1] === "morceaux" ? (nv ? nv.offsetHeight : 0) : dessus); scrollTo({ top: Math.max(0, y), behavior: "smooth" }); // le titre arrive entier sous les deux lignes collées (INFRA 20/12)
        var f = s.querySelector && s.querySelector("iframe"); if (fn && f) { if (f.contentDocument && f.contentDocument.readyState === "complete") setTimeout(function () { appeler(f, fn); }, 500); else f.__attente = fn; } return true; };
      if (!go()) { onglet("Crédits"); var n = 0, t = setInterval(function () { if (go() || ++n > 40) clearInterval(t); }, 150); }
      return;
    }
    if (ou[0] === "samples") {
      onglet("Samples"); var vue = { date: "Par date", label: "Par label", pays: "Par pays", genre: "Par genre" }[ou[1]] || "Par date", m = 0;
      var t2 = setInterval(function () { var b = Array.prototype.find.call(document.querySelectorAll("button, a"), function (e) { return e.textContent.trim() === vue && e.offsetParent; });
        if (b || ++m > 40) { clearInterval(t2); if (b) b.click(); if (fn) { var k = 0, t3 = setInterval(function () { var f = document.querySelector(".isc-chrono iframe, .isc-cadre"); if (f || ++k > 40) { clearInterval(t3); if (f) { if (f.contentDocument && f.contentDocument.readyState === "complete") setTimeout(function () { appeler(f, fn); }, 600); else f.__attente = fn; } } }, 150); } } }, 150);
    }
  }
  // ce qui reste collé en haut de l'écran (les onglets du site, la ligne des crédits) : la fiche commence dessous
  function navSite() { return Array.prototype.find.call(document.querySelectorAll("nav"), function (n) { return /Crédits/.test(n.textContent) && /Albums/.test(n.textContent); }); }
  function haut() { var b = 0, n = navSite(), v = document.querySelector(".isc-vues"); if (n) { var r = n.getBoundingClientRect(); if (r.top <= 1) b = Math.max(b, r.bottom); }
    if (v && v.offsetParent) { var q = v.getBoundingClientRect(); if (q.top <= b + 2) b = Math.max(b, q.bottom); } return Math.max(0, b); }
  window.InfraSections = { haut: haut, apresDate: apresDate, labels: labels, credits: credits, aller: aller, cadre: cadre };
})();
