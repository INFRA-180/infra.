# Cadrage — Mix partout, radio, radio ultime, réglages du visiteur (21/11/2026)

Brainstorming en lecture seule (Claude). Rien codé. Aucune maquette avant « go » d'INFRA.
Ne touche pas au lot Samples/Mix en cours (`LOT_SAMPLES_20261119.md`, `prep-mix-v2`).

## Vision en une phrase (validée par INFRA le 21/11)

Sur le site, **Mac et iPhone (les deux)**, le visiteur choisit **une fois**, dans ses **Réglages**,
*ce qu'il écoute* (l'album, la radio de tout INFRA, ou la radio avec les samples) et
*comment ça s'enchaîne* (net, ou en Mix avec transition) ; le site s'en souvient sur son appareil.

## Avis franc

Cohérent : les 4 idées n'en font qu'une, « comment la musique s'enchaîne ».
Pour que ça reste simple, ne pas créer 4 fonctions séparées mais **2 réglages** :

| Réglage | Choix |
|---|---|
| **Écouter** | Album · Radio (tout INFRA) · Radio + samples (radio ultime) |
| **Transitions** | Aucune · 2 mesures · 4 mesures, + effet (Fondu, Reverb, Écho, Basses, Hasard) |

Le Mix devient un réglage qui s'applique partout, pas une section de plus.
La radio ultime existe presque déjà : c'est le Mix de Samples (sample → son morceau), étendu à tout.

## Ce qui existe (prouvé dans le code)

- Modes de lecture : album, aléatoire de l'album, **radio** = tout INFRA au hasard
  (`src/js/audio-radio/play-modes.js`). Bouton radio « ((•)) » : `RADIO_ICON`, `src/js/scripts.js:473`,
  à côté du bouton aléatoire (mini-lecteur `transport-ui/mini-player.js`, grand lecteur `now-playing.js`).
- Moteur des transitions : `samples-mix-core.js` (fonctions pures, testées), pour l'instant dans la
  branche `prep-mix-v2` seulement ; options gardées dans `infra-samples.mixo` (stockage local).
- Morceaux d'INFRA : lus par un `<audio>` ; le visualiseur branche déjà ce `<audio>` sur Web Audio
  (`src/js/audio-visualizer.js`, `crossOrigin` anonyme).
- Tempo : présent pour les samples (`samples.json`, 143 `bpm`), **absent du catalogue des morceaux**
  (`catalog.json`).

## Risques de complexité

1. **iPhone, fondus des morceaux d'INFRA** : volume du `<audio>` verrouillé → entrée nette.
   Piste (supposée, non vérifiée) : passer le son par Web Audio (le visualiseur le fait déjà) et
   faire le fondu avec un gain. Risque : lecture écran verrouillé / app en arrière-plan sur iPhone,
   à essayer sur un vrai iPhone avant de promettre.
2. **Deux moteurs** : morceaux (`<audio>`, gros code de télémétrie) et samples (Web Audio, extraits R2).
   La radio ultime doit enchaîner les deux dans une seule file : c'est le plus gros morceau.
