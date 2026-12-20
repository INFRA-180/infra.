// Une section (maquette validée) posée dans une page du site (20/12/2026, Claude) : sections-cadre.js la met dans un cadre
// à la hauteur de son contenu. Ici, côté section : on cache son propre en-tête (le site a déjà le sien), on garde
// la fiche (tiroir) dans la partie visible de l'écran, et les liens vers une autre section passent par le site.
(function () {
  "use strict";
  var fe = null; try { fe = window.frameElement; } catch (_e) {}
  if (!fe) return;
  var P = window.parent, seul = new URLSearchParams(location.search).get("seul");
  var st = document.createElement("style");
  st.textContent = ".tete, .onglets, nav.vues, .page > p.muet:last-of-type { display: none !important; } html, body { overflow: hidden; } .page { padding-bottom: 20px !important; } .page > h1:first-of-type { margin-top: 0; } .an { position: static !important; }" +
    (seul ? " .page > :not(#" + seul + ") { display: none !important; } #" + seul + " { margin-top: 0 !important; }" : "");
  document.head.appendChild(st);
  // INFRA 20/12 : « le monde, le lexique et mes outils ne sont pas alignés » : dans le site, plus de marge propre
  // (le site a déjà la sienne) et le grand titre prend la taille de celui du site (Le monde).
  st.textContent += " :root { --pad: 0px !important; } .page { max-width: none !important; }";
  try {
    var ref = P.document.querySelector(".cmo-monde h1, .cmo-monde h2, .smo-h1, .bib-panel h1");
    var bf = P.getComputedStyle(P.document.body).fontFamily; if (bf) st.textContent += " body { font-family: " + bf + " !important; }"; // la police du site, pas celle de la maquette
    if (ref) { var cs = P.getComputedStyle(ref); st.textContent += " .page > h1:first-of-type { font-size: " + cs.fontSize + " !important; line-height: " + cs.lineHeight + " !important; letter-spacing: " + cs.letterSpacing + " !important; font-weight: " + cs.fontWeight + " !important; }"; }
  } catch (_e) {}
  // La fiche : collée à la partie visible du cadre (sinon elle serait en haut d'une très longue page)
  function coller() {
    var top0 = P.InfraSections && P.InfraSections.haut ? P.InfraSections.haut() : 0, r = fe.getBoundingClientRect(), H = P.innerHeight, vt = Math.max(0, top0 - r.top), vh = Math.max(120, Math.min(H, r.bottom) - Math.max(top0, r.top)), mob = P.innerWidth <= 700;
    document.querySelectorAll(".fiche, .voile").forEach(function (f) {
      var h = f.classList.contains("voile") ? vh : (mob ? Math.round(vh * (document.body.classList.contains("ouvert") && /20_outils/.test(location.pathname) ? .56 : .92)) : vh);
      f.style.top = (mob && !f.classList.contains("voile") ? vt + vh - h : vt) + "px"; f.style.height = h + "px"; f.style.bottom = "auto";
    });
  }
  P.addEventListener("scroll", coller, { passive: true }); P.addEventListener("resize", coller);
  document.addEventListener("DOMContentLoaded", function () { new MutationObserver(coller).observe(document.body, { attributes: true, attributeFilter: ["class"] }); coller(); });
  // data-aller="section/vue|fonction|argument" : c'est le site qui change d'onglet
  document.addEventListener("click", function (e) {
    var a = e.target.closest("[data-aller]"); if (!a || !P.InfraSections) return;
    e.preventDefault(); e.stopPropagation(); P.InfraSections.aller(a.dataset.aller);
  }, true);
  // la page fait défiler le site, pas le cadre
  window.scrollIntoViewSite = function (el) { var r = el.getBoundingClientRect(), f = fe.getBoundingClientRect(); P.scrollTo({ top: P.scrollY + f.top + r.top - 70, behavior: "smooth" }); };
})();
