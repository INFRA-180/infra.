// La page descend quand on entre dans une section (INFRA, 20/12/2026) :
// « dans Samples, tu veux écouter, là tu as le logo ; mais dès que tu passes en mode recherche, ça descend »,
// « les sections quand tu cliques, il faudrait que le site se baisse pour que tu aies juste les sections et plus le logo ».
// Au clic sur une section de Samples (Par album, Par pays…) ou sur Rechercher, la page défile juste sous le logo :
// il ne reste que le menu du site, collé en haut, et les sections. Écouter (lecture, rosaces) ne fait rien descendre.
(function () {
  "use strict";
  var SECTIONS = ".smo-vues button"; // Crédits : la ligne des parties fait déjà défiler jusqu'à la partie (sections-cadre.js)
  function sousLeLogo() {
    var logo = document.querySelector("header.hero, .hero");
    if (!logo) return 0;
    return Math.round(logo.getBoundingClientRect().bottom + window.scrollY);
  }
  function descendre() {
    var y = sousLeLogo();
    if (!y || window.scrollY >= y - 2) return; // déjà plus bas : on ne remonte pas
    var doux = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: y, behavior: doux ? "smooth" : "auto" });
  }
  document.addEventListener("click", function (e) {
    var t = e.target && e.target.closest ? e.target : null;
    if (!t) return;
    if (t.closest(SECTIONS)) { setTimeout(descendre, 30); return; }
    var b = t.closest("button");
    if (b && /^Rechercher$/i.test((b.getAttribute("aria-label") || b.textContent || "").trim())) setTimeout(descendre, 60);
  }, true);
  document.addEventListener("focusin", function (e) {
    var t = e.target;
    if (t && t.matches && t.matches('input[type="search"], .bib-search input, [role="search"] input')) descendre();
  });
})();
