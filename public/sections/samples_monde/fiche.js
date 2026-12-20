// Le tiroir commun aux 3 pistes : tout mot souligné s'ouvre (sample, artiste, pays, décennie, genre, label, morceau d'INFRA).
// Les tiroirs s'empilent (chemin en haut, Retour, Échap) comme dans la page Crédits : des chemins qui se croisent.
// INFRA : « un sample c'est aussi un artiste… qu'on comprenne comment ça marche… un truc qui t'apprend ».
const G = window.GENRES || {}; // genre, styles, label : recherche web (à venir)
const GK = Object.keys(G);
SM.s.forEach((s, i) => { s.id = i; const g = G[s.a + "|" + s.t] || G[GK.find(k => { const [a, t] = k.split("|"); return a === s.a && t && s.t.startsWith(t); })]; if (g) { Object.assign(s, { g: g.genre, st: g.styles || [], lb: g.label, gk: g.confiance }); if (+g.annee && (!+s.an || +g.annee < +s.an)) { s.anSite = s.an; s.an = String(g.annee); } } });
(SM.ac || []).forEach((v, i) => v.id = i);
const PAYSV = {}; (SM.ac || []).forEach(v => { if (v.iso) (PAYSV[v.iso] = PAYSV[v.iso] || { iso: v.iso, nom: v.p, l: [] }).l.push(v); });
const RANGV = Object.values(PAYSV).sort((a, b) => b.l.length - a.l.length);
const ligneV = v => '<button class="li" data-k="v:' + v.id + '"><span class="vi vv">' + esc((v.a || "?").slice(0, 1)) + '</span><span><b>« ' + esc(v.t) + " »</b><small>" + esc(v.a) + (v.alb ? " · " + esc(v.alb) : "") + (v.p ? " · " + esc(v.p) : "") + "</small></span><i>›</i></button>";
const deca = s => +s.an ? Math.floor(+s.an / 10) * 10 : null;
const Lk = (k, t) => '<button class="ln" data-k="' + esc(k) + '">' + t + "</button>";
const ligneS = s => '<button class="li" data-k="s:' + s.id + '">' + (s.img ? '<img src="' + esc(ASSET(s.img)) + '" alt="" loading="lazy">' : '<span class="vi"></span>') +
  '<span><b>« ' + esc(s.t) + " »</b><small>" + esc(s.a) + (s.an ? " · " + s.an : "") + (s.p ? " · " + esc(s.p) : "") + "</small></span><i>›</i></button>";
