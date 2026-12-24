/* La pochette qui s'ouvre : recto, CD et livret, dos (22/12/2026, Claude). Quatre albums : KALI, TROU NOIR, MAMI WATA, CYBERPUNK. Leurs images : la liste « images » de data/livrets.json.
   INFRA : « t'ouvres, t'as le livret et après t'as le dos… recto, livret, verso. Tu t'appuies plusieurs fois dessus ».
   Repris de l'atelier du 21/12 (DOCS/maquettes/dos-pochettes : dos-caractere.js, series.js, disque.js, ouvrir.js).
   Mac : la couverture s'ouvre vers la gauche. iPhone : vers le haut. Le livret est celui d'album-livret.js, déjà chargé.
   Encres et polices : data/livrets.json. Les dessins des dos et des CD sont ici, un par album. */
(function () {
  "use strict";
  var LV = window.INFRA_LIVRET, esc = LV.esc, num = 0;
  var SIGNE = "'Bricolage Grotesque','Helvetica Neue',Helvetica,Arial,sans-serif", ROUGE = "#e52c31";

  /* ---------- outils de dessin : tout est sur 1000 unités ---------- */
  function T(x, y, s, z, p, c, o) {
    o = o || {};
    return '<text x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" font-family="' + p.F.replace(/"/g, "'") + '" font-size="' + z.toFixed(1) + '" font-weight="' + (o.w || p.g) + '" fill="' + c + '"' +
      (o.a ? ' text-anchor="' + o.a + '"' : "") + (o.tr ? ' transform="' + o.tr + '"' : "") + (o.hal ? ' stroke="' + o.hal + '" stroke-width="' + (z * 0.16).toFixed(1) + '" stroke-linejoin="round" paint-order="stroke"' : "") + ">" + esc(s) + "</text>";
  }
  function fond(c) { return '<rect width="1000" height="1000" fill="' + c + '"/>'; }
  // l'image dans la boîte b = [x, y, largeur, hauteur], centrée sur f = [x, y, largeur en fraction de la largeur de l'image]
  function img(im, b, f) {
    var w = Math.min(1, f[2]) * im.W, h = w * b[3] / b[2]; if (h > im.H) { w *= im.H / h; h = im.H; }
    var x = Math.max(0, Math.min(im.W - w, f[0] * im.W - w / 2)), y = Math.max(0, Math.min(im.H - h, f[1] * im.H - h / 2)), id = "obf" + num++, fl = LV.filtre(id, im.enc, im.cont);
    return (fl ? "<defs>" + fl + "</defs>" : "") + '<svg x="' + b[0] + '" y="' + b[1] + '" width="' + b[2] + '" height="' + b[3] + '" viewBox="' + [x, y, w, h].map(function (n) { return n.toFixed(1); }).join(" ") + '">' +
      '<image href="' + esc(im.src) + '" width="' + im.W + '" height="' + im.H + '" preserveAspectRatio="none"' + (fl ? ' filter="url(#' + id + ')"' : "") + "/></svg>";
  }
  function couper(s, z, max) { var L = [], l = ""; s.split(" ").forEach(function (m) { var t = l ? l + " " + m : m; if (l && LV.largeur(t, SIGNE, 400) * z > max) { L.push(l); l = m; } else l = t; }); if (l) L.push(l); return L; }
  // la signature et les crédits, posés sur le bas de la page ; a = "middle" ou "start"
  function bas(X, x, w, c, a, point, z) {
    z = z || 15; var L = X.credits.reduce(function (n, s) { return n.concat(couper(s, z, w)); }, []), y = 958 - (L.length - 1) * z * 1.36, l = LV.largeur("INFRA", SIGNE, 800) * 30, p = { F: SIGNE, g: 400 };
    var x0 = a === "middle" ? x - (l + 17) / 2 : x;
    return { haut: y - 80, svg: T(x0, y - 32, "INFRA", 30, p, c, { w: 800 }) + '<circle cx="' + (x0 + l + 10).toFixed(1) + '" cy="' + (y - 42).toFixed(1) + '" r="8" fill="' + (point || ROUGE) + '"/>' + L.map(function (s, i) { return T(x, y + i * z * 1.36, s, z, p, c, { a: a }); }).join("") };
  }
  // au pied d'un dos : la signature à gauche, les crédits à sa droite
  function pied(X, c) {
    var F = { F: LV.SANS, g: 400 }, l = LV.largeur("INFRA", SIGNE, 800) * 34, L = X.credits.reduce(function (q, s) { return q.concat(couper(s, 18, 700)); }, []);
    return T(50, 922, "INFRA", 34, { F: SIGNE, g: 800 }, c) + '<circle cx="' + (61 + l).toFixed(1) + '" cy="912" r="8.5" fill="' + ROUGE + '"/>' + L.map(function (s, i) { return T(250, 905 + i * 24, s, 18, F, c); }).join("");
  }
  function large(s, z, p) { return LV.largeur(s, p.F, p.g) * z; }

  /* ---------- les dos et les CD, un dessin par album ---------- */
  var DESSINS = {
    // la déesse debout à gauche, les titres à droite, plus grands quand le morceau est plus long
    kali: {
      dedans: "#ffd27a", centre: 1,
      dos: function (X, E, p) {
        var b = bas(X, 545, 415, E[1], "start"), sec = X.pistes.map(function (t) { return t.sec; }), mi = Math.min.apply(null, sec), ma = Math.max.apply(null, sec), zn = 415 / large(X.nom, 1, p), y = 40 + zn * 0.78;
        var o = fond(E[0]) + img(LV.liste(X.L, "dos")[0], [0, 0, 500, 1000], [0.5, 0.5, 1]) + T(545 - zn * 0.04, y, X.nom, zn, p, E[2]);
        var k = X.pistes.map(function (t) { return 0.78 + 0.5 * (t.sec - mi) / (ma - mi || 1); }), pas = (b.haut - y - 26) / k.reduce(function (a, q) { return a + q; }, 0);
        X.pistes.forEach(function (t, i) { var z = Math.min(pas * k[i] * 0.86, 415 / (large(t.t, 1, p) + 1.15)); y += pas * k[i]; o += T(545, y, t.t, z, p, E[1]) + T(960, y, t.d, Math.max(17, z * 0.42), X.fin, E[2], { a: "end" }); });
        return o + b.svg;
      },
      // l'image validée, le trou du disque sur son troisième œil ; le nom, petit, dans le bord
      cd: function (X, E) { return img(LV.liste(X.L, "cd")[0], [0, 0, 1000, 1000], [0.5, 0.5, 1]) + bord(E[0], 66) + arc(X.nom, 479, 36, { F: SIGNE, g: 800 }, E[2]); }
    },
    // le dos est un tableau d'observation : la grille d'Apollo 15 (1971), les points de l'écran de Cygnus X-1 (1978). Le disque : un trou noir simulé, pile sur le trou du CD
    "trou-noir": {
      dedans: "#0e0b0a", centre: 1,
      dos: function (X, E, p) {
        var H = 270, h0 = 322, y = 336, fin = 866, n = X.pistes.length, pas = (fin - y) / n, F = { F: p.F, g: 400 }, tot = 0, im = LV.liste(X.L, "dos")[0];
        var zt = Math.min(pas * 0.9, 560 / Math.max.apply(null, X.pistes.map(function (t) { return large(t.t, 1, p); })));
        var o = fond(E[0]) + img(im, [0, 0, 1000, H], [0.5, 0.5, 1]) + fondu(E[0], H * 0.5, H);
        o += T(50, h0, "N°", 21, F, E[2]) + T(125, h0, "TITRE", 21, F, E[2]) + T(810, h0, "DÉPART", 21, F, E[2], { a: "end" }) + T(950, h0, "DURÉE", 21, F, E[2], { a: "end" });
        X.pistes.forEach(function (t, i) {
          var v = y + pas * i + pas * 0.5 + zt * 0.36; o += T(50, v, String(i + 1), 27, F, E[2]) + T(125, v, t.t, zt, p, E[1]) + T(810, v, LV.temps(tot), 32, F, E[2], { a: "end" }) + T(950, v, t.d, 32, F, E[1], { a: "end" }); var q = t.d.split(/\D+/); tot += q[0] * 60 + +q[1]; // la somme des durées écrites à côté
        });
        o += '<path d="M50 ' + (y - 1) + "H950M50 " + (fin + 5) + 'H950" stroke="' + E[2] + '" stroke-width="1.4"/>';
        return o + pied(X, E[1]);
      },
      cd: function (X, E) { var im = LV.liste(X.L, "cd")[0]; return fond("#000000") + img(im, [0, 0, 1000, 1000], [0.5, 0.5, 1]) + arc(X.credits[X.credits.length - 1], 484, 16, { F: SIGNE, g: 500 }, E[2]); }
    },
    // la lagune d'Aby, en Côte d'Ivoire, le pays d'origine du Juiice, là où l'eau douce rejoint la mer : sur le disque, et au dos où les titres sont dans la mer
    "mami-wata": {
      dedans: "#ffc24a",
      dos: function (X, E, p) {
        var b = bas(X, 50, 900, E[1], "start"), z = 900 / large(X.nom, 1, p), y = 440 + z * 0.74, m = Math.ceil(X.pistes.length / 2), pas = (b.haut - y - 20) / m;
        var o = img(LV.liste(X.L, "dos")[0], [0, 0, 1000, 1000], [0.5, 0.5, 1]) + T(50 - z * 0.03, y, X.nom, z, p, E[2]);
        z = Math.min(pas * 0.8, 330 / Math.max.apply(null, X.pistes.map(function (t) { return large(t.t, 1, p); })));
        X.pistes.forEach(function (t, i) { var c = i < m ? 0 : 465, v = y + 20 + pas * (i % m + 0.74); o += T(50 + c, v, t.t, z, p, E[1]) + T(485 + c, v, t.d, z * 0.6, X.fin, E[2], { a: "end" }); });
        return o + b.svg;
      },
      cd: function (X) { return img(LV.liste(X.L, "cd")[0], [0, 0, 1000, 1000], [0.5, 0.5, 1]); }
    },
    // le dos répond à la moto du recto : le dessin d'un brevet de 1987, au trait, puis le nom et les titres droits. Le disque : la région de Tokyo vue de l'espace, et le blanc du recto
    cyberpunk: {
      dedans: "#ff2436",
      dos: function (X, E, p) {
        var z = 900 / large(X.nom, 1, p), v = 384 + z * 0.72, pas = (872 - v - 14) / X.pistes.length, zt = pas * 1.1;
        var o = fond(E[0]) + img(LV.liste(X.L, "dos")[0], [122, 14, 756, 358], [0.5, 0.5, 1]) + T(50 - z * 0.02, v, X.nom, z, p, E[2]);
        X.pistes.forEach(function (t, i) { var y = v + 14 + pas * (i + 0.86); o += T(50, y, t.t, zt, p, E[1]) + T(950, y, t.d, zt * 0.7, X.fin, E[1], { a: "end" }); });
        return o + pied(X, E[1]);
      },
      cd: function (X, E, p) { var z = Math.min(260, 780 / large(X.nom, 1, p)); return fond("#ffffff") + img(LV.liste(X.L, "cd")[0], [0, 0, 1000, 500], [0.5, 0.5, 1]) + T(500, 640 + z * 0.56, X.nom, z, p, E[0], { a: "middle" }); }
    },
    // un titre, une image du galop de Muybridge : de haut en bas, le cheval avance. Le disque : le dessous d'un sabot ferré
    "black-stallion": {
      dedans: "#b97400",
      dos: function (X, E, p) {
        var im = LV.liste(X.L, "dos")[0], n = X.pistes.length, z = 900 / large(X.nom, 1, p), y = 44 + z * 0.74, pas = (868 - y - 22) / n, l = pas * im.W * n / im.H, x = 50 + l + 32;
        var zt = Math.min(pas * 0.62, (860 - x) / Math.max.apply(null, X.pistes.map(function (t) { return large(t.t, 1, p); })));
        var o = fond(E[0]) + T(50 - z * 0.03, y, X.nom, z, p, E[1]) + img(im, [50, y + 22, l, pas * n], [0.5, 0.5, 1]);
        X.pistes.forEach(function (t, i) { var v = y + 22 + pas * (i + 0.5) + zt * 0.36; o += T(x, v, t.t, zt, p, E[1]) + T(950, v, t.d, zt * 0.56, X.fin, E[2], { a: "end" }); });
        return o + pied(X, E[1]);
      },
      cd: function (X, E) { return fond(E[0]) + img(LV.liste(X.L, "cd")[0], [0, 0, 1000, 1000], [0.5, 0.5, 1]); }
    },
    // un projecteur, en bas, éclaire les titres : ils grandissent avec le faisceau. Le disque : le ciel entier, un laser pointé sur le trou
    pbb: {
      dedans: "#592e91", centre: 1,
      // trois triangles de lumière, deux titres dans chacun ; le nom tient dans le vide du milieu
      dos: function (X, E, p) {
        var id = "obo" + num++, A = 470, H = A * 0.866, y0 = 42, n = Math.ceil(X.pistes.length / 3), F = { F: LV.SANS, g: 400 }, o = fond(E[0]), t3 = [[500, y0], [500 - A / 2, y0 + H], [500 + A / 2, y0 + H]];
        o += '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a55e0"/><stop offset=".6" stop-color="#d3bdff"/><stop offset="1" stop-color="#ffffff"/></linearGradient><filter id="' + id + 'f" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="26"/></filter></defs>';
        function tri(q, f) { return '<path d="M' + q[0] + " " + q[1].toFixed(1) + "l" + A / 2 + " " + H.toFixed(1) + "h-" + A + 'z" ' + f + "/>"; }
        o += '<g filter="url(#' + id + 'f)" opacity=".75">' + t3.map(function (q) { return tri(q, 'fill="#8a55e0"'); }).join("") + "</g>" + t3.map(function (q) { return tri(q, 'fill="url(#' + id + ')"'); }).join("");
        X.pistes.forEach(function (t, i) {
          var q = t3[Math.floor(i / n)], k = i % n, v = H * (n === 1 ? 0.84 : 0.6 + 0.29 * k / (n - 1)), z = Math.min(66, (v - 46) * 1.02 / large(t.t, 1, p));
          o += T(q[0], q[1] + v, t.t, z, p, E[0], { a: "middle" }) + T(q[0], q[1] + v + 27, t.d, 21, F, E[0], { a: "middle" });
        });
        return o + T(500, y0 + H + 128, X.nom, 118, p, E[1], { a: "middle" }) + pied(X, E[1]);
      },
      cd: function (X) { return fond("#000000") + img(LV.liste(X.L, "cd")[0], [0, 0, 1000, 1000], [0.5, 0.5, 1]); }
    },
    // les titres tombent du ciel comme les rideaux d'une aurore, au-dessus de la barque. Le disque : tout le ciel de la nuit du 19 octobre 1726
    "h-1-008": {
      dedans: "#64207a",
      dos: function (X, E, p) {
        var n = X.pistes.length, pas = 900 / n, z = Math.min(pas * 0.78, 400 / Math.max.apply(null, X.pistes.map(function (t) { return large(t.t, 1, p); }))), o = fond(E[0]) + img(LV.liste(X.L, "dos")[0], [0, 0, 1000, 1000], [0.5, 0.5, 1]) + fondu(E[0], 560, 860) + '<rect y="860" width="1000" height="140" fill="' + E[0] + '"/>';
        X.pistes.forEach(function (t, i) { var x = 950 - pas * (i + 0.5) - z * 0.36; o += T(0, 0, t.t, z, p, E[1], { tr: "translate(" + x.toFixed(1) + " 46) rotate(90)" }) + T(0, 0, t.d, z * 0.5, X.fin, E[1], { tr: "translate(" + x.toFixed(1) + " " + (62 + large(t.t, z, p)).toFixed(1) + ") rotate(90)" }); });
        return o + T(46, 838, X.nom, 118, p, E[1]) + pied(X, E[1]);
      },
      cd: function (X) { return img(LV.liste(X.L, "cd")[0], [0, 0, 1000, 1000], [0.5, 0.5, 1]); }
    },
    // le Soleil à gauche, les titres sont ses rayons. Le disque : le Soleil de Kircher, 1665
    "he-4-0026": {
      dedans: "#ff7a3a",
      dos: function (X, E, p) {
        var n = X.pistes.length, r = 420, cx = 0, cy = 425, id = "obs" + num++, o = fond(E[0]), a0 = -38, da = 70 / (n - 1), z = 42;
        o += '<defs><clipPath id="' + id + '"><circle cx="' + cx + '" cy="' + cy + '" r="' + r + '"/></clipPath></defs><g clip-path="url(#' + id + ')">' + img(LV.liste(X.L, "dos")[0], [-r, cy - r, 2 * r, 2 * r], [0.5, 0.5, 1]) + "</g>";
        X.pistes.forEach(function (t, i) { var tr = "rotate(" + (a0 + da * i).toFixed(2) + " " + cx + " " + cy + ")"; o += T(cx + r + 22, cy + z * 0.35, t.t, z, p, E[1], { tr: tr }) + T(cx + r + 34 + large(t.t, z, p), cy + z * 0.35, t.d, z * 0.55, X.fin, E[2], { tr: tr }); });
        var zn = 330 / large(X.nom, 1, p); return o + T(40, cy + zn * 0.3, X.nom, zn, p, E[0]) + pied(X, E[1]);
      },
      cd: function (X) { return img(LV.liste(X.L, "cd")[0], [0, 0, 1000, 1000], [0.5, 0.5, 1]); }
    },
    // huit titres, huit phases de la Lune, au-dessus d'un cratère fabriqué à la main en 1874. Le disque : un globe de verre fêlé
    "d-2-0141": {
      dedans: "#d40b06",
      dos: function (X, E, p) {
        var n = X.pistes.length, r = 16, y0 = 158, pas = 43, o = fond(E[0]) + img(LV.liste(X.L, "dos")[0], [0, 500, 1000, 370], [0.5, 0.5, 1]) + fondu(E[0], 760, 870);
        o += T(48, 128, X.nom, 128, p, "#d40b06");
        X.pistes.forEach(function (t, i) {
          var y = y0 + pas * (i + 0.5), a = 2 * Math.PI * i / n, c = Math.cos(a), m = i <= n / 2 ? 1 : -1;
          o += '<g transform="translate(67 ' + y + ") scale(" + m + ' 1)"><circle r="' + r + '" fill="#5c0503"/><path d="M0 -' + r + "A" + r + " " + r + " 0 0 1 0 " + r + "A" + Math.abs(c * r).toFixed(2) + " " + r + " 0 0 " + (c > 0 ? 0 : 1) + " 0 -" + r + '" fill="#fff"/></g>' + T(108, y + 15, t.t, 43, p, E[1]) + T(950, y + 14, t.d, 28, X.fin, E[1], { a: "end" });
        });
        return o + pied(X, E[1]);
      },
      cd: function (X, E) { return fond(E[0]) + img(LV.liste(X.L, "cd")[0], [0, 0, 1000, 1000], [0.5, 0.5, 1]); }
    },
    // l'Etna en coupe : un titre par altitude, du sommet à la mer. Le disque : l'Etna en feu
    "v-23pi56": {
      dedans: "#ffb02e",
      dos: function (X, E, p) {
        var n = X.pistes.length, y0 = 236, pas = (862 - y0) / n, z = Math.min(pas * 0.72, 430 / Math.max.apply(null, X.pistes.map(function (t) { return large(t.t, 1, p); })));
        var o = fond(E[0]) + img(LV.liste(X.L, "dos")[0], [0, 0, 1000, 1000], [0.5, 0.5, 1]) + '<rect width="1000" height="1000" fill="' + E[0] + '" opacity=".38"/>' + fondu(E[0], 700, 872) + '<rect y="872" width="1000" height="128" fill="' + E[0] + '"/>';
        o += T(46, 158, X.nom, 146, p, E[2]);
        X.pistes.forEach(function (t, i) { var y = y0 + pas * (i + 1); o += '<path d="M50 ' + y.toFixed(1) + 'H950" stroke="' + E[2] + '" stroke-width="1.4"/>' + T(50, y - pas * 0.2, t.t, z, p, E[1]) + T(950, y - pas * 0.2, t.d, z * 0.66, X.fin, E[1], { a: "end" }); });
        return o + pied(X, E[1]);
      },
      cd: function (X) { return img(LV.liste(X.L, "cd")[0], [0, 0, 1000, 1000], [0.5, 0.5, 1]); }
    },
    // cinq titres, chacun sur toute la largeur, par-dessus les veines des jambes. Le disque : la pleine lune, comme en octobre
    sanguin: {
      dedans: "#dc0060",
      dos: function (X, E, p) {
        var o = fond(E[0]) + img(LV.liste(X.L, "dos")[0], [0, 0, 1000, 1000], [0.5, 0.5, 1]), Z = X.pistes.map(function (t) { return 900 / large(t.t, 1, p); }), tot = Z.reduce(function (a, z) { return a + z * 0.74; }, 0), k = Math.min(1, (820 - 30 * Z.length) / tot), y = 34; o += '<rect y="872" width="1000" height="128" fill="' + E[0] + '"/>';
        X.pistes.forEach(function (t, i) { var z = Z[i], h = z * 0.74 * k; y += h; o += '<g transform="translate(50 ' + y.toFixed(1) + ") scale(1 " + k.toFixed(4) + ')">' + T(0, 0, t.t, z, p, E[2]) + "</g>" + T(950, y + 21, t.d, 19, { F: LV.SANS, g: 400 }, E[1], { a: "end" }); y += 32; });
        return o + pied(X, E[1]);
      },
      cd: function (X) { return img(LV.liste(X.L, "cd")[0], [0, 0, 1000, 1000], [0.5, 0.5, 1]); }
    },
    // une lettre écrite à la main, sous le brasier et la lune : les titres se suivent comme des phrases. Le disque : la fleur du marécage
    ballades: {
      dedans: "#17837a",
      dos: function (X, E, p) {
        var o = fond(E[0]) + img(LV.liste(X.L, "dos")[0], [0, 0, 1000, 520], [0.5, 0.5, 1]) + fondu(E[0], 380, 520), z = 104, F = X.fin, mots = [], L;
        X.pistes.forEach(function (t) { mots.push({ s: script(t.t), d: t.d }); });
        // cette écriture à la main ne se lit pas en capitales ; les sigles restent tels quels
        function script(s) { return s.length < 4 ? s : s.charAt(0) + s.slice(1).toLowerCase(); }
        function l(m) { return large(m.s, z, p) + (m.d ? large(m.d, z * 0.32, F) + z * 0.5 : 0); }
        for (; ; z -= 1) { L = [[]]; var x = 0; mots.forEach(function (m) { var w = l(m); if (x + w > 900) { L.push([]); x = 0; } L[L.length - 1].push([x, m]); x += w + z * 0.26; }); if (470 + L.length * z * 0.98 < 872 || z < 30) break; }
        L.forEach(function (li, i) { var y = 470 + z * 0.98 * (i + 0.8); li.forEach(function (q) { o += T(50 + q[0], y, q[1].s, z, p, E[1]) + (q[1].d ? T(50 + q[0] + large(q[1].s, z, p) + z * 0.2, y, q[1].d, z * 0.32, F, E[2]) : ""); }); });
        return o + T(56, 128, script(X.nom), 150, p, E[1]) + pied(X, E[1]);
      },
      cd: function (X) { return img(LV.liste(X.L, "cd")[0], [0, 0, 1000, 1000], [0.5, 0.5, 1]); }
    },
    // sous les cerisiers de Yoshino, les titres se lisent comme un poème, ligne à ligne. Le disque : un cerisier en fleur
    cerises: {
      dedans: "#ffe97a",
      dos: function (X, E, p) {
        var J = "#ffe97a", n = X.pistes.length, h = 372, pas = (866 - h - 26) / n, z = pas * 0.9, o = fond(J) + img(LV.liste(X.L, "dos")[0], [0, 0, 1000, h], [0.5, 0.2, 1]);
        X.pistes.forEach(function (t, i) { var y = h + 26 + pas * (i + 0.74), l = large(t.t, z, p), d = large(t.d, z * 0.5, X.fin), x = 500 - (l + d + 12) / 2; o += T(x, y, t.t, z, p, E[0]) + T(x + l + 12, y, t.d, z * 0.5, X.fin, E[0]); });
        return o + T(500, 350, X.nom, 176, p, E[0], { a: "middle" }) + pied(X, E[0]);
      },
      cd: function (X) { return img(LV.liste(X.L, "cd")[0], [0, 0, 1000, 1000], [0.5, 0.5, 1]); }
    },
    // les abricots rangés sur l'étal, les titres dessous, sur le papier. Le disque : la tarte entière
    abricot: {
      dedans: "#f7e2c4",
      dos: function (X, E, p) {
        var o = fond(E[0]) + img(LV.liste(X.L, "dos")[0], [0, 0, 1000, 410], [0.5, 0.5, 1]), m = Math.ceil(X.pistes.length / 2), z = Math.min(44, 372 / Math.max.apply(null, X.pistes.map(function (t) { return large(t.t, 1, p); }))), zn = 900 / large(X.nom, 1, p);
        o += T(500, 428 + zn * 0.74, X.nom, zn, p, E[2], { a: "middle" });
        X.pistes.forEach(function (t, i) { var g = i >= m, x = g ? 520 : 50, y = 428 + zn * 0.74 + 66 + (i % m) * 48; o += T(x, y, t.t, z, p, E[1]) + T(x + large(t.t, z, p) + 12, y, t.d, 20, X.fin, E[2]); });
        return o + pied(X, E[1]);
      },
      cd: function (X) { return img(LV.liste(X.L, "cd")[0], [0, 0, 1000, 1000], [0.5, 0.5, 1]); }
    },
    // une carte de restaurant : les titres centrés, au-dessus des pêches rangées du marché. Le disque : un thé glacé vu de dessus
    peches: {
      dedans: "#3d0010",
      dos: function (X, E, p) {
        var o = fond(E[0]) + img(LV.liste(X.L, "dos")[0], [0, 480, 1000, 390], [0.5, 0.5, 1]) + T(500, 112, X.nom, 92, p, E[2], { a: "middle" });
        X.pistes.forEach(function (t, i) { var y = 180 + 50 * i, z = 40, w = large(t.t, z, p) + 62, x = 500 - w / 2; o += T(x, y, t.t, z, p, E[1]) + T(x + w, y, t.d, 20, X.fin, E[2], { a: "end" }); });
        return o + pied(X, E[1]);
      },
      cd: function (X) { return img(LV.liste(X.L, "cd")[0], [0, 0, 1000, 1000], [0.5, 0.5, 1]); }
    },
    // une constellation : chaque titre est une étoile, un trait les relie dans l'ordre. Le disque : le ciel du sud
    etoiles: {
      dedans: "#7c1f33",
      dos: function (X, E, p) {
        var N = "#070304", C = "#fff1e6", n = X.pistes.length, pas = 676 / (n - 1), o = fond(N), P = X.pistes.map(function (t, i) { return [500 + (i % 2 ? 1 : -1) * (26 + 58 * Math.abs(Math.sin(i * 1.7 + 0.6))), 172 + i * pas]; }), a = 7;
        for (var i = 0; i < 260; i++) { a = (a * 16807) % 2147483647; var x = a % 1000; a = (a * 16807) % 2147483647; o += '<circle cx="' + x + '" cy="' + (a % 1000) + '" r="' + (0.6 + (a % 13) / 9).toFixed(1) + '" fill="' + (i % 7 ? C : "#f07f6c") + '" opacity="' + (0.15 + (a % 5) / 10).toFixed(2) + '"/>'; }
        o += '<polyline points="' + P.map(function (q) { return q[0].toFixed(0) + "," + q[1].toFixed(0); }).join(" ") + '" fill="none" stroke="#f07f6c" stroke-width="1.6"/>';
        X.pistes.forEach(function (t, i) { var q = P[i], g = i % 2 ? 1 : -1, z = 41, l = large(t.t, z, p), an = g > 0 ? {} : { a: "end" }; o += '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="' + (i % 3 ? 6 : 10) + '" fill="' + C + '"/>' + T(q[0] + g * 26, q[1] + 15, t.t, z, p, C, an) + T(q[0] + g * (40 + l), q[1] + 13, t.d, 19, X.fin, "#f07f6c", an); });
        return o + T(500, 122, X.nom, 116, p, "#e0353b", { a: "middle" }) + pied(X, C);
      },
      cd: function (X) { return img(LV.liste(X.L, "cd")[0], [0, 0, 1000, 1000], [0.5, 0.5, 1]); }
    },
    // le bruit de l'univers : chaque titre se répète comme un signal faible, et ressort une fois. Le disque : la première lumière
    "fond-diffus": {
      dedans: "#0a7fb0",
      dos: function (X, E, p) {
        var N = "#0b1a4a", K = ["#0f3f7a", "#0d5a86", "#0f6f6a", "#1d7a4c", "#4d8a3a"], n = X.pistes.length, h = 872 / n, z = h * 0.86, o = fond(N);
        X.pistes.forEach(function (t, i) {
          var l = large(t.t, z, p), g = z * 0.5, d = large(t.d, z * 0.34, X.fin), u = l + g, y = h * (i + 0.8), x0 = 50 + (900 - l - d - 14) * (0.5 + 0.5 * Math.sin(i * 2.3 + 4)), x, k = 0;
          for (x = x0 - u; x > -l; x -= u) o += T(x, y, t.t, z, p, K[(i + k++ * 2) % 5]);
          for (x = x0 + l + d + 14 + g; x < 1000; x += u) o += T(x, y, t.t, z, p, K[(i * 3 + k++) % 5]);
          o += T(x0, y, t.t, z, p, "#f6ea3a") + T(x0 + l + 12, y, t.d, z * 0.34, X.fin, "#ffffff");
        });
        return o + '<rect y="876" width="1000" height="124" fill="' + N + '"/>' + pied(X, "#ffffff");
      },
      cd: function (X) { return img(LV.liste(X.L, "cd")[0], [0, 0, 1000, 1000], [0.5, 0.5, 1]); }
    },
    // le Fuji par temps clair, les titres dans la plaine. Le disque : la Terre entière
    gaia: {
      dedans: "#06143c", centre: 1,
      dos: function (X, E, p) {
        var N = "#06143c", o = fond("#fdf6e4") + img(LV.liste(X.L, "dos")[0], [0, 0, 1000, 600], [0.5, 0.5, 1]), n = Math.ceil(X.pistes.length / 3);
        X.pistes.forEach(function (t, i) { var x = 50 + Math.floor(i / n) * 312, y = 690 + (i % n) * 68, z = Math.min(52, 215 / large(t.t, 1, p)); o += T(x, y, t.t, z, p, N) + T(x + large(t.t, z, p) + 12, y, t.d, 19, X.fin, "#d63a1a"); });
        return o + T(950, 170, X.nom, 176, p, "#fdf6e4", { a: "end" }) + pied(X, N);
      },
      cd: function (X) { return fond("#000000") + img(LV.liste(X.L, "cd")[0], [0, 0, 1000, 1000], [0.5, 0.5, 1]); }
    },
    // une affiche en lettres de bois : un titre par ligne, un tiret d'imprimeur entre chaque. Le disque : la lettre G
    impression: {
      dedans: "#ff5c86",
      dos: function (X, E, p) {
        var B = "#2413e6", J = "#fff6d8", n = X.pistes.length, Z = X.pistes.map(function (t, i) { return Math.min([92, 60, 74][i % 3], 780 / large(t.t, 1, p)); }), tot = Z.reduce(function (a, z) { return a + z * 0.72; }, 0), g = (850 - 40 - tot) / n, y = 40, o = fond(J), F = { F: LV.SANS, g: 400 };
        X.pistes.forEach(function (t, i) {
          var z = Z[i], h = z * 0.72, m; y += h; o += T(500, y, t.t, z, p, i % 3 ? B : "#e0245e", { a: "middle" }) + T(500 + large(t.t, z, p) / 2 + 14, y, t.d, 19, F, B); m = y + g / 2; y += g;
          if (i < n - 1) { var w = 120 + 60 * (i % 3); o += '<path d="M' + (500 - w) + " " + m.toFixed(1) + "Q" + (500 - 26) + " " + (m - 3).toFixed(1) + " 500 " + (m - 8).toFixed(1) + "Q" + (500 + 26) + " " + (m - 3).toFixed(1) + " " + (500 + w) + " " + m.toFixed(1) + "Q" + (500 + 26) + " " + (m + 3).toFixed(1) + " 500 " + (m + 8).toFixed(1) + "Q" + (500 - 26) + " " + (m + 3).toFixed(1) + " " + (500 - w) + " " + m.toFixed(1) + 'z" fill="' + B + '"/>'; }
        });
        return o + pied(X, B);
      },
      cd: function (X) { return fond("#fff6d8") + img(LV.liste(X.L, "cd")[0], [170, 45, 662, 910], [0.5, 0.5, 1]); }
    },
    // les titres, clairs, dans la masse noire du rocher ; le nom debout dans le ciel, sous les oiseaux. Le disque : la pieuvre, la bouche sur le trou
    "adc-13": {
      dedans: "#020a04",
      dos: function (X, E, p) {
        var o = img(LV.liste(X.L, "dos")[0], [0, 0, 1000, 1000], [0.5, 0.5, 1]) + fondu(E[0], 800, 890) + '<rect y="889" width="1000" height="111" fill="' + E[0] + '"/>', pas = 500 / X.pistes.length, zt = Math.min(pas * 0.84, 500 / Math.max.apply(null, X.pistes.map(function (t) { return large(t.t, 1, p); })));
        X.pistes.forEach(function (t, i) { var y = 372 + pas * (i + 0.8); o += T(50, y, t.t, zt, p, E[2]) + T(50 + large(t.t, zt, p) + 12, y, t.d, zt * 0.46, X.fin, E[1]); });
        var z = 440 / large(X.nom, 1, p); o += T(0, 0, X.nom, z, p, E[0], { tr: "translate(958 822) rotate(-90)" });
        return o + pied(X, E[1]);
      },
      cd: function (X) { return img(LV.liste(X.L, "cd")[0], [0, 0, 1000, 1000], [0.5, 0.5, 1]); }
    },
    // les titres s'éloignent, du plus grand au plus petit, comme la sonde. Le disque : Miranda, entière
    voyager: {
      dedans: "#08070a",
      dos: function (X, E, p) {
        var o = fond(E[0]) + img(LV.liste(X.L, "dos")[0], [0, 0, 1000, 1000], [0.5, 0.5, 1]), y = 62;
        X.pistes.forEach(function (t, i) { var r = Math.pow(0.735, i), z = Math.max(27, 800 * r / large(t.t, 1, p)); z = Math.min(z, i ? 190 * r : 190); z = Math.max(z, 27); y += z * 0.8; o += T(50, y, t.t, z, p, i % 2 ? E[1] : E[2]) + T(50 + large(t.t, z, p) + 14, y, t.d, Math.max(15, z * 0.22), X.fin, E[1]); y += 14 + z * 0.24; });
        return o + T(850, 842, X.nom, 27, p, E[2], { a: "end" }) + fondu(E[0], 850, 890) + '<rect y="889" width="1000" height="111" fill="' + E[0] + '"/>' + pied(X, E[1]);
      },
      cd: function (X, E) { return fond(E[0]) + img(LV.liste(X.L, "cd")[0], [0, 0, 1000, 1000], [0.5, 0.5, 1]); }
    },
    // les titres hissés de part et d'autre d'un mât, au-dessus du naufrage. Le disque : la rose des vents
    naviguer: {
      dedans: "#030b22",
      dos: function (X, E, p) {
        var n = X.pistes.length, pas = 560 / n, z = Math.min(pas * 0.92, 400 / Math.max.apply(null, X.pistes.map(function (t) { return large(t.t, 1, p); }))), zn = 120;
        var o = fond(E[0]) + img(LV.liste(X.L, "dos")[0], [0, 0, 1000, 1000], [0.5, 0.5, 1]) + T(500, 40 + zn * 0.72, X.nom, zn, p, E[1], { a: "middle" }) + '<path d="M500 ' + (62 + zn * 0.72) + 'V' + (180 + pas * n) + '" stroke="' + E[1] + '" stroke-width="3"/>';
        X.pistes.forEach(function (t, i) { var y = 172 + pas * (i + 0.8), g = i % 2; o += T(g ? 526 : 474, y, t.t, z, p, E[1], { a: g ? "start" : "end" }) + T(g ? 474 : 526, y, t.d, z * 0.55, X.fin, E[2], { a: g ? "end" : "start" }); });
        return o + fondu(E[0], 800, 890) + '<rect y="889" width="1000" height="111" fill="' + E[0] + '"/>' + pied(X, E[1]);
      },
      cd: function (X) { return fond("#030b22") + img(LV.liste(X.L, "cd")[0], [0, 0, 1000, 1000], [0.5, 0.5, 1]); }
    },
    // un palimpseste : le nom, effacé, tourné sous la page ; les titres récrits par-dessus. Le disque : le ciel de Dürer
    alexandria: {
      dedans: "#050a20",
      dos: function (X, E, p) {
        var n = X.pistes.length, pas = 790 / n, z = pas * 0.72, c = E[0], zn = 830 / large(X.nom, 1, p);
        var o = fond("#050a20") + img(LV.liste(X.L, "dos")[0], [0, 0, 1000, 1000], [0.5, 0.5, 1]) + '<g opacity=".34">' + T(0, 0, X.nom, zn, p, c, { tr: "translate(" + (950).toFixed(0) + " 865) rotate(-90)" }) + "</g>";
        X.pistes.forEach(function (t, i) { o += T(50, 50 + pas * (i + 0.72), t.t, z, p, c) + T(50 + large(t.t, z, p) + 16, 50 + pas * (i + 0.72), t.d, z * 0.42, X.fin, c); });
        return o + fondu("#050a20", 820, 890) + '<rect y="889" width="1000" height="111" fill="#050a20"/>' + pied(X, c);
      },
      cd: function (X) { return fond("#050a20") + img(LV.liste(X.L, "cd")[0], [0, 0, 1000, 1000], [0.5, 0.5, 1]); }
    },
    // les quatre titres dans le sens de la rue. Le disque : l'étoile du bois de Vincennes, le trou sur la place
    "rue-de-paris": {
      dedans: "#d9c39a",
      dos: function (X, E, p) {
        var o = img(LV.liste(X.L, "dos")[0], [0, 0, 1000, 1000], [0.5, 0.5, 1]), m = Math.max.apply(null, X.pistes.map(function (t) { return large(t.t, 1, p); })), z = Math.min(108, 800 / m); o += '<rect width="1000" height="1000" fill="' + E[0] + '" opacity=".5"/>';
        X.pistes.forEach(function (t, i) { var tr = "translate(60 " + (330 + i * 158) + ") rotate(-14)"; o += T(0, 0, t.t, z, p, E[1], { tr: tr }) + T(large(t.t, z, p) + 20, 0, t.d, 30, X.fin, E[2], { tr: tr, w: 700 }); });
        return o + '<rect y="878" width="1000" height="122" fill="' + E[0] + '"/>' + pied(X, E[1]);
      },
      cd: function (X) { return img(LV.liste(X.L, "cd")[0], [0, 0, 1000, 1000], [0.5, 0.5, 1]); }
    },
    // les orages d'Oyá sur l'Afrique de l'Ouest, les titres dans la nuit, à droite. Le disque : un disque d'or akan
    "asase-yaa": {
      dedans: "#000000",
      dos: function (X, E, p) {
        var n = X.pistes.length, zn = 900 / large(X.nom, 1, p), pas = (866 - zn * 0.74 - 34 - 44) / n, z = Math.min(pas * 0.86, 660 / Math.max.apply(null, X.pistes.map(function (t) { return large(t.t, 1, p); }))), o = fond(E[0]) + img(LV.liste(X.L, "dos")[0], [0, 0, 1000, 1000], [0.5, 0.5, 1]) + '<rect width="1000" height="1000" fill="#000" opacity=".28"/>';
        X.pistes.forEach(function (t, i) { var y = 44 + pas * (i + 0.78); o += T(950, y, t.t, z, p, E[1], { a: "end" }) + T(950 - large(t.t, z, p) - 16, y, t.d, z * 0.45, X.fin, E[2], { a: "end" }); });
        return o + T(500, 866, X.nom, zn, p, E[2], { a: "middle" }) + '<rect y="889" width="1000" height="111" fill="' + E[0] + '"/>' + pied(X, E[1]);
      },
      cd: function (X) { return img(LV.liste(X.L, "cd")[0], [0, 0, 1000, 1000], [0.5, 0.5, 1]); }
    },
    // la pyramide à degrés d'Imhotep : un titre par marche, sous le plafond des étoiles. Le disque : le ciel de Dendérah
    osiris: {
      dedans: "#0f0f10",
      dos: function (X, E, p) {
        var n = X.pistes.length, y0 = 186, h = (866 - y0) / n, o = fond(E[0]) + img(LV.liste(X.L, "dos")[0], [0, 0, 1000, 1000], [0.5, 0.5, 1]) + '<rect width="1000" height="1000" fill="' + E[0] + '" opacity=".45"/>';
        o += T(500, 146, X.nom, 128, p, E[1], { a: "middle" });
        X.pistes.forEach(function (t, i) { var w = 330 + (570 * i) / (n - 1), y = y0 + h * i, z = h * 0.62, l = large(t.t, z, p), d = large(t.d, z * 0.5, X.fin), x = 500 - (l + d + 12) / 2; o += '<rect x="' + (500 - w / 2).toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + (h - 5).toFixed(1) + '" fill="' + E[2] + '"/>' + T(x, y + h * 0.68, t.t, z, p, E[0]) + T(x + l + 12, y + h * 0.68, t.d, z * 0.5, X.fin, E[0]); });
        return o + '<rect y="872" width="1000" height="128" fill="' + E[0] + '"/>' + pied(X, E[1]);
      },
      cd: function (X) { return img(LV.liste(X.L, "cd")[0], [0, 0, 1000, 1000], [0.5, 0.5, 1]); }
    },
    // un damier, comme un tissu : un titre par carreau, le plan d'Ifé dans les carreaux verts. Le disque : un plateau de divination Ifa
    "moremi-ajasoro": {
      dedans: "#03230f",
      dos: function (X, E, p) {
        var y0 = 150, h = (872 - y0) / Math.ceil(X.pistes.length / 2), o = fond(E[0]) + img(LV.liste(X.L, "dos")[0], [0, 0, 1000, 1000], [0.5, 0.5, 1]) + '<rect width="1000" height="1000" fill="' + E[0] + '" opacity=".72"/><rect width="1000" height="' + y0 + '" fill="' + E[0] + '"/>', zn = 900 / large(X.nom, 1, p);
        o += T(500, 112, X.nom, Math.min(zn, 120), p, E[2], { a: "middle" });
        X.pistes.forEach(function (t, i) { var c = i % 2, l = i >> 1, j = (c + l) % 2 === 0, x = 500 * c, y = y0 + h * l, z = Math.min(400 / large(t.t, 1, p), 128); o += (j ? '<rect x="' + x + '" y="' + y.toFixed(1) + '" width="500" height="' + (h + 0.5).toFixed(1) + '" fill="' + E[2] + '"/>' : "") + T(x + 50, y + h / 2 + z * 0.36, t.t, z, p, j ? E[0] : E[2]) + T(x + 50, y + h - 26, t.d, 26, X.fin, j ? E[0] : E[1]); });
        return o + '<rect y="872" width="1000" height="128" fill="' + E[0] + '"/>' + pied(X, E[1]);
      },
      cd: function (X) { return img(LV.liste(X.L, "cd")[0], [0, 0, 1000, 1000], [0.5, 0.5, 1]); }
    },
    // une stèle grecque : une lettre par case, alignées de haut en bas, sous le Parthénon. Le disque : une coupe, Aphrodite et son oiseau
    aspasie: {
      dedans: "#f3ecdc",
      dos: function (X, E, p) {
        var n = X.pistes.length, h = 420, pas = (872 - h - 14) / n, m = Math.max.apply(null, X.pistes.map(function (t) { return Array.from(t.t).length; })), w = 830 / m, z = Math.min(pas * 0.92, w * 1.2), o = fond(E[0]) + img(LV.liste(X.L, "dos")[0], [0, 0, 1000, h], [0.5, 1, 1]);
        X.pistes.forEach(function (t, i) { var y = h + 14 + pas * (i + 0.76); Array.from(t.t).forEach(function (c, k) { if (c !== " ") o += T(50 + w * (k + 0.5), y, c, z, p, E[1], { a: "middle" }); }); o += T(950, y, t.d, 22, X.fin, E[2], { a: "end" }); });
        return o + T(50, 92, X.nom, 70, p, E[2]) + pied(X, E[1]);
      },
      cd: function (X) { return img(LV.liste(X.L, "cd")[0], [0, 0, 1000, 1000], [0.5, 0.5, 1]); }
    },
    // du ciel à la terre : les titres descendent en marches vers le tertre de Ninive. Le disque : un plat de bronze de Nimroud
    anunnaki: {
      dedans: "#03060f",
      dos: function (X, E, p) {
        var y0 = 34, pas = 74, m = Math.max.apply(null, X.pistes.map(function (t, i) { return (large(t.t, 1, p) * 60 + 90) / (900 - 64 * i); })), z = Math.min(60, 60 / Math.max(m, 0.01)), o = fond(E[0]) + img(LV.liste(X.L, "dos")[0], [0, 460, 1000, 420], [0.5, 1, 1]) + '<rect y="459" width="1000" height="422" fill="' + E[0] + '" opacity=".3"/>';
        o += '<g transform="translate(0 921) scale(1 -1)">' + fondu(E[0], 340, 462) + "</g>";
        X.pistes.forEach(function (t, i) { var x = 50 + 64 * i, y = y0 + pas * (i + 0.74); o += T(x, y, t.t, z, p, E[1]) + T(x + large(t.t, z, p) + 14, y, t.d, 24, X.fin, E[2]); });
        return o + T(50, 836, X.nom, 150, p, E[1]) + '<rect y="872" width="1000" height="128" fill="' + E[0] + '"/>' + pied(X, E[1]);
      },
      cd: function (X) { return img(LV.liste(X.L, "cd")[0], [0, 0, 1000, 1000], [0.5, 0.5, 1]); }
    },
    // une lyre : un titre par corde, de plus en plus courtes, et la tête de taureau qui l'ornait. Le disque : un plat de bronze, les montagnes
    "anunnaki-instru": {
      dedans: "#f3dcec",
      dos: function (X, E, p) {
        var im = LV.liste(X.L, "dos")[0], n = X.pistes.length, y0 = 170, pas = (868 - y0) / n, z = Math.min(46, 440 / Math.max.apply(null, X.pistes.map(function (t) { return large(t.t, 1, p); }))), o = fond(E[0]) + img(im, [570, 482, 400, 390], [0.5, 0.5, 1]);
        o += T(50, 132, X.nom, 118, p, E[2]);
        X.pistes.forEach(function (t, i) { var y = y0 + pas * (i + 0.8), f = i < 3 ? 950 : 560 - 14 * (i - 3); o += '<path d="M50 ' + (y + 14).toFixed(1) + "H" + f + '" stroke="' + E[1] + '" stroke-width="2"/>' + T(50, y, t.t, z, p, E[1]) + T(f, y, t.d, 24, X.fin, E[2], { a: "end" }); });
        return o + pied(X, E[1]);
      },
      cd: function (X) { return img(LV.liste(X.L, "cd")[0], [0, 0, 1000, 1000], [0.5, 0.5, 1]); }
    },
    // la constellation du Dragon à gauche, les titres à droite. Le disque : un tracé d'étoiles à la règle et au compas
    nahda: {
      dedans: "#ffffff",
      dos: function (X, E, p) {
        var n = X.pistes.length, y0 = 196, pas = (868 - y0) / n, z = Math.min(pas * 0.8, 286 / Math.max.apply(null, X.pistes.map(function (t) { return large(t.t, 1, p); }))), o = fond(E[0]) + img(LV.liste(X.L, "dos")[0], [0, 0, 540, 872], [0.5, 0.5, 1]);
        o += T(950, 136, X.nom, 128, p, E[2], { a: "end" });
        X.pistes.forEach(function (t, i) { var y = y0 + pas * (i + 0.76); o += T(576, y, t.t, z, p, E[1]) + T(950, y, t.d, 22, X.fin, E[2], { a: "end" }); });
        return o + pied(X, E[1]);
      },
      cd: function (X) { return img(LV.liste(X.L, "cd")[0], [0, 0, 1000, 1000], [0.5, 0.5, 1]); }
    },
    // les titres se lisent de droite à gauche, sur les dunes du Ténéré. Le disque : l'œil du Sahara
    salam: {
      dedans: "#2a0a10",
      dos: function (X, E, p) {
        var n = X.pistes.length, y0 = 230, pas = (862 - y0) / n, z = Math.min(pas * 0.86, 760 / Math.max.apply(null, X.pistes.map(function (t) { return large(t.t, 1, p); }))), o = fond(E[0]) + img(LV.liste(X.L, "dos")[0], [0, 0, 1000, 1000], [0.5, 0.5, 1]) + '<rect width="1000" height="1000" fill="' + E[0] + '" opacity=".5"/>';
        o += T(950, 168, X.nom, 190, p, E[2], { a: "end" });
        X.pistes.forEach(function (t, i) { var y = y0 + pas * (i + 0.72); o += T(950, y, t.t, z, p, E[1], { a: "end" }) + T(50, y, t.d, 34, X.fin, E[2]); });
        return o + '<rect y="872" width="1000" height="128" fill="' + E[0] + '"/>' + pied(X, E[1]);
      },
      cd: function (X) { return img(LV.liste(X.L, "cd")[0], [0, 0, 1000, 1000], [0.5, 0.5, 1]); }
    },
    // les titres pendent à un fil, comme l'araignée ; le nom aussi. Le disque : les vaisseaux d'une rétine, leur centre sur le trou
    ldc13: {
      dedans: "#d8160e",
      dos: function (X, E, p) {
        var n = X.pistes.length, z = 215, o = fond("#d8160e") + '<rect y="872" width="1000" height="128" fill="' + E[0] + '"/>', zt = 78, y0 = 240, pas = (850 - y0) / n;
        o += T(950, 44 + z * 0.74, X.nom, z, p, E[1], { a: "end" });
        X.pistes.forEach(function (t, i) { var x = 50 + (n - 1 - i) * 62, v = y0 + pas * (i + 0.8); o += '<path d="M' + (x + 3) + " 0V" + (v - zt * 0.76).toFixed(1) + '" stroke="' + E[0] + '" stroke-width="1.6"/>' + T(x, v, t.t, zt, p, E[0]) + T(950, v, t.d, zt * 0.55, X.fin, E[1], { a: "end" }); });
        return o + pied(X, E[1]);
      },
      cd: function (X) { return img(LV.liste(X.L, "cd")[0], [0, 0, 1000, 1000], [0.5, 0.5, 1]); }
    }
  };
  // un mot écrit dans le bord du disque, en bas
  function arc(s, r, z, p, c) { var id = "oba" + num++; return '<defs><path id="' + id + '" d="M' + (500 - r) + " 500a" + r + " " + r + " 0 0 0 " + 2 * r + ' 0"/></defs><text font-family="' + p.F.replace(/"/g, "'") + '" font-size="' + z + '" font-weight="' + p.g + '" fill="' + c + '" text-anchor="middle" letter-spacing="' + z * 0.12 + '"><textPath href="#' + id + '" startOffset="50%">' + esc(s) + "</textPath></text>"; }
    function bord(c, l, op) { return '<circle cx="500" cy="500" r="' + (500 - l / 2) + '" fill="none" stroke="' + c + '" stroke-width="' + l + '" stroke-opacity="' + (op || 1) + '"/>'; }
  function fondu(c, y0, y1) { var id = "obo" + num++; return '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + c + '" stop-opacity="0"/><stop offset="1" stop-color="' + c + '"/></linearGradient></defs><rect y="' + y0 + '" width="1000" height="' + (y1 - y0 + 1) + '" fill="url(#' + id + ')"/>'; }
  function svg(s) { return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" aria-hidden="true">' + s + "</svg>"; }

  // un vrai CD : l'encre s'arrête à la bague (19 % du rayon ; centre : elle va jusqu'au trou, quand l'image se joue là) et au bord ; la lumière, posée dessus, ne tourne pas
  // cd-lumiere-plein.webp : fabriquée aux vraies mesures par disques.js (branche maquette-histoire, DOCS/maquettes/site-pochette)
  var LUMIERE = LV.racine + "assets/music/livrets/cd-lumiere-plein.webp";
  function encre(d) { return "radial-gradient(circle closest-side,#0000 " + d + "%,#000 " + (d + 0.3) + "% 97.9%,#0000 98.1%)"; }
  var CSS = ".ob{position:fixed;inset:0;z-index:2147483000;background:#141414;color:#eee;overflow:hidden;opacity:0;transition:opacity .35s;outline:0;font:17px/1 " + SIGNE + ";touch-action:none;--t:.8s;--l:cubic-bezier(.45,.05,.2,1);--s:min(45vw,calc(100dvh - 130px))}.ob.on{opacity:1}.ob *{box-sizing:border-box}" +
    ".ob.haut{--s:min(94vw,calc((100dvh - 96px - env(safe-area-inset-top) - env(safe-area-inset-bottom))/2))}" +
    ".ob-sc{position:absolute;inset:env(safe-area-inset-top) 0 calc(56px + env(safe-area-inset-bottom));display:grid;place-items:center;perspective:2400px}" +
    ".ob-o,.ob-c{width:var(--s);height:var(--s);transform-style:preserve-3d;transition:transform var(--t) var(--l)}.ob-o{position:relative;cursor:pointer}.ob-c{position:absolute;inset:0;transform-origin:0 50%;transform:translateZ(2px)}.ob.haut .ob-c{transform-origin:50% 0}" +
    ".ob-f{position:absolute;inset:0;overflow:hidden;backface-visibility:hidden;-webkit-backface-visibility:hidden;background:var(--dedans);transform:translateZ(.6px)}.ob-f>svg,.ob-f>img{position:absolute;inset:0;width:100%;height:100%;display:block;object-fit:cover}.ob.ouvert .ob-cdf,.ob.ouvert .ob-in{box-shadow:0 0 0 .7px var(--dedans)}.ob-dos,.ob-in{transform:rotateY(180deg) translateZ(.6px)}.ob.haut .ob-in{transform:rotateX(180deg) translateZ(.6px)}" +
    ".ob.ouvert .ob-c{transform:rotateY(-180deg)}.ob.ouvert .ob-o{transform:translateX(50%)}.ob.haut.ouvert .ob-c{transform:rotateX(180deg)}.ob.haut.ouvert .ob-o{transform:translateY(50%)}" +
    ".ob-dos{background:none}.ob.dos .ob-o{transform:rotateY(180deg)}.ob.dos .ob-c{transform:translateZ(2px) scale(.98)}.ob.dos.tard .ob-o{transition-delay:.5s}.ob.sec *{transition:none!important}" +
    ".ob-cd,.ob-re{position:absolute;inset:5%;border-radius:50%}.ob-cd{-webkit-mask:" + encre(19) + ";mask:" + encre(19) + ";overflow:hidden;transition:transform 2.4s cubic-bezier(.2,.6,.1,1)}.ob-cd svg{position:absolute;inset:0;width:100%;height:100%}.ob.ouvert .ob-cd{transform:rotate(360deg)}" +
    ".ob-re{pointer-events:none;background:url(" + LUMIERE + ") center/100%}.ob-cdf::before{content:\"\";position:absolute;inset:5.2%;border-radius:50%;box-shadow:0 calc(var(--s)*.005) calc(var(--s)*.014) #0007}.ob.centre .ob-cd{-webkit-mask:" + encre(12.7) + ";mask:" + encre(12.7) + "}" +
    ".ob nav{position:absolute;left:0;right:0;bottom:env(safe-area-inset-bottom);height:56px;display:flex;justify-content:center;gap:8px;z-index:3}.ob button{all:unset;box-sizing:border-box;cursor:pointer;min-width:44px;min-height:44px;padding:0 10px;display:inline-flex;align-items:center;justify-content:center;color:#eee}" +
    ".ob nav button.ici{font-weight:800;text-decoration:underline;text-decoration-color:" + ROUGE + ";text-decoration-thickness:3px;text-underline-offset:6px}.ob button:focus-visible{outline:2px solid " + ROUGE + ";outline-offset:-2px}.ob .ob-x{position:absolute;top:calc(6px + env(safe-area-inset-top));right:14px;font-size:32px;z-index:4}.ob.haut .ob-x{top:auto;bottom:calc(6px + env(safe-area-inset-bottom));right:8px;padding:0}.ob.haut nav{right:52px;gap:0}" +
    "@media (prefers-reduced-motion:reduce){.ob,.ob *{transition:none!important}}@media print{.ob{display:none!important}}";

  function ouvrir(o) { // o = { slug, cover, phrase, etat ("ouvert" ou "livret"), retour }
    if (document.querySelector(".ob,.lv")) return Promise.resolve();
    if (!document.getElementById("ob-css")) { var st = document.createElement("style"); st.id = "ob-css"; st.textContent = CSS; document.head.appendChild(st); }
    var D = DESSINS[o.slug], e = document.createElement("div"), etat = "recto", barre = document.body.style.overflow, pret = false, x0 = null, glisse = false;
    e.className = "ob"; e.tabIndex = -1; e.setAttribute("role", "dialog"); e.setAttribute("aria-modal", "true"); e.setAttribute("aria-label", "La pochette"); e.style.setProperty("--dedans", D.dedans); if (D.centre) e.classList.add("centre");
    e.innerHTML = '<button class="ob-x" aria-label="Fermer">×</button><div class="ob-sc"><div class="ob-o"><div class="ob-f ob-cdf"><div class="ob-cd"></div><i class="ob-re"></i></div><div class="ob-f ob-dos"></div>' +
      '<div class="ob-c"><div class="ob-f"><img alt="" src="' + esc(o.cover) + '"></div><div class="ob-f ob-in"></div></div></div></div>' +
      '<nav><button data-e="recto">Recto</button><button data-e="ouvert">CD</button><button data-e="livret">Livret</button><button data-e="dos">Dos</button></nav>';
    document.body.appendChild(e); document.body.style.overflow = "hidden"; e.focus({ preventScroll: true });
    requestAnimationFrame(function () { e.classList.add("on"); });

    function sync() { if (window.InfraRetour) window.InfraRetour.sync(); }
    function fermer() {
      removeEventListener("keydown", touche, true); removeEventListener("resize", taille); document.body.style.overflow = barre; e.remove(); sync();
      if (o.retour && o.retour.isConnected) o.retour.focus({ preventScroll: true });
    }
    e.fermer = fermer; // le bouton Retour (bibliotheque.js) ferme la pochette par là
    function taille() { e.classList.toggle("haut", innerWidth < innerHeight); }
    function montrer(n) {
      e.classList.toggle("tard", n === "dos" && etat !== "recto"); etat = n;
      e.classList.toggle("ouvert", n === "ouvert" || n === "livret"); e.classList.toggle("dos", n === "dos");
      e.querySelectorAll("nav button").forEach(function (b) { b.classList.toggle("ici", b.dataset.e === n); if (b.dataset.e === n) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current"); });
    }
    function mettre(n) {
      montrer(n);
      if (n === "livret") LV.ouvrir({ slug: o.slug, cover: o.cover, phrase: o.phrase, retour: e, vers: function (q) { if (q === "quitter") fermer(); else montrer(q); } });
    }
    var ORDRE = ["recto", "ouvert", "livret", "dos"];
    function pas(d) { if (pret) mettre(ORDRE[(ORDRE.indexOf(etat) + d + 4) % 4]); }
    function touche(ev) {
      if (document.querySelector(".lv") || ev.metaKey || ev.ctrlKey || ev.altKey) return;
      if (ev.key === "Tab") { var B = Array.prototype.slice.call(e.querySelectorAll("button")), i = B.indexOf(document.activeElement); B[(i + (ev.shiftKey ? -1 : 1) + B.length) % B.length].focus(); }
      else if (ev.key === "Escape") fermer(); else if (ev.key === "ArrowRight") pas(1); else if (ev.key === "ArrowLeft") pas(-1);
      else if (ev.key === " " || ev.key === "Enter") { if (document.activeElement !== e) { ev.stopImmediatePropagation(); return; } pas(1); } else return;
      ev.preventDefault(); ev.stopImmediatePropagation();
    }
    addEventListener("keydown", touche, true); addEventListener("resize", taille); taille(); montrer("recto"); sync();
    e.addEventListener("pointerdown", function (ev) { x0 = ev.clientX; glisse = false; });
    e.addEventListener("pointerup", function (ev) { if (x0 == null) return; var dx = ev.clientX - x0; x0 = null; if (Math.abs(dx) > 45) { glisse = true; pas(dx < 0 ? 1 : -1); } });
    e.addEventListener("pointercancel", function () { x0 = null; });
    e.addEventListener("click", function (ev) {
      ev.stopPropagation(); sync(); if (glisse) { glisse = false; return; }
      var b = ev.target.closest("button");
      if (b) { if (b.classList.contains("ob-x")) fermer(); else if (pret && b.dataset.e !== etat) mettre(b.dataset.e); return; }
      if (ev.target.closest(".ob-o")) pas(1); else fermer();
    });

    return LV.faits(o).then(function (X) {
      if (!e.isConnected) return;
      var L = X.L, E = L.encres, p = { F: X.police, g: L.graisse }, dans = e.querySelector(".ob-in");
      X.fin = { F: LV.SANS, g: 300 }; e.setAttribute("aria-label", "La pochette de " + X.nom);
      e.querySelector(".ob-dos").innerHTML = svg(D.dos(X, E, p)); e.querySelector(".ob-cd").innerHTML = svg(D.cd(X, E, p));
      // à gauche, une seule image plein cadre, imprimée sur le carton ; un appui ouvre le livret
      dans.innerHTML = LV.image(LV.liste(L, "panneau")[0], 1); dans.style.boxShadow = dans.style.background = "none";
      e.querySelector(".ob-dos").setAttribute("role", "img"); e.querySelector(".ob-dos").setAttribute("aria-label", "Dos de " + X.nom + " : " + X.pistes.map(function (t) { return t.t; }).join(", "));
      pret = true;
      if (o.etat === "livret") { e.classList.add("sec"); mettre("livret"); setTimeout(function () { e.classList.remove("sec"); }, 60); } else setTimeout(function () { if (e.isConnected && etat === "recto") mettre("ouvert"); }, 250);
    }).catch(function (err) { if (e.isConnected) fermer(); throw err; });
  }
  // le dos et le disque d'un album, dessinés, pour une autre pochette
  function faces(o) { var D = DESSINS[o.slug]; return LV.faits(o).then(function (X) { var E = X.L.encres, p = { F: X.police, g: X.L.graisse }; X.fin = { F: LV.SANS, g: 300 }; return { X: X, E: E, dessin: !!D, centre: !!(D && D.centre), dos: D ? svg(D.dos(X, E, p)) : "", cd: D ? svg(D.cd(X, E, p)) : "", panneau: D ? LV.image(LV.liste(X.L, "panneau")[0], 1) : "" }; }); }
  window.INFRA_OBJET = { ouvrir: ouvrir, faces: faces };
})();
