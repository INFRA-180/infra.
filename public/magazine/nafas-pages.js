"use strict";
/* Nafas en magazine (24/12/2026) : comment INFRA sample, cinq doubles pages, gauche puis droite.
   Textes : public/sections/inspirations (« Et moi ») et tools/textes/site.js (branche maquette-textes). Disques et années : public/data/samples.json et samples-monde.json. Règles : nafas.css. */
const NAFAS = (() => {
  const E = "../sections/outils_monde/photos/epoques/", P = "../sections/inspirations/photos/", M = "/assets/music/streams/", V = M + "v20260617-aac320-itunes/";
  const TRI = `<svg viewBox="0 0 24 24" aria-hidden="true"><path class="l" d="M6 3v18l15-9z" fill="currentColor"/><path class="s" d="M5 3h5v18H5zM14 3h5v18h-5z" fill="currentColor"/></svg>`;
  const photo = (f, pos, l) => `<img class="pl" src="${f}" alt="" style="object-position:${pos}" draggable="false"><p class="cr">${l}</p>`;
  const texte = (t, h, bas = "", haut = "") => `<div class="mg naf">${haut}<h2>${t}</h2><div class="tx">${h}</div>${bas}</div>`;
  const fig = (f, pos, l, h) => `<figure class="naf-fig" style="--h:${h}cqw"><img src="${f}" alt="" style="object-position:${pos}" draggable="false"><figcaption>${l}</figcaption></figure>`;

  // le disque d'origine, puis ce qu'il est devenu : [pays, année, titre, artiste, pochette, extrait, mon morceau, album, fichier]
  const PAIRES = [
    ["Japon", 1980, "Crystal Wave", "Buster", "4nag_GD6J5I", "4nag_GD6J5I_v3_215-652", "MARJOLAINE", "D 2.0141", M + "v20260830T182907Z-1daea99a54/d-2-0141/01-marjolaine.m4a"],
    ["États-Unis", 1961, "Wild As The Wind", "Dorothy Ashby", "bq9zaOaYBo0", "bq9zaOaYBo0_v3_10-460", "FILM", "RUE DE PARIS", V + "rue-de-paris/02-film.m4a"],
    ["Libye", 1977, "Nisyan", "Ahmed Fakroun", "VOKM7-QQ75A", "VOKM7-QQ75A_v3_147-196", "Seul a la mort", "ASPASIE", V + "aspasie/06-seul-a-la-mort.m4a"],
    ["Afrique du Sud", 1973, "Setho", "Letta Mbulu", "p0suggRag4g", "p0suggRag4g_v3_2-267", "SENTIR", "MOREMI AJASORO", V + "moremi-ajasoro/03-sentir.m4a"]];
  const disque = (p, dans) => `${dans} data-cle="naf-${p[4]}" data-src="${M}samples/${p[5]}.m4a" data-t="${p[2]}" data-a="${p[3]}, ${p[1]}"`;
  const pochettes = `<div class="naf naf-poc">${PAIRES.map(p => `<button class="son" aria-label="${p[2]}, ${p[3]}, ${p[1]}" title="${p[2]}, ${p[3]}, ${p[1]}" ${disque(p, 'data-liste="naf-disques"')}><img src="../assets/samples/${p[4]}.webp" alt="" draggable="false">${TRI}</button>`).join("")}</div>`;
  const paires = `<div class="naf-pr">${PAIRES.map(p => `<p>${p[0]}, ${p[1]}</p><button class="son" ${disque(p, 'data-liste="naf-paires"')}>${TRI}<span><b>${p[2]}</b><small>${p[3]}</small></span></button><button class="son" data-liste="naf-paires" data-cle="naf-${p[4]}-infra" data-src="${p[8]}" data-t="${p[6]}" data-a="INFRA, ${p[7]}">${TRI}<span><b>${p[6]}</b><small>INFRA, ${p[7]}</small></span></button>`).join("")}</div>`;

  // combien de mesures : 32 mesures font le tour ; plus le morceau de disque est long, moins il se répète
  const LIT = { 4: "Quatre mesures, et ça repart. La boucle classique.", 8: "Huit mesures : l’accord a le temps de changer.", 16: "Seize mesures : on entend une vraie phrase, pas un bout.", 32: "Trente-deux mesures : le disque joue presque en entier. Il respire." };
  const cercle = n => { const N = 32 / n, arc = (a, b, q) => { const p = x => [200 + Math.sin(x * 2 * Math.PI) * q, 200 - Math.cos(x * 2 * Math.PI) * q].map(v => v.toFixed(2)).join(" "); return `M${p(a)}A${q} ${q} 0 ${b - a > .5 ? 1 : 0} 1 ${p(b)}`; };
    return Array.from({ length: 32 }, (_, i) => `<path d="${arc(i / 32 + .004, (i + 1) / 32 - .004, 192)}" stroke="#fff" stroke-opacity=".45" stroke-width="2"/>`).join("") + Array.from({ length: N }, (_, i) => `<path d="${arc(i / N + .008, (i + 1) / N - .008, 160)}" stroke="${i ? "#fff" : "#e52c31"}" stroke-opacity="${i ? .22 : 1}" stroke-width="36"/>`).join("") + `<text x="200" y="224" font-size="118">${n}</text><text x="200" y="260" font-size="23" class="u">mesures</text>`; };
  const mesures = { h: `<div class="mg naf naf-mes"><h2>Je laisse le sample respirer</h2><svg viewBox="0 0 400 400" fill="none" aria-hidden="true">${cercle(16)}</svg><div class="naf-ch" role="group" aria-label="Nombre de mesures">${[4, 8, 16, 32].map(n => `<button class="mot-k${n == 16 ? " la" : ""}" data-n="${n}" aria-pressed="${n == 16}">${n}</button>`).join("")}</div><p class="naf-dit" aria-live="polite">${LIT[16]}</p></div>`,
    monter(el) { const B = [...el.querySelectorAll(".naf-ch button")]; B.forEach(b => b.onclick = v => { v.stopPropagation(); const n = +b.dataset.n; B.forEach(x => { x.classList.toggle("la", x == b); x.setAttribute("aria-pressed", x == b); }); el.querySelector("svg").innerHTML = cercle(n); el.querySelector(".naf-dit").textContent = LIT[n]; }); } };

  // le mixage : la même boucle, tout au même endroit puis chaque son à sa place. Sons fabriqués par le navigateur, repris de la section Inspirations.
  const PAS = 60 / 92 / 4, TOUR = PAS * 32, ACC = [[62, 65, 69, 72], [58, 62, 65, 69]], BAS = [38, 34];
  // nom, place dans l'image, taille, puis place dans le son : coupe-bas, gauche ou droite, niveau
  const SONS = [["caisse", "Grosse caisse", 200, 330, 34, 0, 0, 1], ["basse", "Basse", 200, 262, 26, 0, 0, .8], ["piano", "Piano", 92, 172, 24, 300, -.55, .75], ["claire", "Caisse claire", 200, 130, 20, 170, 0, .9], ["synthe", "Synthé", 262, 194, 18, 500, .25, .7], ["charley", "Charleston", 306, 66, 11, 5000, .6, 1]];
  const DIT = { brouillon: "Tous les sons sont au même endroit. Les graves se marchent dessus, tout devient flou.", propre: "Chaque son a sa place : grave ou aigu, à gauche ou à droite. Ce n’est pas plus fort, mais on entend tout." };
  const table = (ctx, mode) => {
    const G = v => { const g = ctx.createGain(); g.gain.value = v; return g; }, F = (t, f) => { const b = ctx.createBiquadFilter(); b.type = t; b.frequency.value = f; return b; };
    const fin = G(.62), sale = G(mode == "brouillon" ? 1 : 0), net = G(mode == "propre" ? 1 : 0), un = G(1), bo = F("peaking", 240), et = F("lowpass", 1500), sat = ctx.createWaveShaper(), ap = G(.36), V = {};
    fin.connect(ctx.destination); net.connect(fin); un.channelCount = 1; un.channelCountMode = "explicit"; bo.Q.value = .6; bo.gain.value = 11; sat.curve = Float32Array.from({ length: 513 }, (_, i) => Math.tanh((i / 256 - 1) * 2)); [sale, un, bo, et, sat, ap, fin].reduce((a, b) => (a.connect(b), b));
    SONS.forEach(([n, , , , , f, p, g]) => { const e = V[n] = G(1); e.connect(sale); let x = e; const suite = y => { x.connect(y); x = y; }; if (f) suite(F("highpass", f)); suite(G(g)); if (p && ctx.createStereoPanner) { const q = ctx.createStereoPanner(); q.pan.value = p; suite(q); } x.connect(net); });
    const bruit = ctx.createBuffer(1, ctx.sampleRate / 4, ctx.sampleRate), d = bruit.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const coup = (n, t, f) => { const g = G(0); g.connect(V[n]);
      if (n == "caisse") { const o = ctx.createOscillator(); o.frequency.setValueAtTime(125, t); o.frequency.exponentialRampToValueAtTime(46, t + .11); g.gain.setValueAtTime(.9 * f, t); g.gain.exponentialRampToValueAtTime(.001, t + .34); o.connect(g); o.start(t); o.stop(t + .36); return; }
      const c = n == "claire", l = c ? .19 : .05, b = ctx.createBufferSource(), k = F(c ? "bandpass" : "highpass", c ? 1900 : 7200); b.buffer = bruit; k.Q.value = .6; g.gain.setValueAtTime((c ? .62 : .17) * f, t); g.gain.exponentialRampToValueAtTime(.001, t + l); b.connect(k); k.connect(g); b.start(t); b.stop(t + l + .02);
      if (c) { const o = ctx.createOscillator(), h = G(0); o.frequency.value = 190; h.gain.setValueAtTime(.3 * f, t); h.gain.exponentialRampToValueAtTime(.001, t + .1); o.connect(h); h.connect(V[n]); o.start(t); o.stop(t + .12); } };
    const note = (n, type, m, t, l, v) => { const o = ctx.createOscillator(), g = G(0); o.type = type; o.frequency.value = 440 * 2 ** ((m - 69) / 12); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + .006); g.gain.exponentialRampToValueAtTime(.001, t + l); o.connect(g); g.connect(V[n]); o.start(t); o.stop(t + l + .02); };
    return { regler: m => { sale.gain.setTargetAtTime(m == "brouillon" ? 1 : 0, ctx.currentTime, .03); net.gain.setTargetAtTime(m == "propre" ? 1 : 0, ctx.currentTime, .03); },
      tour: t0 => { for (let b = 0; b < 2; b++) { const t = t0 + b * 16 * PAS; [0, 7, 10].forEach(p => coup("caisse", t + p * PAS, .9)); [4, 12].forEach(p => coup("claire", t + p * PAS, .85)); for (let p = 0; p < 16; p += 2) coup("charley", t + p * PAS, p % 4 ? .6 : .9);
        [0, 7, 10].forEach(p => note("basse", "triangle", BAS[b], t + p * PAS, .42, .5)); [0, 3, 6, 8, 11, 14].forEach(p => ACC[b].forEach(m => note("piano", "triangle", m, t + p * PAS, .34, .12))); (b ? [[2, 81], [6, 77], [10, 76]] : [[2, 84], [8, 81], [12, 79]]).forEach(([p, m]) => note("synthe", "sine", m, t + p * PAS, .75, .16)); } } };
  };
  const mixer = { h: `<div class="mg naf naf-mix flou"><h2>Mixer, c’est donner une place à chaque son</h2><svg viewBox="0 0 400 400" aria-hidden="true"><text x="4" y="16" class="ax">aigu</text><text x="4" y="394" class="ax">grave</text>${SONS.map(([n, nom, x, y, r]) => `<circle data-s="${n}"/><text x="${x + (n == "piano" ? 0 : r + 9)}" y="${n == "piano" ? y + r + 24 : y + 7}"${n == "piano" ? ' text-anchor="middle"' : ""}>${nom}</text>`).join("")}</svg><div class="naf-ch" role="group" aria-label="Le mixage"><button class="mot-k la" data-m="brouillon" aria-pressed="true">Brouillon</button><button class="mot-k" data-m="propre" aria-pressed="false">Propre</button><button class="mot-k naf-ec">${TRI}<span>Écouter</span></button></div><p class="naf-dit" aria-live="polite">${DIT.brouillon}</p></div>`,
    monter(el) {
      const q = s => el.querySelector(s), B = [...el.querySelectorAll("[data-m]")], ec = q(".naf-ec"); let mode = "brouillon", A = null;
      const dessin = () => { q(".naf-mix").classList.toggle("flou", mode == "brouillon"); SONS.forEach(([n, , x, y, r], i) => { const c = q(`[data-s="${n}"]`).style, [a, b, t] = mode == "propre" ? [x, y, r] : [200 + Math.cos(i * 1.05) * 26, 206 + Math.sin(i * 1.05) * 26, 78]; c.cx = a + "px"; c.cy = b + "px"; c.r = t + "px"; }); B.forEach(b => { const o = b.dataset.m == mode; b.classList.toggle("la", o); b.setAttribute("aria-pressed", o); }); q(".naf-dit").textContent = DIT[mode]; };
      const bouton = o => { ec.classList.toggle("joue", o); ec.lastChild.textContent = o ? "Arrêter" : "Écouter"; };
      const musique = () => { try { const l = lecture(); return !!l && l.joue; } catch (_e) { return false; } };
      const stop = () => { if (!A) return; clearInterval(A.f); A.ctx.close(); A = null; bouton(false); }; el._nafStop = stop;
      const play = async () => { if (musique()) await basculerSon(); if (A || !ec.isConnected) return; const ctx = new (window.AudioContext || window.webkitAudioContext)(); ctx.resume(); A = Object.assign(table(ctx, mode), { ctx, t: ctx.currentTime + .08, n: 0 });
        // on s'arrête dès que la page est tournée, cachée, ou qu'un morceau part
        const semer = () => { if (document.hidden || !ec.isConnected || el.inert || (++A.n > 12 && musique())) return stop(); while (A.t < ctx.currentTime + .4) { A.tour(A.t); A.t += TOUR; } }; A.f = setInterval(semer, 90); semer(); if (A) bouton(true); };
      B.forEach(b => b.onclick = v => { v.stopPropagation(); mode = b.dataset.m; dessin(); if (A) A.regler(mode); });
      ec.onclick = v => { v.stopPropagation(); A ? stop() : play(); }; dessin();
    }, demonter(el) { if (el._nafStop) el._nafStop(); } };

  const pages = [
    // 1. Une machine | Depuis 2020
    photo(E + "belle-2010-ableton-push2.webp", "50% 60%", "Les pads lumineux d’un contrôleur. Wes Hicks"),
    texte("Depuis 2020", `<p class="gr">Au départ, je voulais tout produire de zéro.</p><p>J’ai commencé avec Ableton et un clavier Arturia : ma batterie, mes accords, mes mélodies. Je ne savais pas comment on samplait.</p><p>Je sample depuis trois ou quatre ans. Au début, je croyais qu’il fallait tout découper.</p>`, `<p class="naf-fin">Ma manière à moi, c’est de laisser le sample respirer.</p>`),

    // 2. Où je trouve mes samples | Une main sur le vinyle
    `<div class="mg naf naf-coin"><div class="naf-ht"><h2>Où je trouve mes samples</h2><img src="${P}piccioni.webp" alt="Piero Piccioni" draggable="false"></div><p class="naf-lg">Piero Piccioni, sans date. Archives familiales, domaine public</p><div class="tx"><p>Au début, dans les musiques de film italiennes : Piero Piccioni, Stelvio Cipriani. C’est pour ça qu’ils sont si gros dans ma bibliothèque.</p><p>Beaucoup d’autres viennent d’une chaîne YouTube, celle d’André Navarro. C’est un collectionneur de disques installé au Portugal. Il a aussi son émission sur la radio NTS : psyché, jazz, funk.</p></div></div>`,
    photo(E + "belle-1990-technics-main.webp", "42% 50%", "Une main sur le vinyle. Daniel Robert Dinu"),

    // 3. Quatre disques | Écoute d'abord le disque
    pochettes,
    texte("Derrière chaque morceau, il\u00a0y\u00a0a un\u00a0disque", `<p>Écoute d’abord le disque. Puis ce qu’il est devenu. Sampler, c’est prendre un passage d’un disque et en faire la matière d’un nouveau morceau.</p>`, paires),

    // 4. Combien de mesures | Quatre gestes
    mesures,
    `<div class="mg naf naf-pas"><ol>${[["Je le laisse tourner.", "4, 8, 16, même 32 mesures s’il le faut."], ["Je le filtre.", "J’enlève des graves ou des aigus, pour faire de la place."], ["Je le mixe et je le masterise.", "La propreté, comme Dr. Dre."], ["Je pose une voix dessus.", "Et parfois, je le découpe."]].map(([a, b]) => `<li><b>${a}</b>${b}</li>`).join("")}</ol></div>`,

    // 5. Le mixage | La propreté
    mixer,
    texte("La propreté", `<p>Le mastering, c’est la dernière étape avant la sortie : on règle le son du morceau entier. Je passe presque toujours par les mêmes outils, dans le même ordre.</p>`, `<dl class="naf-nb">${[["272", "morceaux finis avec le même égaliseur. La propreté, toujours."], ["235", `de mes ${NOMBRES.morceaux} morceaux portent une voix prise ailleurs. Surtout du rap.`], ["1 sur 3", "ou presque : mes samples qui viennent du groove : soul, funk, disco, jazz-funk."]].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join("")}</dl>`, fig(P + "dre-console-ssl-2025.webp", "50% 40%", "La console SSL 96 voies du studio Aftermath, celui de Dr. Dre, 2025", 32))
  ];
  // espace insécable devant les deux-points
  const net = h => h.replace(/ ([:?!])(?= )/g, "\u00a0$1");
  return { pages: pages.map(p => typeof p == "string" ? net(p) : { ...p, h: net(p.h) }) };
})();
