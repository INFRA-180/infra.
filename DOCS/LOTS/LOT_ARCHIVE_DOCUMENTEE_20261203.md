---
date: 2026-12-03
type: LOT
état: en_cours — étape 1 (plugins) en ligne v504 ; étape 2 (analyse acoustique) prototype fait sur 3 morceaux, rien publié
agent: Claude (session « Archive musicale documentée »)
---

# Lot Archive musicale documentée (03/12/2026)

Vision : **les deux (Mac et iPhone)** — le site devient une archive où un humain ou un LLM peut creuser
chaque morceau (crédits vrais, samples, mesures du son), sans alourdir le lecteur ni la PWA.
INFRA : « go pour les autres étapes, étape par étape » (03/12). Plan d'origine : la demande en 10 points du 03/12.

## Registre (liste entière)

| # | Demande | État |
|---|---|---|
| 1 | Audit de l'existant et proposition d'architecture | fait (03/12, lecture seule) |
| 2 | ΣΦΡΑΓΙΣ : vérifier le déverrouillage | **fait** : en ligne, deux réponses acceptées, une formulation refusée (à décider par INFRA) ; contrôle anti-fuite OK |
| 3 | Plugins : présent / éteint / piste qui joue / automatisé / réglé autrement que le template / incidence | **fait** : prototype sur 3 morceaux puis tout le catalogue |
| 4 | Plugins : comparer aux templates Ableton | fait dans le prototype (template le plus ressemblant parmi 29) |
| 5 | Plugins : généraliser au catalogue et corriger les crédits du site | **en ligne v504** (`df972506`) — INFRA : « oui mais enlève ceux qui sont inactifs » : les inactifs ne sont plus affichés du tout |
| 6 | Analyse acoustique locale (niveau, crête, graves 40-70 Hz, stéréo, tempo, tonalité…) | **prototype fait** sur H2o, AKIRA, MARJOLAINE (INFRA : « go, installe les outils ») — tout le catalogue : à lancer |
| 7 | Comparaison sample / production (niveaux d'origine et égalisés) | **prototype fait** sur MARJOLAINE, LOUISIANA, H2o (`compare.py`) — généralisation : à décider |
| 8 | llms.txt + index JSON léger + fiche par morceau | **en ligne v509** (`036c5a9a`) |
| 9 | Flux audio pour outils externes | **en attente d'une décision** : publier les adresses directes ouvre le téléchargement en masse (quota Cloudflare, limites du Worker) |
| 10 | Philosophie de production (intention, pas mesure) | à faire, dictée par INFRA |
| 11 | Mode technique sur la page du morceau | **maquette V1** (`DOCS/maquettes/mode-technique/`) : bloc « Son » replié dans la fiche Crédits — **validée par INFRA (« parfait », 03/12)** ; lien privé https://claude.ai/artifact/RtGcbvpkJmkDv5WfffiVrc ; **codé et en ligne v511** (`1f921432`, INFRA : « go pour coder le mode technique ») |

## Étape 1 — plugins (prototype)

Outil : `_private/tools/credits/plugins-etat.py` (privé, lecture seule des .als et des templates).
Sortie : `_private/tools/credits/plugins-etat.json` (privée : contient les chemins réels).

Résultats (effets visibles, hors outils Ableton masqués sur le site) :

| Morceau | Le site affiche | Sans effet sur le son (éteint ou piste muette) | Incidence probable |
|---|---|---|---|
| H2o | 64 | 38 sur 73 | 1 (projet de 2022, aucun template proche) |
| AKIRA | 47 | 40 sur 51 | 11 |
| MARJOLAINE | 78 | 34 sur 88 | 39 |

Exemples affichés aujourd'hui alors qu'ils ne servent jamais dans le morceau : AKIRA — Decapitator, Pro-MB,
Rev PLATE-140 ; MARJOLAINE — Radiator, Overdrive, Pultec EQP-1A, SSL E Channel Strip.

Méthode : piste qui joue = clip dans l'arrangement et son non coupé (piste et groupe) ; retour = une piste qui
joue y envoie ; allumé effectif = le plugin et tous ses racks ; automatisé = enveloppe à au moins deux valeurs ;
réglages comparés par empreinte, sans identifiants ni affichage. Bruit mesuré : 1 écart sur 80 entre deux
templates presque identiques.

Limites : un plugin allumé mais réglé à plat n'est pas détecté ; « incidence » reste une estimation (rien n'est
écouté) ; clips de session non comptés ; le template d'origine n'est pas écrit dans le .als.

