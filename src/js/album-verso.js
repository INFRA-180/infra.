// L'album comme un vrai disque (maquette « monde-outils », 20/12/2026, Claude).
// INFRA 20/12 : « dans les albums, quand tu cliques sur la cover, ça te fait un vrai album comme en physique,
// avec le verso de la cover, avec les crédits ». Clic sur la pochette de la page d'un album : le disque sort,
// on le retourne (clic, glisser, ou Recto / Verso). Au dos : les titres, les samples, les crédits.
// Données déjà sur le site : la liste des titres de la page, data/credits.json (dates, tempo), data/samples.json.
(function () {
  "use strict";
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
  var jour = function (d) { return d ? +d.slice(8, 10) + " " + MOIS[+d.slice(5, 7) - 1] + " " + d.slice(0, 4) : ""; };
  var donnees = null;
  // les chemins : ce code est dans app.js (assets/js/app.js) ; les pages d'albums sont dans music/
  var APP = (document.querySelector('script[src*="assets/js/app.js"]') || {}).src || location.href;
  var JS = APP.replace(/app\.js.*$/, ""), RACINE = JS.replace(/assets\/js\/$/, "");
  var dosPret = Promise.resolve();
  function charger() {
    if (!window.INFRA_DOS && !document.getElementById("av-dos-js")) { var sc = document.createElement("script"); sc.id = "av-dos-js"; sc.src = JS + "album-dos.js" + "?v=" + (window.INFRA_BUILD_TAG || ""); dosPret = new Promise(function (ok) { sc.onload = sc.onerror = ok; }); document.head.appendChild(sc); }
    if (!donnees) donnees = Promise.all(["data/credits.json", "data/samples.json", "data/credits-monde.json", "data/dos-pochettes.json", "data/pochettes.json"].map(function (u) { return fetch(RACINE + u).then(function (r) { return r.json(); }).catch(function () { return null; }); }));
    return donnees;
  }
  // DA (INFRA 20/12) : « trop Apple », puis « le vinyle qui sort, c'est un peu lame… plus sobre, tout en restant moderne » :
  // un fond sombre uni, la pochette droite qu'on retourne, un dos imprimé sur papier (faces A et B, crédits).
  var GRAIN = "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220'><filter id='g'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .55 0'/></filter><rect width='100%' height='100%' filter='url(%23g)'/></svg>\")";
  var CSS = ".av-voile{position:fixed;inset:0;z-index:2147483000;background:#141414;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:26px;opacity:0;transition:opacity .45s;color:#eee}" +
    ".av-voile::before{content:'';position:absolute;inset:0;background-image:" + GRAIN + ";opacity:.12;mix-blend-mode:overlay;pointer-events:none}" +
    ".av-voile.on{opacity:1}.av-scene{--s:min(70vmin,560px);position:relative;width:var(--s);height:var(--s);perspective:1800px;cursor:grab;touch-action:none;}" +
    ".av-disque{position:relative;width:100%;height:100%;transform-style:preserve-3d;transition:transform 1s cubic-bezier(.3,.7,.2,1)}" +
    ".av-voile:not(.on) .av-disque{transform:translateY(24px) scale(.96)}" +
    ".av-face{position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden;border-radius:2px;overflow:hidden;box-shadow:0 40px 80px -30px rgba(0,0,0,.8),0 2px 6px rgba(0,0,0,.4)}" +
    // le papier : grain, usure du rond du disque, bords un peu frottés
    ".av-face::after{content:'';position:absolute;inset:0;pointer-events:none;background-image:" + GRAIN + ",none;background-size:220px;mix-blend-mode:soft-light;opacity:.5;box-shadow:inset 0 0 0 1px rgba(255,255,255,.06)}" +
    ".av-face img{width:100%;height:100%;object-fit:cover;display:block}.av-recto::after{display:none}" +
    // un objet : la pochette a une épaisseur (deux tranches de carton) et la lumière glisse sur elle quand elle tourne
    ".av-recto{transform:translateZ(2px)}.av-bord{position:absolute;top:0;width:4px;height:100%;background:linear-gradient(#2a2622,#14110f 50%,#2a2622)}" +
    ".av-bord.g{left:-2px;transform:rotateY(-90deg)}.av-bord.d{right:-2px;transform:rotateY(90deg)}" +
    ".av-lum{position:absolute;inset:0;pointer-events:none;z-index:2;background:linear-gradient(105deg,rgba(255,255,255,0) 30%,rgba(255,255,255,.16) 48%,rgba(255,255,255,0) 66%) no-repeat,rgba(0,0,0,var(--ombre,0));background-size:260% 100%,100% 100%;background-position:var(--reflet,120%) 0,0 0;opacity:var(--brille,0)}" +
    // Le dos (INFRA 20/12 : « jauni, ça a pas de sens… plus propre… inspire-toi de trucs qui existent vraiment ») :
    // dos de disque technique et net, dans l'esprit Raster-Noton / Factory / ECM : blanc, noir, une grille, des filets fins, le rouge seulement pour le point.
    ".av-dos{transform:rotateY(180deg) translateZ(2px);background:var(--fond,#fafaf8);color:var(--encre,#111);--trait:var(--encre,#111)}.av-dos::after{display:none}" +
    ".av-txt{position:absolute;inset:0;padding:calc(var(--s)*.06) calc(var(--s)*.065);display:flex;flex-direction:column;font:calc(var(--s)*.0205)/1.35 'Bricolage Grotesque',system-ui,sans-serif}" +
    ".av-haut{display:flex;justify-content:space-between;align-items:baseline;font:600 calc(var(--s)*.018)/1 ui-monospace,Menlo,monospace;letter-spacing:.08em;text-transform:uppercase;color:var(--doux,#555)}" +
    ".av-haut b{font:900 calc(var(--s)*.03)/1 'Bricolage Grotesque',system-ui,sans-serif;letter-spacing:-.02em;color:var(--encre,#111);text-transform:none}" +
    ".av-dos h2{margin:calc(var(--s)*.05) 0 0;font:800 calc(var(--s)*.085)/.88 'Bricolage Grotesque',system-ui,sans-serif;letter-spacing:-.045em}" +
    ".av-sens{margin:calc(var(--s)*.016) 0 0;max-width:80%;color:var(--doux,#444)}.av-sens em{font-style:normal;font-weight:700;color:var(--accent,#111)}" +
    ".av-pistes{list-style:none;margin:calc(var(--s)*.04) 0 0;padding:0;border-top:1.5px solid var(--encre,#111);flex:none;font-size:calc(1em * var(--k,1))}" +
    ".av-pistes li{display:grid;grid-template-columns:2.4em 1fr auto;align-items:baseline;gap:0 .8em;padding:calc(var(--s)*.0085 * var(--k,1)) 0;border-bottom:1px solid var(--filet,rgba(0,0,0,.12))}" +
    ".av-pistes .n,.av-pistes .d{font:calc(var(--s)*.018 * var(--k,1))/1 ui-monospace,Menlo,monospace;color:var(--accent,#777)}.av-pistes .d{text-align:right}" +
    ".av-pistes b{font-weight:700}.av-pistes small{color:var(--doux,#777);font-size:.86em;margin-left:.6em}" +
    ".av-bas{margin-top:auto !important;display:grid;grid-template-columns:1fr;gap:calc(var(--s)*.04);align-items:end;margin-top:calc(var(--s)*.03);font-size:.92em;color:var(--doux,#333)}" +
    ".av-bas p{margin:0 0 2px}.av-bas .av-p{margin-top:6px;font:calc(var(--s)*.016)/1.3 ui-monospace,Menlo,monospace;letter-spacing:.04em;color:var(--doux,#888);opacity:.8}" +
        // le spectre de la pochette (INFRA : « pourquoi tu remets la pochette en bas, sois plus inventif ») : une raie par colonne de l'image,
    // sa couleur moyenne, sa hauteur selon la lumière, comme le spectre d'un élément (H 1.008, He 4.0026…)
    ".av-unique .av-txt{padding:0;display:block}.av-unique .av-txt svg{width:100%;height:100%}.av-txt>*{flex-shrink:0}.av-spectre{display:flex;align-items:flex-end;gap:1px;height:calc(var(--s)*.085);margin-top:calc(var(--s)*.03)}" +
    ".av-spectre i{flex:1;min-width:0;border-radius:1px;transform-origin:bottom;animation:av-raie .9s cubic-bezier(.3,.7,.2,1) both}" +
    "@keyframes av-raie{from{transform:scaleY(0)}}" +
    ".av-legende{display:flex;justify-content:space-between;margin-top:5px;font:calc(var(--s)*.014)/1 ui-monospace,Menlo,monospace;letter-spacing:.08em;text-transform:uppercase;color:var(--doux,#888);opacity:.8}" +
    ".av-pt{display:inline-block;width:.68em;height:.68em;border-radius:50%;background:#d8312f;margin-left:.08em;vertical-align:-.02em}" +
    ".av-ctl{position:relative;display:flex;gap:26px;font:17px/1 'Bricolage Grotesque',system-ui,sans-serif}.av-ctl button{all:unset;cursor:pointer;color:rgba(233,224,207,.6)}" +
    ".av-ctl button.on{color:#f3ead9;font-weight:800;text-decoration:underline;text-decoration-color:#e52c31;text-decoration-thickness:3px;text-underline-offset:6px}" +
    ".av-modif{color:rgba(233,224,207,.6)!important;font-size:14px!important;align-self:center}.av-modif.on{color:#f3ead9!important;text-decoration:underline;text-decoration-color:#e52c31;text-underline-offset:5px}" +
    ".av-atelier{position:absolute;right:28px;top:50%;transform:translateY(-50%);width:230px;display:flex;flex-direction:column;gap:14px;font:14px/1.3 'Bricolage Grotesque',system-ui,sans-serif;color:#eee;z-index:3}" +
    ".av-atelier[hidden]{display:none}.av-atelier b{font-size:17px}.av-atelier label{display:flex;flex-direction:column;gap:5px;color:rgba(238,238,238,.7)}" +
    ".av-atelier select,.av-atelier input:not([type]){all:unset;color:#fff;border-bottom:1px solid rgba(255,255,255,.35);padding:3px 0;font:15px 'Bricolage Grotesque',system-ui,sans-serif}" +
    ".av-atelier select option{color:#111}.av-atelier input[type=color]{width:34px;height:22px;border:0;padding:0;background:none;vertical-align:middle}" +
    ".av-atelier button{all:unset;cursor:pointer;text-decoration:underline;text-underline-offset:4px;color:#fff;margin-right:12px}.av-atelier p{margin:0}.av-atelier .av-msg{font-size:12px;color:rgba(238,238,238,.6);word-break:break-word}" +
    ".av-scene{transition:transform .5s cubic-bezier(.3,.7,.2,1)}@media (min-width:901px){.av-voile.av-edite .av-scene{transform:translateX(-150px)}}" +
    "@media (max-width:900px){.av-voile.av-edite .av-scene{transform:translateY(-22vh) scale(.62)}.av-atelier{position:fixed;left:0;right:0;top:auto;bottom:0;transform:none;width:auto;padding:14px 18px 18px;background:rgba(10,10,10,.92);max-height:46vh;overflow:auto}}" +
    ".av-fermer{position:absolute;top:18px;right:22px;font-size:30px;color:rgba(233,224,207,.7);cursor:pointer;background:none;border:0;z-index:2}" +
    "@media (max-width:560px){.av-scene{--s:min(90vw,600px)}" +
      ".av-txt{font-size:10.5px;padding:14px 14px 12px;overflow-y:auto}.av-dos h2{font-size:24px}.av-haut{font-size:8.5px}.av-haut b{font-size:13px}.av-pistes{overflow:visible;flex:none}.av-pistes .n,.av-pistes .d{font-size:9px}.av-spectre{height:34px}.av-legende{font-size:7.5px}.av-bas .av-p{font-size:8px}.av-sens{max-width:none}}" + +
    "@media (prefers-reduced-motion:reduce){.av-disque{transition:none}}";
  // Les couleurs du dos viennent de la pochette (INFRA : « raccord avec les pochettes, les titres ») :
  // la teinte moyenne pour le fond (foncé si la pochette est sombre, clair sinon), la couleur la plus vive pour les chiffres et la famille.
  function couleurs(img) {
    try { var c = document.createElement("canvas"); c.width = c.height = 40; var x = c.getContext("2d"); x.drawImage(img, 0, 0, 40, 40); var d = x.getImageData(0, 0, 40, 40).data;
      var r = 0, g = 0, b = 0, n = 0, vif = null, sv = -1;
      // le haut de la pochette seulement : en bas à droite, il y a le logo INFRA● (blanc et rouge) sur toutes les pochettes
      for (var i = 0; i < 40 * 28 * 4; i += 4) { var R_ = d[i], G = d[i + 1], B = d[i + 2]; r += R_; g += G; b += B; n++; var mx = Math.max(R_, G, B), mn = Math.min(R_, G, B), sat = mx ? (mx - mn) / mx : 0, l = (mx + mn) / 510;
        var score = sat * (1 - Math.abs(l - .55) * 1.6); if (score > sv) { sv = score; vif = [R_, G, B]; } }
      var hsl = function (R_, G, B) { R_ /= 255; G /= 255; B /= 255; var mx = Math.max(R_, G, B), mn = Math.min(R_, G, B), h = 0, s = 0, l = (mx + mn) / 2;
        if (mx !== mn) { var e = mx - mn; s = l > .5 ? e / (2 - mx - mn) : e / (mx + mn); h = mx === R_ ? (G - B) / e + (G < B ? 6 : 0) : mx === G ? (B - R_) / e + 2 : (R_ - G) / e + 4; h *= 60; } return [h, s, l]; };
      var cv = document.createElement("canvas"); cv.width = 96; cv.height = 24; var cx = cv.getContext("2d"); cx.drawImage(img, 0, 0, img.naturalWidth, img.naturalHeight * .7, 0, 0, 96, 24);
      var cd = cx.getImageData(0, 0, 96, 24).data, cols = [];
      for (var k = 0; k < 96; k++) { var a = [0, 0, 0]; for (var y = 0; y < 24; y++) { var o = (y * 96 + k) * 4; a[0] += cd[o]; a[1] += cd[o + 1]; a[2] += cd[o + 2]; } cols.push(a.map(function (z) { return Math.round(z / 24); })); }
      var m = hsl(r / n, g / n, b / n), v = hsl(vif[0], vif[1], vif[2]), sombre = m[2] < .55, h = Math.round(m[0]), s0 = Math.min(m[1], .5);
      var res = sombre ? { fond: "hsl(" + h + " " + Math.round(s0 * 70) + "% 9%)", encre: "hsl(" + h + " 25% 93%)", doux: "hsl(" + h + " 14% 70%)", filet: "hsla(" + h + ",30%,85%,.16)", accent: "hsl(" + Math.round(v[0]) + " " + Math.round(Math.max(v[1], .45) * 100) + "% 64%)" }
        : { fond: "hsl(" + h + " " + Math.round(s0 * 60) + "% 94%)", encre: "hsl(" + h + " 30% 9%)", doux: "hsl(" + h + " 12% 32%)", filet: "hsla(" + h + ",30%,15%,.14)", accent: "hsl(" + Math.round(v[0]) + " " + Math.round(Math.max(v[1], .45) * 100) + "% 36%)" };
      res.cols = cols; return res;
    } catch (_e) { return null; }
  }
  /* L'atelier « Modifier le dos » (INFRA 20/12 : « fais en sorte qu'on puisse les modifier facilement ») :
     on change le motif, le sous-titre, la couleur, le voile ; le dos se redessine tout de suite ; c'est gardé sur cet appareil ;
     « Copier les réglages » donne le bloc à coller dans data/dos-pochettes.json pour le garder pour de bon. */
  function atelier(v, id, FICHIER, reglages, changer, oublier, versVerso) {
    if (!window.INFRA_DOS_MOTIFS || v.querySelector(".av-modif")) return;
    var b = document.createElement("button"); b.className = "av-modif"; b.textContent = "Modifier le dos"; v.querySelector(".av-ctl").appendChild(b);
    var p = document.createElement("div"); p.className = "av-atelier"; p.hidden = true; v.appendChild(p);
    function remplir() { var R = reglages();
      p.innerHTML = '<b>Le dos</b>' +
        '<label>Motif<select data-k="motif">' + window.INFRA_DOS_MOTIFS.map(function (m) { return "<option" + (m === R.motif ? " selected" : "") + ">" + m + "</option>"; }).join("") + "</select></label>" +
        '<label>Sous-titre<input data-k="sous_titre" placeholder="celui du lexique" value="' + esc(R.sous_titre || "") + '"></label>' +
        '<label>Couleur<span><input type="color" data-k="accent" value="' + (R.accent || "#ffc860") + '"> <button data-auto>' + (R.accent ? "celle de la pochette" : "celle de la pochette (en cours)") + "</button></span></label>" +
        '<label>Voile<input type="range" min="0" max="1" step=".05" data-k="voile" value="' + (R.voile != null && R.voile !== "" ? R.voile : .8) + '"></label>' +
        '<p><button data-copier>Copier les réglages</button> <button data-oublier>Revenir au fichier</button> <button data-finir>Fermer</button></p><p class="av-msg"></p>'; }
    function lire() { var R = reglages(), o = {}; p.querySelectorAll("[data-k]").forEach(function (e) { o[e.dataset.k] = e.type === "range" ? +e.value : e.value; });
      if (!R.accent && !p.dataset.couleur) o.accent = ""; var x = Object.assign({}, R, o); delete x.credit; return x; }
    b.onclick = function (e) { e.stopPropagation(); p.hidden = !p.hidden; b.classList.toggle("on", !p.hidden); v.classList.toggle("av-edite", !p.hidden); if (!p.hidden) { remplir(); versVerso(); } };
    p.addEventListener("click", function (e) { e.stopPropagation(); });
    p.addEventListener("input", function (e) { if (e.target.dataset.k === "accent") p.dataset.couleur = "1"; changer(lire()); });
    p.addEventListener("click", function (e) { var t = e.target;
      if (t.hasAttribute("data-finir")) { p.hidden = true; b.classList.remove("on"); v.classList.remove("av-edite"); return; }
      if (t.hasAttribute("data-auto")) { delete p.dataset.couleur; var R = lire(); R.accent = ""; changer(R); remplir(); }
      if (t.hasAttribute("data-oublier")) { delete p.dataset.couleur; oublier(); remplir(); p.querySelector(".av-msg").textContent = "Revenu aux réglages du fichier."; }
      if (t.hasAttribute("data-copier")) { var rg = reglages(); delete rg.credit; var bloc = '"' + id + '": ' + JSON.stringify(rg, null, 2) + ",";
        (navigator.clipboard ? navigator.clipboard.writeText(bloc) : Promise.reject()).then(function () { p.querySelector(".av-msg").textContent = "Copié. À coller dans data/dos-pochettes.json, à la place du bloc de cet album."; },
          function () { p.querySelector(".av-msg").textContent = bloc; }); } });
  }
  function ouvrir(img) {
    if (!document.getElementById("av-css")) { var st = document.createElement("style"); st.id = "av-css"; st.textContent = CSS; document.head.appendChild(st); }
    var page = location.pathname.replace(/^\//, ""), titre = (document.querySelector(".album-header-row h1, .album-header-row h2, h1") || {}).textContent || "";
    // les titres et durées tels que la page les montre
    var T = [];
    document.querySelectorAll(".album-right .tracks *").forEach(function (e) { if (e.children.length) return; });
    var lignes = Array.prototype.filter.call(document.querySelectorAll(".album-right .tracks *"), function (e) { var t = e.innerText || ""; return /^\d{2}\s+\S/.test(t.trim()) && /\d+:\d{2}\s*$/.test(t.trim()) && t.split("\n").length <= 4 && e.children.length > 1; });
    lignes = lignes.filter(function (e) { return !lignes.some(function (o) { return o !== e && e.contains(o); }); });
    lignes.forEach(function (e) { var p = e.innerText.trim().split(/\n+/).map(function (x) { return x.trim(); }).filter(Boolean); T.push({ n: +p[0], t: p[1], d: p[p.length - 1] }); });
    var v = document.createElement("div"); v.className = "av-voile"; v.setAttribute("role", "dialog"); v.setAttribute("aria-label", "La pochette de " + titre);
    v.innerHTML = '<button class="av-fermer" aria-label="Fermer">×</button><div class="av-scene"><div class="av-disque"><div class="av-face av-recto"><img src="' + esc(img.currentSrc || img.src) + '" alt=""><i class="av-lum"></i></div><i class="av-bord g"></i><i class="av-bord d"></i>' +
      '<div class="av-face av-dos"><div class="av-txt"></div></div></div></div>' +
      '<div class="av-ctl"><button class="on" data-f="0">Recto</button><button data-f="1">Verso</button></div>';
    document.body.appendChild(v); requestAnimationFrame(function () { v.classList.add("on"); });
    var disque = v.querySelector(".av-disque"), angle = 0, face = 0;
    // la face qui se détourne s'assombrit, un reflet la traverse ; à plat, rien
    function lumiere(a, doux) { var r = a * Math.PI / 180, c = Math.cos(r), sn = Math.sin(r);
      v.querySelectorAll(".av-face").forEach(function (f, i) { var cf = i ? -c : c, l = f.querySelector(".av-lum") || f.appendChild(Object.assign(document.createElement("i"), { className: "av-lum" }));
        l.style.transition = doux ? "opacity .9s, background-position .9s" : "none";
        f.style.setProperty("--ombre", (.55 * (1 - Math.max(0, cf))).toFixed(3)); f.style.setProperty("--brille", (1 - Math.abs(cf) > .02 ? 1 : 0)); f.style.setProperty("--reflet", (50 + 70 * sn * (i ? -1 : 1)).toFixed(1) + "%"); }); }
    // « doux » : on anime nous-mêmes, pour que la lumière et l'épaisseur suivent l'angle à chaque image
    var anim = 0;
    function poser(a, doux) { cancelAnimationFrame(anim);
      if (doux && !matchMedia("(prefers-reduced-motion:reduce)").matches) { var a0 = angle, t0 = performance.now(), D = 950;
        var pas = function (t) { var p = Math.min(1, (t - t0) / D), e = 1 - Math.pow(1 - p, 3); placer(a0 + (a - a0) * e); if (p < 1) anim = requestAnimationFrame(pas); };
        anim = requestAnimationFrame(pas); } else placer(a); }
    function placer(a) { angle = a; disque.style.transition = "none"; disque.style.transform = "rotateY(" + a + "deg) rotateX(" + (3 * Math.sin(a * Math.PI / 180)).toFixed(2) + "deg)"; lumiere(a, false); face = Math.round(((a % 360) + 360) % 360 / 180) % 2;
      v.querySelectorAll(".av-ctl button").forEach(function (b) { b.classList.toggle("on", +b.dataset.f === face); }); }
    function tourner() { poser(Math.round(angle / 180) * 180 + 180, true); }
    // glisser pour faire tourner, lâcher : il retombe sur la face la plus proche
    var x0 = null, a0 = 0, bouge = false;
    v.querySelector(".av-scene").addEventListener("pointerdown", function (e) { x0 = e.clientX; a0 = angle; bouge = false; e.currentTarget.setPointerCapture(e.pointerId); });
    v.querySelector(".av-scene").addEventListener("pointermove", function (e) { if (x0 == null) return; var dx = e.clientX - x0; if (Math.abs(dx) > 4) bouge = true; if (bouge) poser(a0 + dx * .5, false); });
    v.querySelector(".av-scene").addEventListener("pointerup", function () { if (x0 == null) return; x0 = null; if (bouge) poser(Math.round(angle / 180) * 180, true); else tourner(); });
    v.querySelector(".av-ctl").addEventListener("click", function (e) { var b = e.target.closest("[data-f]"); if (b && +b.dataset.f !== face) tourner(); });
    function fermer() { v.classList.remove("on"); setTimeout(function () { v.remove(); }, 350); removeEventListener("keydown", cle); }
    function cle(e) { if (e.key === "Escape") fermer(); if (e.key === "ArrowLeft" || e.key === "ArrowRight" || e.key === " ") { e.preventDefault(); tourner(); } }
    addEventListener("keydown", cle); v.querySelector(".av-fermer").onclick = fermer;
    v.addEventListener("click", function (e) { if (e.target === v) fermer(); });
    // le dos
    charger().then(function (r) { return dosPret.then(function () { return r; }); }).then(function (r) {
      var CR = r[0], SA = r[1], slug = (page.match(/music\/(.+?)-infra\.html/) || [])[1] || "";
      var al = CR && CR.albums ? (CR.albums[slug] || CR.albums[slug.replace(/-infra$/, "")]) : null;
      var sa = SA && SA.albums ? SA.albums.find(function (a) { return a.page === page; }) : null;
      var parT = {}; if (sa) sa.tracks.forEach(function (t) { parT[t.n] = t.items; });
      var dates = al ? Object.values(al).map(function (x) { return x.s; }).concat(Object.values(al).map(function (x) { return x.e; })).filter(Boolean).sort() : [];
      var nS = sa ? sa.tracks.reduce(function (n, t) { return n + t.items.length; }, 0) : 0;
      if (!T.length && al) Object.keys(al).forEach(function (k) { T.push({ n: +k, t: al[k].t, d: "" }); });
      var moi = 'INFRA<i class="infra-pt"></i>', txt0;
      var an = dates.length ? dates[dates.length - 1].slice(0, 4) : "", src = esc(img.currentSrc || img.src);
      var sec = T.reduce(function (n, t) { var m = /(\d+):(\d{2})/.exec(t.d || ""); return n + (m ? +m[1] * 60 + +m[2] : 0); }, 0);
      // le lexique d'INFRA : la famille du titre de l'album et ce qu'il veut dire
      var LX = r[2] && r[2].lexique, nom = titre.trim(), mot = LX ? LX.mots.find(function (m) { return m[1] === "album" && m[0].toLowerCase() === nom.toLowerCase(); }) : null;
      var sens = mot ? '<p class="av-sens"><em>' + esc(mot[2].map(function (f) { return LX.familles[f] ? LX.familles[f][0] : f; }).join(" et ")) + ".</em> " + esc(mot[3] || "") + "</p>" : "";
      var C = couleurs(img), dos = v.querySelector(".av-dos"); if (C) Object.keys(C).forEach(function (k) { if (k !== "cols") dos.style.setProperty("--" + k, C[k]); });
      var spectre = C && C.cols ? '<div class="av-spectre" aria-hidden="true">' + C.cols.map(function (c, i) { var l = (Math.max(c[0], c[1], c[2]) + Math.min(c[0], c[1], c[2])) / 510;
        return '<i style="background:rgb(' + c.join(",") + ");height:" + Math.round(18 + 82 * l) + "%;animation-delay:" + (i * 6) + 'ms"></i>'; }).join("") + '</div><div class="av-legende"><span>Spectre de la pochette</span><span>' + esc(titre.trim()) + "</span></div>" : "";
      dos.style.setProperty("--k", Math.min(1, Math.sqrt(9 / Math.max(T.length, 1))).toFixed(3));
      v.querySelector(".av-txt").innerHTML = '<div class="av-haut"><b>' + moi + "</b><span>" + esc(an) + " · " + T.length + " titres" + (sec ? " · " + Math.round(sec / 60) + " min" : "") + "</span></div>" +
        "<h2>" + esc(nom) + "</h2>" + sens +
        '<ol class="av-pistes">' + T.map(function (t) { var s = (parT[t.n] || [])[0];
          return '<li><span class="n">' + String(t.n).padStart(2, "0") + "</span><span><b>" + esc(t.t) + "</b>" + (s ? "<small>sample : " + esc(s.t) + ", " + esc(s.a) + "</small>" : "") + '</span><span class="d">' + esc(t.d) + "</span></li>"; }).join("") + "</ol>" +
        '<div class="av-bas"><div><p>Production, arrangement, mixage et mastering : ' + moi + "</p>" +
        (dates.length ? "<p>Fait chez INFRA, à Marseille, du " + jour(dates[0]) + " au " + jour(dates[dates.length - 1]) + ".</p>" : "<p>Fait chez INFRA, à Marseille.</p>") +
        (nS ? "<p>" + nS + (nS > 1 ? " samples" : " sample") + ", crédités dans l'onglet Samples.</p>" : "") +
        '<p class="av-p">℗ ' + esc(an) + " INFRA · Marseille · infra-180.github.io</p></div>" +
        "</div></div>" + spectre;
      // un dos dessiné pour cet album ? (album-dos.js) : il remplace le dos commun
      var dessin = window.INFRA_DOS_DESSINER;
      if (dessin) { dos.classList.add("av-unique");
        txt0 = ["Production, arrangement, mixage et mastering : INFRA",
          dates.length ? "Fait chez INFRA, à Marseille, du " + jour(dates[0]) + " au " + jour(dates[dates.length - 1]) + "." : "Fait chez INFRA, à Marseille.",
          nS ? nS + (nS > 1 ? " samples" : " sample") + ", crédités dans l'onglet Samples." : "",
          "℗ " + an + " INFRA · Marseille · infra-180.github.io"].filter(Boolean);
        // les réglages du dos : le fichier data/dos-pochettes.json, puis ce qu'on a changé dans l'atelier (gardé sur cet appareil)
        var FICHIER = (r[3] || {})[slug] || {}, CLE = "infra-dos-atelier", local = function () { try { return JSON.parse(localStorage.getItem(CLE) || "{}"); } catch (_e) { return {}; } };
        // le crédit de l'image : une seule source, data/pochettes.json (sauf si le dos en donne un autre)
        var PO = ((r[4] || {}).albums || {})[slug] || {}, licence = String(PO.licence || "").split(/[;(]/)[0].trim();
        var creditImage = PO.titre && PO.confiance !== "non trouvé" ? [PO.titre, [PO.credit, PO.annee].filter(Boolean).join(", "), licence].filter(Boolean).join(" · ") + (PO.confiance === "probable" ? " (source probable)" : "") : "";
        var reglages = function () { var R = Object.assign({}, FICHIER, local()[slug] || {}); R.credit = R.credit_image || creditImage; return R; };
        var ctx0 = { id: slug, cover: src, img: v.querySelector(".av-recto img"), C: C, sens: mot ? (mot[3] || (LX.familles[mot[2][0]] || [])[1] || "") : "", T: T, parT: parT, nom: nom, an: an, credits: txt0 };
        var dessiner = function () { var c2 = Object.assign({}, ctx0, { R: reglages() }); v.querySelector(".av-txt").innerHTML = dessin(c2); };
        dessiner();
        atelier(v, slug, FICHIER, reglages, function (R) { var L = local(); L[slug] = R; localStorage.setItem(CLE, JSON.stringify(L)); dessiner(); },
          function () { var L = local(); delete L[slug]; localStorage.setItem(CLE, JSON.stringify(L)); dessiner(); }, function () { if (face !== 1) tourner(); });
        return; }
      // tout doit tenir sur le dos : on resserre la liste tant que ça déborde (pas sur iPhone, où le dos défile)
      var txt = v.querySelector(".av-txt"), k = +dos.style.getPropertyValue("--k") || 1;
      if (!matchMedia("(max-width:560px)").matches) for (var e = 0; e < 12 && txt.scrollHeight > txt.clientHeight + 1; e++) { k -= .05; dos.style.setProperty("--k", k.toFixed(3)); }
    });
  }
  document.addEventListener("click", function (e) {
    var img = e.target.closest && e.target.closest(".album-header-row img.cover"); if (!img) return;
    e.preventDefault(); e.stopPropagation(); ouvrir(img);
  }, true);
  // on montre qu'on peut toucher la pochette
  var st0 = document.createElement("style"); st0.textContent = ".album-header-row img.cover{cursor:pointer;transition:transform .3s cubic-bezier(.3,.7,.2,1)}.album-header-row img.cover:hover{transform:rotateY(-12deg) scale(1.02)}"; document.head.appendChild(st0);
})();
