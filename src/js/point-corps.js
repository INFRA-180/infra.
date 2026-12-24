// Le corps mou du point rouge (INFRA, 21/12/2026 : « qu'il se déforme s'il tape les coins, si on le tire il se déforme »).
// Vingt petits points en rond, tenus par des ressorts, avec une surface gardée constante : il s'écrase contre ce qu'il
// touche et reprend sa forme en tremblant. Que du calcul, aucun affichage. Utilisé par point.js.
(function () {
  "use strict";
  if (typeof window === "undefined") return;
  const N = 20, PAS = 1 / 300, DEUX_PI = Math.PI * 2;

  window.InfraPointCorps = function (x0, y0, r) {
    const x = new Float64Array(N), y = new Float64Array(N), vx = new Float64Array(N), vy = new Float64Array(N);
    const W = 36 * Math.pow(42 / r, 0.7), K = W * W, KP = K * r * 1.7, A0 = 0.5 * N * r * r * Math.sin(DEUX_PI / N), COURBE = 1 - Math.cos(DEUX_PI / N);
    const c = { x: x0, y: y0, vx: 0, vy: 0, angle: 0 };
    // un choc par axe : la vitesse d'arrivée, rendue (un peu moins forte) quand il décolle du mur
    const mur = { x: { touche: false, v: 0, dir: 0, t: -9 }, y: { touche: false, v: 0, dir: 0, t: -9 } };
    let temps = 0, gelee = 0, chocs = [];
    for (let i = 0; i < N; i++) { x[i] = x0 + r * Math.cos((i / N) * DEUX_PI); y[i] = y0 + r * Math.sin((i / N) * DEUX_PI); }

    function centre() {
      let a = 0, b = 0, d = 0, e = 0;
      for (let i = 0; i < N; i++) { a += x[i]; b += y[i]; d += vx[i]; e += vy[i]; }
      c.x = a / N; c.y = b / N; c.vx = d / N; c.vy = e / N;
    }
    function pousser(dvx, dvy) { for (let i = 0; i < N; i++) { vx[i] += dvx; vy[i] += dvy; } c.vx += dvx; c.vy += dvy; }
    function glisser(dx, dy) { for (let i = 0; i < N; i++) { x[i] += dx; y[i] += dy; } c.x += dx; c.y += dy; }

    function contact(axe, touche, dir, vAvant) {
      const m = mur[axe], v = axe === "x" ? c.vx : c.vy;
      if (touche && !m.touche && vAvant * dir > 0) {
        m.touche = true; m.dir = dir; m.v = Math.abs(vAvant); m.t = temps;
        const autre = mur[axe === "x" ? "y" : "x"], coin = m.v > 260 && autre.v > 260 && temps - autre.t < 0.14;
        if (coin) gelee = 1;
        chocs.push({ axe, dir, v: m.v, coin });
      } else if (m.touche && v * m.dir <= 0 && !touche) {
        m.touche = false; // il décolle : on règle la vitesse de départ, la gelée fait le reste
        return m.v < 150 ? 0 : -m.dir * m.v * 0.78;
      } else if (m.touche && !touche && temps - m.t > 0.25) m.touche = false;
      return null;
    }

    // o : { g, bornes: {g, d, h, b}, cible: {x, y, w, z} | null, etire }
    function unPas(h, o) {
      temps += h; gelee = Math.max(0, gelee - h / 0.9);
      let co = 0, si = 0, aire = 0, rot = 0, inertie = 0;
      for (let i = 0; i < N; i++) {
        const a = (i / N) * DEUX_PI, qx = Math.cos(a), qy = Math.sin(a), px = x[i] - c.x, py = y[i] - c.y, j = (i + 1) % N;
        co += qx * px + qy * py; si += qx * py - qy * px; aire += x[i] * y[j] - x[j] * y[i]; rot += px * (vy[i] - c.vy) - py * (vx[i] - c.vx); inertie += px * px + py * py;
      }
      aire = Math.max(0.2 * A0, aire / 2); rot /= inertie || 1; c.angle = Math.atan2(si, co);
      const P = Math.max(-0.5, Math.min(4, A0 / aire - 1)) * KP, dou = 2 * W * (gelee > 0 ? 0.05 : 0.17), lisse = 1.6 * W;
      const vite = Math.hypot(c.vx, c.vy), s = o.etire ? 1 + Math.min(0.34, vite / 7200) : 1, ux = vite > 1 ? c.vx / vite : 1, uy = vite > 1 ? c.vy / vite : 0;
      const t = o.cible, w2 = t ? t.w * t.w : 0, tx = t ? t.x - c.x : 0, ty = t ? t.y - c.y : 0, tl = Math.max(r, Math.hypot(tx, ty));
      const avx = c.vx, avy = c.vy, ax = new Array(N), ay = new Array(N);
      for (let i = 0; i < N; i++) {
        const a = (i / N) * DEUX_PI + c.angle, qx = Math.cos(a) * r, qy = Math.sin(a) * r, l = qx * ux + qy * uy;
        // forme voulue : un rond, allongé dans le sens du mouvement (et plus mince d'autant)
        const bx = c.x + ux * l * s + (qx - ux * l) / s, by = c.y + uy * l * s + (qy - uy * l) / s;
        const av = (i + N - 1) % N, ap = (i + 1) % N, nx = y[ap] - y[av], ny = x[av] - x[ap], nl = Math.hypot(nx, ny) || 1;
        let fx = K * (bx - x[i]) + (P * nx) / nl + 1.8 * K * ((x[av] + x[ap]) / 2 - x[i] + qx * COURBE), fy = K * (by - y[i]) + (P * ny) / nl + 1.8 * K * ((y[av] + y[ap]) / 2 - y[i] + qy * COURBE);
        fx -= dou * (vx[i] - avx + rot * (y[i] - c.y)); fy -= dou * (vy[i] - avy - rot * (x[i] - c.x));
        fx += lisse * ((vx[av] + vx[ap]) / 2 - vx[i]); fy += lisse * ((vy[av] + vy[ap]) / 2 - vy[i]); // pas de pointes : les voisins s'entraînent
        if (t) { // tenu : le côté tiré part devant, l'autre traîne
          const poids = 1 + (0.5 * (qx * tx + qy * ty)) / (r * tl);
          fx += w2 * tx * poids - 2 * t.z * t.w * avx; fy += w2 * ty * poids - 2 * t.z * t.w * avy;
        }
        ax[i] = fx; ay[i] = fy + o.g;
      }
      const b = o.bornes; let cx = 0, cy = 0;
      for (let i = 0; i < N; i++) {
        vx[i] += ax[i] * h; vy[i] += ay[i] * h; x[i] += vx[i] * h; y[i] += vy[i] * h;
        if (x[i] < b.g) { x[i] = b.g; if (vx[i] < 0) vx[i] = 0; vy[i] *= 0.985; cx = -1; } else if (x[i] > b.d) { x[i] = b.d; if (vx[i] > 0) vx[i] = 0; vy[i] *= 0.985; cx = 1; }
        if (y[i] < b.h) { y[i] = b.h; if (vy[i] < 0) vy[i] = 0; vx[i] *= 0.985; cy = -1; } else if (y[i] > b.b) { y[i] = b.b; if (vy[i] > 0) vy[i] = 0; vx[i] *= 0.985; cy = 1; }
      }
      centre();
      const long = r * 1.6; // aucune pointe qui reste accrochée loin derrière
      if (!t) for (let i = 0; i < N; i++) { const l = Math.hypot(x[i] - c.x, y[i] - c.y); if (l > long) { const k = 0.2 * (1 - long / l); x[i] -= (x[i] - c.x) * k; y[i] -= (y[i] - c.y) * k; } }
      const ex = contact("x", cx !== 0, cx, avx), ey = contact("y", cy !== 0, cy, avy);
      if (!t) { if (ex !== null) pousser(ex - c.vx, 0); if (ey !== null) pousser(0, ey - c.vy); }
      // jamais plus plat que ça : le milieu s'arrête avant le mur
      const mini = r * 0.4;
      if (c.x < b.g + mini) { glisser(b.g + mini - c.x, 0); if (c.vx < 0) pousser(-c.vx, 0); } else if (c.x > b.d - mini) { glisser(b.d - mini - c.x, 0); if (c.vx > 0) pousser(-c.vx, 0); }
      if (c.y < b.h + mini) { glisser(0, b.h + mini - c.y); if (c.vy < 0) pousser(0, -c.vy); } else if (c.y > b.b - mini) { glisser(0, b.b - mini - c.y); if (c.vy > 0) pousser(0, -c.vy); }
    }
    return {
      n: N, r, x, y, vx, vy, c, pousser,
      avancer(dt, o) { const n = Math.max(1, Math.ceil(dt / PAS)); chocs = []; for (let i = 0; i < n; i++) unPas(dt / n, o); return chocs; },
      auSol: () => mur.y.touche && mur.y.dir > 0,
      trembler(f) { for (let i = 0; i < N; i++) { vx[i] += (Math.random() - 0.5) * f; vy[i] += (Math.random() - 0.5) * f; } },
      // il vient d'être arraché : une traîne vers son ancienne place
      trainee(dx, dy, l) { for (let i = 0; i < N; i++) { const a = (i / N) * DEUX_PI, q = Math.max(0, Math.cos(a) * dx + Math.sin(a) * dy); x[i] += dx * l * Math.pow(q, 3); y[i] += dy * l * Math.pow(q, 3); } centre(); },
      rayon(i) { return Math.hypot(x[i] - c.x, y[i] - c.y); },
      tracer(ctx) { // contour lissé, par les milieux
        ctx.beginPath(); ctx.moveTo((x[N - 1] + x[0]) / 2, (y[N - 1] + y[0]) / 2);
        for (let i = 0; i < N; i++) { const j = (i + 1) % N; ctx.quadraticCurveTo(x[i], y[i], (x[i] + x[j]) / 2, (y[i] + y[j]) / 2); }
        ctx.closePath();
      }
    };
  };
})();