// Expliquer en mots simples ce qu'INFRA a fait au sample
function apprendre(s) {
  const p = s.pr || {}, r = [];
  if (p.dt) r.push(p.dt < 0 ? "<b>Plus grave</b> : descendu de " + pl(-p.dt, "demi-ton") + ". Un demi-ton, c'est l'écart entre deux touches voisines d'un piano."
    : "<b>Plus aigu</b> : monté de " + pl(p.dt, "demi-ton") + ". Un demi-ton, c'est l'écart entre deux touches voisines d'un piano.");
  if (p.bpm && p.bpm[0] !== p.bpm[1]) r.push("<b>" + (p.bpm[1] < p.bpm[0] ? "Ralenti" : "Accéléré") + "</b> : de " + p.bpm[0] + " à " + p.bpm[1] + " battements par minute (bpm), pour suivre le tempo du morceau.");
  if (p.passages > 1) r.push("<b>Découpé</b> : " + p.passages + " passages du disque, joués l'un après l'autre.");
  if (!r.length && s.src === "site") r.push("Joué presque tel quel : même hauteur, même tempo.");
  return r;
}
// Les mots d'INFRA (19/12, dictés) : jamais écrits à sa place
const MOTS = { "Freeze Corleone": "Emmener ses couplets dans d'autres univers.", "Jul": "Emmener ses couplets dans d'autres univers." };
const RAPPEUSES = "Montrer qu'il y a des rappeuses hyper fortes.";
const MOTS_ALBUM = Object.fromEntries(["KALI", "ASASE YAA", "TROU NOIR", "FOND DIFFUS", "MAMI WATA", "GAIA", "BLACK STALLION", "MOREMI AJASORO", "ETOILES", "V-23π56", "𒀭𒉣𒆠", "𒁀𒆷𒂵 𒈜", "سَلام"].map(a => [a, RAPPEUSES]));
const SENS = { "V-23π56": "L'adresse de la comète Laverna, simplifiée.", "H 1.008": "L'hydrogène, matière première de l'univers.", "He 4.0026": "L'hélium, matière primordiale.", "D 2.0141": "Le deutérium, matière primordiale." };
const sens = al => SENS[al] ? '<p class="mot"><span>Le titre ' + esc(al) + "</span>« " + esc(SENS[al]) + " »</p>" : "";
const motAl = al => sens(al) + (MOTS_ALBUM[al] ? '<p class="mot"><span>Le mot d\'INFRA sur ' + esc(al) + "</span>« " + esc(MOTS_ALBUM[al]) + " »</p>" : "");
// L'arbre d'un artiste (INFRA 19/12) : tous les morceaux d'INFRA où il est, dans l'ordre où INFRA les a faits, groupés par album
const moisFr = d => d ? ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."][+d.slice(5, 7) - 1] + " " + d.slice(0, 4) : "date à trouver";
const arbre = (l, quoi) => { const t = l.slice().sort((a, b) => (a.d || "9") < (b.d || "9") ? -1 : 1), g = [];
  t.forEach(x => { const last = g[g.length - 1]; if (last && last.al === x.al) last.l.push(x); else g.push({ al: x.al, cov: x.cov, l: [x] }); });
  return '<h4>Son arbre chez INFRA</h4><ol class="arbre">' + g.map(G => '<li><img src="' + esc(ASSET(G.cov)) + '" alt=""><div><b>' + esc(G.al) + "</b>" +
    G.l.map(x => '<button data-k="m:' + esc(x.al + "|" + x.tr) + '"><small>' + moisFr(x.d) + "</small>" + esc(x.tr) + "<em>" + quoi + " « " + esc(x.t) + " »</em></button>").join("") + "</div></li>").join("") + "</ol>"; };
const mot = a => MOTS[a] ? '<p class="mot"><span>Le mot d\'INFRA</span>« ' + esc(MOTS[a]) + " »</p>" : "";
const bio = B => B ? '<p class="tx bio">' + esc(B.qui) + (B.oeuvre ? " " + esc(B.oeuvre) : "") + "</p>" + (B.titres || []).filter(t => t.titre && (t.contexte || t.dit)).map(t => '<p class="tx"><b>« ' + esc(t.titre) + " »</b> : " + esc([t.contexte, t.dit].filter(Boolean).join(" ")) + "</p>").join("") +
  (B.sources && B.sources[0] ? '<p class="tx"><a class="ln" href="' + esc(B.sources[0]) + '" target="_blank" rel="noopener">En savoir plus sur ' + esc(new URL(B.sources[0]).hostname.replace("www.", "")) + "</a></p>" : "") : '<p class="tx muet2">Mini-biographie à venir (recherche avec sources).</p>';
