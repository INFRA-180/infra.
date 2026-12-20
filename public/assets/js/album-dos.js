/* Les dos de pochette dessinés un par un.
   INFRA 20/12 : « un dos par album, en rapport avec le titre ou les titres… des motifs qui se répètent… pour le mettre en physique »,
   « mettre les originaux à l'arrière, la suite de l'image », puis « affiner drastiquement, plus de finesse, plus de continuité :
   imagine qu'on retourne un objet ».
   Le principe : on retourne la pochette autour de son bord gauche, donc le bord droit du dos touche le bord gauche du recto.
   Le dos montre la partie de l'image d'origine qui est juste à gauche de la pochette (même échelle) : l'image continue.
   Quand l'original ne va pas plus loin, le dos prolonge la pochette en miroir (le raccord au bord est alors parfait).
   Le texte reste fin et petit, comme sur un vrai disque ; le motif de l'album est tracé en filets fins.
   Chaque dos est un dessin vectoriel (SVG 1000 × 1000) : il s'imprime net à la taille d'une pochette (31,4 cm). */
(function () {
  var NS = "http://www.w3.org/2000/svg";
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  var SANS = "'Helvetica Neue',Helvetica,Arial,sans-serif", MONO = "ui-monospace,Menlo,monospace";
  function txt(x, y, s, o) { o = o || {}; return '<text x="' + x + '" y="' + y + '" font-family="' + (o.f || SANS) + '" font-size="' + (o.z || 14) + '" font-weight="' + (o.w || 300) + '" fill="' + (o.c || "currentColor") + '"' +
    (o.a ? ' text-anchor="' + o.a + '"' : "") + (o.ls != null ? ' letter-spacing="' + o.ls + '"' : "") + (o.op != null ? ' opacity="' + o.op + '"' : "") + (o.t ? ' transform="' + o.t + '"' : "") + ">" + esc(s) + "</text>"; }
  function base() { return ((document.querySelector('script[src*="album-dos"]') || {}).src || "").replace(/assets\/js\/album-dos.*$/, ""); }
  function sample(ctx, t) { var s = (ctx.parT[t.n] || [])[0]; return s ? s.t + " · " + s.a : ""; }

  // Pour chaque album : l'image d'origine (notre copie, en pixels), où la pochette y est coupée (x, y, côté c), et son crédit.
  // Coupes mesurées en comparant les pixels de la pochette et de l'original ; crédits : chantier « crédit des pochettes »
  // (DOCS/maquettes/pochettes/recherches/pochettes_sources.json). Pas d'original : l'image file depuis le bord gauche de la pochette (voir filer).
  // les réglages de l'album (data/dos-pochettes.json, ou ceux de l'atelier « Modifier le dos ») : l'image d'origine et son crédit
  function orig(ctx) { var R = ctx.R || {}, i = R.image || {}; return { img: i.fichier, W: i.W, H: i.H, x: i.x, y: i.y, c: i.c, credit: R.credit }; }

  // Le fond : on retourne la pochette autour de son bord gauche, donc le dos montre ce qui est à gauche de la pochette dans l'original,
  // à la même échelle. Là où l'original s'arrête, l'image continue en miroir (le raccord reste parfait).
  function fond(ctx, voile) {
    var O = orig(ctx) || {}, o = "";
    if (O.img) { var k = 1000 / O.c, ix = -(O.x - O.c) * k, iy = -O.y * k, iw = O.W * k, ih = O.H * k, b0 = ix; // b0 : où l'original commence, sur le dos
      var im = '<image href="' + base() + O.img + '" x="' + ix.toFixed(1) + '" y="' + iy.toFixed(1) + '" width="' + iw.toFixed(1) + '" height="' + ih.toFixed(1) + '" preserveAspectRatio="none"/>';
      if (b0 > 0) o += '<g transform="translate(' + (2 * b0).toFixed(1) + ' 0) scale(-1 1)">' + im + "</g>";
      o += im; }
    else if (ctx.img) { // pas d'original : l'image « file » depuis le bord gauche du recto (INFRA 20/12 : « pochette en miroir avec mon logo,
      // c'est pas beau, trouve mieux »). Seule la colonne du bord est utilisée : ni titre ni logo, et le raccord reste exact.
      o += '<image href="' + filer(ctx) + '" x="0" y="0" width="1000" height="1000" preserveAspectRatio="none"/>'; }
    return o + (voile || "");
  }
  // L'image qui file : chaque ligne du dos prend la couleur du bord gauche de la pochette à la même hauteur, puis se fond en s'éloignant
  // du bord (flou vertical qui grandit), avec de fines variations par ligne, comme une photo prise à fente. Le haut (titre du recto)
  // est remplacé par les lignes juste en dessous.
  var FILE = {};
  function filer(ctx) {
    if (FILE[ctx.id]) return FILE[ctx.id];
    var N = 1000, img = ctx.img, c = document.createElement("canvas"); c.width = 6; c.height = N;
    var x = c.getContext("2d"); x.drawImage(img, 0, 0, Math.max(4, img.naturalWidth * .004), img.naturalHeight, 0, 0, 6, N);
    var d = x.getImageData(0, 0, 6, N).data, E = [[], [], []], haut = 125, r = hasard(ctx.id + "file");
    for (var y = 0; y < N; y++) { var yy = y < haut ? haut + (haut - y) : y; for (var k = 0; k < 3; k++) { var s0 = 0; for (var i = 0; i < 6; i++) s0 += d[(yy * 6 + i) * 4 + k]; E[k][y] = s0 / 6; } }
    // sommes cumulées, pour flouter vite
    var S = E.map(function (e) { var a = new Float64Array(N + 1); for (var y = 0; y < N; y++) a[y + 1] = a[y] + e[y]; return a; });
    var bruit = []; for (y = 0; y < N; y++) bruit.push(.9 + r() * .2);
    var out = document.createElement("canvas"); out.width = out.height = N; var ox = out.getContext("2d"), im = ox.createImageData(N, N), p = im.data;
    for (var col = 0; col < N; col++) { var dist = N - 1 - col, rad = Math.round(dist * .07), fond = 1 - .35 * dist / N;
      for (y = 0; y < N; y++) { var a0 = Math.max(0, y - rad), a1 = Math.min(N, y + rad + 1), n = a1 - a0, q = (y * N + col) * 4, b = 1 + (bruit[y] - 1) * Math.min(1, dist / 120);
        for (k = 0; k < 3; k++) p[q + k] = (S[k][a1] - S[k][a0]) / n * b * fond; p[q + 3] = 255; } }
    ox.putImageData(im, 0, 0);
    return (FILE[ctx.id] = out.toDataURL("image/jpeg", .9));
  }
  // le bas de page, posé depuis le bord du bas (sa hauteur dépend du nombre de lignes) ; rend aussi où il commence
  function basDePage(ctx, x, c) {
    var L = ctx.credits.slice(0, -1), O = orig(ctx), lig = [];
    if (O && O.credit) { var cr = "Image : " + O.credit; while (cr.length > 118) { var cut = cr.lastIndexOf(" ", 118); lig.push(cr.slice(0, cut)); cr = "   " + cr.slice(cut + 1); } lig.push(cr); }
    lig.push(ctx.credits[ctx.credits.length - 1]);
    var h = 30 + L.length * 17 + 8 + lig.length * 15, y = 975 - h, o = marque(x, y + 12, c);
    L.forEach(function (l, i) { o += txt(x, y + 36 + i * 17, l, { z: 11.5, c: c, op: .78 }); });
    lig.forEach(function (l, i) { o += txt(x, y + 36 + L.length * 17 + 6 + i * 15, l, { z: 10, c: c, op: .6, f: MONO, ls: .2 }); });
    return { svg: o, haut: y }; }
  // INFRA● en petit (le recto l'a en grand en bas à droite ; le dos l'a en petit, en bas à gauche, comme un dos de disque)
  function marque(x, y, c) { return txt(x, y, "INFRA", { z: 15, w: 800, c: c, ls: -.2 }) + '<circle cx="' + (x + 50) + '" cy="' + (y - 5) + '" r="4.6" fill="#e0353b"/>'; }
  // la liste des titres : fine, alignée, un filet sous chaque ligne
  function liste(ctx, x, y, w, pas, c, acc) {
    var o = "";
    ctx.T.forEach(function (t, k) { var yy = y + k * pas, s = sample(ctx, t);
      o += txt(x, yy, String(k + 1).padStart(2, "0"), { f: MONO, z: 10, c: acc || c, op: .9, ls: .5 }) +
        txt(x + 30, yy, t.t, { z: 15, w: 400, c: c, ls: .2 }) +
        txt(x + w, yy, t.d, { f: MONO, z: 10, c: c, a: "end", op: .7 }) +
        (s ? txt(x + 30, yy + 14, s, { z: 9.5, c: c, op: .55, ls: .2 }) : "") +
        '<line x1="' + x + '" y1="' + (yy + (s ? 22 : 9)) + '" x2="' + (x + w) + '" y2="' + (yy + (s ? 22 : 9)) + '" stroke="' + c + '" stroke-opacity=".18" stroke-width=".6"/>'; });
    return o;
  }
  function svg(c, corps) { return '<svg xmlns="' + NS + '" viewBox="0 0 1000 1000" width="100%" height="100%" style="display:block;color:' + c + ';background:#000">' + corps + "</svg>"; }

  var DOS = {};

  /* MAMI WATA — l'esprit des eaux. Vénus continue depuis le recto ; l'eau passe dessus en filets fins. */
  DOS["mami-wata"] = function (ctx) {
    var c = "#f6ead0", acc = (ctx.R && ctx.R.accent) || "#ffc860", o = "<defs>" +
      '<linearGradient id="mwv" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#140c03" stop-opacity=".78"/><stop offset=".55" stop-color="#140c03" stop-opacity=".45"/><stop offset="1" stop-color="#140c03" stop-opacity="0"/></linearGradient>' +
      '<linearGradient id="mwb" x1="0" y1="0" x2="0" y2="1"><stop offset=".72" stop-color="#140c03" stop-opacity="0"/><stop offset="1" stop-color="#140c03" stop-opacity=".75"/></linearGradient></defs>';
    o += fond(ctx, '<rect width="1000" height="1000" fill="url(#mwv)"/><rect width="1000" height="1000" fill="url(#mwb)"/>');
    // l'eau : des filets qui ondulent et se répètent
    for (var y = 120; y < 1000; y += 22) { var d = "M -10 " + y; for (var x = -10; x <= 1010; x += 12) d += " L " + x + " " + (y + 5 * Math.sin(x / 70 + y * .09)).toFixed(1);
      o += '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-opacity="' + (.05 + .05 * Math.sin(y / 90)).toFixed(3) + '" stroke-width=".7"/>'; }
    o += txt(70, 110, ctx.nom, { z: 30, w: 300, c: c, ls: 1 }) + txt(70, 136, (ctx.R && ctx.R.sous_titre) || "L'esprit des eaux, en Afrique de l'Ouest et du Centre.", { z: 12, c: c, op: .7 });
    o += liste(ctx, 70, 230, 470, 58, c, acc);
    var bp = basDePage(ctx, 70, c); o += bp.svg;
    return svg(c, o);
  };

  /* VOYAGER — le disque d'or. La photo continue en miroir ; les rayons du disque partent vers le bord, comme sur la carte gravée :
     chaque rayon est un titre, sa durée en secondes écrite en binaire, en petits traits. */
  DOS["voyager"] = function (ctx) {
    var c = "#efe3bd", o = "<defs>" +
      '<linearGradient id="vov" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#050506" stop-opacity=".7"/><stop offset=".6" stop-color="#050506" stop-opacity=".25"/><stop offset="1" stop-color="#050506" stop-opacity="0"/></linearGradient></defs>';
    o += fond(ctx, '<rect width="1000" height="1000" fill="url(#vov)"/>');
    var cx = 640, cy = 470, n = ctx.T.length, secs = function (d) { var m = /(\d+):(\d{2})/.exec(d || ""); return m ? +m[1] * 60 + +m[2] : 0; };
    o += '<line x1="' + cx + '" y1="' + cy + '" x2="1000" y2="' + cy + '" stroke="' + c + '" stroke-opacity=".55" stroke-width=".7"/>';
    ctx.T.forEach(function (t, k) { var a = (128 + k * (104 / Math.max(n - 1, 1))) * Math.PI / 180, L = 330, s = secs(t.d), b = s.toString(2), deg = a * 180 / Math.PI;
      var ex = cx + L * Math.cos(a), ey = cy + L * Math.sin(a);
      o += '<line x1="' + cx + '" y1="' + cy + '" x2="' + ex.toFixed(1) + '" y2="' + ey.toFixed(1) + '" stroke="' + c + '" stroke-opacity=".55" stroke-width=".7"/>';
      b.split("").forEach(function (ch, i) { var p = .3 + i * .055, px = cx + L * p * Math.cos(a), py = cy + L * p * Math.sin(a);
        o += ch === "1" ? '<line x1="' + px + '" y1="' + (py - 5) + '" x2="' + px + '" y2="' + (py + 5) + '" stroke="' + c + '" stroke-width=".9" transform="rotate(' + deg + " " + px + " " + py + ')"/>'
          : '<line x1="' + (px - 2.5) + '" y1="' + py + '" x2="' + (px + 2.5) + '" y2="' + py + '" stroke="' + c + '" stroke-width=".9" transform="rotate(' + deg + " " + px + " " + py + ')"/>'; });
      o += txt(ex - 10, ey + 4, t.t, { z: 14, w: 400, c: c, a: "end", ls: .4 }) + txt(ex - 10, ey + 18, String(k + 1).padStart(2, "0") + "  " + t.d, { f: MONO, z: 9.5, c: c, a: "end", op: .6 }); });
    o += '<circle cx="' + cx + '" cy="' + cy + '" r="2.4" fill="' + c + '"/>';
    o += txt(70, 110, ctx.nom, { z: 30, w: 300, c: c, ls: 6 }) + txt(70, 136, (ctx.R && ctx.R.sous_titre) || "Les deux sondes parties en 1977, les objets humains les plus lointains.", { z: 12, c: c, op: .7 });
    var bp = basDePage(ctx, 70, c); o += bp.svg + txt(70, bp.haut - 22, "Comme sur le disque d'or : un rayon par titre, sa durée en secondes, écrite en binaire.", { z: 10.5, c: c, op: .55 });
    return svg(c, o);
  };

  /* He 4.0026 — l'hélium. Le noir continue depuis le recto, la lueur du tube déborde du bord ; l'atome en filets fins, très grand,
     coupé par le bord ; les vraies raies de l'hélium en un fil de couleur. */
  DOS["he-4-0026"] = function (ctx) {
    var c = "#f3e6da", acc = (ctx.R && ctx.R.accent) || "#ff9a55", o = "<defs>" +
      '<radialGradient id="heg" cx="1" cy=".5" r=".55"><stop offset="0" stop-color="#ff5a1e" stop-opacity=".38"/><stop offset=".35" stop-color="#c22a10" stop-opacity=".12"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient></defs>';
    o += '<rect width="1000" height="1000" fill="#000"/><rect width="1000" height="1000" fill="url(#heg)"/>';
    // l'atome, coupé par le bord droit : trois orbites
    var cx = 1000, cy = 500;
    for (var i = 0; i < 3; i++) o += '<ellipse cx="' + cx + '" cy="' + cy + '" rx="420" ry="150" fill="none" stroke="' + c + '" stroke-opacity=".16" stroke-width=".7" transform="rotate(' + (i * 60 - 60) + " " + cx + " " + cy + ')"/>';
    o += txt(70, 104, "2", { f: MONO, z: 11, c: acc }) + txt(70, 140, ctx.nom, { z: 30, w: 300, c: c, ls: 1 }) + txt(70, 162, (ctx.R && ctx.R.sous_titre) || "L'hélium, matière primordiale. Gaz noble.", { z: 12, c: c, op: .7 });
    o += liste(ctx, 70, 240, 430, 44, c, acc);
    // les raies : un fil de couleur, à leur place en nanomètres
    var raies = [[388.9, "#7a3cff"], [447.1, "#4a3dff"], [471.3, "#1e7bff"], [492.2, "#00b7c8"], [501.6, "#19d66b"], [587.6, "#ffd21a"], [667.8, "#ff2a1a"], [706.5, "#c8001a"]];
    var x0 = 70, x1 = 500, nm = function (v) { return x0 + (v - 380) / (720 - 380) * (x1 - x0); };
    o += '<line x1="' + x0 + '" y1="810" x2="' + x1 + '" y2="810" stroke="' + c + '" stroke-opacity=".2" stroke-width=".6"/>';
    raies.forEach(function (r) { o += '<rect x="' + (nm(r[0]) - .9) + '" y="798" width="1.8" height="24" fill="' + r[1] + '"/>'; });
    o += txt(x1, 838, "les raies de l'hélium, 380 à 720 nm", { f: MONO, z: 9, c: c, a: "end", op: .5 });
    var bp = basDePage(ctx, 70, c); o += bp.svg;
    return svg(c, o);
  };


  /* ---------- Le dos de tous les autres albums : même mise en page, un motif propre à chacun ---------- */
  function hasard(id) { var h = 2166136261; for (var i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 16777619);
    return function () { h += 0x6D2B79F5; var t = h; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function ligne(x1, y1, x2, y2, c, op, w) { return '<line x1="' + x1.toFixed(1) + '" y1="' + y1.toFixed(1) + '" x2="' + x2.toFixed(1) + '" y2="' + y2.toFixed(1) + '" stroke="' + c + '" stroke-opacity="' + (op || .3) + '" stroke-width="' + (w || .7) + '"/>'; }
  function rond(x, y, r, c, op, w, plein) { return '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + r.toFixed(1) + '" ' + (plein ? 'fill="' + c + '" fill-opacity="' + (op || .3) + '"' : 'fill="none" stroke="' + c + '" stroke-opacity="' + (op || .3) + '" stroke-width="' + (w || .7) + '"') + "/>"; }
  // les motifs : tous tracés en filets fins, surtout dans la moitié droite (côté recto), souvent coupés par le bord
  var MOTIF = {
    // l'atome au bord : orbites et électrons ; n = nombre d'électrons
    atome: function (c, a, r, n) { var o = ""; for (var i = 0; i < 3; i++) o += '<ellipse cx="1000" cy="500" rx="400" ry="140" fill="none" stroke="' + c + '" stroke-opacity=".16" stroke-width=".7" transform="rotate(' + (i * 60 - 60) + ' 1000 500)"/>';
      for (i = 0; i < n; i++) { var t = r() * 6.28, q = (i * 60 - 60) * Math.PI / 180, x = 400 * Math.cos(t), y = 140 * Math.sin(t); o += rond(1000 + x * Math.cos(q) - y * Math.sin(q), 500 + x * Math.sin(q) + y * Math.cos(q), 3.5, a, .9, 0, true); } return o; },
    // une orbite de comète, très allongée, et sa queue
    comete: function (c, a) { return '<ellipse cx="900" cy="520" rx="560" ry="120" fill="none" stroke="' + c + '" stroke-opacity=".2" stroke-width=".7" transform="rotate(-18 900 520)"/>' + rond(380, 690, 4, a, .95, 0, true) +
      [0, 1, 2, 3, 4].map(function (i) { return ligne(384, 690, 520 + i * 12, 640 - i * 22, c, .25 - i * .04, .6); }).join("") + rond(900, 520, 9, a, .5, 0, true); },
    // les rayonnages d'une bibliothèque : des dos de livres en filets
    rayonnages: function (c, a, r) { var o = ""; for (var y = 150; y < 980; y += 120) { o += ligne(580, y, 1000, y, c, .22); for (var x = 590; x < 1000;) { var w = 4 + r() * 10, h = 60 + r() * 50; o += '<rect x="' + x.toFixed(1) + '" y="' + (y - h).toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '" fill="none" stroke="' + c + '" stroke-opacity=".14" stroke-width=".6"/>'; x += w + 2 + r() * 3; } } return o; },
    // des coins de cunéiforme, en rangées
    cuneiforme: function (c, a, r) { var o = ""; for (var y = 180; y < 940; y += 46) for (var x = 600 + (y % 92 ? 18 : 0); x < 990; x += 34 + r() * 30) { var s = 8 + r() * 8, an = [0, 90, 45, -45][Math.floor(r() * 4)];
      o += '<path d="M ' + x + " " + (y - s / 2) + " L " + (x + s) + " " + y + " L " + x + " " + (y + s / 2) + ' Z" fill="' + c + '" fill-opacity=".16" transform="rotate(' + an + " " + x + " " + y + ')"/>'; } return o; },
    // une trame d'imprimerie : des points qui grossissent
    trame: function (c) { var o = ""; for (var y = 120; y < 1000; y += 20) for (var x = 560 + (y % 40 ? 10 : 0); x < 1000; x += 20) { var r0 = 1 + 4.5 * Math.pow((x - 560) / 440, 1.4) * (.6 + .4 * Math.sin(y / 70)); o += rond(x, y, Math.max(.6, r0), c, .16, 0, true); } return o; },
    // des rayons qui montent : une renaissance, un soleil qui se lève
    lever: function (c) { var o = ""; for (var i = 0; i < 25; i++) { var t = Math.PI + i * Math.PI / 24; o += ligne(1000, 1000, 1000 + 900 * Math.cos(t), 1000 + 900 * Math.sin(t), c, i % 3 ? .08 : .18); }
      for (i = 1; i < 6; i++) o += rond(1000, 1000, i * 90, c, .12); return o; },
    // l'horizon calme de la mer
    horizon: function (c, a) { var o = ""; for (var i = 0; i < 26; i++) { var y = 560 + Math.pow(i, 1.5) * 4; o += ligne(560, y, 1000, y, c, .06 + i * .006); } return o + rond(820, 480, 46, a, .35); },
    // des étoiles reliées en constellation
    constellation: function (c, a, r) { var P = [], o = ""; for (var i = 0; i < 14; i++) P.push([600 + r() * 380, 160 + r() * 760]);
      P.sort(function (p, q) { return p[1] - q[1]; }); P.forEach(function (p, i) { if (i) o += ligne(P[i - 1][0], P[i - 1][1], p[0], p[1], c, .2, .6); o += rond(p[0], p[1], 1.5 + r() * 2.5, c, .8, 0, true); }); return o; },
    // des anneaux : la plus vieille lumière, l'horizon d'un trou noir, un cratère
    anneaux: function (c, a, r, n, ell) { var o = ""; for (var i = 1; i <= (n || 9); i++) o += '<ellipse cx="1000" cy="500" rx="' + (i * 52) + '" ry="' + (i * 52 * (ell || 1)) + '" fill="none" stroke="' + c + '" stroke-opacity="' + (.24 - i * .016).toFixed(3) + '" stroke-width=".7"/>'; return o; },
    // un cratère : anneaux et éjectas en rayons
    cratere: function (c, a, r) { var o = MOTIF.anneaux(c, a, r, 5); for (var i = 0; i < 70; i++) { var t = Math.PI / 2 + r() * Math.PI, l0 = 270 + r() * 30, l1 = l0 + 40 + r() * 260; o += ligne(1000 + l0 * Math.cos(t), 500 + l0 * Math.sin(t), 1000 + l1 * Math.cos(t), 500 + l1 * Math.sin(t), c, .1 + r() * .1, .6); } return o; },
    // le cadran du temps
    cadran: function (c, a) { var o = rond(1000, 500, 380, c, .2); for (var i = 0; i < 60; i++) { var t = i * Math.PI / 30, l = i % 5 ? 12 : 30; o += ligne(1000 + (380 - l) * Math.cos(t), 500 + (380 - l) * Math.sin(t), 1000 + 380 * Math.cos(t), 500 + 380 * Math.sin(t), c, i % 5 ? .2 : .45); } return o + ligne(1000, 500, 690, 380, a, .6, 1); },
    // la toile cosmique : des nœuds et leurs filaments
    toile: function (c, a, r) { var P = [], o = ""; for (var i = 0; i < 46; i++) P.push([560 + r() * 440, 120 + r() * 860]);
      P.forEach(function (p) { var d = P.map(function (q, j) { return [Math.hypot(q[0] - p[0], q[1] - p[1]), j]; }).sort(function (u, v) { return u[0] - v[0]; });
        for (var k = 1; k <= 2; k++) o += ligne(p[0], p[1], P[d[k][1]][0], P[d[k][1]][1], c, .16, .6); o += rond(p[0], p[1], 1 + r() * 2.5, c, .55, 0, true); }); return o; },
    // une grille : les puces d'une tranche de silicium, les rues d'une ville, une perspective
    grille: function (c, a, r, pas) { var o = "", g = pas || 36; for (var x = 560; x <= 1000; x += g) o += ligne(x, 100, x, 1000, c, .12); for (var y = 100; y <= 1000; y += g) o += ligne(560, y, 1000, y, c, .12); return o; },
    rues: function (c, a, r) { var o = "", g = '<g transform="rotate(-24 780 560)">'; for (var x = 380; x <= 1200; x += 28 + r() * 40) g += ligne(x, 0, x, 1100, c, .14); for (var y = 0; y <= 1100; y += 24 + r() * 50) g += ligne(380, y, 1200, y, c, .14); return o + g + "</g>"; },
    perspective: function (c, a) { var o = "", fx = 780, fy = 420; for (var i = -12; i <= 12; i++) o += ligne(fx, fy, fx + i * 90, 1000, c, .16); for (var k = 1; k < 14; k++) { var y = fy + Math.pow(k / 13, 2) * 580; o += ligne(560, y, 1000, y, c, .08 + k * .008); } return o + ligne(560, fy, 1000, fy, a, .5, 1); },
    // des branches : neurones, dendrites
    branches: function (c, a, r) { var o = ""; function br(x, y, t, l, d) { if (d > 6 || l < 8) return; var x2 = x + l * Math.cos(t), y2 = y + l * Math.sin(t); o += ligne(x, y, x2, y2, c, .3 - d * .03, 1.2 - d * .13);
      br(x2, y2, t - .3 - r() * .4, l * (.62 + r() * .2), d + 1); br(x2, y2, t + .3 + r() * .4, l * (.62 + r() * .2), d + 1); }
      [[860, 560], [720, 300], [940, 860]].forEach(function (p) { o += rond(p[0], p[1], 9, c, .3, 0, true); for (var i = 0; i < 4; i++) br(p[0], p[1], r() * 6.28, 70 + r() * 40, 0); }); return o; },
    // des cellules : globules et leurs noyaux
    cellules: function (c, a, r) { var o = ""; for (var i = 0; i < 26; i++) { var x = 580 + r() * 420, y = 120 + r() * 860, s = 22 + r() * 22; o += '<ellipse cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" rx="' + s.toFixed(1) + '" ry="' + (s * .7).toFixed(1) + '" fill="none" stroke="' + c + '" stroke-opacity=".2" stroke-width=".7" transform="rotate(' + (r() * 180).toFixed(0) + " " + x.toFixed(1) + " " + y.toFixed(1) + ')"/>' + rond(x, y, s * .22, a, .35, 0, true); } return o; },
    // des fruits : cerises par deux, abricots et pêches avec leur sillon
    cerises: function (c, a, r) { var o = ""; for (var i = 0; i < 7; i++) { var x = 620 + r() * 330, y = 200 + i * 115; o += rond(x, y + 40, 20, a, .6) + rond(x + 40, y + 48, 20, a, .6) + '<path d="M ' + x + " " + (y + 20) + " Q " + (x + 10) + " " + (y - 40) + " " + (x + 30) + " " + (y - 30) + " Q " + (x + 40) + " " + (y - 10) + " " + (x + 40) + " " + (y + 28) + '" fill="none" stroke="' + c + '" stroke-opacity=".4" stroke-width=".7"/>'; } return o; },
    fruits: function (c, a, r) { var o = ""; for (var i = 0; i < 6; i++) { var x = 640 + r() * 290, y = 200 + i * 135, s = 38 + r() * 14; o += rond(x, y, s, a, .5) + '<path d="M ' + x + " " + (y - s) + " Q " + (x - s * .35) + " " + y + " " + x + " " + (y + s) + '" fill="none" stroke="' + c + '" stroke-opacity=".35" stroke-width=".7"/>'; } return o; },
    // la rose des vents d'une carte marine (portulan) : on part de Marseille
    portulan: function (c, a) { var o = ""; for (var i = 0; i < 32; i++) { var t = i * Math.PI / 16; o += ligne(820, 520, 820 + 900 * Math.cos(t), 520 + 900 * Math.sin(t), c, i % 4 ? .08 : .22, i % 8 ? .6 : .9); } return o + rond(820, 520, 60, c, .3) + rond(820, 520, 4, a, .9, 0, true); },
    // un soleil levé, des rayons : la reine
    soleil: function (c, a) { var o = rond(1000, 500, 120, a, .45) + rond(1000, 500, 136, a, .2); for (var i = 0; i < 48; i++) { var t = i * Math.PI / 24; o += ligne(1000 + 160 * Math.cos(t), 500 + 160 * Math.sin(t), 1000 + (i % 2 ? 300 : 440) * Math.cos(t), 500 + (i % 2 ? 300 : 440) * Math.sin(t), c, .18); } return o; },
    // des ondes : la lumière qui passe, l'aurore
    aurore: function (c, a) { var o = ""; for (var k = 0; k < 18; k++) { var d = "M 540 " + (300 + k * 18); for (var x = 540; x <= 1010; x += 10) d += " L " + x + " " + (300 + k * 18 + 60 * Math.sin(x / 120 + k * .35) * (x - 540) / 470).toFixed(1); o += '<path d="' + d + '" fill="none" stroke="' + (k % 3 ? c : a) + '" stroke-opacity="' + (.06 + .012 * k).toFixed(3) + '" stroke-width=".7"/>'; } return o; },
    // le feu de la terre : des courbes de niveau autour d'un cratère
    volcan: function (c, a) { var o = ""; for (var i = 1; i < 12; i++) { var d = ""; for (var t = 0; t <= 6.3; t += .2) { var rr = i * 38 * (1 + .12 * Math.sin(t * 3 + i)); d += (t ? " L " : "M ") + (900 + rr * Math.cos(t)).toFixed(1) + " " + (560 + rr * .7 * Math.sin(t)).toFixed(1); } o += '<path d="' + d + ' Z" fill="none" stroke="' + (i < 3 ? a : c) + '" stroke-opacity="' + (.3 - i * .018).toFixed(3) + '" stroke-width=".7"/>'; } return o; },
    // la vitesse : des traînées horizontales
    vitesse: function (c, a, r) { var o = ""; for (var i = 0; i < 40; i++) { var y = 140 + r() * 840, x = 560 + r() * 260; o += ligne(x, y, x + 120 + r() * 320, y, i % 7 ? c : a, .1 + r() * .2, .7); } return o; }
  };
  // le motif de chaque album, choisi d'après son titre (ou la famille de son titre dans le lexique)
  // les raies de lumière des éléments (nm), pour les albums d'atomes
  var RAIES = { "h-1-008": ["les raies de l'hydrogène", [[410.2, "#7a3cff"], [434.0, "#3d4bff"], [486.1, "#00a7d8"], [656.3, "#ff2a1a"]]],
    "d-2-0141": ["les raies du deutérium", [[410.1, "#7a3cff"], [434.0, "#3d4bff"], [486.0, "#00a7d8"], [656.1, "#ff2a1a"]]] };
  function teintes(C) { // la couleur du texte et de l'accent, tirées de la pochette, toujours claires sur le voile sombre
    var h = C && /hsl\((\d+)/.exec(C.fond || ""), ha = C && /hsl\((\d+)/.exec(C.accent || ""); h = h ? +h[1] : 30; ha = ha ? +ha[1] : h;
    return { c: "hsl(" + h + " 30% 93%)", acc: "hsl(" + ha + " 85% 70%)", voile: "hsl(" + h + " 35% 5%)" }; }
  DOS["*"] = function (ctx) {
    var R = ctx.R || {}, K = teintes(ctx.C), c = K.c, ch = [MOTIF[R.motif] ? R.motif : "toile"].concat(R.reglage || []), r = hasard(ctx.id), n = ctx.T.length, v1 = R.voile != null && R.voile !== "" ? +R.voile : .8, o = "<defs>" +
      '<linearGradient id="gv" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="' + K.voile + '" stop-opacity="' + v1 + '"/><stop offset=".55" stop-color="' + K.voile + '" stop-opacity="' + (v1 * .62).toFixed(2) + '"/><stop offset="1" stop-color="' + K.voile + '" stop-opacity=".08"/></linearGradient>' +
      '<linearGradient id="gb" x1="0" y1="0" x2="0" y2="1"><stop offset=".7" stop-color="' + K.voile + '" stop-opacity="0"/><stop offset="1" stop-color="' + K.voile + '" stop-opacity=".75"/></linearGradient></defs>';
    o += fond(ctx, '<rect width="1000" height="1000" fill="url(#gv)"/><rect width="1000" height="1000" fill="url(#gb)"/>');
    o += MOTIF[ch[0]](c, R.accent || K.acc, r, ch[1], ch[2]);
    o += txt(70, 110, ctx.nom, { z: 30, w: 300, c: c, ls: 1 }) + (ctx.sens ? txt(70, 136, ctx.sens, { z: 12, c: c, op: .7 }) : "");
    var bp = basDePage(ctx, 70, c), bas = bp.haut - (RAIES[ctx.id] ? 90 : 40), pas = Math.min(58, (bas - 230) / Math.max(n, 1));
    o += liste(ctx, 70, 230, 470, pas, c, R.accent || K.acc);
    if (RAIES[ctx.id]) { var x0 = 70, x1 = 500, nm = function (v) { return x0 + (v - 380) / (720 - 380) * (x1 - x0); };
      var yr = bp.haut - 60; o += ligne(x0, yr + 12, x1, yr + 12, c, .2, .6); RAIES[ctx.id][1].forEach(function (q) { o += '<rect x="' + (nm(q[0]) - .9) + '" y="' + yr + '" width="1.8" height="24" fill="' + q[1] + '"/>'; });
      o += txt(x1, yr + 40, RAIES[ctx.id][0] + ", 380 à 720 nm", { f: MONO, z: 9, c: c, a: "end", op: .5 }); }
    o += bp.svg;
    return svg(c, o);
  };
  var SPECIAUX = { "helium": "he-4-0026", "vagues": "mami-wata", "disque-or": "voyager" };
  window.INFRA_DOS = DOS;
  window.INFRA_DOS_DESSINER = function (ctx) { var R = ctx.R || {};
    if (R.sous_titre) ctx.sens = R.sous_titre;
    return (SPECIAUX[R.motif] ? DOS[SPECIAUX[R.motif]] : DOS["*"])(ctx); };
  window.INFRA_DOS_MOTIFS = ["helium", "vagues", "disque-or"].concat(Object.keys(MOTIF));
})();
