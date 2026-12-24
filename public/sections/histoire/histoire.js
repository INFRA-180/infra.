// Onglet Histoire (INFRA, 21/12/2026, registre 128 et 137) : une époque à la fois, les styles puis les instruments.
// Données : outils_monde/temps.js (textes, pays, machines), epoques.js (photos des styles), images.js (photos des instruments).
(function () {
  "use strict";
  const T = window.TEMPS, CX = T.contexte, BASE = "../outils_monde/", CLE = "infra-histoire-epoque";
  const EP = Object.keys(CX.styles).map(Number).sort((a, b) => a - b);
  const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const nomD = d => (d < 2000 ? "’" + String(d).slice(2) : String(d));
  const deca = a => Math.floor(+a / 10) * 10, hote = window.parent !== window ? window.parent : window;
  const zone = document.getElementById("epoque"), fiche = document.getElementById("fiche");
  let cour = EP[0], VUES = [], HIST = [];

  // La première phrase porte l'époque ; la suite s'ouvre au toucher.
  function phrases(t) { const m = /^(.+?[.!?])\s+(?=[A-ZÀ-Ý])/.exec(t || ""); return m ? [m[1], t.slice(m[0].length)] : [t || "", ""]; }
  function texte(o) { const [un, reste] = phrases(o.texte);
    return '<p class="fort">' + esc(un) + "</p>" + (reste ? '<p class="reste" hidden>' + esc(reste) + '</p><button class="ln plus" data-plus aria-expanded="false">Lire la suite</button>' : ""); }
  function image(im, cl) { const i = VUES.push(im) - 1, pos = im.pos || (window.CADRAGES || {})[im.f] || "50% 30%";
    return '<button class="im ' + (cl || "") + '" data-vue="' + i + '" aria-label="' + esc("Agrandir : " + im.legende) + '"><span class="c"><img src="' + esc(BASE + im.f) + '" alt="" style="object-position:' + pos + '"></span><small>' + esc(im.legende) + "</small></button>"; }
  const suite = l => (l.length ? '<div class="suite' + (l.length === 1 ? " seule" : "") + '" style="--n:' + l.length + '">' + l.map(x => image(x)).join("") + "</div>" : "");
  // Une photo ne sert qu'une fois par époque : celles qui illustrent déjà un pays ne reviennent pas dans les styles.
  const page = im => String((im && im.page) || (im && im.f) || "");
  function pays(d) { return Object.keys(CX.pays).filter(k => k.startsWith(d + "|")).map(k => ({ k, nom: k.split("|")[1], c: CX.pays[k] })); }

  function rendre(d) {
    cour = d; VUES = [];
    const st = CX.styles[d], ou = CX.outils[d], P = pays(d), pris = new Set(P.map(p => page(p.c.image)));
    const S = ((window.EPOQUES || {})[d] || []).filter(x => !pris.has(page(x)));
    const N = (window.INSTRUMENTS || {})[d] || [], I = N.concat(N.length < 3 && ou.image && !N.some(x => page(x) === page(ou.image)) ? [ou.image] : []);
    const M = T.machines.filter(m => deca(m.annee) === d).sort((a, b) => a.annee - b.annee), sans = M.filter(m => !m.photo);
    const i = EP.indexOf(d), av = EP[i - 1], ap = EP[i + 1], src = [...new Set([...(st.sources || []), ...(ou.sources || [])])];
    zone.innerHTML = '<article class="epo">' +
      '<section class="part" id="styles"><div class="mots"><p class="an">' + nomD(d) + '</p><h2>' + esc(st.titre) + "</h2>" + texte(st) + "</div>" + image(S[0], "une") + "</section>" + suite(S.slice(1)) +
      (P.length ? '<h3 class="t3">Pendant ce temps, dans le monde</h3><div class="lieux">' + P.map(p => '<button class="im" data-p="' + esc(p.k) + '"><span class="c">' + (p.c.image ? '<img src="' + esc(BASE + p.c.image.f) + '" alt="" style="object-position:50% 30%">' : "") + "</span><b>" + esc(p.nom) + "</b></button>").join("") + "</div>" : "") +
      '<section class="part inv" id="instruments"><div class="mots"><p class="sur">Les instruments</p><h2>' + esc(ou.titre) + "</h2>" + texte(ou) + "</div>" + image(I[0], "une") + "</section>" + suite(I.slice(1)) +
      (M.length ? '<h3 class="t3">Les machines qui arrivent<small>' + M.length + '</small></h3><div class="mach">' + M.filter(m => m.photo).map(m => '<button class="im" data-m="' + esc(m.nom) + '"><span class="c"><img src="' + esc(BASE + m.photo) + '" alt=""></span><b>' + esc(m.nom) + "</b><small>" + esc(m.annee_txt || m.annee) + "</small></button>").join("") + "</div>" +
        (sans.length ? '<p class="sansph">' + (M.length > sans.length ? "Et aussi : " : "") + sans.map(m => '<button class="ln" data-m="' + esc(m.nom) + '">' + esc(m.nom) + "</button> <small>" + esc(m.annee_txt || m.annee) + "</small>").join(" · ") + "</p>" : "") : "") +
      (ap ? "" : '<p class="fin"><b>Aujourd\'hui, à Marseille.</b> ' + T.machines.reduce((n, m) => n + m.plugins.length, 0) + ' plugins de mon studio imitent ' + T.machines.length + ' de ces machines. <button class="ln" data-aller="credits/outils">Voir mes outils</button></p>') +
      (src.length ? '<details class="sources"><summary>Sources</summary>' + src.map(u => '<a href="' + esc(u) + '" target="_blank" rel="noopener">' + esc(decodeURIComponent(u.replace(/^https?:\/\/(www\.)?/, "")).replace(/_/g, " ")) + "</a>").join("") + "</details>" : "") +
      '<nav class="pied" aria-label="Époque précédente ou suivante">' + (av ? '<button data-epoque="' + av + '"><small>Avant</small><b>' + nomD(av) + "</b></button>" : "") + '<button data-epoque="' + (ap || "inspirations") + '"><small>Ensuite</small><b>' + (ap ? nomD(ap) : "Mes inspirations") + "</b></button>" + "</nav></article>";
    try { localStorage.setItem(CLE, String(d)); } catch (_e) { /* mode privé */ }
    if (window.surEpoque) window.surEpoque(d);
    hauteur();
  }
  // Le cadre suit la hauteur de l'époque, aussi quand elle est plus courte que la précédente.
  function hauteur() { const f = window.frameElement; if (f) f.style.height = Math.ceil(document.body.getBoundingClientRect().height) + "px"; }
  new ResizeObserver(hauteur).observe(document.body);

  // Appelé par le site (sections-cadre.js) : ligne des époques, liens depuis Mes outils et Par date.
  window.montrerEpoque = d => { d = +d; if (EP.includes(d) && d !== cour) { fermer(); rendre(d); } };
  window.versDecennie = window.montrerEpoque;
  window.ficheMachine = n => { const m = T.machines.find(x => x.nom === n); if (!m) return; window.montrerEpoque(deca(m.annee)); ficheM(n); };

  // La fiche (tiroir)
  function ouvrir(html) { HIST.push(html); fiche.innerHTML = '<div class="barre"><span></span><button class="fermer" aria-label="Fermer">×</button></div>' + html; fiche.scrollTop = 0; fiche.setAttribute("aria-hidden", "false"); document.body.classList.add("ouvert"); }
  function fermer() { HIST = []; document.body.classList.remove("ouvert"); fiche.setAttribute("aria-hidden", "true"); }
  const liens = l => (l && l.length ? "<h4>Sources</h4>" + l.map(s => '<p class="cr"><a href="' + esc(s) + '" target="_blank" rel="noopener">' + esc(s.replace(/^https?:\/\/(www\.)?/, "")) + "</a></p>").join("") : "");
  function ficheM(n) { const m = T.machines.find(x => x.nom === n), V = (window.VST || {}).plugins || {};
    ouvrir('<p class="tp">Machine · ' + esc(m.annee_txt || m.annee) + (m.sur && m.sur !== "sûr" ? " (" + esc(m.sur) + ")" : "") + "</p><h3>" + esc(m.nom) + '</h3><p class="tx">' + esc([m.fabricant, [m.ville, m.pays].filter(Boolean).join(", ")].filter(Boolean).join(" · ")) + "</p>" +
      (m.photo ? '<div class="grand" style="background-image:url(' + esc(BASE + m.photo) + ')"></div><p class="cr">Photo : ' + esc(m.auteur || "auteur inconnu") + " · " + (m.licence_url ? '<a href="' + esc(m.licence_url) + '" target="_blank" rel="noopener">' + esc(m.licence) + "</a>" : esc(m.licence)) + (m.commons || m.page ? ' · <a href="' + esc(m.commons || m.page) + '" target="_blank" rel="noopener">source</a>' : "") + "</p>" : '<p class="cr">Pas encore de photo propre.</p>') +
      (m.fait ? '<p class="tx">' + esc(m.fait) + "</p>" : "") +
      (m.plugins.length ? '<h4>Dans mon studio aujourd\'hui</h4><p class="cr" style="margin-top:0">Je n\'ai pas la machine : ce plugin l\'imite.</p>' + m.plugins.map(p => '<button class="li" data-aller="credits/outils|ficheOutil|' + esc(p) + '">' + (V[p] ? '<img src="' + esc(BASE + V[p].f) + '" alt="" style="object-fit:contain;background:#f4f4f4">' : '<span class="vi vv">' + esc(p[0]) + "</span>") + "<span><b>" + esc(p) + "</b><small>voir dans Mes outils</small></span><i></i></button>").join("") : "") + liens(m.sources)); }
  function ficheP(k) { const [d, nom] = k.split("|"), c = CX.pays[k], im = c.image;
    ouvrir('<p class="tp">' + nomD(+d) + "</p><h3>" + esc(c.titre || nom) + "</h3>" + (im ? '<div class="grand ph" role="button" tabindex="0" data-vue="' + (VUES.push(im) - 1) + '" style="background-image:url(' + esc(BASE + im.f) + ');background-position:50% 30%"></div><p class="cr">' + esc(im.legende || "") + credit(im) + "</p>" : "") + '<p class="tx">' + esc(c.texte) + "</p>" + liens(c.sources)); }
  const credit = im => " · " + esc(im.auteur || "auteur inconnu") + (im.page ? ' · <a href="' + esc(im.page) + '" target="_blank" rel="noopener">' + esc(im.licence || "source") + "</a>" : "");

  // La photo en grand : posée sur tout le site (pas seulement dans le cadre), avec sa légende et son auteur.
  function voir(i) {
    const D = hote.document, avant = document.activeElement, v = D.createElement("div"), l = VUES;
    v.setAttribute("data-infra-photo", ""); v.setAttribute("role", "dialog"); v.setAttribute("aria-modal", "true"); v.setAttribute("aria-label", "Photo");
    v.style.cssText = "position:fixed;inset:0;z-index:12500;background:#fff;color:#111;display:grid;grid-template-rows:minmax(0,1fr) auto;padding:max(20px,env(safe-area-inset-top)) 20px max(20px,env(safe-area-inset-bottom))";
    const b = "all:unset;position:absolute;cursor:pointer;width:48px;height:48px;text-align:center;line-height:48px;font-size:32px;color:#111;";
    const dess = () => { const im = l[i];
      v.innerHTML = '<img alt="' + esc(im.legende) + '" src="' + esc(new URL(BASE + im.f, location.href).href) + '" style="width:100%;height:100%;object-fit:contain;min-height:0"><p style="margin:14px 56px 0;text-align:center;font-size:15px;line-height:1.4"><b>' + esc(im.legende) + '</b><span style="color:#666">' + credit(im).replace("<a ", '<a style="color:#666" ') + "</span></p>" +
        '<button data-x aria-label="Fermer" style="' + b + 'top:max(8px,env(safe-area-inset-top));right:8px">×</button>' + (i ? '<button data-d="-1" aria-label="Photo précédente" style="' + b + 'left:4px;bottom:16px">‹</button>' : "") + (i < l.length - 1 ? '<button data-d="1" aria-label="Photo suivante" style="' + b + 'right:4px;bottom:16px">›</button>' : ""); };
    const fin = () => { D.removeEventListener("keydown", touche, true); v.remove(); if (avant && avant.focus) avant.focus({ preventScroll: true }); if (hote.InfraRetour) hote.InfraRetour.sync(); }; v.fermer = fin;
    const va = n => { if (l[i + n]) { i += n; dess(); v.querySelector("[data-x]").focus(); } };
    const touche = e => { if (e.key === "Escape") fin(); else if (e.key === "ArrowRight") va(1); else if (e.key === "ArrowLeft") va(-1); else return; e.preventDefault(); e.stopPropagation(); };
    let x0 = null; v.addEventListener("touchstart", e => { x0 = e.touches[0].clientX; }, { passive: true });
    v.addEventListener("touchend", e => { const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50) va(dx < 0 ? 1 : -1); });
    v.addEventListener("click", e => { const q = e.target.closest("[data-d],a"); if (q && q.dataset.d) return va(+q.dataset.d); if (!q) fin(); });
    dess(); D.body.appendChild(v); D.addEventListener("keydown", touche, true); v.querySelector("[data-x]").focus(); if (hote.InfraRetour) hote.InfraRetour.sync();
  }

  document.addEventListener("click", e => {
    const b = e.target.closest("[data-plus],[data-epoque],[data-vue],[data-m],[data-p],.fermer,#voile"); if (!b) return;
    if (b.id === "voile" || b.classList.contains("fermer")) return fermer();
    if ("plus" in b.dataset) { const r = b.previousElementSibling, o = r.hidden; r.hidden = !o; b.textContent = o ? "Réduire" : "Lire la suite"; b.setAttribute("aria-expanded", String(o)); return; }
    if (b.dataset.epoque === "inspirations") { if (window.ouvrirInspirations) window.ouvrirInspirations(); else location.href = "../inspirations/inspirations.html"; return; }
    if (b.dataset.epoque) { if (window.choisirEpoque) window.choisirEpoque(+b.dataset.epoque); else { rendre(+b.dataset.epoque); scrollTo(0, 0); } return; }
    if (b.dataset.vue) return voir(+b.dataset.vue);
    if (b.dataset.m) return ficheM(b.dataset.m);
    ficheP(b.dataset.p);
  });
  addEventListener("keydown", e => { if (e.key === "Escape") fermer(); });

  let d0 = EP[0]; try { const g = +localStorage.getItem(CLE); if (EP.includes(g)) d0 = g; } catch (_e) { /* mode privé */ }
  rendre(d0);
  window.epoqueCourante = () => cour;
})();
