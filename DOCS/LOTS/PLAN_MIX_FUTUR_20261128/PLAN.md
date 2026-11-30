# Mix du futur (28/11/2026, Claude + 5 agents)

## Registre
- V1 · « Travaille à fond les bugs et les transitions entre morceaux du mode Mix » — ouvert.
- V2 · « Un mode Mix du futur, hyper réaliste » — ouvert.
- V4 · « Le mode Mix remplace le mode radio, symbole infini ; appui long sur le bouton radio → choisir Radio ou Mix ; dans tous les espaces de lecture, en plein écran » — avis demandé, maquette à faire après le moteur. Doute : T29 (21/11) disait « plus infini, une boucle fermée ».
- V5 · « Sur les samples ça marche bien » — retour positif (Samples, 28/11).
- V6 · « Mode Mix / radio aléatoire ? Comment travailler les modes de lecture ? » — avis demandé.
- V7 · « Séparer les deux dans le site : le Mix (sample → morceau) seulement dans Samples ; pour mes musiques, un réglage pour choisir le mode des transitions en aléatoire ; par défaut un Mix aléatoire ; dans un album (dossier), autre logique » — à confirmer (QCM), maquette.
- V8 · « Accueil du Mix : les 3 pochettes s'ouvrent en rosace au survol » — maquette.
- V9 · « Animations au survol des morceaux et des samples, pas inutiles, qui font plaisir » — maquette.
- V10 · « Afficher le BPM du sample original quand il joue (The Ballad 87), puis celui de ma track (ARROSE 97) » — fait, en ligne v490 (`c36141a`).
- V11 · « Pas vraiment de transition entre le sample et ma musique ; il y en a une entre la fin de mon morceau et le sample » — INFRA choisit (28/11) : **vraie transition sample → morceau, choisie par Auto**, calée sur le temps (remplace l'entrée nette 0,35 s validée le 27/11). Lot F5.
- V12 · « Albums en mode Sample à retravailler (je ne m'y retrouve pas) : comme WhoSampled, voir toute la track avec les timecodes où les samples entrent, cliquables ; en Mix garder seulement l'extrait » — maquette (section Samples).
- V13 · « Crédits complets (mes rôles, samples, version d'Ableton, VST) + clic droit + section Crédits, nouvelle discussion, 5-6 agents » — confié à la session `credits-complets` (28/11).
- V14 · « Soleil qui se lève : 2 samples affichés, j'en entends un ; vérifie tous les projets Ableton » — agent de vérification lancé (rapport `V14_VERIF_SAMPLES.md`).
- V14b · « LIN (CYBERPUNK) : le sample I Had No Right ne semble pas le bon » — transmis à l'agent de vérification, en priorité (avec contrôle « mauvais lien YouTube » sur les 254).
- V21 · « Shajar al-Durr (ASASE YAA) : le sample n'est pas en entier » — cause : le projet ne prend que 8 s de The Astounding Eyes of Rita (52,3-60,3). INFRA choisit (28/11) : **30 s minimum** du morceau original, élargi autour du passage samplé depuis un début de phrase (67 samples concernés) ; audio des originaux à retélécharger (accord donné). Avec V17, après V14.
- V22 · « On travaille pour du vrai, niveau cinématographique : on est là pour présenter les choses » — principe du lot (présentation soignée de chaque sample).
- V23 · « Originaux pris dans mes projets Ableton (Samples/Imported), pas de téléchargement » — validé (28/11).
- V24 · « Une version : le sample, puis le début de la vraie track de l'a cappella, puis ma track — voir ce que j'ai transformé ; deux modes : Mix avec a cappella / Mix samples seuls ; comment l'intégrer dans l'interface ? » — INFRA choisit (28/11) : **deux piles sur la page Mix** (« Samples » et « + A cappella ») ; l'étape a cappella = **le début du vrai morceau d'origine de la voix** (30 s, depuis le fichier du projet, sinon YouTube). Chaîne : sample → morceau d'origine de l'a cappella → ta track ; lecteur à 3 pochettes / 3 segments. Morceaux sans a cappella : pas dans la 2e pile. Lot F7, après les transitions (maquette d'abord).
- V25 · « Sample → mon morceau : il faut une transition, reverb ou autre, si on l'a choisie » — transmis à l'agent moteur 2 : l'effet choisi s'applique dans les deux sens ; Auto décide seulement en réglage Auto.
- V26 · « La transition, quand elle se finit, doit se finir mieux, pas aussi brut (mais c'est bien) » — transmis à l'agent moteur 2 : queues d'effet qui décroissent, retours en rampe, test anti-saut.
- V27 · « En mode Samples, mettre en avant les samples, pas mes tracks : les découvrir à l'envers ; un clic = un mode, une track » — INFRA choisit (28/11) : **mur rangé par année du sample** (frise des décennies, pochette du sample en grand, ta track en petit dessous) ; **toucher = sample (30 s) → transition → ta track, puis stop** (Suivant possible). Maquette avec V12 (timecodes façon WhoSampled), V8, V9, V24.
- V28 · « Catalogue automatique de mes projets Ableton (crédits, exports, version, frise), logiciel tiers ? » — confié à la session `catalogue-ableton` (28/11).
- V29 · « Mise à jour automatique des samples et crédits à chaque nouveau morceau » — confié à la session `maj-auto-samples` (28/11).
- V30 · « Les samples cachés (très bas dans le mix, ex. Rainy Saturday à −11 dB dans Soleil qui se lève), on pourrait les cacher derrière un geste ou un bouton, pour les découvrir ; il n'y en a pas énormément » — idée retenue pour la maquette : pastille « +1 caché » sur la pochette, toucher = révéler ; liste après V14.
- V14 (résultat, 29/11) : LIN relié au mauvais projet (Ligne.als, 139 s ≠ 199 s) ; Soleil : Rainy Saturday caché −11 dB ; 187 audibles, 10 inaudibles, 57 douteux ; cause : volume jamais lu + 15 projets reliés par nom proche. INFRA choisit : **cachés → pastille « +1 caché »** (Rainy Saturday, Sunshine/REUSSI, Bloop/ERIS) ; **LIN : chercher le vrai projet au son** ; **57 douteux → page d'écoute Bon/Faux** pour INFRA.
- V17/V21/V23 (29/11) : extraits V3 faits depuis les fichiers originaux (226 sur 254, 221 fichiers, 30 s minimum depuis un début de phrase, 22 continus) ; champ `w` (fenêtres jouées) ; chaîne : publie.py → corrige.py → **applique_v3.py**. Volume `g` encore mesuré sur les anciens extraits (même source, à remesurer). Rapport `EXTRAITS_V3_FAIT.md`.
- V15 · « En bas de la lecture il est écrit Sample ; mettre à côté le nom » — INFRA choisit : **titre du sample** dans la barre (« For Penny | ANDREÏ MARKOV »). Codé (local).
- V16 · « Analyse ma télémétrie pour voir les gestes » — fait (28/11, 489-490) : INFRA compare beaucoup sample ↔ morceau (sauts en rafale, 2 s vers le sample contre 0,3 s vers le morceau), glisse souvent la barre (39 glissers ; après un glisser, son pas prêt 80-100 ms) ; choisit Reverb ; faux « resync » 29,6 s ; faux verrouillage à l'ouverture.
- V17 · « Sample pris en 2 endroits du même original : toute la track jusqu'aux 2 samples » — INFRA choisit : **en continu si ≤ 1 min 30** (≈ 22 cas), sinon coupes ; retélécharger l'audio des originaux (accord donné) puis refaire les extraits. Après V14.
- V18 · « Le nom du sample répété 2 fois, pas un problème » — accepté.
- V19 · « La carte de l'accueil (pile du Mix) bug ; le son affiché en premier doit être le premier joué » — codé (local) : pile gardée jusqu'au lancement, pochette du dessus jouée en premier. « Bug » de la carte : supposé = pochettes qui changent à chaque affichage, à confirmer.
- V20 · « En Mix, clic droit sur le nom de la track (barre du bas) → Crédits, avec l'a cappella et un lien vers la track originale ; seulement si on en a envie » — avis donné ; contenu des crédits = session `credits-complets` ; point d'entrée (barre du Mix) = ici : appeler `window.InfraCredits.open("track", slug, n)` (fourni par `credits-complets`, C11 de `LOT_CREDITS_PRO_20261128.md`) au clic droit / appui long sur le nom du morceau, après validation d'INFRA. **Crédits validés par INFRA (V26 de credits-complets, 28/11)** ; appel `window.InfraCredits.openTrack(slug, n)` confié à l'agent moteur 2.
- V3 · « Va sur le web, ingère la doc, envoie 5 agents » — fait (5 rapports ci-dessous).

## Rapports
1. `1_TELEMETRIE.md` — presque aucune écoute en 488/489 ; silence 1,5-4,7 s au 1er glisser après ouverture (à trancher) ; morceau entré non prêt après un glisser ; journal brouillé (plafond 48, faux `samples_lock`, `samples_mix_opt` vide).
2. `2_BUGS_CODE.md` — 24 bugs. Graves : « 4 mesures » plafonné à 2 s pour 116/254 samples (`planOf`) ; aucun niveau égal ; aucun limiteur ; tempos jamais calés ; page qui passe jusqu'à 5 s trop tôt ; barre figée ; barre qui recule en fin de liste.
3. `3_WEB_DJ.md` — tempos proches : mélange 2-4 mesures + échange des basses ; éloignés : sortie écho/reverb/boucle/freinage puis entrée nette au 1er temps ; rapports 3:2, 2, ½ ; −14 LUFS + limiteur obligatoires ; 6 transitions prioritaires.
4. `4_DOCS_WEBAUDIO.md` — `resume()` iOS qui peut ne jamais répondre ; pas de Media Session du Mix ; `cancelAndHoldAtTime` disponible ; reverb tirée au hasard ; 12 règles d'or.
5. `5_ANALYSE_LOCALE.md` — il manque le 1er temps de mesure (grille) ; grille des morceaux depuis Ableton sans modèle ; Beat This! (8 Mo) pour les samples non calés ; ffmpeg pour le volume ; Essentia pour la tonalité.

## Lots
| Lot | Contenu | Dépend de |
|---|---|---|
| F1 Socle | limiteur de sortie ; volume égal (LUFS mesuré par ffmpeg sur les 501 extraits, champ de gain) ; reverb fixe ; `cancelAndHoldAtTime` ; garde sur `resume()` iOS ; Media Session du Mix ; écho coupé à la pause ; déclic au glisser | — |
| F2 Écran | page et barre au bon moment, pas de recul en fin de liste, indicateur de fin | — |
| F3 Télémétrie | plafond d'événements, faux verrouillage, `lastEnd`, réglages vides, mode écrasé | — |
| F4 Grille | 1er temps de mesure et phrases : morceaux depuis Ableton ; samples par Beat This! si accord (Q1) | Q1 |
| F5 Transitions | fondu asymétrique (la sortie porte la durée) ; 6 transitions DJ ; « Auto » qui choisit selon les tempos (rapports 1, 2, ½, 3/2, 2/3) et la distance au moment fort | F1, F4 |
| F6 Tempo | calage des tempos proches (≤ 6 %) par vitesse de lecture, ou extraits pré-étirés (Q2) | F4, Q2 |
| L Mise en ligne | bump, push, déploiement, essai iPhone par INFRA, relecture télémétrie | tout |

## Questions à INFRA
Q1 Outil d'analyse du rythme (env. Python isolé + poids 8 Mo) : A oui · B seulement les données d'Ableton.
Q2 Tempo : A vitesse de lecture légère dans le navigateur (≤ 6 %) · B extraits pré-étirés sur le Mac · C aucun calage.
Q3 Effet par défaut : A Auto intelligent · B Fondu (actuel).

## Réponses d'INFRA (28/11)
Q1 A (outil de rythme installé) · Q2 A (vitesse légère ≤ 6 %) · Q3 A (Auto intelligent par défaut).

## Contrat de données `public/data/samples-mix.json` (F4, chargé seulement en Mix)
`{version:1, target_lufs:-14, items:{"<album>|<titre>|<y>": {g, tg, sg, tgd, out}}}`
- `g` : gain en dB des extraits du sample (x) pour −14 LUFS, borné [−12, +6] ; `tg` : idem pour la minute du morceau (tx).
- `sg` : grille du sample `[bpm, t0, conf]`, t0 = un 1er temps de mesure en temps de la source (même repère que s0/s1).
- `tgd` : grille du morceau `[bpm, t0, conf]`, t0 = un 1er temps de mesure en temps du morceau publié (même repère que at/go).
- `out` : point de sortie conseillé dans le morceau (s, début de phrase après go), absent si inconnu.
- conf ∈ [0,1] ; absent = inconnu → le moteur garde le comportement actuel.

## Réponses d'INFRA, modes de lecture (28/11)
- Hors Samples, aléatoire depuis l'accueil : **Mix aléatoire DJ** par défaut (tes morceaux au hasard, transitions Auto, aucun sample) ; style changeable dans Réglages.
- Dans un album : **comme l'album, sans effet** ; transitions DJ possibles dans Réglages.
- Rosace : **la pile de 3 pochettes de l'onglet Mix** (Samples) s'ouvre au survol.
- Suite : maquette (bouton de mode Radio / Mix ∞ à l'appui long, Réglages des transitions, rosace, animations au survol), Mac + iPhone, à valider avant le code du lecteur.

## En ligne (28/11)
Version **494** (`091851a`, déploiement vert) : F1-F3 (socle, écran, télémétrie), F5-F6 (Auto, 6 transitions, sample → morceau, fins douces, calage léger), aller-retour 0,3 s au même endroit musical (≥ 8 s de sample), titre du sample dans la barre, pile fidèle, BPM du sample, volume égal (`samples-mix.json`), crédits au clic droit. Rien écouté ni essayé sur iPhone par l'agent.
Reste : V14 (vérification des samples, en cours), extraits refaits depuis les projets Ableton (V17, V21, V23), années sûres (`annees_20261128.json`), maquette (V4, V7-V9, V12, V24, V27).