Suite proposée : le catalogue commun (`CATALOGUE_MUSIQUE`, autre session) devrait porter ces états pour tous les
projets (aujourd'hui l'état est calculé à part, dans `plugins-etat.py`).

## Étape 1 — en ligne (v504, 03/12)

- 267 projets relus (aucune erreur) ; 288 morceaux vérifiés, aucun gardé sans vérification.
- Crédits : 20 645 → 10 404 effets ; 4 715 → 2 923 pistes (muettes ou vides retirées) ; 166 → 140 plugins.
- Jamais actifs nulle part, donc retirés : notamment Waves Tune (toutes versions), Rev PLATE-140, Phaser BI-TRON, BlackAsh SC-5, Vocal Rider (instruments : affichés à part, inchangés).
- `build-credits.py` lit maintenant `plugins-etat.py` (cache privé `plugins-etat-cache.json`) : la mise à jour automatique garde le filtre ;
  un projet n'est relu que s'il a changé (date + taille).
- Tests : release-audit 27 contrôles verts, frontière publique OK, ΣΦΡΑΓΙΣ OK.

## Étape 2 — analyse acoustique (prototype, 03/12)

Outils installés avec l'accord d'INFRA, dans `_private/tools/acoustique/.venv` (Python 3.11, numpy, scipy, librosa ;
privé, hors Git). FFmpeg 8 (Homebrew) pour le niveau EBU R128. Analyseur : `_private/tools/acoustique/analyse.py`.
Source : le fichier publié de la bibliothèque Music (lecture seule) ; 302 morceaux sur 303 retrouvés (manque H 1.008 n° 6).
Sortie : `_private/acoustique/<album>/<NN>.json`, ≈ 50 Ko par morceau, schéma `infra-acoustique/1`, avec unités,
méthodes, nature (mesure / estimation), limites, version, date et sha256 du fichier. Rien de publié pour l'instant.
Incrémental : un morceau n'est refait que si son fichier ou la version de l'analyseur change. ≈ 15 s par morceau.

| Morceau | LUFS intégré | True peak | LRA | Part 40-70 Hz | Tempo estimé / projet | Tonalité (confiance) |
|---|---|---|---|---|---|---|
| H2o | -7,9 | -0,1 | 3,2 | 32 % | 129,2 / 130 | ré mineur (0,18) |
| AKIRA | -15,4 | **+2,5** | 13,3 | 48 % | 117,5 / 119 | mi mineur (0,06, faible) |
| MARJOLAINE | -9,1 | -0,1 | 11,9 | 32 % | 123 / 120 | do♯ mineur (0,07, faible) |

Constats : AKIRA publié est un **MP3 qui dépasse 0 dBFS au décodage** (+2,5 dBTP) — ancien master, à signaler à INFRA.
Graves sous 120 Hz quasi mono partout (corrélation ≥ 0,99 sous 70 Hz). Sections de MARJOLAINE toutes les ≈ 32 s
(16 mesures à 120 BPM : cohérent avec les samples longs).