3. **« 2 / 4 mesures » demande le tempo de chaque morceau d'INFRA** : à tirer des projets `.als`
   (l'outil `temps.py` le lit déjà pour les morceaux samplés). Sans tempo : durée fixe de secours.
4. **Écran verrouillé** (Media Session) : titre, pochette et « suivant » doivent rester justes
   pendant un sample comme pendant un morceau.
5. **Ordre des lots** : attendre que le Mix V2 de Samples soit en ligne, puis réutiliser le même
   cœur et **une seule clé d'options** pour tout le site (reprise de `infra-samples.mixo`).
6. Stockage local (pas de cookie) : aucun bandeau de consentement nécessaire ; si effacé, retour
   aux réglages par défaut sans erreur.

## Choix pour INFRA (QCM, recommandé en premier)

**21/11 VALIDÉ par INFRA : « Oui, tout en (a) »** → Mix = réglage partout ; bouton mode en mots ;
radio ultime = sample puis son morceau, au hasard ; Réglages en feuille (⋯ du grand lecteur + lien
Bibliothèque) ; iPhone = coupe nette sur le temps puis essai de vrais fondus ; 1er Play = Album.

1. **Où vit le Mix ?** (a) un réglage « Transitions » valable partout · (b) un bouton Mix dans chaque lecteur · (c) seulement en radio.
2. **Picto radio ?** (a) un seul bouton « mode » qui ouvre un petit menu **écrit en mots** (Album · Aléatoire · Radio · Radio + samples) · (b) garder 2 boutons, nouveau picto + nom au survol · (c) le mot « Radio » à la place du picto.
3. **Radio ultime ?** (a) comme le Mix : un sample puis son morceau, au hasard sur tout · (b) mélange libre morceaux et samples · (c) morceaux surtout, un sample de temps en temps.
4. **Où sont les Réglages ?** (a) une feuille « Réglages » ouverte depuis le ⋯ du grand lecteur et un lien discret en bas de la Bibliothèque · (b) une vraie page dans le menu · (c) une roue crantée en haut à droite.
5. **iPhone ?** (a) d'abord coupe nette calée sur le temps, puis essai de vrais fondus (Web Audio) sur un vrai iPhone · (b) tout passer en Web Audio d'emblée · (c) Mix sur Mac seulement.
6. **Lecture au départ** (1er Play d'un visiteur) : (a) Album · (b) Radio · (c) Radio + samples.

## Lots proposés (après le Mix V2 de Samples)

1. Bouton « mode » en mots (remplace « ((•)) » + aléatoire) — petit, rapide.
2. Feuille Réglages + stockage local (une seule clé, défauts sûrs).
3. Mix pour les morceaux d'INFRA sur Mac (tempo des morceaux d'abord).
4. Radio ultime (une file, deux moteurs).
5. Essai iPhone des vrais fondus (Web Audio), derrière un interrupteur.
Télémétrie dès le lot 1 : choix de mode, réglage changé, transition jouée, erreur (sans titre).

## Checklist pour la maquette (avant « go maquette »)

- Lire `UX/PRINCIPE.md` et `UI_LIBRARY/CHARTE/README.md` ; reprendre le style validé du Mix V2
  (`MAQUETTE_SAMPLES_MIX_V2_20261120.html`, lecture seule).
- **Capturer le vrai site** d'abord : mini-lecteur et grand lecteur actuels, Mac et iPhone.
- Écrans à dessiner, **Mac et iPhone** : mini-lecteur avec le bouton mode ; menu mode ouvert ;
  grand lecteur en radio ultime (pendant un sample / pendant un morceau / pendant la transition) ;
  feuille Réglages ; « À suivre » mélangé (sample / morceau reconnaissables).
- États : 1re visite (défauts), réglage retenu au retour, réglages effacés, iPhone sans fondu
  (dire simplement « coupe nette sur iPhone » ou rien ?), hors ligne.
- Thèmes clair et sombre ; gestes : glisser vers le bas pour fermer la feuille, Échap, clavier.
- Textes exacts des choix (mots d'INFRA) ; aucun rond ni carré derrière les boutons (validé 19/11).
- Écran verrouillé iPhone : ce qui s'affiche pendant un sample.

## Registre de la demande du 21/11

| # | Demande d'INFRA | Statut |
|---|---|---|
| 1 | Mode Mix dans tout le site (ses propres morceaux avec transitions) | retours intégrés dans la maquette finale (LOT_SAMPLES T27-T34) |
| 2 | Picto radio « ((•)) » pas intuitif → à revoir | retours intégrés dans la maquette finale (LOT_SAMPLES T27-T34) |
| 3 | Radio ultime : toutes les tracks + les samples mélangés | retours intégrés dans la maquette finale (LOT_SAMPLES T27-T34) |
| 4 | Page d'options du visiteur, retenue sur son appareil | retours intégrés dans la maquette finale (LOT_SAMPLES T27-T34) |

## Maquette V1 (21/11, après « Go maquette »)

`DOCS/maquettes/MAQUETTE_MIX_RADIO_REGLAGES_V1_20261121.html` + `.md` (tableau des options, mesures,
questions ouvertes) ; captures dans `DOCS/maquettes/sources_MIX_RADIO/`. Écart au choix 2(a) :
le mode en mots est **en haut au centre** du lecteur, pas dans la rangée (trop long à côté de
« précédent ») — à confirmer par INFRA.

## Suite (21/11) : maquette finale dans la discussion Samples

La V1 est remplacée par `DOCS/maquettes/MAQUETTE_FINALE_SAMPLES_MIX_RADIO_20261121.html` + `.md`
(Samples + Mix + radio + Réglages réunis), registre `LOT_SAMPLES_20261119.md` T27 à T34.
Retours d'INFRA sur la V1, intégrés dans la finale : mode = picto au centre ; ⋯ du haut enlevé,
engrenage ⚙ à côté du cœur ; aléatoire et radio restent en bas, Répéter dans le menu du mode ;
menus et Réglages en cartes transparentes ; ⋯ sur la ligne Accueil/Albums (Réglages, Crédits,
Thème) ; pochettes l'une sous l'autre, flèche courte ; plus de picto d'effet à chaque transition ;
picto Mix = boucle infinie. Suivi de ce sujet : désormais dans `LOT_SAMPLES`.
