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
  // Thème choisi dans Réglages (21/12/2026) : la section restait blanche sur un site sombre. Fond transparent (celui du
  // site passe dessous) ; thème sombre : encres et traits retournés d'un bloc, photos et logos laissés tels quels.
  var th = document.createElement("style"); document.head.appendChild(th);
  function theme() {
    var h = P.document.documentElement, on = h.hasAttribute("data-rg-theme"), sombre = on && h.getAttribute("data-rg-clair") === "0";
    th.textContent = !on ? "" : "html, body { background: transparent !important; } :root { color-scheme: " + (sombre ? "dark" : "light") + "; }" +
      (sombre ? " html { filter: invert(1) hue-rotate(180deg); } img, video, svg image, .vinyle, .pochette, #djplay svg, .jouer svg, [style*='background-image'], [style*='url('] { filter: invert(1) hue-rotate(180deg); } .vinyle img, .pochette img { filter: none; }" : "");
  }
  theme(); new MutationObserver(theme).observe(P.document.documentElement, { attributes: true, attributeFilter: ["data-rg-theme", "data-rg-clair"] });
  // La fiche : collée à la partie visible du cadre (sinon elle serait en haut d'une très longue page)
  function coller() {
    var top0 = P.InfraSections && P.InfraSections.haut ? P.InfraSections.haut() : 0, r = fe.getBoundingClientRect(), H = P.innerHeight, vt = Math.max(0, top0 - r.top), vh = Math.max(120, Math.min(H, r.bottom) - Math.max(top0, r.top)), mob = P.innerWidth <= 700;
    document.querySelectorAll(".fiche, .voile").forEach(function (f) {
      var h = f.classList.contains("voile") ? vh : (mob ? Math.round(vh * (document.body.classList.contains("ouvert") && /20_outils/.test(location.pathname) ? .56 : .92)) : vh);
      f.style.top = (mob && !f.classList.contains("voile") ? vt + vh - h : vt) + "px"; f.style.height = h + "px"; f.style.bottom = "auto";
    });
  }
  P.addEventListener("scroll", coller, { passive: true }); P.addEventListener("resize", coller);
  document.addEventListener("DOMContentLoaded", function () { new MutationObserver(function () { coller(); if (P.InfraRetour) P.InfraRetour.sync(); }).observe(document.body, { attributes: true, attributeFilter: ["class"] }); coller(); });
  // Les photos (INFRA, 22/12/2026 : « jamais un truc coupé… mais c'est bien d'avoir de la liberté ») : --ecran = la hauteur
  // vraiment libre, pour qu'une photo y tienne entière ; et quand le geste s'arrête sur une photo presque entière, la page
  // glisse du petit reste. Une seule fois par photo : si on repart, on n'est pas retenu. Pas d'aimant : il gêne l'iPhone.
  function zone() { var t = P.InfraSections && P.InfraSections.haut ? P.InfraSections.haut() : 0, b = P.document.querySelector(".global-transport"), r = b && b.getBoundingClientRect(); return [t + 10, (r && r.height && r.top > P.innerHeight / 2 ? Math.min(r.top, P.innerHeight) : P.innerHeight) - 10]; }
  function ecran() { var z = zone(); document.documentElement.style.setProperty("--ecran", Math.max(260, Math.round(Math.min(z[1] - z[0], P.innerHeight - 130))) + "px"); }
  ecran(); P.addEventListener("resize", ecran);
  var geste = 0, tenue = null, calme = P.matchMedia("(prefers-reduced-motion: reduce)"), doigt = false;
  [document, P.document].forEach(function (d) { ["wheel", "touchmove", "keydown"].forEach(function (n) { d.addEventListener(n, function () { geste = Date.now(); }, { passive: true }); });
    d.addEventListener("touchstart", function () { doigt = true; geste = Date.now(); }, { passive: true }); ["touchend", "touchcancel"].forEach(function (n) { d.addEventListener(n, function () { doigt = false; }, { passive: true }); }); });
  P.addEventListener("scrollend", function () {
    if (!fe.isConnected || !fe.offsetParent || calme.matches || doigt || Date.now() - geste > 4000) return;
    var z = zone(), f = fe.getBoundingClientRect().top, choix = null, reste = 0;
    document.querySelectorAll("figure > span").forEach(function (s) {
      var r = s.getBoundingClientRect(), h = f + r.top, b = f + r.bottom, vu = Math.min(b, z[1]) - Math.max(h, z[0]);
      if (r.height < 180 || r.height > z[1] - z[0]) return;
      if (tenue === s && vu < r.height * .3) tenue = null;
      var d = h < z[0] ? h - z[0] : b > z[1] ? b - z[1] : 0;
      if (d && s !== tenue && vu > r.height * .65 && (!choix || Math.abs(d) < Math.abs(reste))) { choix = s; reste = d; }
    });
    if (!choix) return; tenue = choix; geste = 0; P.scrollBy({ top: reste, behavior: "smooth" });
  });
  // data-aller="section/vue|fonction|argument" : c'est le site qui change d'onglet
  document.addEventListener("click", function (e) {
    var a = e.target.closest("[data-aller]"); if (!a || !P.InfraSections) return;
    e.preventDefault(); e.stopPropagation(); P.InfraSections.aller(a.dataset.aller);
  }, true);
  // Échap d'un cran, dans la pochette (24/12/2026) : son clavier touche le bouton « .back » qu'il voit dans le site. Tant qu'une
  // chose est ouverte dans la section, un « .back » invisible la referme ; la section cachée, il ne compte plus.
  window.etage = function (fermer) {
    var o = fe.parentNode, b = o && o.querySelector(":scope > .back");
    if (b) b.remove(); if (!fermer || !o || P.parent === P || !P.matchMedia("(hover: hover)").matches) return;
    b = P.document.createElement("button"); b.type = "button"; b.className = "back"; b.tabIndex = -1; b.setAttribute("aria-label", "Refermer");
    b.style.cssText = "position:absolute;width:1px;height:1px;padding:0;border:0;opacity:0;pointer-events:none"; b.addEventListener("click", function () { fermer(); }); o.insertBefore(b, fe);
  };
  // la page fait défiler le site, pas le cadre
  window.scrollIntoViewSite = function (el) { var r = el.getBoundingClientRect(), f = fe.getBoundingClientRect(); P.scrollTo({ top: P.scrollY + f.top + r.top - (P.innerWidth > 700 ? 108 : 66), behavior: "smooth" }); };
})();
