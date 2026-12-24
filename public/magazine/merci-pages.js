"use strict";
/* Merci en magazine (INFRA, 24/12/2026) : « si tout pouvait être sous forme de magazine pochette, t'aurais juste à faire flèche de droite, flèche de gauche, et Échap pour quitter ».
   Des doubles pages : gauche, droite, gauche, droite… Textes et photos de public/sections/merci. */
const MERCI = (() => {
  const D = "../sections/merci/", ph = n => `${D}photos/${n}.webp`;
  const SONS = { "dont-cry": ["Don’t Cry", "J Dilla, Donuts, 2006"], time: ["Time: The Donut of the Heart", "J Dilla, Donuts, 2006"], runnin: ["Runnin’", "The Pharcyde, 1995"], "fall-in-love": ["Fall in Love", "Slum Village, 2000"], emc2: ["E=MC2", "J Dilla et Common, 2006"], aruarian: ["Aruarian Dance", "Nujabes, Departure, 2004"], feather: ["Feather", "Nujabes, Modal Soul, 2005"], reflection: ["Reflection Eternal", "Nujabes, Modal Soul, 2005"], luvsic3: ["Luv(sic) Part 3", "Nujabes et Shing02, 2005"], battlecry: ["Battlecry", "Nujabes et Shing02, 2004"], sneak: ["Sneak Chamber", "Force of Nature, 2004"], sincerely: ["Sincerely", "Tsutchie, 2004"], 624: ["624 Part 2", "Fat Jon, 2004"], "just-forget": ["Just Forget", "Force of Nature, 2004"], fly: ["Fly", "Tsutchie et Riki Azuma, 2004"], ole: ["Ole", "Fat Jon, 2004"], shiki: ["Shiki no Uta", "Nujabes et MINMI, 2004"], purpose: ["Your Purpose", "Fat Jon, 2006"] };
  const SEL = ["dont-cry", "time", "runnin", "fall-in-love", "emc2", "aruarian", "feather", "reflection", "luvsic3", "battlecry", "sneak", "sincerely", "624", "just-forget", "fly", "ole", "shiki"];
  const TRI = `<svg viewBox="0 0 24 24" aria-hidden="true"><path class="l" d="M6 3v18l15-9z" fill="currentColor"/><path class="s" d="M5 3h5v18H5zM14 3h5v18h-5z" fill="currentColor"/></svg>`;
  const son = k => `<button class="son" data-son="${k}">${TRI}<span><b>${SONS[k][0]}</b><small>${SONS[k][1]}</small></span></button>`;
  const infra = (f, t, d) => `<button class="son" data-titre="${f}">${TRI}<span><b>${t}</b><small>${d}</small></span></button>`;
  const photo = (n, pos, cr) => `<img class="pl" src="${ph(n)}" alt="" style="object-position:${pos}" draggable="false"><p class="cr">${cr}</p>`;
  const haute = (n, cr, reste) => `<div class="mg"><figure><img src="${ph(n)}" alt="" draggable="false"><figcaption>${cr}</figcaption></figure>${reste}</div>`;
  const texte = (t, h, pied = "") => `<div class="mg"><h2>${t}</h2><div class="tx">${h}</div>${pied ? `<div class="sn">${pied}</div>` : ""}</div>`;
  const P = [
    texte("7 février 1974", `<p class="gr">Étant jeune, j’écoutais beaucoup J Dilla, Nujabes et la musique de Samurai Champloo.</p><p>Le même jour naissent James Yancey à Detroit et Jun Seba à Tokyo. Ils deviendront J Dilla et Nujabes. Ils ne se seraient jamais rencontrés. Mais tous les deux ont pris de vieux disques et en ont fait une musique que des milliers de jeunes producteurs suivent encore.</p>`),
    photo("dilla-1", "50% 22%", "J Dilla. B+ (Brian Cross)"),
    texte("J Dilla", `<p class="gr">Il a déplacé le temps.</p><p>Detroit, 1974 – Los Angeles, 2006. Sa mère chante du lyrique, son père joue de la basse. Dans un sous-sol du quartier, Amp Fiddler lui apprend à sampler sur sa MPC, puis le présente à Q-Tip.</p><p>Avec Slum Village, puis pour The Pharcyde, Common ou D’Angelo, sa façon de poser la batterie change le hip-hop et la soul.</p>`),
    photo("dilla-3", "50% 40%", "Chez un disquaire. B+ (Brian Cross)"),
    `<img class="pl" src="${ph("pochette-donuts")}" alt="J Dilla, Donuts, 2006" draggable="false">`,
    texte("Donuts", `<p>Malade, il continue à créer. Le disque sort le jour de ses 32 ans, le 7 février 2006. Il meurt trois jours plus tard.</p>`, son("dont-cry") + son("time") + son("runnin")),
    haute("dilla-5", "Son Minimoog Voyager et sa MPC3000. Smithsonian, NMAAHC, CC0", `<div class="tx"><p>Ses machines sont aujourd’hui conservées par le Smithsonian, à Washington.</p></div>`),
    texte("Sa batterie", `<p class="gr">Ce n’est pas une erreur : le même décalage revient à chaque tour.</p><p>Il tape la batterie à la main sur sa MPC3000, souvent sans la correction qui remet chaque coup pile en place. Certains sons restent droits, d’autres arrivent un peu avant ou un peu après.</p>`, son("fall-in-love") + son("emc2")),
    photo("nujabes-1", "42% 40%", "Dans son studio, Kamakura, été 2009. Yosuke Moriya"),
    texte("Nujabes", `<p class="gr">Il a laissé vivre la boucle.</p><p>Tokyo, 1974 – 2010. Jun Seba, son nom écrit à l’envers. À Shibuya, il tient un magasin de disques, puis un deuxième, Tribe. C’est là que commence sa musique : dans les bacs de jazz.</p><p>Il fonde son label, Hydeout Productions, et invite Shing02, Uyama Hiroto, Substantial ou Cise Starr.</p>`),
    haute("pochette-modal-soul", "Modal Soul, 2005. Hydeout Productions", ""),
    texte("Trois albums", `<p><em>Metaphorical Music</em> en 2003, <em>Modal Soul</em> en 2005. Il meurt à Tokyo le 26 février 2010. Ses proches terminent <em>Spiritual State</em>, sorti en 2011.</p>`, son("feather") + son("reflection") + son("luvsic3")),
    haute("nujabes-3", "Sa MPC2000XL et son PowerBook G4, 2003. Takashi Yashima, Sound & Recording Magazine", `<div class="tx"><p>« Aruarian Dance » : une guitare de Laurindo Almeida, en boucle. La mélodie vient de Ravel.</p></div>`),
    texte("Sa boucle", `<ol><li><b>Une boucle.</b> En 1998, il passe presque une journée à écouter la première.</li><li><b>Une autre par-dessus.</b> Il découpe à la main, pour garder la nuance du disque.</li><li><b>La batterie.</b> Il règle la durée de chaque coup.</li><li><b>Une présence.</b> Le saxophone d’Uyama Hiroto, ou un rappeur.</li></ol>`, son("aruarian")),
    `<img class="pl dg" src="${ph("champloo-1")}" alt="Jin, Mugen et Fuu" draggable="false"><p class="cr">Samurai Champloo, 2004. Manglobe / Shimoigusa Champloos</p>`,
    `<img class="pl dd" src="${ph("champloo-1")}" alt="" draggable="false">`,
    texte("Samurai Champloo", `<p class="gr">Le Japon des samouraïs, avec des platines.</p><p>« Champloo » vient d’Okinawa et veut dire mélange. La série fait pareil : l’époque d’Edo et le hip-hop dans la même poêle. Pour Shinichirō Watanabe, c’est du sample : prendre l’ancien pour créer du neuf.</p>`, son("battlecry") + son("shiki")),
    haute("champloo-4", "Samurai Champloo. Manglobe / Shimoigusa Champloos", `<div class="tx"><p>Mugen se bat comme on danse le break. Jin reste droit et classique. Fuu les entraîne à la recherche d’un samouraï qui sent le tournesol.</p></div>`),
    texte("Ils étaient quatre", `<ul><li><b>Nujabes.</b> Il signe le générique, « Battlecry », avec Shing02.</li><li><b>Tsutchie.</b> Le premier musicien du projet. <em>Playlist</em> est entièrement de lui.</li><li><b>Fat Jon.</b> Le piano de la course sur les toits, « 624 Part 2 ».</li><li><b>Force of Nature.</b> « Sneak Chamber », le combat de la maison de thé.</li></ul>`),
    `<div class="quatre">${["masta", "departure", "impression", "playlist"].map(n => `<img src="${ph("pochette-" + n)}" alt="Samurai Champloo Music Record, ${n}" draggable="false">`).join("")}</div>`,
    `<div class="mg"><h2>La selekta</h2><ol class="sel">${SEL.map(k => `<li><button class="son" data-son="${k}" data-suite><b>${SONS[k][0]}</b></button></li>`).join("")}</ol></div>`,
    texte("Et chez INFRA", `<p>Deux morceaux leur répondent directement. Le sample est là, reconnaissable, comme ils l’ont appris à tout le monde.</p>`, infra("voyager/03-julabes.m4a", "JULABES", "VOYAGER, avec « Aruarian Dance »") + infra("impression/08-h2.m4a", "H2", "IMPRESSION, avec « Your Purpose »")) ];

  let lecteur = null;
  const charger = () => lecteur ||= site().then(() => dw().InfraSelekta || new Promise((ok, non) => { const s = dd().createElement("script"); s.src = new URL("../assets/js/selekta.js?v=4", location.href).href; s.onload = () => ok(dw().InfraSelekta); s.onerror = () => { lecteur = null; non(); }; dd().head.appendChild(s); })).then(L => { dd().addEventListener("infra:selekta", e => montrer(e.detail)); return L; });
  const montrer = d => qa(".son[data-son]").forEach(b => { const la = b.dataset.son == d.cle; b.classList.toggle("la", la); b.classList.toggle("joue", la && d.joue); });
  const fiche = k => ({ cle: k, t: SONS[k][0], a: SONS[k][1], ou: "inspirations/merci", src: new URL(`https://infra180-api.pages.dev/audio/assets/music/streams/merci/${k}.m4a`, location.href).href });
  function jouerSon(b) {
    const go = L => { if (b.dataset.titre) { L.fermer(); return dw().InfraLibraryPlayback.playPaths(["assets/music/streams/v20260617-aac320-itunes/" + b.dataset.titre], 0); } "suite" in b.dataset ? L.lancer(SEL.map(fiche), SEL.indexOf(b.dataset.son), true) : L.lancer([fiche(b.dataset.son)], 0, false); };
    const L = dw() && dw().InfraSelekta; if (L && lecteur) go(L); else charger().then(go, () => {});
  }
  document.addEventListener("click", e => { const b = e.target.closest(".son:not([data-src],[data-titre])"); if (b) { e.stopImmediatePropagation(); if (!avale) jouerSon(b); } }, true);
  setTimeout(() => charger().catch(() => {}), 3500);
  return { pages: P };
})();
