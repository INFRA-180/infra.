// La pochette surprise (INFRA, 21/12/2026 : « si on lance trop, il se casse et fait apparaître quelque chose »).
// Le point a éclaté : un album sort d'un grand rond rouge. Les albums trouvés sont gardés dans ce navigateur.
// Les 33 trouvés : ils tournent tous ensemble autour du point, comme un disque. Utilisé par point.js.
(function () {
  "use strict";
  if (typeof window === "undefined" || typeof document.createElement !== "function") return;
  const CLE = "infra-point-pochettes-v1", DOUX = "cubic-bezier(0.2, 0.8, 0.2, 1)";
  let albums = null, demande = null, couche = null;
  const cle = (page) => String(page || "").split(/[?#]/)[0].split("/").pop();
  const lire = () => { try { const l = JSON.parse(localStorage.getItem(CLE) || "[]"); return Array.isArray(l) ? l : []; } catch (_e) { return []; } };
  const ecrire = (l) => { try { localStorage.setItem(CLE, JSON.stringify(l)); } catch (_e) { /* navigation privée : la collection dure le temps de la page */ } memoire = l; };
  let memoire = [];
  const trouvees = () => { const l = lire(), s = new Set(l.length ? l : memoire); return (albums || []).filter((a) => s.has(cle(a.page))); };

  // La liste seulement (déjà en cache : la bibliothèque lit le même fichier) ; aucune image avant l'éclat.
  function preparer() {
    if (demande) return demande;
    const u = new URL("data/tracks.json", document.baseURI); if (window.INFRA_BUILD_TAG) u.searchParams.set("v", window.INFRA_BUILD_TAG);
    demande = fetch(u, { credentials: "same-origin" }).then((r) => { if (!r.ok) throw new Error("tracks " + r.status); return r.json(); })
      .then((j) => { albums = (j.albums || []).filter((a) => a.page && a.cover).map((a) => ({ titre: String(a.title || ""), page: a.page, image: a.cover })); return albums; })
      .catch(() => { demande = null; return []; });
    return demande;
  }
  const el = (balise, classe, texte) => { const e = document.createElement(balise); if (classe) e.className = classe; if (texte !== undefined) e.textContent = texte; return e; };
  const animer = (e, images, o) => { try { return e.animate(images, Object.assign({ fill: "both", easing: DOUX }, o)); } catch (_e) { return null; } };
  function image(src) {
    const i = new Image(); i.alt = ""; i.decoding = "async"; i.draggable = false; i.src = new URL(src, document.baseURI).href;
    i.prete = new Promise((ok) => { i.onload = () => ok(true); i.onerror = () => ok(false); setTimeout(() => ok(i.naturalWidth > 0), 4000); });
    return i;
  }

  // de : d'où part le rond ; versOu() : où il se referme ; fini(page|"") : la couche est partie
  function ouvrir(de, versOu, fini, contenu, nom) {
    fermer(true);
    const c = el("div", "infra-surprise"), R = Math.hypot(window.innerWidth, window.innerHeight), avant = document.activeElement;
    c.setAttribute("role", "dialog"); c.setAttribute("aria-modal", "true"); c.setAttribute("aria-label", nom); c.tabIndex = -1;
    c.appendChild(contenu); document.body.appendChild(c);
    couche = { e: c, R, versOu, fini, avant, ne: performance.now() };
    const rond = (p, r) => "circle(" + r + "px at " + p.x + "px " + p.y + "px)";
    couche.rond = rond;
    const an = animer(c, [{ clipPath: rond(de, 0) }, { clipPath: rond(de, R) }], { duration: 620, easing: "cubic-bezier(0.5, 0, 0.2, 1)" });
    if (an) an.onfinish = () => an.cancel(); // plus de découpe ensuite : la fenêtre peut changer de taille
    // on ferme au clic (pas à l'appui) : le doigt relevé ne doit rien toucher dessous
    c.addEventListener("click", (ev) => { ev.stopPropagation(); if (!couche) return; const g = ev.target.closest("[data-geste]"); if (performance.now() - couche.ne < 500) return; if (g) couche.geste(g.getAttribute("data-geste"), g); else fermer(); });
    c.addEventListener("wheel", (ev) => ev.preventDefault(), { passive: false });
    c.addEventListener("touchmove", (ev) => ev.preventDefault(), { passive: false });
    c.focus({ preventScroll: true });
    return couche;
  }
  function touches(e) {
    if (!couche) return;
    if (e.key === "Escape") { e.preventDefault(); e.stopImmediatePropagation(); fermer(); }
    else if (e.key === "Tab") {
      const l = Array.from(couche.e.querySelectorAll("button")), i = l.indexOf(document.activeElement); if (!l.length) return;
      e.preventDefault(); l[(i + (e.shiftKey ? -1 : 1) + l.length) % l.length].focus();
    } else if (e.key === " " || e.key === "Enter") e.stopPropagation(); // l'espace ne doit pas aussi lancer le lecteur
  }
  window.addEventListener("keydown", touches, true);
  function fermer(net, page) {
    const k = couche; if (!k) return; couche = null;
    const partir = () => k.e.remove();
    k.e.style.pointerEvents = "none";
    if (k.avant && k.avant.focus && document.contains(k.avant)) k.avant.focus({ preventScroll: true });
    if (net) { partir(); return; } // changement de page : point.js range tout, rien à prévenir
    if (k.dernier && !page) { setTimeout(partir, 700); k.fini(""); return; } // les 33 s'ouvrent par-dessus
    const p = k.versOu() || { x: window.innerWidth / 2, y: 0 };
    animer(k.e, [{ clipPath: k.rond(p, k.R) }, { clipPath: k.rond(p, 0) }], { duration: 460, easing: "cubic-bezier(0.6, 0, 0.3, 1)" });
    setTimeout(partir, 450); k.fini(page || "");
  }

  function geste(quoi, bouton) {
    if (quoi === "ecouter") { const page = bouton.getAttribute("data-page"); if (window.InfraJouerAlbum) window.InfraJouerAlbum(page); fermer(false, page); }
    else if (quoi === "encore") { ecrire([]); fermer(); }
    else fermer();
  }
  function bouton(texte, quoi, page) { const b = el("button", "infra-surprise-" + quoi, texte); b.type = "button"; b.setAttribute("data-geste", quoi); if (page) b.setAttribute("data-page", page); return b; }

  function pochette(o, a, img) {
    const n = trouvees().length, total = albums.length, boite = el("div", "infra-surprise-boite"), scene = el("div", "infra-surprise-scene"), rouge = el("i", "infra-surprise-rouge");
    img.className = "infra-surprise-image"; img.alt = "Pochette " + a.titre; scene.append(rouge, img);
    const texte = el("div", "infra-surprise-texte"), compte = el("p", "infra-surprise-compte", n + " sur " + total), points = el("div", "infra-surprise-points"), gestes = el("p", "infra-surprise-gestes");
    points.setAttribute("aria-hidden", "true");
    const ici = new Set(trouvees().map((q) => cle(q.page)));
    albums.forEach((q) => { const i = el("i", ici.has(cle(q.page)) ? "ok" : ""); if (q === a) i.classList.add("elle"); points.appendChild(i); });
    const titre = el("h2", "infra-surprise-titre", a.titre); titre.dir = "auto";
    gestes.append(bouton("Écouter", "ecouter", a.page), bouton("Laisser", "laisser"));
    texte.append(el("p", "infra-surprise-sur", "Pochette trouvée"), titre, compte, points, gestes); boite.append(scene, texte);
    const k = ouvrir(o.de, o.versOu, o.fini, boite, "Pochette surprise : " + a.titre); k.geste = geste; k.dernier = n === total;
    // le rond rouge vient du point d'éclat, grandit, et la pochette en sort
    const r = scene.getBoundingClientRect(), dx = o.de.x - (r.left + r.width / 2), dy = o.de.y - (r.top + r.height / 2);
    animer(rouge, [{ transform: "translate(" + dx + "px," + dy + "px) scale(0.06)" }, { transform: "translate(0,0) scale(0.7)", offset: 0.55 }, { transform: "translate(0,0) scale(1.05)", offset: 0.82 }, { transform: "translate(0,0) scale(1)" }], { duration: 980, easing: "cubic-bezier(0.4, 0, 0.2, 1)" });
    animer(img, [{ clipPath: "circle(0% at 50% 50%)", transform: "scale(0.8) rotate(-5deg)" }, { clipPath: "circle(72% at 50% 50%)", transform: "scale(1) rotate(0deg)" }], { duration: 720, delay: 640 });
    Array.from(texte.children).forEach((e, i) => animer(e, [{ opacity: 0, transform: "translateY(14px)" }, { opacity: 1, transform: "none" }], { duration: 460, delay: 980 + i * 70 }));
    const elle = points.querySelector(".elle"); if (elle) animer(elle, [{ transform: "scale(0)" }, { transform: "scale(2.6)", offset: 0.6 }, { transform: "scale(1)" }], { duration: 620, delay: 1500 });
  }

  // Une vignette légère, sans le logo du bas (33 grandes images gardées pèseraient lourd sur un téléphone)
  function petite(img) {
    const c = document.createElement("canvas"), x = c.getContext("2d"), n = img.naturalWidth; c.width = c.height = 190;
    if (x) x.drawImage(img, n * 0.13, n * 0.08, n * 0.74, n * 0.74, 0, 0, 190, 190);
    return c;
  }

  // Les 33 : cinq, onze puis dix-sept pochettes rondes autour du point rouge
  function disque(o) {
    const boite = el("div", "infra-surprise-boite infra-surprise-tout"), rond = el("div", "infra-surprise-disque"), tourne = el("div", "infra-surprise-tourne"), total = albums.length, texte = el("div", "infra-surprise-texte");
    const rangs = [[0.15, 5 / 33], [0.282, 11 / 33], [0.416, 1]]; let i = 0;
    rangs.forEach(([rayon, part], k) => {
      const nb = k === 2 ? total - i : Math.round(total * part);
      for (let j = 0; j < nb && i < total; j++, i++) {
        const a = albums[i], b = bouton("", "ecouter", a.page), t = (j / nb) * Math.PI * 2 - Math.PI / 2 + k * 0.35, img = image(a.image);
        b.className = "infra-surprise-petite"; b.setAttribute("aria-label", "Écouter " + a.titre); b.title = a.titre;
        b.style.left = 50 + Math.cos(t) * rayon * 100 + "%"; b.style.top = 50 + Math.sin(t) * rayon * 100 + "%";
        tourne.appendChild(b);
        const delai = 420 + k * 260 + j * 38;
        img.prete.then((ok) => { if (ok) b.appendChild(petite(img)); animer(b, [{ opacity: 0, transform: "translate(-50%,-50%) scale(0)" }, { opacity: 1, transform: "translate(-50%,-50%) scale(1.12)", offset: 0.7 }, { opacity: 1, transform: "translate(-50%,-50%) scale(1)" }], { duration: 520, delay: Math.max(0, delai - (performance.now() - t0)) }); });
      }
    });
    const t0 = performance.now(), coeur = el("i", "infra-surprise-coeur"), gestes = el("p", "infra-surprise-gestes"), hasard = albums[Math.floor(Math.random() * total)];
    rond.append(tourne, coeur); gestes.append(bouton("Au hasard", "ecouter", hasard.page), bouton("Tout recommencer", "encore"));
    texte.append(el("p", "infra-surprise-sur", total + " sur " + total), el("h2", "infra-surprise-titre", "Merci, tu as tout trouvé."), gestes); boite.append(rond, texte);
    const k = ouvrir(o.de, o.versOu, o.fini, boite, "Les " + total + " pochettes trouvées"); k.geste = geste;
    animer(coeur, [{ transform: "translate(-50%,-50%) scale(0)" }, { transform: "translate(-50%,-50%) scale(1.25)", offset: 0.6 }, { transform: "translate(-50%,-50%) scale(1)" }], { duration: 700, delay: 240 });
    Array.from(texte.children).forEach((e, n) => animer(e, [{ opacity: 0, transform: "translateY(14px)" }, { opacity: 1, transform: "none" }], { duration: 460, delay: 1500 + n * 80 }));
  }

  // Renvoie une promesse : vrai si quelque chose s'est ouvert. valable() : le point est-il toujours éclaté ?
  function montrer(o) {
    return preparer().then((liste) => {
      if (!liste.length || !o.valable()) return false;
      const deja = trouvees(), reste = liste.filter((a) => !deja.includes(a));
      if (!reste.length) { disque(o); return true; }
      const a = reste[Math.floor(Math.random() * reste.length)], img = image(a.image);
      return img.prete.then((ok) => {
        if (!ok || !o.valable()) return false;
        ecrire(deja.map((q) => cle(q.page)).concat(cle(a.page)));
        // la dernière : sa pochette d'abord, puis les 33 ensemble
        pochette(reste.length > 1 ? o : Object.assign({}, o, { fini: (page) => { if (page) return o.fini(page); if (o.valable()) disque(o); else o.fini(""); } }), a, img);
        return true;
      });
    });
  }
  window.InfraPointSurprise = { preparer, montrer, ouverte: () => !!couche, fermer, compte: () => trouvees().length };
})();