Limites (écrites dans chaque fiche) : pas de séparation de sources (zones de fréquences, pas d'instruments) ; tempo
au double/à la moitié possible ; tonalité souvent peu sûre ; sections = estimation ; un MP3 est mesuré tel quel.
Piège : FFmpeg 8 ne sort les mesures par 100 ms qu'avec `-v verbose`.

## Étape 3 — voix et métadonnées (03/12)

- INFRA : « Black Stallion, Osiris, PBB… y'a des voix ; mettre d'où viennent les a cappella, artiste, morceau ».
  Cause : l'ancien relevé partait du classement des samples. Nouvel outil `_private/tools/credits/voix-projets.py`
  (pistes au rôle « voix » qui jouent, fichier retrouvé par l'index des sons, étiquettes lues en lecture seule,
  nettoyage des noms de chaînes/sites pris pour l'artiste). **En ligne v505** (`09865168`) : voix créditées sur
  235 morceaux (121 avant). 85 voix « à vérifier » non publiées (fichiers « titre-acapella.wav » sans artiste),
  6 boucles de banques de sons écartées. À reprendre : entrées de l'ancien relevé déjà en ligne et mal formées
  (« 32 — BOULOT » inversé, « Veces Jxasito »).
- Métadonnées « vraie sortie » validées par INFRA pour téléchargements + pages (flux d'écoute inchangés) :
  date = fin du projet de la dernière piste (date isolée > 60 j écartée ; ASPASIE → 09/2025 ; 𒁀𒆷𒂵 𒈜 = date de 𒀭𒉣𒆠) ;
  phrase « ℗ <année> INFRA. · Non commercial · Samples et voix : © leurs auteurs ».
  Genre : toutes les pistes ont des voix → « Hip-Hop/Rap » partout, « Hip-Hop instrumental » pour 𒁀𒆷𒂵 𒈜 (à confirmer).
- Idée d'INFRA (IDEES) : NAFAS — نَفَس, nom de son esthétique ; proposé en « regroupement » (champ Grouping) et
  page de philosophie, pas en genre. Recherche rapide : pas d'artiste hip-hop connu de ce nom.

## Étape 3 — suite (03/12) : voix corrigées, métadonnées en ligne

- INFRA : « ok pour NAFAS en regroupement, vas-y pour les métadonnées, et Zé Pequeña par exemple ».
- Voix corrigées **v506** (`d66fba50`) : `_private/tools/credits/voix-corrections.json` (clé « slug|n|titre » →
  [titre, artiste] ou null), sources = titre public de la vidéo liée (oEmbed YouTube) ou nom du fichier ;
  règle Zé Pequeña (son nom dans le titre = inversion) ; doublons retirés. 278 voix sur 235 morceaux.
- Métadonnées : `_private/tools/metadonnees.py` → `metadonnees.json` (date, genre, droits ; regroupement NAFAS) ;
  module commun `_private/tools/album-meta.js` branché dans `update-album-seo.js`, la synchro
  (`sync-itunes-r2-catalog.js`, rendu SEO seulement) et `build-downloads.js`.
  - Pages **v507** (`37b96c0f`) : schema.org datePublished, genre, copyrightNotice, keywords NAFAS, byArtist par
    morceau, **isBasedOn** = samples et voix d'origine avec artiste et lien.
  - Téléchargements : étiquettes date, genre, grouping NAFAS, copyright, commentaire « Voix : … · Sample : … ·
    Crédits : lien » ; envoi R2 de tous les albums lancé le 03/12 (l'ancienne version est effacée après).
  - Flux d'écoute : inchangés (choix d'INFRA).
- À reprendre : `check-audio-catalog.js` signale 40 écarts sur la grille de l'accueil, identiques avant ce lot
  (contrôle ancien, hors `npm test`).

## Étape 4 — comparaison sample / production (prototype, 03/12)

INFRA : « continue avec la comparaison » ; « t'as pas les vrais masters sur le site, moi c'est de l'AIFF » ;
« des fois je duplique le sample et isole la basse pour avoir les hauts sans, et sur la basse je traite » (méthode
déclarée, rangée aussi dans la philosophie de production).

Outil : `_private/tools/acoustique/compare.py` (lecture seule). Sources locales seulement : original du sample
(manifeste des extraits) et master AIFF de la bibliothèque Music — jamais les AAC du site. Le passage est rejoué
comme dans Ableton (clip du projet : warp → étirement au tempo + transposition ; sans warp → vitesse et hauteur
liées), recalé par corrélation (sinon position du projet, signalée), comparé sur deux fenêtres : entrée du sample
et passage le plus fort du morceau. Niveaux d'origine + niveaux égalisés en loudness (gain unique, pas de compression).
Lecture (estimation) d'après les pistes qui jouent, les plugins actifs, et le doublage du sample sur la piste 808.

| Morceau | Lecture principale |
|---|---|
| MARJOLAINE (Buster) | passage fort : graves +10 dB (sample doublé en 808), 1–4 kHz −6 dB (sample en retrait sous la voix), stéréo plus étroite |
| LOUISIANA (Reg Guest Syndicate) | graves ≈ sample : la basse est le sample lui-même (copie 808) ; attaques ×1,7 (hihat, perc) |
| H2o (Núñez & Cabrujas) | sample mono, recalage incertain → marqué « peu fiable » |

Sortie privée : `_private/acoustique/comparaisons/<album>/<NN>-<id>.json` (schéma `infra-comparaison/1`). Rien publié.
Limite : sample transformé par calcul (pas le rendu d'Ableton) ; pistes MIDI sans horaires.
À voir : AKIRA est un MP3 dans la bibliothèque Music alors que des exports AIFF existent (« Akira 6.aif ») — lequel est le master ?

## Calculs longs : reprise (INFRA, 03/12 : « les calculs en arrière-plan risquent d'être coupés plusieurs fois »)

Tous reprenables : une relance saute ce qui est déjà fait (empreinte du fichier + version de l'outil).
- Analyse acoustique : `cd _private/tools/acoustique && nice -n 15 .venv/bin/python analyse.py`
- Comparaison sample / morceau : `cd _private/tools/acoustique && nice -n 15 .venv/bin/python compare.py --tout`
- Téléchargements enrichis : `node _private/tools/build-downloads.js --upload` (les fichiers déjà envoyés ne sont pas renvoyés ;
  l'ancienne version d'un album n'est effacée qu'après l'envoi complet de la nouvelle).

## AKIRA : quel master ? (03/12, en attente d'INFRA)

INFRA : « Akira 6 V2, que tu vas remplacer dans Music ». Vérification avant de toucher à la bibliothèque :
le MP3 publié (2:45) est identique à **Akira 4 Master** (ressemblance 0,98, même durée), pas à Akira 6 V2
(2:21, ressemblance 0,57 : autre version). Remplacement suspendu jusqu'à confirmation.
- **Fait (03/12)** — INFRA : « Akira 4 Master ». Copie de `Akira 4 Master.aif` (export d'origine intact) en
  `Infra_/ALEXANDRIA/02 AKIRA.aif` ; le morceau de Music (même identifiant, titre, n°, pochette) pointe dessus ;
  l'ancien MP3 est dans la corbeille. Music refermé (il était fermé). Réanalysé : le master lui-même monte à
  **+2,5 dBTP** (fichier flottant 32 bits) → saturation à la conversion AAC et chez les lecteurs : signalé à INFRA.
  La synchro automatique doit refaire le flux d'AKIRA.
- **Comparaison sur tout le catalogue (03/12)** : 182 samples comparés (355 fenêtres, 209 recalées par corrélation,
  les autres sur la position du projet et marquées). ≈ 70 samples sautés (original ou clip introuvable dans le
  projet) — une relance de `compare.py --tout` les listera. 80 samples sont doublés sur une piste 808
  (méthode déclarée par INFRA). Au passage le plus fort (78 fenêtres fiables), écart médian morceau − sample
  égalisé : graves 40–70 Hz **+10 dB**, 1–2 kHz ≈ 0, 2–4 kHz +3 dB.
- Synchro auto bloquée à la publication d'ALEXANDRIA (AKIRA) : les pages ATRIUM (30/11) n'étaient pas mises à
  jour au changement de version → audit en échec. Corrigé dans `sync-itunes-r2-catalog.js`
  (`updateAppRuntimeAssets` traite `apps/` et `atrium/`) ; audit v508 vert, reprise automatique en cours.
- **Analyse acoustique complète (03/12)** : 302 morceaux sur 303 (manque H 1.008 n° 6, fichier absent de Music).
  Loudness médiane −10 LUFS (−17,4 à −5,2). Au-dessus de 0 dBTP : AKIRA (+2,5, dans le master), TOKAMAK, Pedicure,
  PROMESSE (+0,1). Tempo d'accord avec le projet Ableton : 209 / 266. Part médiane 40–70 Hz : 32 %.

## Étape 5 — llms.txt et fiches (en ligne v509, 03/12)

- Générateur `_private/tools/build-llm.py` (textes dans `_private/tools/llm-textes/`), déterministe (relance sans
  changement = aucun fichier modifié), refuse toute sortie contenant un chemin privé ou l'énigme.
- En ligne et relus (200) : `llms.txt` (6 Ko), `llm/index.json` (73 Ko), 303 fiches `llm/morceaux/<album>/<NN>.json`
  (≈ 12 Ko), `llm/schema.md`, `llm/methode.md` (intentions déclarées, NAFAS, sample doublé).
- À relancer après une analyse ou une comparaison nouvelle : `python3 _private/tools/build-llm.py` puis version + push.
- AKIRA : génération de la synchro (bloquée par ATRIUM) publiée à la main **v508** (`65bc459e`) ; flux vérifié en
  ligne (206, audio/mp4, 6,6 Mo). Format d'une adresse de flux : `https://infra180-api.pages.dev/audio/<src de tracks.json>`.
- Point 9 (adresses directes des flux pour outils externes) : toujours en attente d'une décision d'INFRA.

## Noms (INFRA, 03/12) : ANEMARE · INFRA. · NAFAS · ANFAS POROS

- INFRA : « ANEMARE — la maison de disques ; INFRA. — l'artiste ; NAFAS — l'esthétique ; ANFAS POROS — la philosophie
  de transmission » ; « oui vas-y, ANEMARE en label ». (Proposés puis écartés : LVDS — La Vie Devant Soi, titre du
  roman de Romain Gary, peu trouvable ; INFRAROUGE-360.) Recherche rapide : aucun label ANEMARE trouvé ; pas d'INPI.
- Signalé à INFRA : ANEMARE contient « le vent », proche d'une réponse de l'énigme (choix laissé à INFRA).
- **En ligne v510** (`3e6ce4fe`) : pages d'album `publisher` ANEMARE ; fiches et index LLM `label` ; méthode : les quatre noms.
- Téléchargements : champ iTunes `LABEL` = ANEMARE (FFmpeg ne l'écrit pas → `_private/tools/tag-label.py`, mutagen
  dans `acoustique/.venv`) ; ℗ gardé tel que validé (« ℗ <année> INFRA. »). Renvoi R2 lancé le 03/12.
- Proposé, sans réponse : disque 1/1, BPM du projet, ReplayGain, mention « explicite » (liste à donner par INFRA).

## Étape 6 — mode technique en ligne (v511, 03/12)

- `public/assets/js/credits.js` : bloc replié « Son » dans la fiche Crédits d'un morceau, identique à la maquette V1
  (style repris de la fiche, couleurs du thème pour le bouton A/B appuyé). Fiche `llm/morceaux/<album>/<NN>.json`
  demandée à l'ouverture de la fiche Crédits du morceau (le résumé du bloc en a besoin), contenu rendu à l'ouverture du bloc.
- A/B : Morceau = flux AAC publié à la position de la fenêtre ; Sample = extrait déjà publié (Samples), calé sur le
  passage ; relais A↔B au même endroit ; « Même volume » baisse le plus fort ; un seul `new Audio()` créé au toucher,
  lecteur principal mis en pause, arrêt à la fermeture / au changement de vue ; fin automatique après la fenêtre.
- `build-llm.py` : `passage_du_sample_s` et `lecture_courte` par fenêtre.
- Vérifié : local (Mac 440 px et iPhone 375 px, sans débordement ; A/B testé muet : morceau à 2:08, sample au même
  endroit, rappui = pause, lecteur principal en pause), puis en ligne v511 (bloc rempli, mêmes lectures). Pas d'essai
  sur un vrai iPhone : à faire par INFRA. Télémétrie : `credits_son`, `credits_ab`.
- Téléchargements avec LABEL ANEMARE : 33 albums envoyés, aucune erreur ; vérifié en téléchargeant le zip
  d'ALEXANDRIA en ligne : AKIRA (master Akira 4, 2:45) porte LABEL=ANEMARE, genre, date, NAFAS, ℗.
- **Genre = NAFAS** (INFRA, 03/12 : « non, le genre c'était un genre qu'on avait créé »). Source commune : `genre`
  NAFAS + `genre_proche` Hip-Hop/Rap (instrumental : Hip-Hop instrumental). Pages : genre [NAFAS, Hip-Hop/Rap] ;
  fichiers : genre NAFAS (regroupement NAFAS gardé) ; fiches, llms.txt, méthode, schéma mis à jour. **En ligne v512**
  (`886da7f7`, déploiement relancé après l'erreur passagère GitHub « No artifacts named github-pages »).
  Renvoi des téléchargements lancé.
  Téléchargements renvoyés (33 albums, aucune erreur) ; zip PECHES vérifié en ligne : genre=NAFAS, LABEL=ANEMARE.

- 04/12 · « garde NAFAS seul, enlève hip-hop » → fait (v513) : genre proche retiré des pages, des fiches LLM et de llms.txt ; vérifié en ligne. Téléchargements inchangés (déjà NAFAS seul).
