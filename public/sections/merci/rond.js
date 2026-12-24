// Le rond qui joue (page Merci, 21/12/2026) : une mesure de batterie dessinée en cercle, sons fabriqués par le navigateur
// (aucun enregistrement). Trois façons de poser les mêmes coups ; le décalage se voit autant qu'il s'entend.
(function () {
  "use strict";
  const BPM = 90, PAS = 60 / BPM / 4, TOUR = PAS * 16, NS = "http://www.w3.org/2000/svg";
  // [case, force] ; mêmes coups dans les trois versions, seule la place change.
  const COUPS = { charley: [0, 2, 4, 6, 8, 10, 12, 14].map(p => [p, p % 4 ? 0.5 : 0.8]), claire: [[4, 1], [12, 1]], caisse: [[0, 1], [3, 0.7], [7, 0.8], [10, 1]] };
  const RAYON = { charley: 178, claire: 140, caisse: 100 }, TAILLE = { charley: 6, claire: 13, caisse: 17 };
  // Décalages en millisecondes, choisis pour l'exemple (ce ne sont pas ceux d'un morceau précis).
  const POSE = {
    droit: () => 0,
    swing: (_n, p) => (p % 2 ? 55 : 0),
    // charleston droit, caisse claire un peu en avance : la grosse caisse semble traîner (analyse de Dan Charnas)
    dilla: (n, p) => (n === "claire" ? -30 : n === "caisse" ? { 0: 12, 3: 44, 7: 36, 10: 28 }[p] || 0 : 0)
  };
  const instant = (n, p, m) => (((p * PAS + POSE[m](n, p) / 1000) % TOUR) + TOUR) % TOUR;
  const el = (t, a) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); return e; };

  function frapper(ctx, sortie, n, t, f) {
    const g = ctx.createGain(); g.connect(sortie);
    if (n === "caisse") { const o = ctx.createOscillator(); o.frequency.setValueAtTime(125, t); o.frequency.exponentialRampToValueAtTime(46, t + 0.11); g.gain.setValueAtTime(0.9 * f, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.34); o.connect(g); o.start(t); o.stop(t + 0.36); return; }
    const dur = n === "claire" ? 0.19 : 0.05, b = ctx.createBufferSource(), fl = ctx.createBiquadFilter();
    b.buffer = bruit(ctx); fl.type = n === "claire" ? "bandpass" : "highpass"; fl.frequency.value = n === "claire" ? 1900 : 7200; fl.Q.value = 0.6;
    g.gain.setValueAtTime((n === "claire" ? 0.62 : 0.17) * f, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur); b.connect(fl); fl.connect(g); b.start(t); b.stop(t + dur + 0.02);
    if (n === "claire") { const o = ctx.createOscillator(), h = ctx.createGain(); o.frequency.value = 190; h.gain.setValueAtTime(0.3 * f, t); h.gain.exponentialRampToValueAtTime(0.001, t + 0.1); o.connect(h); h.connect(sortie); o.start(t); o.stop(t + 0.12); }
  }
  let tampon = null;
  function bruit(ctx) { if (tampon && tampon.sampleRate === ctx.sampleRate) return tampon; tampon = ctx.createBuffer(1, ctx.sampleRate / 4, ctx.sampleRate); const d = tampon.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return tampon; }

  window.RondDilla = function (svg, opts) {
    let mode = "dilla", ctx = null, sortie = null, t0 = 0, tour = 0, file = null, img = 0; const points = [];
    for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2 - Math.PI / 2, l = i % 4 ? 192 : 186; svg.appendChild(el("line", { x1: 200 + Math.cos(a) * l, y1: 200 + Math.sin(a) * l, x2: 200 + Math.cos(a) * 198, y2: 200 + Math.sin(a) * 198, stroke: "#111", "stroke-width": i % 4 ? 1 : 2.5 })); }
    for (const n in RAYON) svg.appendChild(el("circle", { cx: 200, cy: 200, r: RAYON[n], fill: "none", stroke: "#111", "stroke-opacity": 0.16, "stroke-width": 1 }));
    for (const n in COUPS) COUPS[n].forEach(([p, f]) => {
      svg.appendChild(el("circle", { cx: 200, cy: 200 - RAYON[n], r: TAILLE[n], fill: "none", stroke: "#111", "stroke-opacity": 0.3, "stroke-width": 1, transform: "rotate(" + p / 16 * 360 + " 200 200)" }));
      const g = el("g", { class: "coup" }), c = el("circle", { cx: 200, cy: 200 - RAYON[n], r: TAILLE[n], fill: n === "claire" ? "#e52c31" : "#111" }); g.appendChild(c); svg.appendChild(g); points.push({ n, p, f, g, c });
    });
    const aig = el("line", { x1: 200, y1: 200, x2: 200, y2: 6, stroke: "#e52c31", "stroke-width": 2, opacity: 0 }); svg.appendChild(aig);
    const placer = () => points.forEach(x => { let a = POSE[mode](x.n, x.p) / 1000 / TOUR * 360 + x.p / 16 * 360; x.g.style.transform = "rotate(" + a + "deg)"; });
    placer();
    function semer() {
      // la section n'est plus à l'écran (autre onglet, autre époque) : on s'arrête
      const f = window.frameElement; if (!svg.isConnected || document.hidden || (f && !f.offsetParent)) return api.stop();
      while (t0 + tour * TOUR < ctx.currentTime + 0.35) { points.forEach(x => frapper(ctx, sortie, x.n, t0 + tour * TOUR + instant(x.n, x.p, mode), x.f)); tour++; }
    }
    function dessiner() { if (!file) return; const t = ctx.currentTime - t0, q = ((t % TOUR) + TOUR) % TOUR; aig.setAttribute("transform", "rotate(" + q / TOUR * 360 + " 200 200)");
      points.forEach(x => { const d = (q - instant(x.n, x.p, mode) + TOUR) % TOUR; x.c.setAttribute("r", TAILLE[x.n] * (t > 0 && d < 0.16 ? 1.45 - d * 2.8 : 1)); }); img = requestAnimationFrame(dessiner); }
    const api = {
      play: () => { if (file) return; opts.avant(); ctx = new (window.AudioContext || window.webkitAudioContext)(); sortie = ctx.createGain(); sortie.gain.value = 0.6; sortie.connect(ctx.destination); ctx.resume(); t0 = ctx.currentTime + 0.08; tour = 0; file = setInterval(semer, 80); semer(); aig.setAttribute("opacity", 1); opts.etat(true); dessiner(); },
      stop: () => { if (!file) return; clearInterval(file); file = null; cancelAnimationFrame(img); ctx.close(); aig.setAttribute("opacity", 0); points.forEach(x => x.c.setAttribute("r", TAILLE[x.n])); opts.etat(false); },
      mode: m => { const joue = !!file; if (joue) api.stop(); mode = m; placer(); if (joue) api.play(); },
      get joue() { return !!file; }
    };
    return api;
  };
  window.RondDilla.interne = { instant, frapper, COUPS, TOUR };
})();
