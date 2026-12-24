// Page Merci (INFRA, 21/12/2026) : les trois ronds mènent à leur chapitre, le rond de batterie se joue, les deux
// morceaux d'INFRA partent dans le lecteur du site. Un seul son à la fois.
(function () {
  "use strict";
  const P = window.parent !== window ? window.parent : window, $ = s => document.querySelector(s);
  const DIT = { droit: "Chaque coup tombe pile sur sa case. C’est propre, et un peu raide.", swing: "Un coup sur deux arrive plus tard, toujours du même écart. Ça balance.", dilla: "Le charleston reste droit, la caisse claire arrive un peu avant. Du coup la grosse caisse semble traîner : ça tangue sans jamais tomber." };
  const enPause = () => { if (P.InfraSilence) P.InfraSilence(); };
  const R = window.RondDilla($("#rond"), { avant: enPause, etat: on => { $("#ic").setAttribute("d", on ? "M16 14h6v20h-6zM26 14h6v20h-6z" : "M19 14v20l16-10z"); $("#jouer span").textContent = on ? "Arrêter" : "Écouter la différence"; } });
  $("#pose").textContent = DIT.dilla;
  // le site relance un morceau ou un sample : le rond se tait
  const barre = P.document.querySelector(".global-transport");
  if (barre && P !== window) new MutationObserver(() => setTimeout(() => { if (R.joue && barre.classList.contains("is-playing")) R.stop(); }, 400)).observe(barre, { attributes: true, attributeFilter: ["class"] });
  window.SelektaPage({ ou: "inspirations/merci", avant: R.stop });
  addEventListener("pagehide", R.stop);
  document.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.id === "jouer") return R.joue ? R.stop() : R.play();
    if (b.dataset.pose) { document.querySelectorAll("[data-pose]").forEach(x => { x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", String(x === b)); }); $("#pose").textContent = DIT[b.dataset.pose]; return R.mode(b.dataset.pose); }
    if (b.dataset.va) { const c = document.getElementById(b.dataset.va); return window.scrollIntoViewSite ? window.scrollIntoViewSite(c) : c.scrollIntoView({ behavior: "smooth" }); }
    if (b.dataset.titre) { R.stop(); const L = P.InfraLibraryPlayback; if (P.InfraSelekta) P.InfraSelekta.fermer(); if (L) L.playPaths(["assets/music/streams/v20260617-aac320-itunes/" + b.dataset.titre], 0); }
  });
})();
// Avant et Ensuite : on reste dans l'onglet Inspirations.
document.getElementById("pied").addEventListener("click", e => { const b = e.target.closest("[data-va]"); if (b && window.choisirInspi) window.choisirInspi(b.dataset.va); });