const VUES = {
  s(id) {
    const s = SM.s[+id], an = annees(s), mm = SM.s.filter(x => x.a === s.a && x !== s), co = SM.s.filter(x => x.al === s.al && x.tr === s.tr && x !== s);
    const etapes = [
      ["Le disque", Lk("a:" + s.a, esc(s.a)) + (s.an ? ", " + Lk("d:" + deca(s), s.an) : "") + (s.p ? ", " + Lk("p:" + s.iso, esc(s.p)) + (s.v ? " (" + esc(s.v.split(/ \(|, /)[0]) + ")" : "") + conf(s) : ", pays à trouver") +
        (s.g ? "<br>" + Lk("g:" + s.g, esc(s.g)) + (s.st && s.st.length ? " · " + s.st.map(esc).join(", ") : "") : "") + (s.lb ? "<br>Label : " + Lk("l:" + s.lb, esc(s.lb)) : "")],
      ["Le voyage", (s.p ? esc(s.p) + ", puis Marseille" : "Jusqu'à Marseille") + (an !== null ? ", " + pl(an, "an") + " plus tard" : "")],
      ["Le studio", s.d ? "Samplé le " + jourFr(s.d) + ", à Marseille" : "À Marseille"],
      ["Ce qu'INFRA en fait", apprendre(s).map(x => "<p class='ap'>" + x + "</p>").join("") || "Relu dans le projet Ableton (détail à relever)."],
      ["Le morceau", Lk("m:" + s.al + "|" + s.tr, esc(s.tr)) + " · " + esc(s.al) + ((SM.ac || []).some(v => v.al === s.al && v.tr === s.tr) ? "<br>Avec la voix de " + [...new Set(SM.ac.filter(v => v.al === s.al && v.tr === s.tr).map(v => v.a))].map(a => Lk("r:" + a, esc(a))).join(", ") : "")],
    ];
    return { label: "« " + s.t + " »", html: '<div class="fh">' + (s.img ? '<img src="' + esc(ASSET(s.img)) + '" alt="">' : '<span class="vi"></span>') +
      '<div><p class="tp">Sample</p><h3>« ' + esc(s.t) + ' »</h3><button class="ec" title="Maquette muette">▶ Écouter le sample</button></div></div>' +
      '<ol class="ch">' + etapes.map(([h, c]) => "<li><span>" + h + "</span><div>" + c + "</div></li>").join("") + "</ol>" +
      (co.length ? '<h4>Dans le même morceau</h4>' + co.map(ligneS).join("") : "") + (mm.length ? '<h4>Du même artiste</h4>' + mm.map(ligneS).join("") : "") };
  },
  a(a) { const l = SM.s.filter(s => s.a === a), s0 = l[0], B = (window.BIOS || {})[a];
    return { label: a, html: '<p class="tp">Artiste</p><h3>' + esc(a) + '</h3>' + (B ? '<p class="tx bio">' + esc(B.qui) + (B.oeuvre ? " " + esc(B.oeuvre) : "") + "</p>" + (B.titres || []).filter(t => t.contexte || t.dit).map(t => '<p class="tx"><b>« ' + esc(t.titre) + " »</b> : " + esc([t.contexte, t.dit].filter(Boolean).join(" ")) + "</p>").join("") +
        (B.sources && B.sources[0] ? '<p class="tx"><a class="ln" href="' + esc(B.sources[0]) + '" target="_blank" rel="noopener">En savoir plus (' + esc(new URL(B.sources[0]).hostname.replace("www.", "")) + ")</a></p>" : "") : '<p class="tx muet2">Mini-biographie à venir (recherche avec sources).</p>') +
      '<p class="tx">Un sample, c\'est d\'abord un artiste. ' + (s0.p ? "Il vient de " + Lk("p:" + s0.iso, esc(s0.p)) + (s0.v ? ", " + esc(s0.v.split(/ \(|, /)[0]) : "") + conf(s0) + "." : "Son pays reste à trouver.") +
      " INFRA l'a samplé " + (l.length > 1 ? l.length + " fois" : "une fois") + ".</p>" + (l.some(x => x.al) ? arbre(l.filter(x => x.al), "sample") : "") + "<h4>Les disques</h4>" + l.map(ligneS).join("") }; },
  p(iso) { const P = PAYS[iso], l = P.l.slice().sort((a, b) => (+a.an || 9999) - (+b.an || 9999)), arts = new Set(l.map(s => s.a)).size, r = RANG.indexOf(P) + 1;
    const noms = [...new Set(l.map(s => s.a))];
    return { label: P.nom, html: '<p class="tp">Pays</p><h3>' + esc(P.nom) + '</h3><p class="tx">' + pl(l.length, "sample") + ", " + pl(arts, "artiste") + ". " + (r === 1 ? "Le pays le plus samplé." : r + "<sup>e</sup> pays le plus samplé.") + "</p>" +
      '<div class="grille">' + l.map(s => '<button class="vg" data-k="s:' + s.id + '">' + (s.img ? '<img src="' + esc(ASSET(s.img)) + '" alt="" loading="lazy">' : '<span class="vi">' + esc((s.an || "").slice(2) ? "’" + s.an.slice(2) : "") + "</span>") + "<b>" + esc(s.t) + "</b><small>" + esc(s.a) + (s.an ? " · " + s.an : "") + "</small></button>").join("") + "</div>" +
      "<h4>Les artistes</h4><p class='tx'>" + noms.map(a => Lk("a:" + a, esc(a))).join(" · ") + "</p>" }; },
  d(d) { const l = SM.s.filter(s => deca(s) === +d).sort((a, b) => a.an - b.an), ps = {}; l.forEach(s => s.p && (ps[s.p] = (ps[s.p] || 0) + 1));
    return { label: "Années " + d, html: '<p class="tp">Décennie</p><h3>Années ' + String(d).slice(2) + '</h3><p class="tx">' + pl(l.length, "sample") + ". Surtout : " + Object.entries(ps).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([p, n]) => esc(p) + " " + n).join(", ") + ".</p>" + l.map(ligneS).join("") }; },
  g(g) { const l = SM.s.filter(s => s.g === g); return { label: g, html: '<p class="tp">Genre</p><h3>' + esc(g) + '</h3><p class="tx">' + pl(l.length, "sample") + ".</p>" + l.map(ligneS).join("") }; },
  l(lb) { const l = SM.s.filter(s => s.lb === lb); return { label: lb, html: '<p class="tp">Label</p><h3>' + esc(lb) + '</h3><p class="tx">La maison de disques qui a sorti ' + (l.length > 1 ? "ces disques" : "ce disque") + ".</p>" + l.map(ligneS).join("") }; },
  m(k) { const [al, tr] = k.split("|"), l = SM.s.filter(s => s.al === al && s.tr === tr), vx = (SM.ac || []).filter(v => v.al === al && v.tr === tr), d = (l[0] || vx[0] || {}).d;
    return { label: tr, html: '<p class="tp">Morceau d\'INFRA</p><h3>' + esc(tr) + '</h3><p class="tx">' + esc(al) + (d ? " · commencé le " + jourFr(d) + " à Marseille" : "") + '.</p>' + motAl(al) + '<p class="tx">Trois couches :</p>' +
      '<ol class="ch"><li><span>Le sample</span><div>' + (l.length ? pl(l.length, "disque") + " d'un autre artiste, la matière de départ." : "Pas de sample musical relevé.") + "</div></li>" +
      "<li><span>INFRA</span><div>Le support : les drums, le sample coupé, transformé, le mixage.</div></li>" +
      "<li><span>La voix</span><div>" + (vx.length ? "Une voix a cappella posée dessus : " + [...new Set(vx.map(v => v.a))].map(a => Lk("r:" + a, esc(a))).join(", ") + "." : "Pas de voix a cappella.") + "</div></li></ol>" +
      (l.length ? "<h4>Les samples</h4>" + l.map(ligneS).join("") : "") + (vx.length ? "<h4>Les voix</h4>" + vx.map(ligneV).join("") : "") }; },
  v(id) { const v = SM.ac[+id], aussi = SM.ac.filter(x => x.a === v.a && x !== v);
    return { label: "« " + v.t + " »", html: '<p class="tp">A cappella</p><h3>« ' + esc(v.t) + ' »</h3><p class="tx">La voix seule, sans la musique d\'origine, posée par INFRA sur sa propre musique.</p>' + motAl(v.al) +
      '<ol class="ch"><li><span>La voix</span><div>' + Lk("r:" + v.a, esc(v.a)) + (v.p ? ", " + Lk("pv:" + v.iso, esc(v.p)) + (v.v ? " (" + esc(v.v.split(/ \(|, /)[0]) + ")" : "") + conf(v) : "") + "</div></li>" +
      "<li><span>Le morceau d'origine</span><div>« " + esc(v.t) + " »" + (v.alb ? ", sur " + esc(v.alb) : "") + (v.an ? " (" + esc(v.an) + ")" : "") + "</div></li>" +
      "<li><span>Le studio</span><div>" + (v.d ? "Posé le " + jourFr(v.d) + ", à Marseille" : "À Marseille") + "</div></li>" +
      "<li><span>Le morceau d'INFRA</span><div>" + Lk("m:" + v.al + "|" + v.tr, esc(v.tr)) + " · " + esc(v.al) + "</div></li></ol>" +
      (aussi.length ? "<h4>Aussi de " + esc(v.a) + "</h4>" + aussi.map(ligneV).join("") : "") }; },
  r(a) { const l = (SM.ac || []).filter(v => v.a === a), v0 = l[0] || {}, alb = [...new Set(l.map(v => v.alb).filter(Boolean))], B = (window.BIOS || {})[a];
    return { label: a, html: '<p class="tp">Rappeur, rappeuse, chanteur</p><h3>' + esc(a) + '</h3>' + mot(a) + bio(B) + '<p class="tx">' + (v0.p ? "Vient " + Lk("pv:" + v0.iso, esc(de(v0.p))) + (v0.v ? ", " + esc(v0.v.split(/ \(|, /)[0]) : "") + conf(v0) + ". " : "") +
      "Sa voix est dans " + pl(new Set(l.map(v => v.tr)).size, "morceau") + " d'INFRA" + (alb.length ? ", tirée de " + alb.slice(0, 4).map(esc).join(", ") : "") + ".</p>" + arbre(l, "sa voix") }; },
  pv(iso) { const P = PAYSV[iso], arts = new Set(P.l.map(v => v.a));
    return { label: P.nom, html: '<p class="tp">Pays · a cappella</p><h3>' + esc(P.nom) + '</h3><p class="tx">' + pl(P.l.length, "voix") + ", " + pl(arts.size, "artiste") + ".</p>" + [...arts].map(a => '<button class="li" data-k="r:' + esc(a) + '"><span class="vi vv">' + esc(a.slice(0, 1)) + "</span><span><b>" + esc(a) + "</b><small>" + pl(P.l.filter(v => v.a === a).length, "voix") + "</small></span><i>›</i></button>").join("") }; },
};
let PILE = [];
function rendre() {
  const f = document.getElementById("fiche"), e = PILE[PILE.length - 1], i = e.k.indexOf(":"), v = VUES[e.k.slice(0, i)](e.k.slice(i + 1));
  e.label = v.label;
  const chemin = PILE.length > 1 ? '<nav class="chemin">' + PILE.slice(-4).map((x, j, a) => j < a.length - 1 ? '<button class="ln" data-niv="' + (PILE.length - a.length + j) + '">' + esc(x.label) + "</button>" : "<span>" + esc(x.label) + "</span>").join(" · ") + "</nav>" : "";
  f.innerHTML = '<div class="barre">' + (PILE.length > 1 ? '<button class="retour">‹ Retour</button>' : "<span></span>") + '<button class="fermer" aria-label="Fermer">×</button></div>' + chemin + v.html;
  f.scrollTop = 0; document.body.classList.add("ouvert");
}
function ouvrir(k, garder) { if (!garder) PILE = []; PILE.push({ k }); rendre(); }
function fermer() { PILE = []; document.body.classList.remove("ouvert"); }
document.addEventListener("DOMContentLoaded", () => {
  document.body.insertAdjacentHTML("beforeend", '<div class="voile" id="voile"></div><aside class="fiche" id="fiche"></aside>');
  document.getElementById("voile").onclick = fermer;
  document.getElementById("fiche").addEventListener("click", e => {
    const b = e.target.closest("[data-k],[data-niv],.retour,.fermer"); if (!b) return;
    if (b.classList.contains("fermer")) return fermer();
    if (b.classList.contains("retour")) { PILE.pop(); return PILE.length ? rendre() : fermer(); }
    if (b.dataset.niv != null) { PILE = PILE.slice(0, +b.dataset.niv + 1); return rendre(); }
    ouvrir(b.dataset.k, true);
  });
  addEventListener("keydown", e => { if (e.key === "Escape" && PILE.length) { PILE.pop(); PILE.length ? rendre() : fermer(); } });
});
