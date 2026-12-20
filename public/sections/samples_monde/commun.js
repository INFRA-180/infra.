// Maquettes « Le monde des samples » (19/12/2026, Claude) : outils communs aux 3 pistes.
// Données : data.js (305 samples, pays avec confiance). Fond de carte : ../credits/monde-carte.js (Natural Earth, Equal Earth).
// Aucune écoute ici (maquette muette) : le ▶ montre où irait l'écoute du site.
const SM = window.SM, K = window.CARTE;
const MOIS = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const jourFr = d => d ? +d.slice(8, 10) + " " + MOIS[+d.slice(5, 7) - 1] + " " + d.slice(0, 4) : "";
const pl = (n, m) => n + " " + m + (n > 1 ? (/(eau|au)$/.test(m) ? "x" : "s") : "");
// « vient de France », « du Japon », « des États-Unis », « d'Argentine »
const de = p => /^(États-Unis|Pays-Bas|Philippines|Émirats)/.test(p) ? "des " + p : /e$/.test(p) && !/^(Mexique|Cambodge|Mozambique|Zimbabwe)$/.test(p) ? (/^[AEIOUÉÈÎÔ]/i.test(p) ? "d'" : "de ") + p : /^[AEIOUÉÈÎÔ]/i.test(p) ? "d'" + p : "du " + p;
const ASSET = u => u ? "../../" + u : "";
function equalEarth(lon, lat) {
  const A1 = 1.340264, A2 = -0.081106, A3 = 0.000893, A4 = 0.003796, M = Math.sqrt(3) / 2, S = K.S;
  const l = lon * Math.PI / 180, th = Math.asin(M * Math.sin(lat * Math.PI / 180)), t2 = th * th, t6 = t2 * t2 * t2;
  return [S * 2 * Math.sqrt(3) * l * Math.cos(th) / (3 * (9 * A4 * t6 * t2 + 7 * A3 * t6 + 3 * A2 * t2 + A1)), -S * th * (A4 * t6 * t2 + A3 * t6 + A2 * t2 + A1)];
}
const MRS = equalEarth(SM.marseille[1], SM.marseille[0]);
const ou = s => s.iso && SM.coord[s.iso] ? equalEarth(SM.coord[s.iso][1], SM.coord[s.iso][0]) : null;
// Par pays
const PAYS = {};
SM.s.forEach(s => { if (!s.iso) return; (PAYS[s.iso] = PAYS[s.iso] || { iso: s.iso, nom: s.p, l: [] }).l.push(s); });
const RANG = Object.values(PAYS).sort((a, b) => b.l.length - a.l.length);
const SANS = SM.s.filter(s => !s.iso);
// Le traitement, en mots simples (comme la section Samples du site)
function traitement(s) {
  const r = [], p = s.pr || {};
  if (p.dt) r.push(p.dt < 0 ? "descendu de " + pl(-p.dt, "demi-ton") : "monté de " + pl(p.dt, "demi-ton"));
  if (p.bpm && p.bpm[0] && p.bpm[1] && p.bpm[0] !== p.bpm[1]) r.push((p.bpm[1] < p.bpm[0] ? "ralenti" : "accéléré") + " de " + p.bpm[0] + " à " + p.bpm[1] + " bpm");
  if (p.passages > 1) r.push(p.passages + " passages à la suite");
  return r;
}
const annees = s => +s.an && s.d ? +s.d.slice(0, 4) - +s.an : null;
const conf = s => s.k === "sûr" ? "" : s.k === "probable" ? " (probable)" : "";
function fondCarte(cls) {
  return K.pays.map(([iso, d]) => '<path d="' + d + '"' + (PAYS[iso] ? ' data-pays="' + iso + '" class="' + (cls ? cls(iso) : "a") + '"' : "") + "/>").join("");
}
function enTete(on) {
  return '<header class="tete"><img src="../../assets/branding/infra-logo-white-photoroom-title.png" alt="INFRA."></header>' +
    '<nav class="onglets">' + ["Accueil", "Albums", "Playlists", "Samples", "Titres", "Favoris", "Crédits", "Applications"].map(o => '<span class="' + (o === "Samples" ? "on" : "") + '">' + o + "</span>").join("") + "</nav>" +
    '<nav class="vues">' + [["Par album", ""], ["Par pays", "16_pays.html"], ["Par date", "17_date.html"], ["Par genre", "18_genre.html"], ["Comment ça marche", "19_voyage.html"]]
      .map(([t, h]) => h ? '<a href="' + h + '" class="' + (t === on ? "on" : "") + '">' + t + "</a>" : '<span class="off">' + t + "</span>").join("") + "</nav>";
}
// Une fiche « voyage » courte : d'où, quand, comment, où
function voyageCourt(s) {
  const tr = traitement(s), an = annees(s);
  return '<div class="vc">' + (s.img ? '<img src="' + esc(ASSET(s.img)) + '" alt="">' : '<span class="vi"></span>') +
    '<div><b>« ' + esc(s.t) + " »</b><small>" + esc(s.a) + (s.an ? " · " + esc(s.an) : "") + "</small>" +
    '<p class="et">' + [s.p ? esc(s.p) + (s.v ? ", " + esc(s.v.split(/ \(|, /)[0]) : "") + conf(s) : "pays à trouver",
      s.d ? "samplé le " + jourFr(s.d) + (an !== null ? ", " + pl(an, "an") + " après" : "") : "", tr.join(", ")].filter(Boolean).join("<i> · </i>") + "</p>" +
    '<p class="da">dans <b>' + esc(s.tr) + "</b> · " + esc(s.al) + (s.src === "ableton" ? ' <em>relu dans Ableton, pas encore sur le site</em>' : "") + "</p></div></div>";
}
