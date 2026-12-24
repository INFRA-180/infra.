// La selekta (INFRA, 21/12/2026 : « prends des vraies musiques, fais un selekta propre » ; 22/12 : « on est des DJ »).
// Le son vit dans le site, pas dans la section : il continue quand on change de page, et la barre du bas le montre et le
// commande (même contrat que les samples : barre, basculer, aller, agrandir ; voir smpTick dans bibliotheque.js).
// Deux platines : quand la suite s'enchaîne, le morceau suivant entre pendant que l'autre s'en va. L'iPhone ne laisse pas
// une page régler le volume : là, on enchaîne sans fondu.
(function () {
  "use strict";
  if (window.InfraSelekta) return;
  var FONDU = 6, // secondes de mélange entre deux titres
    platines = [new Audio(), new Audio()],
    son = platines[0],
    liste = [],
    k = -1,
    suite = false,
    parti = 0,
    pente = 0;
  platines[1].volume = 0.5;
  var regle = platines[1].volume === 0.5;
  platines[1].volume = 1;
  function dire() {
    document.dispatchEvent(new CustomEvent("infra:selekta", { detail: { cle: k < 0 ? "" : liste[k].cle, joue: k >= 0 && !son.paused } }));
  }
  function vider(p) {
    p.pause();
    p.removeAttribute("src");
    p._pret = "";
    p.load();
    p.volume = 1;
  }
  // le mélange en cours s'arrête net : la platine qui s'en va se tait, l'autre reprend son volume
  function finirFondu() {
    if (!pente) return;
    clearInterval(pente);
    pente = 0;
    vider(platines[son === platines[0] ? 1 : 0]);
    son.volume = 1;
  }
  function fermer() {
    if (k < 0) return;
    finirFondu();
    k = -1;
    vider(son);
    dire();
  }
  function jouer(i, fondu) {
    if (!liste[i]) return fermer();
    if (k < 0 && window.InfraSilence) window.InfraSilence();
    finirFondu();
    k = i;
    parti = Date.now();
    if (fondu && regle && !son.paused) {
      var part = son,
        t0 = 0,
        demande = Date.now();
      son = platines[son === platines[0] ? 1 : 0];
      son.volume = 0;
      pente = setInterval(function () {
        // le mélange commence quand le nouveau titre sonne vraiment : jamais de blanc entre les deux
        if (!t0 && (son.readyState > 2 || Date.now() - demande > 4000)) t0 = Date.now();
        var x = t0 ? Math.min(1, (Date.now() - t0) / (fondu * 1000)) : 0;
        son.volume = Math.sin((x * Math.PI) / 2);
        part.volume = Math.cos((x * Math.PI) / 2);
        if (x === 1) finirFondu();
      }, 40);
    }
    if (son._pret !== liste[i].src) son.src = liste[i].src;
    son._pret = "";
    var p = son.play();
    if (p && p.catch) p.catch(dire);
    dire();
  }
  platines.forEach(function (p) {
    p.preload = "none";
    p.addEventListener("play", function () { if (p === son) dire(); });
    p.addEventListener("pause", function () { if (p === son) dire(); });
    p.addEventListener("timeupdate", function () {
      // mode automatique des samples : le passage samplé, puis le morceau ; chacun s'arrête à sa marque (fin)
      var ici = p === son && k >= 0 && suite && !pente && !p.paused && liste[k];
      if (ici && ici.fin && liste[k + 1]) {
        var autre = platines[son === platines[0] ? 1 : 0];
        if (regle && ici.fin - p.currentTime < 8 && autre._pret !== liste[k + 1].src) {
          autre.preload = "auto";
          autre.src = autre._pret = liste[k + 1].src;
        }
        if (p.currentTime >= ici.fin) return jouer(k + 1, ici.fondu || 2);
      }
      if (p === son && suite && regle && !pente && !p.paused && liste[k + 1] && p.duration > 40 && p.duration - p.currentTime < FONDU) jouer(k + 1, FONDU);
    });
    p.addEventListener("ended", function () {
      if (p !== son) return;
      if (suite) jouer(k + 1);
      else fermer();
    });
    p.addEventListener("error", function () {
      if (p === son && k >= 0 && p.getAttribute("src")) fermer();
    });
  });
  window.InfraSelekta = {
    // titres : [{ cle, t, a, src }] ; enchainer : la suite part toute seule
    lancer: function (titres, i, enchainer) {
      var meme = k >= 0 && titres[i] && liste[k].cle === titres[i].cle;
      liste = titres;
      suite = !!enchainer;
      if (!meme) return jouer(i, 0.8);
      k = i;
      this.basculer();
    },
    barre: function () {
      if (k < 0) return null;
      return { cle: liste[k].cle, t: liste[k].t, a: liste[k].a, track: "", phase: "sample", playing: !son.paused, time: son.currentTime || 0, dur: isFinite(son.duration) ? son.duration : 0 };
    },
    // changer la suite sans toucher au titre qui joue
    suite: function (titres, i, enchainer) {
      if (k < 0 || !titres[i] || titres[i].cle !== liste[k].cle) return;
      liste = titres;
      k = i;
      suite = !!enchainer;
    },
    // le titre qui vient, pour la platine
    suivant: function () {
      return (k >= 0 && suite && liste[k + 1]) || null;
    },
    placer: function (part) {
      if (k >= 0 && isFinite(son.duration)) son.currentTime = part * son.duration;
    },
    basculer: function () {
      if (k < 0) return;
      if (son.paused) {
        parti = Date.now();
        if (window.InfraSilence) window.InfraSilence(true);
        son.play();
      } else {
        finirFondu();
        son.pause();
      }
    },
    aller: function (d) {
      if (d < 0 && (son.currentTime > 3 || k === 0)) son.currentTime = 0;
      else jouer(k + d, 0.8);
    },
    agrandir: function () {
      if (window.InfraSections) window.InfraSections.aller((k >= 0 && liste[k].ou) || "inspirations");
    },
    // depuis combien de temps elle a (re)pris la main
    depuis: function () {
      return Date.now() - parti;
    },
    fermer: fermer
  };
})();
