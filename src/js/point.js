// Le point rouge du logo (INFRA, 21/12/2026) : « une ouverture de cercles blancs avec le contour rouge, plusieurs
// superposés qui s'agrandissent » au toucher du logo ; et, en restant appuyé sur le point, il se détache et se lance.
//  - tiré, il s'étire comme de la pâte puis se décroche d'un coup ; relâché avant, il revient en tremblant ;
//  - c'est un corps mou (point-corps.js) : il s'aplatit sur les murs, s'écrase dans les coins, s'allonge avec la vitesse ;
//  - il rebondit : sol = grosse caisse, côtés = caisse claire, plafond = charleston (seulement si aucune musique ne joue) ;
//  - lancé trop fort, il se fend, éclate, et une pochette surprise sort (point-surprise.js) ; puis il se reforme ;
//  - lâché doucement sur une pochette d'album, il lance l'album ;
//  - quand un morceau joue, il saute à son tempo ;
//  - ramené près de sa place (ou touché deux fois, ou Échap), il y retourne et les cercles s'ouvrent.
// Sons fabriqués par le navigateur. Le reste du logo garde son clic (accueil) et son appui long (carte QR).
(function () {
  "use strict";
  if (typeof window === "undefined" || typeof document.createElement !== "function" || typeof requestAnimationFrame !== "function") return;
  const ROUGE = "#e52c31", CX = 0.9163, CY = 0.4955, DIAM = 0.152, APPUI = 260, TOUR = Math.PI * 2;
  const calme = () => !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) || document.documentElement.getAttribute("data-rg-anim") === "reduites";
  const logo = () => Array.from(document.querySelectorAll(".hero-title-link")).find((l) => l.offsetParent) || null;
  const noter = (quoi) => { try { window.InfraTrackEvent("bib_tab", { tab: "point:" + quoi, trigger: "tap" }); } catch (_e) { /* télémétrie absente */ } };
  const couleurFond = () => getComputedStyle(document.documentElement).getPropertyValue("--rg-bg").trim() || "#fff";
  function place() {
    const l = logo(); if (!l) return null;
    const r = l.getBoundingClientRect();
    return { x: r.left + r.width * CX, y: r.top + r.height * CY, r: (r.width * DIAM) / 2 };
  }
  // Une toile sur toute la fenêtre, au-dessus de la page, qui ne prend aucun geste
  function nouvelleToile(z, marque) {
    const e = document.createElement("canvas"), c = e.getContext("2d"); if (!c) return null;
    e.setAttribute("aria-hidden", "true"); e.setAttribute(marque, "");
    e.style.cssText = "position:fixed;left:0;top:0;pointer-events:none;z-index:" + z;
    const t = { e, c, L: 0, H: 0, taille() {
      const L = window.innerWidth, H = window.innerHeight; if (L === t.L && H === t.H) return;
      const d = Math.min(2, window.devicePixelRatio || 1, Math.max(1, Math.sqrt(7e6 / (L * H)))); // très grand écran : pas plus de 7 millions de points
      t.L = L; t.H = H; e.width = Math.round(L * d); e.height = Math.round(H * d); e.style.width = L + "px"; e.style.height = H + "px"; c.setTransform(d, 0, 0, d, 0, 0);
    } };
    t.taille(); document.body.appendChild(e); return t;
  }

  // ---------- L'ouverture ----------
  // Des sillons de disque (INFRA : « beaucoup plus de cercles, animation discrète ») : un rond blanc s'ouvre, bordé de
  // traits rouges très fins et réguliers ; le dernier est un trou, la page apparaît dedans.
  let toile = null, image = 0;
  function ouvrir() {
    const p0 = place(); if (!p0 || calme()) return false;
    cancelAnimationFrame(image); if (toile) toile.e.remove();
    toile = nouvelleToile(12000, "data-infra-ouverture"); if (!toile) return false;
    const c = toile.c, fond = couleurFond(), N = 22, DUREE = 880, RETARD = 400, t0 = performance.now();
    const elan = (x) => { const v = Math.min(1, Math.max(0, x)); return 0.5 - Math.cos(Math.PI * v) / 2; };
    const tracer = (now) => {
      const t = now - t0; if (t >= DUREE + RETARD) { toile.e.remove(); toile = null; return; }
      toile.taille();
      const L = toile.L, H = toile.H, p = place() || p0, R = Math.hypot(Math.max(p.x, L - p.x), Math.max(p.y, H - p.y)) + 12;
      const bord = p.r + (R * 1.04 - p.r) * elan(t / DUREE), trou = t > RETARD ? p.r + (R - p.r) * elan((t - RETARD) / DUREE) : 0, dans = trou || p.r;
      c.clearRect(0, 0, L, H);
      c.beginPath(); c.arc(p.x, p.y, bord, 0, TOUR); if (trou) c.arc(p.x, p.y, trou, 0, TOUR, true); c.fillStyle = fond; c.fill();
      c.lineWidth = 1; c.strokeStyle = ROUGE;
      for (let i = 0; i < N; i++) {
        const r = dans + ((bord - dans) * i) / (N - 1); if (r > R) break;
        c.globalAlpha = 0.62 * Math.pow(1 - r / (R * 1.08), 0.8) * Math.min(1, (bord - dans) / 60) + 0.12; // plus pâles en s'éloignant
        c.beginPath(); c.arc(p.x, p.y, r, 0, TOUR); c.stroke();
      }
      c.globalAlpha = 1;
      if (!balle && !trou) { c.beginPath(); c.arc(p.x, p.y, p.r, 0, TOUR); c.fillStyle = ROUGE; c.fill(); }
      image = requestAnimationFrame(tracer);
    };
    image = requestAnimationFrame(tracer);
    return true;
  }

  // ---------- Les sons ----------
  let son = null, dernier = 0;
  // préparé quand on prend le point (sa création coûte une image ou deux), réveillé au lâcher (iPhone), endormi une fois rangé
  function eveiller() { if (musique()) return; try { son = son || new (window.AudioContext || window.webkitAudioContext)(); if (son.state === "suspended") son.resume(); } catch (_e) { /* pas de son */ } }
  const musique = () => !!document.querySelector(".global-transport.is-playing");
  function coup(quoi, force) {
    if (quoi === "coin") { coup("claire", force); dernier = 0; quoi = "caisse"; } // dans un coin : les deux ensemble
    const now = performance.now(); if (musique() || now - dernier < 45 || force < 0.06) return; dernier = now;
    try {
      son = son || new (window.AudioContext || window.webkitAudioContext)(); if (son.state === "suspended") son.resume();
      const t = son.currentTime, g = son.createGain(), v = Math.min(1, force) * 0.5; g.connect(son.destination);
      if (quoi === "caisse") {
        const o = son.createOscillator(); o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(46, t + 0.11);
        g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.3); o.connect(g); o.start(t); o.stop(t + 0.32); return;
      }
      const claire = quoi === "claire", n = Math.floor(son.sampleRate * (claire ? 0.18 : 0.05)), b = son.createBuffer(1, n, son.sampleRate), x = b.getChannelData(0);
      for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3);
      const s = son.createBufferSource(), f = son.createBiquadFilter(); s.buffer = b; f.type = claire ? "bandpass" : "highpass"; f.frequency.value = claire ? 1900 : 7200;
      g.gain.value = v * (claire ? 0.8 : 0.45); s.connect(f); f.connect(g); s.start(t);
    } catch (_e) { /* pas de son : le point rebondit quand même */ }
  }

  // ---------- Le point détaché ----------
  // États : attache (tenu au logo, il s'étire) · revient (relâché avant de céder) · tenu · vole · danse · rentre ·
  //         craque (fendu, juste avant) · eclate (en morceaux) · rassemble (les morceaux reviennent)
  const GRAVITE = 2600, FORT = 1900, TROP = 2300; // un choc sous FORT ne l'abîme pas ; FORT + TROP d'un coup : il éclate
  let balle = null, doigt = null, boucle = 0;
  const borne = (v, a, b) => Math.max(a, Math.min(b, v));
  function attacher(x, y) {
    const p = place(), l = logo(); if (!p || !l) return false;
    const t = nouvelleToile(11900, "data-infra-point"); if (!t) return false;
    balle = { toile: t, r: p.r, x: p.x, y: p.y, ox: 0, oy: 0, ovx: 0, ovy: 0, etat: "attache", t: performance.now(), trace: [], degats: 0, choc: 0, sol: 0, repos: 0, tire: 0 };
    l.classList.add("is-point-out"); vise(x, y); vibrer(12); eveiller(); continuer();
    if (window.InfraPointSurprise) window.InfraPointSurprise.preparer();
    return true;
  }
  const vibrer = (ms) => { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (_e) { /* pas de vibration */ } };
  const continuer = () => { cancelAnimationFrame(boucle); if (balle) balle.t = performance.now(); boucle = requestAnimationFrame(pas); };
  const vise = (x, y) => { const n = performance.now(); balle.cx = x; balle.cy = y; balle.trace.push([n, x, y]); balle.trace = balle.trace.filter((q) => n - q[0] < 110); };
  function sol(barre) { // barre : le lecteur seul (la pochette surprise recouvre les onglets du téléphone, pas le lecteur)
    let y = window.innerHeight;
    document.querySelectorAll(barre ? ".global-transport" : ".global-transport, .bib-tabs").forEach((b) => { const r = b.getBoundingClientRect(); if (r.height && r.top > window.innerHeight / 2 && getComputedStyle(b).position === "fixed") y = Math.min(y, r.top); });
    return y;
  }
  // Il cède : le voilà libre, avec une traîne vers son ancienne place, et une goutte qui le rattrape
  function decrocher(x, y, p) {
    const b = balle, dx = p.x - x, dy = p.y - y, l = Math.hypot(dx, dy) || 1;
    b.corps = window.InfraPointCorps(x, y, b.r); b.corps.trainee(dx / l, dy / l, Math.min(l * 0.55, b.r * 2.4)); b.corps.pousser((-dx / l) * 700, (-dy / l) * 700);
    b.goutte = { t: performance.now(), r: b.r * 0.36 }; b.etat = "tenu"; b.sol = window.innerHeight;
    const e = b.prise = document.createElement("div"); e.className = "infra-point-libre"; e.setAttribute("aria-hidden", "true");
    e.style.width = e.style.height = b.r * 2.3 + "px"; document.body.appendChild(e); e.addEventListener("pointerdown", reprendre);
    noter("detache"); vibrer(18);
  }
  function ranger() { // remis dans le logo, sans animation
    cancelAnimationFrame(boucle); clearInterval(veille); if (window.InfraPointSurprise) window.InfraPointSurprise.fermer(true);
    if (balle) { balle.toile.e.remove(); if (balle.prise) balle.prise.remove(); balle = null; setTimeout(() => { if (!balle && son && son.state === "running") son.suspend().catch(() => {}); }, 600); }
    document.querySelectorAll(".hero-title-link.is-point-out").forEach((l) => l.classList.remove("is-point-out"));
  }
  const refermer = () => { ranger(); noter("rentre"); ouvrir(); };
  const libre = () => !!balle && (balle.etat === "vole" || balle.etat === "danse");
  function rentrer() { if (libre()) { const b = balle; b.etat = "rentre"; b.depart = performance.now(); b.x0 = b.corps.c.x; b.y0 = b.corps.c.y; } }

  // Un choc : le son, et la fatigue. Plusieurs chocs forts de suite le fendent, puis le cassent.
  function choc(k, now) {
    const b = balle; coup(k.coin ? "coin" : k.axe === "x" ? "claire" : k.dir > 0 ? "caisse" : "charley", k.v / 1500);
    if (b.etat !== "vole") return;
    const v = k.v * (window.innerWidth < 600 ? 1.2 : 1); // petit écran : moins de place pour prendre de la vitesse
    if (v > FORT) { b.degats += (v - FORT) / TROP; b.choc = now; if (!b.fentes) fendre(); vibrer(Math.min(30, v / 120)); }
    if (b.degats >= 1) { b.etat = "craque"; b.depart = now; b.prise.style.pointerEvents = "none"; }
  }
  // Les fentes partent du bord et zigzaguent vers le milieu ; elles roulent avec lui
  function fendre() {
    balle.fentes = [0, 1, 2, 3, 4, 5].map((i) => { const a = i * 2.4 + Math.random() * 0.5, l = []; let d = 0; for (let k = 0; k < 6; k++) { l.push([a + d, 1.02 - k * 0.17]); d += (k % 2 ? 1 : -1) * (0.16 + Math.random() * 0.2) * (1 + k * 0.35); } return l; });
  }
  function eclater(now) {
    const b = balle, c = b.corps.c, morceaux = []; let reste = b.r * b.r * 0.92;
    while (reste > 2 && morceaux.length < 34) {
      const r = Math.min(Math.sqrt(reste), b.r * (morceaux.length < 5 ? 0.26 + Math.random() * 0.1 : 0.1 + Math.random() * 0.12)); reste -= r * r;
      const a = Math.random() * TOUR, d = Math.sqrt(Math.random()) * b.r * 0.8, f = 380 + Math.random() * 980;
      morceaux.push({ x: c.x + Math.cos(a) * d, y: c.y + Math.sin(a) * d, r: Math.max(1.6, r), vx: Math.cos(a) * f + c.vx * 0.25, vy: Math.sin(a) * f - 420, e: 0 });
    }
    b.morceaux = morceaux; b.etat = "eclate"; b.depart = now; b.onde = { x: c.x, y: c.y }; b.x = c.x; b.y = c.y; b.prise.remove(); b.prise = null;
    dernier = 0; coup("coin", 1); vibrer(40); noter("eclate");
    b.toile.e.style.zIndex = 11960; // les morceaux tombent devant la pochette
    const valable = () => balle === b && b.etat === "eclate", moi = { x: borne(c.x, 0, window.innerWidth), y: borne(c.y, 0, window.innerHeight) };
    const suite = (ok) => { if (!valable()) return; if (ok) { noter("surprise"); veiller(); } else setTimeout(() => { if (valable()) rassembler(); }, 900); };
    setTimeout(() => {
      if (!valable()) return;
      if (!window.InfraPointSurprise) return suite(false);
      window.InfraPointSurprise.montrer({ de: moi, versOu: place, valable, fini: (page) => { if (page) noter("ecoute"); if (valable()) rassembler(); } }).then(suite, () => suite(false));
    }, 420);
  }
  // Tant que la pochette est là, l'animation dort : on surveille seulement un changement de page
  let veille = 0;
  function veiller() { const ici = location.href; clearInterval(veille); veille = setInterval(() => { if (!balle) clearInterval(veille); else if (location.href !== ici || !logo()) ranger(); }, 400); }
  function rassembler() {
    const b = balle, p = place(); clearInterval(veille); if (!p) return ranger();
    b.etat = "rassemble"; b.depart = performance.now(); b.toile.e.style.zIndex = 11900;
    const loin = (m) => Math.hypot(m.x - p.x, m.y - p.y);
    b.morceaux.sort((m, n) => loin(m) - loin(n)).forEach((m, i) => { m.x0 = m.x; m.y0 = m.y; m.t = 80 + i * 13; m.c = (Math.random() - 0.5) * 260; });
    continuer();
  }

  // ---------- Une image ----------
  function pas(now) {
    const b = balle; if (!b) return;
    const dt = borne((now - b.t) / 1000, 0, 0.032), p = place(); b.t = now;
    if (!p) return ranger(); // on a quitté l'accueil
    b.toile.taille(); const c = b.toile.c, L = b.toile.L, H = b.toile.H; c.clearRect(0, 0, L, H); c.fillStyle = ROUGE;
    if (b.etat === "attache" || b.etat === "revient") { if (elastique(b, p, dt, c)) return refermer(); }
    else if (b.etat === "eclate") { if (!pluie(b, dt, now, c, L, sol(true))) { boucle = 0; return; } }
    else if (b.etat === "rassemble") { if (reformer(b, p, now, c)) return refermer(); }
    else if (molle(b, p, dt, now, c, L, H)) return refermer();
    boucle = requestAnimationFrame(pas);
  }

  // Tenu au logo : une goutte épaisse entre sa place et le doigt
  function elastique(b, p, dt, c) {
    const MAX = b.r * 4.4;
    if (b.etat === "attache") {
      const k = Math.min(1, dt * 30), dx = b.cx - b.dx0 - p.x, dy = b.cy - b.dy0 - p.y;
      b.ox += (dx - b.ox) * k; b.oy += (dy - b.oy) * k;
      if (Math.hypot(b.ox, b.oy) > MAX) { decrocher(p.x + b.ox, p.y + b.oy, p); b.corps.tracer(c); c.fill(); return false; }
    } else { // relâché : il claque de l'autre côté et tremble avant de s'arrêter
      const w = 27, n = 4, h = dt / n;
      for (let i = 0; i < n; i++) { b.ovx += (-w * w * b.ox - 2 * 0.17 * w * b.ovx) * h; b.ovy += (-w * w * b.oy - 2 * 0.17 * w * b.ovy) * h; b.ox += b.ovx * h; b.oy += b.ovy * h; }
      if (Math.hypot(b.ox, b.oy) < 1.2 && Math.hypot(b.ovx, b.ovy) < 60) return true;
    }
    const d = Math.hypot(b.ox, b.oy), u = Math.min(1, d / MAX), ux = d ? b.ox / d : 1, uy = d ? b.oy / d : 0, rh = b.r * (1 - 0.5 * u), rf = b.r * (0.62 + 0.14 * u);
    b.x = p.x + b.ox; b.y = p.y + b.oy;
    c.save(); c.translate(p.x, p.y); c.rotate(Math.atan2(uy, ux));
    c.beginPath(); c.arc(0, 0, rh, 0, TOUR); c.fill(); c.beginPath(); c.arc(d, 0, rf, 0, TOUR); c.fill();
    if (d > rh - rf + 1) { // le cou, de plus en plus fin
      const s = 1.05, hx = Math.cos(s) * rh, hy = Math.sin(s) * rh, fx = d - Math.cos(s) * rf, fy = Math.sin(s) * rf, m = (hx + fx) / 2, g = Math.max(4, fx - hx);
      const cou = Math.max(1.2, Math.min(hy, fy) * Math.pow(1 - u, 0.85) * 1.05 + b.r * 0.04), t = Math.min(g * 0.4, b.r * 0.55), ch = Math.cos(s), sh = Math.sin(s);
      if (fx > hx) {
        c.beginPath(); c.moveTo(hx, -hy); c.bezierCurveTo(hx + sh * t, -hy + ch * t, m - g * 0.3, -cou, m, -cou); c.bezierCurveTo(m + g * 0.3, -cou, fx - sh * t, -fy + ch * t, fx, -fy);
        c.lineTo(fx, fy); c.bezierCurveTo(fx - sh * t, fy - ch * t, m + g * 0.3, cou, m, cou); c.bezierCurveTo(m - g * 0.3, cou, hx + sh * t, hy - ch * t, hx, hy); c.closePath(); c.fill();
      }
    }
    c.restore(); return false;
  }

  function danser(now) { const b = balle; b.etat = "danse"; b.depart = now; b.dx = b.corps.c.x; b.dvx = b.corps.c.vx; }
  // Libre ou tenu à la main : le corps mou
  function molle(b, p, dt, now, c, L, H) {
    const m = b.corps, bas = sol(), o = { g: GRAVITE, bornes: { g: 0, d: L, h: 0, b: H }, cible: null, etire: true };
    if (b.etat === "tenu") {
      const e = b.degats > 0.3 ? 1 : 0; o.g = 0; o.etire = false; o.cible = { x: b.cx, y: b.cy, w: 44, z: 0.62 }; b.sol = Math.max(bas, m.c.y + b.r); if (e) m.trembler(40);
    } else {
      // relâché plus bas que le sol (sur la barre du lecteur) : le sol le remonte
      b.sol = b.sol > bas ? Math.max(bas, b.sol - 1100 * dt) : bas; o.bornes.b = b.sol;
      const bpm = window.InfraTempo ? window.InfraTempo() : 0;
      if (b.etat === "rentre") {
        const q = Math.min(1, (now - b.depart) / 460), k = 1 - Math.pow(1 - q, 3);
        o.g = 0; o.cible = { x: b.x0 + (p.x - b.x0) * k, y: b.y0 + (p.y - b.y0) * k - Math.sin(q * Math.PI) * 70, w: 70, z: 0.8 }; o.bornes = { g: -1e4, d: 1e4, h: -1e4, b: 1e4 };
        if (q >= 1 && (Math.hypot(m.c.x - p.x, m.c.y - p.y) < 3 || now - b.depart > 800)) return true;
      } else if (b.etat === "danse") {
        if (!bpm) { b.etat = "vole"; b.repos = 0; }
        else {
          // un temps : il s'écrase (premier quart), puis saute et retombe pile sur le suivant
          const T = 60000 / bpm, q = ((now - b.depart) % T) / T, haut = Math.min(b.r * 2.2, 96, T / 6), P = 0.26;
          b.dvx *= Math.exp(-1.6 * dt); b.dx += b.dvx * dt; if (b.dx < b.r) { b.dx = b.r; b.dvx = Math.abs(b.dvx) * 0.8; } if (b.dx > L - b.r) { b.dx = L - b.r; b.dvx = -Math.abs(b.dvx) * 0.8; }
          const y = q < P ? b.r * 0.42 * Math.sin((q / P) * Math.PI) : -haut * 4 * ((q - P) / (1 - P)) * (1 - (q - P) / (1 - P));
          o.g = 0; o.cible = { x: b.dx, y: b.sol - b.r + y, w: 60, z: 0.75 };
        }
      }
      if (b.etat === "vole") {
        if (m.auSol()) m.pousser(-m.c.vx * Math.min(1, 2.2 * dt), 0); // il roule de moins en moins vite
        const pose = m.c.y > b.sol - b.r * 1.25 && Math.abs(m.c.vy) < 70;
        // posé : si un morceau joue il danse tout de suite, même s'il roule encore ; sinon il rentre seul au bout d'un moment
        if (!pose) b.repos = 0;
        else { b.repos = b.repos || now; if (bpm && now - b.repos > 60) danser(now); else if (!bpm && now - b.repos > 9000) rentrer(); }
        // il repasse par sa place sans aller trop vite : il s'y remet
        if (now - b.lache > 350 && Math.hypot(m.c.x - p.x, m.c.y - p.y) < b.r * 0.9 && Math.hypot(m.c.vx, m.c.vy) < 1300) rentrer();
      }
      if (b.etat === "craque") { o.g = 0; m.pousser(-m.c.vx * 0.5, -m.c.vy * 0.5); m.trembler(900); if (now - b.depart > 170) { eclater(now); return false; } }
    }
    m.avancer(dt, o).forEach((k) => {
      if (k.v > 90 && libre()) choc(k, now);
      // un morceau joue et les rebonds sont devenus petits : il se cale sur le tempo
      if (b.etat === "vole" && k.axe === "y" && k.dir > 0 && k.v < 780 && window.InfraTempo && window.InfraTempo()) danser(now);
    });
    if (b.degats > 0 && b.etat !== "craque" && now - b.choc > 1600) { b.degats -= dt * 0.16; if (b.degats <= 0) { b.degats = 0; b.fentes = null; } } // il guérit
    if (b.degats > 0.55 && b.etat === "vole") m.trembler(110 * b.degats);
    b.x = m.c.x; b.y = m.c.y;
    if (b.goutte) { // ce qui restait au logo saute le rejoindre
      const q = (now - b.goutte.t) / 240; if (q >= 1) { b.goutte = null; m.trembler(160); }
      else { const k = q * q; c.beginPath(); c.arc(p.x + (b.x - p.x) * k, p.y + (b.y - p.y) * k, b.goutte.r * (1 - 0.35 * q), 0, TOUR); c.fill(); }
    }
    if (b.etat === "craque") { c.save(); c.translate(b.x, b.y); const g = 1 + 0.22 * Math.min(1, (now - b.depart) / 170); c.scale(g, g); c.translate(-b.x, -b.y); }
    m.tracer(c); c.fill(); fentes(b, m, c);
    if (b.etat === "craque") c.restore();
    b.prise.style.transform = "translate3d(" + (b.x - b.r * 1.15) + "px," + (b.y - b.r * 1.15) + "px,0)";
    return false;
  }
  function fentes(b, m, c) {
    if (!b.fentes || b.degats < 0.12) return;
    const n = m.n, combien = Math.ceil(Math.min(1, b.degats) * b.fentes.length), fin = 4 + Math.round(Math.min(1, b.degats) * 2);
    c.save(); m.tracer(c); c.clip(); c.strokeStyle = b.fond = b.fond || couleurFond(); c.lineCap = "round"; c.lineJoin = "round";
    b.fentes.slice(0, combien).forEach((l) => {
      const pts = l.slice(0, fin).map(([a, ro]) => { const i = ((a / TOUR) * n % n + n) % n, k = Math.floor(i), f = i - k, j = (k + 1) % n; return [m.c.x + (m.x[k] + (m.x[j] - m.x[k]) * f - m.c.x) * ro, m.c.y + (m.y[k] + (m.y[j] - m.y[k]) * f - m.c.y) * ro]; });
      for (let i = 1; i < pts.length; i++) { c.lineWidth = Math.max(0.7, b.r * 0.085 * (1 - i / 6.5)); c.beginPath(); c.moveTo(pts[i - 1][0], pts[i - 1][1]); c.lineTo(pts[i][0], pts[i][1]); c.stroke(); }
    });
    c.restore();
  }

  // En morceaux : ils retombent et rebondissent. Renvoie faux quand tout est posé (plus rien à dessiner).
  function pluie(b, dt, now, c, L, H) {
    let bouge = false;
    b.morceaux.forEach((m) => {
      m.vy += GRAVITE * dt; m.x += m.vx * dt; m.y += m.vy * dt; m.e *= Math.pow(0.0004, dt);
      if (m.x < m.r) { m.x = m.r; m.vx = Math.abs(m.vx) * 0.6; } else if (m.x > L - m.r) { m.x = L - m.r; m.vx = -Math.abs(m.vx) * 0.6; }
      if (m.y > H - m.r) { m.y = H - m.r; if (m.vy > 110) { m.e = Math.min(0.45, m.vy / 2600); if (m.vy > 500) coup("charley", m.vy / 5200); m.vy *= -0.52 - (m.r % 1) * 0.14; } else m.vy = 0; m.vx *= Math.pow(0.02, dt); }
      if (Math.abs(m.vy) > 1 || Math.abs(m.vx) > 4 || m.e > 0.01 || m.y < H - m.r - 1) bouge = true;
      const v = Math.hypot(m.vx, m.vy), s = m.e > 0.02 ? 1 + m.e : 1 + Math.min(0.5, v / 3600), a = m.e > 0.02 ? 0 : Math.atan2(m.vy, m.vx);
      c.beginPath(); c.ellipse(m.x, m.y + (m.e > 0.02 ? m.r * (1 - 1 / s) : 0), m.r * s, m.r / s, a, 0, TOUR); c.fill();
    });
    const q = (now - b.depart) / 520; // l'onde de l'éclat
    if (q < 1) { bouge = true; c.save(); c.strokeStyle = ROUGE; for (let i = 0; i < 4; i++) { const k = q * 1.3 - i * 0.1; if (k <= 0 || k >= 1) continue; c.globalAlpha = 0.6 * (1 - k); c.lineWidth = 1.2; c.beginPath(); c.arc(b.onde.x, b.onde.y, b.r * (1 + 4.2 * (1 - Math.pow(1 - k, 3))), 0, TOUR); c.stroke(); } c.restore(); }
    return bouge;
  }
  // Les morceaux reviennent un par un et le point regrossit
  function reformer(b, p, now, c) {
    const D = 430, t = now - b.depart; let aire = 0, total = 0, dernierT = 0;
    b.morceaux.forEach((m) => {
      total += m.r * m.r; dernierT = Math.max(dernierT, m.t + D); const q = borne((t - m.t) / D, 0, 1); if (q >= 1) { aire += m.r * m.r; return; }
      const k = q * q * (3 - 2 * q), s = Math.sin(q * Math.PI) * m.c; c.beginPath(); c.arc(m.x0 + (p.x - m.x0) * k + s, m.y0 + (p.y - m.y0) * k, m.r, 0, TOUR); c.fill();
    });
    const z = Math.max(0, t - dernierT), bat = z ? 1 + 0.2 * Math.exp(-z / 110) * Math.sin(z / 32) : 1 + (aire ? 0.05 * Math.sin(t / 14) : 0), r = b.r * Math.sqrt(aire / total);
    if (r > 0) { c.beginPath(); c.ellipse(p.x, p.y, r * bat, r / bat, 0, 0, TOUR); c.fill(); }
    b.x = p.x; b.y = p.y; return z > 260;
  }

  // ---------- Les gestes ----------
  function pochette(x, y) { // les albums du site : music/…-infra.html
    const l = document.elementsFromPoint(x, y).map((n) => n.closest && n.closest("a[href*='music/']")).find((a) => a && a.querySelector("img"));
    return l ? l.getAttribute("href") : "";
  }
  function lacher() {
    const b = balle, n = performance.now(), T = b.trace.filter((q) => n - q[0] < 110), a = T[0], z = T[T.length - 1], p = place();
    const dt = a && z ? Math.max(16, z[0] - a[0]) / 1000 : 1, vx = a ? (z[1] - a[1]) / dt : 0, vy = a ? (z[2] - a[2]) / dt : 0, vite = Math.hypot(vx, vy), k = Math.min(1, 5200 / (vite || 1));
    b.lache = n; b.etat = "vole"; b.repos = 0; const m = b.corps; m.pousser(vx * k - m.c.vx, vy * k - m.c.vy);
    if (p && Math.hypot(b.cx - p.x, b.cy - p.y) < b.r * 1.3 && vite < 500) return rentrer();
    if (vite < 260) {
      const h = pochette(b.cx, b.cy);
      if (h && window.InfraJouerAlbum) { window.InfraJouerAlbum(h); noter("album"); m.pousser(-m.c.vx, -520 - m.c.vy); return; }
    }
    if (vite > 400) noter("lance");
  }
  // Repris en vol ou au sol : on le retient ; touché sans bouger, il saute ; touché deux fois, il rentre.
  let tape = 0;
  function reprendre(e) {
    if (e.button || !libre()) return;
    e.preventDefault(); e.stopPropagation(); balle.etat = "tenu"; balle.trace = []; vise(e.clientX, e.clientY);
    doigt = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now(), libre: true, bouge: false };
  }

  window.addEventListener("pointerdown", (e) => {
    const c = e.target && e.target.closest ? e.target.closest(".infra-point-prise") : null;
    if (!c || e.button || balle || calme()) return;
    e.stopImmediatePropagation(); // la carte QR (appui long) reste sur les lettres
    doigt = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now(), libre: false, bouge: false };
    c.parentNode.classList.add("is-point-pris");
    doigt.min = setTimeout(() => { if (doigt && !doigt.libre) sortir(doigt.x, doigt.y); }, APPUI);
  }, true);
  function sortir(x, y) {
    clearTimeout(doigt.min); const dx = doigt.x, dy = doigt.y; if (!attacher(x, y)) return;
    doigt.libre = true; doigt.bouge = true; const p = place(); balle.dx0 = dx - p.x; balle.dy0 = dy - p.y; // pris sur le bord, il ne saute pas sous le doigt
  }
  window.addEventListener("pointermove", (e) => {
    if (!doigt || e.pointerId !== doigt.id) return;
    const loin = Math.hypot(e.clientX - doigt.x, e.clientY - doigt.y) > 7;
    if (loin) doigt.bouge = true;
    if (!doigt.libre) { if (loin) sortir(e.clientX, e.clientY); return; }
    if (balle && (balle.etat === "tenu" || balle.etat === "attache")) vise(e.clientX, e.clientY);
  }, true);
  let avaler = 0;
  function fin(e) {
    if (!doigt || e.pointerId !== doigt.id) return;
    const g = doigt; doigt = null; clearTimeout(g.min);
    document.querySelectorAll(".is-point-pris").forEach((l) => l.classList.remove("is-point-pris"));
    if (!g.libre || !balle) return; // simple toucher : le logo ouvre l'accueil
    avaler = performance.now() + 400; eveiller();
    const n = performance.now();
    if (balle.etat === "attache") {
      const b = balle, p = place(), T = b.trace.filter((q) => n - q[0] < 110), a = T[0], z = T[T.length - 1], vite = a ? Math.hypot(z[1] - a[1], z[2] - a[2]) / Math.max(16, z[0] - a[0]) : 0, loin = p ? Math.hypot(b.cx - p.x, b.cy - p.y) : 0;
      if (!p || loin < b.r * 1.6 || (vite < 0.7 && loin < b.r * 4.4)) { b.etat = "revient"; return; } // il n'a pas cédé : il claque et revient
      decrocher(b.cx, b.cy, p); // lancé d'un seul geste depuis le logo
    }
    if (balle.etat !== "tenu") return;
    if (!g.bouge && n - g.t < 260) {
      if (n - tape < 380) { balle.etat = "vole"; return rentrer(); }
      tape = n; balle.etat = "vole"; balle.lache = n; balle.repos = 0; balle.corps.pousser((Math.random() - 0.5) * 900 - balle.corps.c.vx, -1150 - balle.corps.c.vy); return;
    }
    lacher();
  }
  window.addEventListener("pointerup", fin, true); window.addEventListener("pointercancel", fin, true);
  window.addEventListener("click", (e) => { if (performance.now() < avaler) { avaler = 0; e.preventDefault(); e.stopImmediatePropagation(); } }, true);
  window.addEventListener("contextmenu", (e) => { if (doigt) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
  window.addEventListener("dragstart", (e) => { if (e.target && e.target.closest && e.target.closest(".hero-title-link")) e.preventDefault(); }, true);
  window.addEventListener("keydown", (e) => { if (e.key === "Escape") rentrer(); });
  window.addEventListener("pagehide", ranger); window.addEventListener("popstate", ranger); // changement de page : rien ne reste

  // La prise : la zone du point, dans le logo (posée aussi quand l'accueil est redessiné par le routeur)
  function poser() { document.querySelectorAll(".hero-title-link").forEach((l) => { if (l.querySelector(".infra-point-prise")) return; const s = document.createElement("span"); s.className = "infra-point-prise"; s.setAttribute("aria-hidden", "true"); l.appendChild(s); }); }
  poser(); document.addEventListener("pointerover", poser, { passive: true }); document.addEventListener("touchstart", poser, { passive: true, capture: true });
  window.InfraPoint = { ouvrir, dehors: () => (balle ? { x: balle.x, y: balle.y, etat: balle.etat, degats: balle.degats } : null) };
})();
