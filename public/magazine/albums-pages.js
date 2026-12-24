"use strict";
/* Un album, une double page : sa pochette en grand, puis son histoire. Textes de RECITS. */
const DISQUES = (() => {
  const LV = window.INFRA_LIVRET, pages = ALBUMS.flatMap(a => {
    const r = RECITS[a.s] || { t: "", d: a.d, p: [] }, n = r.p.join("").length, z = Math.max(2.72, Math.min(3.5, 3.5 - (n - 800) / 900)), [d] = r.d.split(",");
    return [`<img class="pl" src="covers/${a.s}.webp" alt=""><img class="pl" src="grandes/${a.s}.webp" alt="${esc(a.t)}" data-u="${a.u}" draggable="false">`,
      `<div class="mg di"><p class="sur">${esc(a.t)}<span>${d}</span></p><h2>${r.t || "Un nouvel album"}</h2><div class="tx" style="font-size:max(14.5px,${z.toFixed(2)}cqw)">${r.p.map(p => `<p>${p}</p>`).join("")}</div><p class="act"><button class="ln" data-jouer="${a.s}">Écouter</button><button class="ln" data-u="${a.u}">Ouvrir l’album</button></p></div>`];
  });
  return { pages };
})();
