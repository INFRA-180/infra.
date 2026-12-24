// Le lexique en liste (21/12/2026, Claude) : le mot, son sens et son morceau, par famille. Données : lexique-data.js.
(function () {
  "use strict";
  const LX = window.LEXIQUE, F = LX.familles, $ = (i) => document.getElementById(i);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const ORDRE = ["divin", "cosmos", "atome", "science", "terre", "marseille", "arabe", "japon", "doux"];
  const M = LX.mots.map(([mot, al, fam, sens, i], k) => ({ k, mot, al, fam, sens, i, album: al === "album" }));
  const plat = (s) => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const reduit = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let famille = null, ouvert = null, carte = false;

  // Les mots reliés : mêmes familles, l'un des deux faisant le pont entre deux mondes
  function relies(m) {
    return M.filter((o) => o !== m && o.fam.some((f) => m.fam.includes(f)) && (m.fam.length > 1 || o.fam.length > 1))
      .map((o) => [o, o.fam.filter((f) => m.fam.includes(f)).length]).sort((a, b) => b[1] - a[1]).slice(0, 8).map((x) => x[0]);
  }
  function fiche(m) {
    const im = (window.LEXIMG || {})[m.mot], r = relies(m);
    return (im ? '<figure><img src="' + esc(im.f) + '" alt="' + esc(m.mot) + '" loading="lazy"><figcaption>' + (im.u ? '<a href="' + esc(im.u) + '" target="_blank" rel="noopener">' + esc(im.c) + "</a>" : esc(im.c)) + "</figcaption></figure>" : "") +
      '<div class="txt">' + (m.i ? '<p class="fiche-l"><span>Les mots d\'INFRA.</span></p>' : "") +
      '<p class="fiche-l"><span>Famille' + (m.fam.length > 1 ? "s" : "") + " </span>" + m.fam.map((f) => '<button class="ln" data-fam="' + f + '">' + esc(F[f][0]) + "</button>").join("") + "</p>" +
      (r.length ? '<p class="fiche-l"><span>Les mots reliés </span>' + r.map((o) => '<button class="ln" data-mot="' + o.k + '">' + esc(o.mot) + "</button>").join(" ") + "</p>" : "") + "</div>";
  }
  function ligne(m) {
    return '<button class="mot" data-k="' + m.k + '" aria-expanded="false"><b>' + esc(m.mot) + '</b><span class="s">' + esc(m.sens || "") + '</span><span class="o">' + (m.album ? "titre d'album" : "dans " + esc(m.al)) + "</span></button>";
  }
  function dessiner() {
    const q = plat($("q").value.trim());
    ouvert = null;
    const html = ORDRE.filter((f) => !famille || f === famille).map((f) => {
      // une seule fois dans la page : chaque mot dans sa première famille ; famille choisie = tous ses mots
      const l = M.filter((m) => (famille ? m.fam.includes(f) : m.fam[0] === f) && (!q || plat(m.mot + " " + m.sens + " " + m.al).includes(q)));
      return l.length ? "<section><h2>" + esc(F[f][0]) + "</h2><p>" + esc(F[f][1]) + "</p>" + l.map(ligne).join("") + "</section>" : "";
    }).join("");
    $("liste").innerHTML = html || '<p class="rien">Aucun mot trouvé. <button class="lien-b" data-vider>Tout revoir</button></p>';
    document.querySelectorAll(".fam button").forEach((b) => { const on = (b.dataset.fam || null) === famille; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
  }
  function fermer() {
    const p = document.querySelector(".plus"); if (p) p.remove();
    const b = document.querySelector('.mot[aria-expanded="true"]'); if (b) b.setAttribute("aria-expanded", "false");
    ouvert = null; cran();
  }
  // Échap revient d'un cran, aussi dans la pochette (dans.js)
  function cran() { if (window.etage) window.etage(carte ? window.fermerCouche : ouvert != null ? fermer : null); }
  function ouvrir(k, aller) {
    const deja = ouvert === k; fermer(); if (deja && !aller) return;
    let b = document.querySelector('.mot[data-k="' + k + '"]');
    if (!b) { famille = null; $("q").value = ""; dessiner(); b = document.querySelector('.mot[data-k="' + k + '"]'); }
    b.setAttribute("aria-expanded", "true"); b.insertAdjacentHTML("afterend", '<div class="plus">' + fiche(M[k]) + "</div>"); ouvert = k; cran();
    if (aller) { if (window.scrollIntoViewSite) window.scrollIntoViewSite(b); else b.scrollIntoView({ behavior: reduit ? "auto" : "smooth", block: "center" }); b.focus({ preventScroll: true }); }
  }
  function choisir(f) { famille = famille === f ? null : f; dessiner(); }

  function montrerCarte(oui) {
    carte = oui; document.body.classList.toggle("carte", oui); $("vue-liste").hidden = oui; $("vue-carte").hidden = !oui;
    if (oui && !window.LXC) { const s = document.createElement("script"); s.src = "lexique-carte.js"; document.body.appendChild(s); }
    else if (oui) window.LXC.tout();
    cran(); try { window.parent.InfraRetour.sync(); } catch (_e) {}
  }
  // Pour le bouton Retour du site : la carte est une couche, le mot choisi dedans en est une autre
  window.coucheOuverte = () => carte;
  window.fermerCouche = () => { if (window.LXC && window.LXC.ouvert()) window.LXC.tout(); else montrerCarte(false); };
  window.LXP = { M, F, FK: Object.keys(F), esc, ORDRE: ["divin", "cosmos", "atome", "science", "doux", "terre", "marseille", "arabe", "japon"], fiche };

  $("fam").innerHTML = '<button data-fam="">Tout</button>' + ORDRE.map((f) => '<button data-fam="' + f + '">' + esc(F[f][0]) + "</button>").join("");
  $("q").addEventListener("input", dessiner);
  document.addEventListener("click", (e) => {
    const t = (s) => e.target.closest(s); let b;
    if (t("#voir-carte")) return montrerCarte(true);
    if (t("#voir-liste")) return montrerCarte(false);
    if (t("[data-tout]")) return window.LXC && window.LXC.tout();
    if ((b = t("[data-z]"))) return window.LXC && window.LXC.zoomer(+b.dataset.z);
    if (t("[data-vider]")) { famille = null; $("q").value = ""; return dessiner(); }
    if ((b = t(".mot"))) return ouvrir(+b.dataset.k);
    if ((b = t("[data-mot]"))) return carte ? window.LXC.mot(+b.dataset.mot) : ouvrir(+b.dataset.mot, true);
    if ((b = t("[data-fam]"))) return carte ? window.LXC.famille(b.dataset.fam) : b.closest(".plus") ? (famille = null, choisir(b.dataset.fam), window.scrollIntoViewSite && window.scrollIntoViewSite($("fam"))) : b.dataset.fam ? choisir(b.dataset.fam) : (famille = null, dessiner());
  });
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (carte) window.fermerCouche(); else if (ouvert != null) fermer(); else if ($("q").value) { $("q").value = ""; dessiner(); } else return;
    e.preventDefault();
  });
  dessiner();
})();
