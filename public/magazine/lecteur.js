"use strict";
/* Un vrai lecteur de CD. Le disque tourne à la vraie vitesse : le laser lit 1,25 m de piste par seconde, du centre vers le bord.
   Près du centre, 8 tours par seconde ; vers le bord, 3 et demi. Le flou est celui de l'œil : on relit les mots quand il s'arrête. */
const LECTEURS = [], DOUX = !matchMedia("(prefers-reduced-motion:reduce)").matches;
const tours = s => { const r0 = .025, r = Math.sqrt(r0 * r0 + 1.6e-6 * 1.25 * s / Math.PI); return 1.25 / (2 * Math.PI * r); };
const enDonnees = async u => { const b = await (await fetch(u)).blob(); return new Promise(o => { const f = new FileReader(); f.onload = () => o(f.result); f.readAsDataURL(b); }); };
const charge = s => new Promise((o, n) => { const i = new Image(); i.onload = () => o(i); i.onerror = n; i.src = s; });
let signe = null;
const LECT = (lum, dit) => `<div class="lect"><img class="ch" src="lecteur.webp" alt="" draggable="false"><button class="cd" data-cd aria-label="${dit}"><img class="axe" src="axe.webp" alt="" draggable="false"><span class="pieces"><img src="crans.webp" alt="" draggable="false"><i></i><i></i><i></i></span><img class="file" src="file.webp" alt="" draggable="false"><span class="to"><canvas></canvas><canvas></canvas></span><img class="lum" src="${lum}" alt="" draggable="false">${lum == "cd-lumiere.webp" ? '<img class="grav" src="gravure.webp" alt="" draggable="false">' : ""}</button><i class="voyant"></i><span class="heure" aria-hidden="true"></span></div>`;
// dessin : un svg de 1000 unités ; trou : où commence l'encre, en fraction du rayon
async function graver(hote, dessin, trou) {
  const T = 1200, [net, flou] = hote.querySelectorAll("canvas"), l = { hote, net, flou, to: hote.querySelector(".to"), grav: hote.querySelector(".grav"), pieces: hote.querySelector(".pieces"), file: hote.querySelector(".file") }; net.width = net.height = flou.width = flou.height = T;
  signe ||= enDonnees("../assets/fonts/bricolage-grotesque-latin.woff2").catch(() => "");
  const liens = [...new Set([...dessin.matchAll(/(?:xlink:)?href="([^"#][^"]*)"/g)].map(m => m[1]))].filter(u => !u.startsWith("data:"));
  for (const u of liens) dessin = dessin.split(`"${u}"`).join(`"${await enDonnees(u.replace(/&amp;/g, "&"))}"`);
  dessin = dessin.replace(/<svg[^>]*>/, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" width="${T}" height="${T}" font-family="Helvetica Neue,Arial,sans-serif"><style>@font-face{font-family:'Bricolage Grotesque';font-weight:200 800;src:url(${await signe})}</style>`);
  const adr = URL.createObjectURL(new Blob([dessin], { type: "image/svg+xml" })), im = await charge(adr); await im.decode().catch(() => 0); URL.revokeObjectURL(adr);
  const c = net.getContext("2d"), m = T / 2;
  c.save(); c.beginPath(); c.arc(m, m, m * .979, 0, 2 * Math.PI); c.moveTo(m + m * trou, m); c.arc(m, m, m * trou, 0, 2 * Math.PI); c.clip("evenodd"); c.drawImage(im, 0, 0, T, T); c.restore();
  // six fois : l'image, plus elle-même tournée de moitié ; soit 64 images sur 50 degrés
  let a = net; for (let k = 0, d = 25; k < 6; k++, d /= 2) { const b = k == 5 ? flou : Object.assign(document.createElement("canvas"), { width: T, height: T }), x = b.getContext("2d"); x.drawImage(a, 0, 0); x.globalAlpha = .5; x.translate(m, m); x.rotate(d * Math.PI / 180); x.drawImage(a, -m, -m); a = b; }
  LECTEURS.push(l); hote.classList.add("grave"); return l;
}
// ce que joue le site : { slug, fichier, t, dur, joue }
function enCours() { try { const a = dd().querySelector("audio"), m = decodeURIComponent(a.currentSrc || a.src).match(/([^/]+)\/([^/]+)\.\w+$/); return m ? { slug: m[1], fichier: m[2], t: a.currentTime || 0, dur: a.duration || 0, joue: !a.paused } : null; } catch (e) { return null; } }
// Safari peut peindre le dos d'une feuille par-dessus son devant (24/12/2026) : on ne laisse visible que le côté qu'on regarde
function cotes(t) { for (const f of document.querySelectorAll(".f")) { if (f.style.visibility == "hidden" || f.children.length < 2 || !f.offsetParent) continue; const s = f.style.transform; if (f._cs != s) { f._cs = s; f._ct = t + 2600; } else if (t > f._ct) continue; const m = new DOMMatrix(getComputedStyle(f).transform), dos = m.m11 < 0 || m.m22 < 0; [...f.children].forEach((p, i) => { const v = (i == 1) == dos ? "" : "hidden"; if (p.style.visibility != v) p.style.visibility = v; }); } }
let avantT = 0, quoi = null, vuA = 0;
const minutes = s => { s = Math.max(0, Math.floor(s)); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); };
(function tourner(t) {
  const dt = Math.min(.05, (t - avantT) / 1000 || 0); avantT = t;
  if (t - vuA > 120) { vuA = t; quoi = enCours(); for (const l of LECTEURS) { const on = quoi && (!l.slug || l.slug == quoi.slug); l.hote.classList.toggle("allume", !!(on && quoi.joue)); l.ici = !!on; const h = l.hote.querySelector(".heure"), s = on && (quoi.t || quoi.joue) ? minutes(quoi.t) : ""; if (h.textContent != s) h.textContent = s; } }
  cotes(t);
  // un moteur par lecteur : il lance son disque quand c'est lui qu'on entend, puis le freine. Rien d'éclairé ne tourne.
  for (const l of LECTEURS) {
    if (!l.hote.isConnected) continue;
    const cible = l.ici && quoi && quoi.joue && DOUX ? tours((quoi.deja || 0) + quoi.t) : 0; if (!cible && !l.vit && l.pose) continue;
    l.vit = (l.vit || 0) + (cible - (l.vit || 0)) * (1 - Math.exp(-dt / (cible > (l.vit || 0) ? .55 : .75))); if (l.vit < .004 && !cible) l.vit = 0; l.pose = true;
    l.ang = ((l.ang || 0) + l.vit * 360 * dt) % 360; const f = Math.max(0, Math.min(1, (l.vit - .5) / 1.6));
    l.to.style.transform = `rotate(${l.ang}deg)`; l.flou.style.opacity = f; l.pieces.style.setProperty("--a", l.ang + "deg"); l.pieces.style.opacity = 1 - f; l.file.style.opacity = f;
    if (l.grav) { l.grav.style.transform = `rotate(${l.ang}deg)`; l.grav.style.opacity = 1 - f * .9; }
  }
  requestAnimationFrame(tourner);
})(0);
