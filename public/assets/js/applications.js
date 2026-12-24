// Onglet Applications (maquette V2 du 13/12/2026, validée par INFRA : « Les 6 apps prêtes »).
// Grille d'icônes sans cartes ni cadres (INFRA : « jamais de cadre, jamais de carte »), fiche par app, téléchargement
// direct du .dmg depuis Cloudflare R2. Icônes noires sur fond clair, blanches sur fond sombre.
// Versions, poids et fichiers : data/apps.json (écrit par l'outil des éditions publiques). Chargé à la demande par bibliotheque.js.
(function () {
  "use strict";
  if (window.InfraApps) return;

  var BUILD = window.INFRA_BUILD_TAG || "";
  var APPS = [
    { id: "vizu", nom: "VIZU", ligne: "La musique en visuels animés, en direct.", p: ["Mac"],
      desc: "Glisse tes morceaux ou branche une entrée audio : les visuels réagissent au son. Le mode FLOW change d'ambiance sur le temps, calé sur le tempo.",
      et: ["Glisse un morceau dans la fenêtre.", "Choisis un thème ou lance FLOW.", "Plein écran : touche F."] },
    { id: "seek", nom: "SEEK", ligne: "Trouve un morceau en meilleure qualité.", p: ["Mac"],
      desc: "Cherche un titre ou un album : SEEK propose d'abord la meilleure qualité (FLAC, sinon MP3 320). On écoute avant de télécharger, et tout arrive rangé avec la pochette.",
      et: ["Au premier lancement, entre ton compte Soulseek (gratuit).", "Tape un titre ou un album.", "Écoute, puis télécharge."] },
    { id: "ytb", nom: "YTB", ligne: "Colle un lien, garde la vidéo ou le son.", p: ["Mac"],
      desc: "Colle un lien, choisis vidéo ou musique : c'est sur ton Mac. Coupe un extrait, choisis la qualité. Le moteur se met à jour tout seul.",
      et: ["Copie un lien.", "Choisis vidéo ou musique.", "Le fichier arrive dans ton dossier."] },
    { id: "extract", nom: "EXTRACT", ligne: "Sépare la voix, la batterie, la basse.", p: ["Mac"],
      desc: "Glisse un morceau, EXTRACT le sépare en pistes. À la première ouverture, l'app télécharge ses modèles depuis leur source d'origine ; ensuite tout marche hors ligne.",
      et: ["Au premier lancement, laisse EXTRACT télécharger ses modèles (une seule fois).", "Glisse un morceau dans la fenêtre.", "Récupère les pistes séparées."] },
    { id: "obd", nom: "OBD", ligne: "Lis ta voiture, classe les réparations.", p: ["iPhone"], ios: true, dans: "sync", icMac: true, // icône déjà détourée (forme arrondie dans l'image)
      desc: "Avec un boîtier Bluetooth ELM327, OBD lit le calculateur moteur en lecture seule, classe les réparations par priorité avec preuves, et note tes trajets. Les cadrans s'adaptent à ta voiture : thermique, hybride ou électrique. Tout reste sur l'iPhone.",
      et: ["Télécharge SYNC sur ton Mac.", "Dans SYNC, coche OBD.", "Branche le boîtier ELM327 sur la prise OBD et ouvre OBD sur ton iPhone."] },
    { id: "semilog", nom: "SEMILOG", ligne: "Un assistant IA qui tourne sur ton Mac.", p: ["Mac"],
      desc: "Un agent 100 % local : il explique son raisonnement en phrases claires et vérifie lui-même chaque source citée. Au premier lancement, il télécharge un modèle adapté à la mémoire de ton Mac (de 5 à 21 Go), une seule fois.",
      et: ["Au premier lancement, choisis le modèle et laisse-le se télécharger.", "Pose ta question.", "Lis la réponse et ses sources vérifiées."] },
    { id: "sync", nom: "SYNC", ligne: "Ton Mac et ton iPhone, sans nuage.", p: ["Mac", "iPhone"],
      desc: "Glisse un fichier, il arrive sur l'iPhone, par câble ou Wi-Fi. SYNC installe aussi BALA, PHOTO et OBD sur ton iPhone avec ton propre compte Apple gratuit, et les renouvelle.",
      et: ["Installe Xcode (gratuit) et ajoute ton identifiant Apple.", "Ouvre SYNC et choisis ton dossier.", "Branche l'iPhone, coche les apps."],
      iph: ["Sur l'iPhone : « Faire confiance à ce Mac ».", "Réglages › Confidentialité et sécurité › Mode développeur, puis redémarre.", "Compte gratuit : réinstallation tous les 7 jours, SYNC le fait pour toi."] },
    { id: "bala", nom: "BALA", ligne: "Sport au poids du corps et yoga.", p: ["iPhone"], ios: true, dans: "sync",
      desc: "Pompes, dips, tractions, abdos : séries et totaux. Minuteur Tabata et séances de yoga guidées par zone du corps. 24 thèmes, 100 % local. Pas un avis médical.",
      caps: [["bala-1.jpg", "L'accueil"], ["bala-2.jpg", "Le minuteur Tabata"], ["bala-3.jpg", "Le yoga"], ["bala-4.jpg", "Apparence et thèmes"]],
      et: ["Télécharge SYNC sur ton Mac.", "Dans SYNC, coche BALA.", "Ouvre BALA sur ton iPhone."] },
    { id: "photo", nom: "PHOTO", ligne: "Un appareil photo aux rendus pellicule.", p: ["iPhone"], ios: true, dans: "sync",
      desc: "Un appareil photo avec une dizaine de rendus inspirés de la pellicule, un mode nuit, le scan de documents et sa propre galerie. Tout en local.",
      et: ["Télécharge SYNC sur ton Mac.", "Dans SYNC, coche PHOTO.", "Ouvre PHOTO sur ton iPhone."] }
  ];
  var OUVRIR_MAC = ["Ouvre le .dmg et glisse l'app dans Applications.", "Double-clic : macOS refuse une première fois.", "Réglages Système › Confidentialité et sécurité › « Ouvrir quand même ». Une seule fois."];
  var IPHONE = ["Branche ton iPhone au Mac (câble, puis Wi-Fi).", "Sur l'iPhone, active le Mode développeur.", "Compte gratuit : SYNC réinstalle tous les 7 jours."];
  var LICENCES = [
    ["VIZU", "projectM (moteur de visuels), LGPL 2.1 — github.com/projectM-visualizer/projectm"],
    ["SEEK", "slskd 0.26.2, AGPL-3.0 — github.com/slskd/slskd · FFmpeg et FFprobe 8.0.1, GPL — ffmpeg.org · yt-dlp, Unlicense — github.com/yt-dlp/yt-dlp · Deno, MIT — github.com/denoland/deno. Textes complets dans l'app (Réglages › Licences)."],
    ["YTB", "yt-dlp, Unlicense — github.com/yt-dlp/yt-dlp · FFmpeg et FFprobe, GPL — ffmpeg.org · aria2, GPL-2.0 — github.com/aria2/aria2 · Deno, MIT — github.com/denoland/deno."],
    ["SYNC", "FFmpeg 9.0.2 (bibliothèques partagées, non modifiées), LGPL 2.1 — ffmpeg.org · dav1d, BSD 2 clauses — code.videolan.org/videolan/dav1d. Textes dans l'app."],
    ["BALA", "Silhouettes « yoga » par Claire Jones, collection « Yoga », The Noun Project — CC BY 3.0 (creativecommons.org/licenses/by/3.0), recadrées et recolorées."],
    ["PHOTO", "Polices D-DIN Condensed (© 2017 Datto Inc.) et Martian Mono (© 2021 The Martian Mono Project Authors), SIL Open Font License 1.1."],
    ["SEMILOG", "Goose 1.63.0, Apache 2.0 — github.com/aaif-goose/goose · llama.cpp, MIT — github.com/ggml-org/llama.cpp · WhisperKit, MIT · Swift Argument Parser, Apache 2.0. Modèles Gemma 4 et Qwen3.6 (Apache 2.0), téléchargés au premier lancement depuis Hugging Face."],
    ["OBD", "GRDB.swift 7.10.0, MIT — github.com/groue/GRDB.swift · SAEJ1979 (OBDb), définitions OBD-II, CC BY-SA 4.0 — github.com/OBDb/SAEJ1979."]
  ];

  // Crédits des applications (maquette V1 du 13/12/2026 ; INFRA : rôles « Garde ceux-là », puis « Oui, ajoute »).
  // Dans l'onglet Crédits, sous les crédits des albums. Sources : les LICENCES.md des apps (éditions publiques).
  var ROLES = "Idée · Design · Icône · Code · Tests";
  var CREDITS = {
    vizu: { plateforme: "Mac", kv: [["Signature", "INFRA ● (certificat à moi, sans compte Apple payant)"], ["Réseau", "aucun : tout tourne sur le Mac"]],
      outils: [["projectM", "moteur des visuels", "LGPL 2.1", "https://github.com/projectM-visualizer/projectm"]],
      note: "Les préréglages visuels livrés avec l'app viennent de la communauté projectM." },
    seek: { plateforme: "Mac", kv: [["Signature", "INFRA ●"], ["Réseau", "Soulseek, avec ton propre compte"]],
      outils: [["slskd 0.26.2", "client du réseau Soulseek", "AGPL-3.0", "https://github.com/slskd/slskd"],
        ["FFmpeg · FFprobe 8.0.1", "lecture et conversion du son", "GPL", "https://ffmpeg.org"],
        ["yt-dlp", "écoute d'un extrait avant téléchargement", "Unlicense", "https://github.com/yt-dlp/yt-dlp"],
        ["Deno", "moteur utilisé par yt-dlp", "MIT", "https://github.com/denoland/deno"]],
      note: "Les textes complets des licences sont aussi dans l'app : Réglages › Licences." },
    ytb: { plateforme: "Mac", kv: [["Signature", "INFRA ●"], ["Réseau", "seulement le lien que tu colles"]],
      outils: [["yt-dlp", "récupère la vidéo ou le son", "Unlicense", "https://github.com/yt-dlp/yt-dlp"],
        ["FFmpeg · FFprobe", "assemble et convertit", "GPL", "https://ffmpeg.org"],
        ["aria2", "téléchargement en plusieurs morceaux", "GPL-2.0", "https://github.com/aria2/aria2"],
        ["Deno", "moteur utilisé par yt-dlp", "MIT", "https://github.com/denoland/deno"]] },
    sync: { plateforme: "Mac et iPhone", kv: [["Signature", "INFRA ●"], ["Réseau", "câble ou Wi-Fi de la maison, sans nuage"], ["Outils Apple", "Xcode et devicectl, gratuits, sur ton Mac (non fournis)"]],
      outils: [["FFmpeg 9.0.2", "lecture des vidéos du diaporama", "LGPL 2.1", "https://ffmpeg.org"],
        ["dav1d", "décodage AV1", "BSD 2 clauses", "https://code.videolan.org/videolan/dav1d"]],
      note: "SYNC installe BALA, PHOTO et OBD sur ton iPhone avec ton compte Apple gratuit." },
    bala: { plateforme: "iPhone, par SYNC", kv: [["Réseau", "aucun"]],
      outils: [["Silhouettes « Yoga »", "Claire Jones, The Noun Project — recadrées et recolorées", "CC BY 3.0", "https://creativecommons.org/licenses/by/3.0/"]],
      note: "Pas un avis médical." },
    photo: { plateforme: "iPhone, par SYNC", kv: [["Réseau", "aucun : les photos restent dans l'app"]],
      outils: [["D-DIN Condensed", "police · © 2017 Datto Inc.", "SIL OFL 1.1", "https://github.com/datto/DDIN"],
        ["Martian Mono", "police · © 2021 The Martian Mono Project Authors", "SIL OFL 1.1", "https://github.com/evilmartians/mono"]] },
    extract: { plateforme: "Mac", kv: [["Signature", "INFRA ●"], ["Réseau", "une seule fois, pour télécharger les modèles depuis leur source"]],
      modeles: [["Demucs (htdemucs_ft, htdemucs)", "Meta — Alexandre Défossez", "MIT", "https://github.com/facebookresearch/demucs"],
        ["Kim Vocal 2 (Mel-Band RoFormer)", "KimberleyJSN", "MIT", "https://huggingface.co/KimberleyJSN/melbandroformer"],
        ["Deux (Mel-Band RoFormer)", "becruily", "CC BY-NC 4.0 · pas d'usage commercial", "https://huggingface.co/becruily/mel-band-roformer-deux", 1]],
      outils: [["FFmpeg 8.0.1 (audio seul)", "lecture et export", "LGPL 2.1", "https://ffmpeg.org"],
        ["LAME 3.100", "export MP3", "LGPL 2", "https://lame.sourceforge.io"],
        ["Python 3.11", "moteur des modèles", "PSF", "https://www.python.org"],
        ["PyTorch 2.12 · torchaudio 2.11", "calcul des modèles", "BSD", "https://pytorch.org"],
        ["MSST · BS-RoFormer", "séparation des pistes", "MIT", "https://github.com/ZFTurbo/Music-Source-Separation-Training"],
        ["NumPy · soundfile · lameenc et d'autres", "outils de calcul et de fichiers", "BSD · LGPL · MIT", ""]],
      note: "Aucun modèle n'est dans l'app : chaque fichier est vérifié à l'arrivée. Les pistes faites avec « Deux » ne doivent pas être vendues. Liste complète dans l'app." },
    obd: { plateforme: "iPhone, par SYNC", kv: [["Réseau", "aucun : boîtier Bluetooth ELM327 seulement"]],
      outils: [["GRDB.swift 7.10.0", "base de données locale", "MIT", "https://github.com/groue/GRDB.swift"],
        ["SAEJ1979 (OBDb)", "définitions des mesures OBD-II", "CC BY-SA 4.0", "https://github.com/OBDb/SAEJ1979"]] },
    semilog: { plateforme: "Mac", kv: [["Signature", "INFRA ●"], ["Réseau", "une seule fois, pour télécharger le modèle depuis sa source ; ensuite l'IA tourne sur le Mac"]],
      modeles: [["Gemma 4 E4B (8 Go de mémoire)", "Google · fichier ggml-org, 5,2 Go", "Apache 2.0", "https://huggingface.co/ggml-org/gemma-4-E4B-it-GGUF"],
        ["Gemma 4 12B (16 Go)", "Google · fichier ggml-org, 7,4 Go", "Apache 2.0", "https://huggingface.co/ggml-org/gemma-4-12B-it-GGUF"],
        ["Gemma 4 26B-A4B (24 Go)", "Google · fichier ggml-org, 15,4 Go", "Apache 2.0", "https://huggingface.co/ggml-org/gemma-4-26B-A4B-it-GGUF"],
        ["Qwen3.6 35B-A3B (48 Go)", "Qwen · fichier ggml-org, 21,2 Go", "Apache 2.0", "https://huggingface.co/ggml-org/Qwen3.6-35B-A3B-GGUF"]],
      outils: [["Goose 1.63.0", "moteur d'agent", "Apache 2.0", "https://github.com/aaif-goose/goose"],
        ["llama.cpp", "fait tourner le modèle (Metal)", "MIT", "https://github.com/ggml-org/llama.cpp"],
        ["WhisperKit 1.1.1", "dictée (coupée dans cette édition)", "MIT", "https://github.com/argmaxinc/argmax-oss-swift"],
        ["Swift Argument Parser 1.8.2", "dépendance de WhisperKit", "Apache 2.0", "https://github.com/apple/swift-argument-parser"]],
      note: "Aucun modèle n'est dans l'app : il arrive au premier lancement et son empreinte est vérifiée. Tout est rangé dans ~/Library/Application Support/SEMILOG ; supprimer l'app et ce dossier efface tout." }
  };
  var ORDRE_CR = ["vizu", "seek", "ytb", "sync", "bala", "photo", "extract", "obd", "semilog"];

  var dl = null; // data/apps.json
  var root = null;
  var filtre = "Toutes";

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function siteRoot() {
    var link = document.querySelector('link[rel="manifest"]');
    var base = link ? new URL(".", link.href) : new URL("./", window.location.href);
    return base.href.replace(/(music|playlists)\/$/, "");
  }
  function ensureCss() {
    if (document.querySelector("link[data-iap-css]")) return;
    var l = document.createElement("link");
    l.rel = "stylesheet";
    l.href = siteRoot() + "assets/css/applications.css?v=" + encodeURIComponent(BUILD);
    l.setAttribute("data-iap-css", "");
    document.head.appendChild(l);
  }
  function load() {
    if (dl) return Promise.resolve(dl);
    return fetch(siteRoot() + "data/apps.json?v=" + encodeURIComponent(BUILD), { credentials: "same-origin" })
      .then(function (r) {
        if (!r.ok) throw new Error("apps " + r.status);
        return r.json();
      })
      .then(function (j) {
        dl = j && j.apps ? j.apps : {};
        return dl;
      })
      .catch(function () {
        dl = {};
        return dl;
      });
  }
  function track(name, extra) {
    try {
      if (typeof window.InfraTrackEvent === "function") window.InfraTrackEvent(name, extra || {});
    } catch (_e) {}
  }
  // Fond clair → icône noire ; fond sombre → icône blanche (lu sur la couleur du texte du site).
  function sombre() {
    var c = getComputedStyle(root || document.body).color.match(/\d+(\.\d+)?/g) || [0, 0, 0];
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2] > 140;
  }
  function icone(a) {
    var v = sombre() ? "blanc" : "noir";
    return '<img class="iap-img' + (a.ios && !a.icMac ? " iap-ios" : "") + '" src="' + siteRoot() + "assets/apps/unis/" + a.id + "-" + v + '.png" alt="" width="256" height="256" decoding="async" />';
  }
  function poids(o) {
    if (!o || !o.taille) return "";
    var mo = o.taille / 1e6;
    return mo >= 1000 ? (mo / 1000).toFixed(1).replace(".", ",") + " Go" : Math.round(mo) + " Mo";
  }
  function info(a) {
    return dl && dl[a.id] ? dl[a.id] : null;
  }

  function grille() {
    var h = '<h2 class="iap-h">Les applications.<br><em>Faites par INFRA, gratuites.</em></h2><p class="iap-dit">Touche une application pour savoir à quoi elle sert et la télécharger.</p><div class="iap-filtres" role="tablist">' +
      ["Toutes", "Mac", "iPhone"].map(function (f) {
        return '<button type="button" data-iap-filtre="' + f + '"' + (f === filtre ? ' class="on" aria-selected="true"' : "") + ">" + f + "</button>";
      }).join("") + "</div>";
    h += '<ul class="iap-grille">' +
      APPS.filter(function (a) {
        return filtre === "Toutes" || a.p.indexOf(filtre) >= 0;
      }).map(function (a) {
        return '<li><button type="button" class="iap-app" data-iap-app="' + a.id + '">' +
          '<span class="iap-ic">' + icone(a) + "</span><strong>" + esc(a.nom) + "</strong><span class=\"iap-ligne\">" + esc(a.ligne) +
          '</span><span class="iap-pl">' + "Sur " + a.p.join(" et ") + (a.bientot ? ' · <em>bientôt</em>' : "") + "</span></button></li>";
      }).join("") + "</ul>";
    h += '<div class="iap-trois"><div><strong>100 % local</strong><span>Les apps marchent sans Internet. Seul le téléchargement en a besoin.</span></div>' +
      "<div><strong>Un seul fichier</strong><span>Un fichier .dmg par app Mac. Les apps iPhone sont déjà dans SYNC.</span></div>" +
      "<div><strong>La première fois, sur Mac</strong><span>Réglages Système › Confidentialité et sécurité › « Ouvrir quand même ». Une seule fois.</span></div></div>";
    h += '<p class="iap-bas"><button type="button" class="iap-lien" data-iap-licences>Licences et sources</button></p>';
    return '<div class="iap-page">' + h + "</div>";
  }

  // dans la pochette (clavier.js), Échap touche le bouton « .back »
  function cran() { return window.parent !== window && matchMedia("(hover: hover)").matches ? " back" : ""; }
  function fiche(a) {
    var o = info(a);
    var iphoneSeul = a.p.length === 1 && a.p[0] === "iPhone";
    var req = a.id === "sync" ? "macOS 15 ou plus · Xcode · identifiant Apple gratuit" :
      iphoneSeul ? (o && o.ios ? "iOS " + o.ios + " ou plus" : "iPhone") + " · avec SYNC" :
      (o && o.macos ? "macOS " + o.macos + " ou plus" : "macOS") + " · puce Apple";
    var h = '<button type="button" class="iap-retour' + cran() + '" data-iap-retour>← Applications</button>';
    h += '<div class="iap-tete"><span class="iap-ic iap-grand">' + icone(a) + "</span><div><h2>" + esc(a.nom) + '</h2><div class="iap-sous">' +
      esc(a.p.join(" + ") + " · " + req) + (o && o.version ? " · version " + esc(o.version) : "") + "</div></div></div>";
    h += '<p class="iap-desc">' + esc(a.desc) + "</p>";
    if (a.bientot) {
      h += '<p class="iap-actions"><span class="iap-bientot">Bientôt disponible</span></p>';
    } else if (iphoneSeul) {
      h += '<p class="iap-sync"><b>À utiliser avec SYNC.</b> ' + esc(a.nom) + " s'installe sur ton iPhone depuis ton Mac. Télécharge SYNC : " + esc(a.nom) + " est déjà dedans.</p>" +
        '<p class="iap-actions"><button type="button" class="iap-btn" data-iap-app="sync">Télécharger SYNC pour Mac</button></p>';
    } else if (o && o.url) {
      h += '<p class="iap-actions"><a class="iap-btn" href="' + esc(o.url) + '" download data-iap-dl="' + a.id + '">Télécharger pour Mac <small>' + poids(o) + "</small></a></p>";
    }
    if (a.caps) {
      h += '<div class="iap-galerie">' + a.caps.map(function (c) {
        return '<figure><img src="' + siteRoot() + "assets/apps/captures/" + c[0] + '" alt="' + esc(c[1]) + '" loading="lazy" decoding="async" width="517" height="1120" /><figcaption>' + esc(c[1]) + "</figcaption></figure>";
      }).join("") + "</div>";
    }
    if (a.et) {
      var deux = a.iph || iphoneSeul ? ["Sur l'iPhone", a.iph || IPHONE] : ["Première ouverture sur Mac", OUVRIR_MAC];
      h += '<div class="iap-colonnes"><div><h3>Comment l\'utiliser</h3><ol>' + a.et.map(function (e) { return "<li>" + esc(e) + "</li>"; }).join("") +
        "</ol></div><div><h3>" + esc(deux[0]) + "</h3><ol>" + deux[1].map(function (e) { return "<li>" + esc(e) + "</li>"; }).join("") + "</ol></div></div>";
    }
    return '<div class="iap-page iap-fiche">' + h + "</div>";
  }

  function licences() {
    return '<div class="iap-page iap-fiche"><button type="button" class="iap-retour' + cran() + '" data-iap-retour>← Applications</button><h2 class="iap-titre">Licences et sources</h2>' +
      '<p class="iap-desc">Les apps sont gratuites. Elles embarquent ces outils libres, sans modification ; leurs sources sont aux adresses indiquées.</p><dl class="iap-lic">' +
      LICENCES.map(function (l) { return "<dt>" + esc(l[0]) + "</dt><dd>" + esc(l[1]) + "</dd>"; }).join("") + "</dl></div>";
  }

  function lien(u) {
    if (!u) return "";
    return '<a href="' + esc(u) + '" target="_blank" rel="noopener">' + esc(u.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")) + "</a>";
  }
  function tableCr(titre, rows, col2) {
    if (!rows || !rows.length) return "";
    return '<h3 class="iap-cr-lab">' + esc(titre) + '</h3><table class="iap-cr-t"><thead><tr><th>Nom</th><th>' + esc(col2) + "</th><th>Licence</th><th>Source</th></tr></thead><tbody>" +
      rows.map(function (r) {
        return "<tr><td>" + esc(r[0]) + "</td><td>" + esc(r[1]) + '</td><td class="iap-cr-lic' + (r[4] ? " iap-cr-nc" : "") + '">' + esc(r[2]) + "</td><td>" + lien(r[3]) + "</td></tr>";
      }).join("") + "</tbody></table>";
  }
  var crId = "seek";
  function creditsHtml() {
    var a = APPS.filter(function (x) { return x.id === crId; })[0];
    var c = CREDITS[crId];
    var d = dl && dl[crId];
    var ver = (d && d.version) || c.ver || "";
    var rang = ORDRE_CR.map(function (id) {
      var x = APPS.filter(function (y) { return y.id === id; })[0];
      return '<li><button type="button" data-iap-cr="' + id + '" aria-pressed="' + (id === crId) + '">' + icone(x) + "<b>" + esc(x.nom) + "</b>" + (x.bientot ? "<em>bientôt</em>" : "") + "</button></li>";
    }).join("");
    return '<h2 class="sec">Crédits des applications</h2><ul class="iap-cr-rang">' + rang + "</ul>" +
      '<div class="iap-cr-fiche"><div class="iap-cr-ic">' + icone(a) + "</div><div>" +
      '<h3 class="iap-cr-nom">' + esc(a.nom) + '</h3><p class="iap-cr-ver">' + esc((ver ? ver + " · " : "") + c.plateforme) + "</p>" +
      '<p class="iap-cr-moi"><b>INFRA<i></i></b><span>' + esc(ROLES) + "</span></p>" +
      '<h3 class="iap-cr-lab">L\'app</h3><dl class="iap-cr-kv">' + c.kv.map(function (k) { return "<dt>" + esc(k[0]) + "</dt><dd>" + esc(k[1]) + "</dd>"; }).join("") + "</dl>" +
      tableCr("Modèles d'IA", c.modeles, "Auteur") + tableCr("Outils libres embarqués", c.outils, "Rôle") +
      (c.note ? '<p class="iap-cr-note">' + esc(c.note) + "</p>" : "") + "</div></div>";
  }
  function credits(el) {
    if (!el) return Promise.resolve(false);
    ensureCss();
    return load().then(function () {
      var page = el.querySelector(".icr-page");
      if (!page) return false;
      var box = page.querySelector(".iap-cr");
      if (!box) {
        box = document.createElement("section");
        box.className = "iap-cr";
        page.appendChild(box);
        box.addEventListener("click", function (e) {
          var b = e.target.closest("[data-iap-cr]");
          if (!b) return;
          crId = b.getAttribute("data-iap-cr");
          box.innerHTML = creditsHtml();
          track("app_credits", { app: crId });
        });
      }
      box.innerHTML = creditsHtml();
      return true;
    });
  }

  var vue = { nom: "grille" };
  function afficher(p) {
    if (!root) return;
    root.innerHTML = vue.nom === "fiche" ? fiche(APPS.filter(function (a) { return a.id === vue.id; })[0] || APPS[0]) : vue.nom === "licences" ? licences() : grille();
    if (p !== false && vue.nom !== "grille") {
      var tabs = document.querySelector("[data-bib-tabs]");
      var top = tabs ? tabs.getBoundingClientRect().top + window.scrollY : 0;
      if (window.scrollY > top) window.scrollTo(0, top);
    }
  }
  function onClick(e) {
    var t = e.target.closest("[data-iap-app],[data-iap-retour],[data-iap-filtre],[data-iap-licences],[data-iap-dl]");
    if (!t || !root || !root.contains(t)) return;
    if (t.hasAttribute("data-iap-dl")) return track("app_download", { app: t.getAttribute("data-iap-dl") });
    if (t.hasAttribute("data-iap-filtre")) { filtre = t.getAttribute("data-iap-filtre"); vue = { nom: "grille" }; return afficher(false); }
    if (t.hasAttribute("data-iap-retour")) { vue = { nom: "grille" }; return afficher(); }
    if (t.hasAttribute("data-iap-licences")) { vue = { nom: "licences" }; return afficher(); }
    vue = { nom: "fiche", id: t.getAttribute("data-iap-app") };
    track("app_open", { app: vue.id });
    afficher();
  }

  window.InfraApps = {
    render: function (panel) {
      ensureCss();
      root = panel;
      if (!root.__iap) {
        root.__iap = true;
        root.addEventListener("click", onClick);
      }
      root.innerHTML = '<p class="bib-empty">Chargement…</p>';
      return load().then(function () {
        if (root === panel) afficher(false);
      });
    },
    accueil: function () {
      vue = { nom: "grille" };
    },
    // Ligne des applications de l'accueil (accueil.js) : mêmes apps, mêmes phrases.
    liste: function () {
      return APPS.map(function (a) {
        return { id: a.id, nom: a.nom, ligne: a.ligne, bientot: !!a.bientot, ios: !!a.ios && !a.icMac };
      });
    },
    credits: credits,
    // « Licences et sources » du bas de l'accueil (accueil.js) : l'onglet s'ouvre sur cette page.
    licences: function () {
      vue = { nom: "licences" };
    },
    // Gestes de retour (bibliotheque.js, INFRA 19/12/2026) : fiche d'app ou licences ouvertes ? et y revenir.
    profond: function () {
      return vue.nom !== "grille" && !!root && root.isConnected;
    },
    retour: function () {
      if (vue.nom === "grille") return false;
      vue = { nom: "grille" };
      track("app_back", { via: "geste" });
      afficher();
      return true;
    },
    ouvrir: function (id) {
      vue = { nom: "fiche", id: id };
      track("app_open", { app: id, depuis: "accueil" });
    }
  };
})();
