# SAVOIR — Mix des Samples (son, transitions, file « À suivre »)

Réécrit le 04/12/2026 (Claude, lot « Mix parfait », registre `LOT_SAMPLES_20261119.md` § Y). Niveaux : mémoire · résumé · lu · essayé.

## Ce que c'est
Le Mix joue un extrait de sample (≈ 30 à 60 s), passe à ton morceau (≈ 1 min), puis au sample suivant. Tout le son passe par Web Audio.

## Carte du code
- `public/assets/js/samples.js` : lecteur plein écran (`buildSheet`, `paintRaw`, `shownList`, `play`, `step`), moteur (`bus`, `voiceNodes`, `levelOf`, `engTick`, `engHush`), passages (`schedFor`, `schedTransition`, `enterFx`, `exitFx`, `softOut`, `setCurve`), effets (`echoOut`, `washOut`, `brakeOut`, `rollOut`, `fxKill`), parties d'un sample (`nextSeg`, `segLead`).
- `public/assets/js/samples-mix-core.js` : choix de la transition (`autoPick`), calcul des temps (`schedule`), calage (`tempoMatch`, `MATCH_MAX`).
- `public/data/samples-mix.json` : volumes `g`/`tg`, grilles `sg`/`tgd`, sortie `out`, `target_lufs`, `peak_ceiling`.
- Hors dépôt, `INVENTAIRE_SAMPLES/_outils/grille/` : `grille.py` (grilles) puis **`volume.py`** (volumes, à relancer après `grille.py`).
- Tests : `tools/test-samples.js`, `tools/test-samples-auto.js` (table des 254 vrais cas).

## Pourquoi c'est fait comme ça
- **File « À suivre »** : en Mix, la liste commence au son d'après (`paintRaw`) et repart du haut à chaque nouveau son ; « Fin de la liste » au dernier. En Samples simple, la liste entière reste (on y navigue). Avant : toute la liste depuis la 1re ligne, seul le gras changeait.
- **Volume** : gain = min(cible − volume, −1 dB − pointe vraie), borné [−12, +6] (`volume.py`, ffmpeg `ebur128=peak=true` sur ce qui est réellement joué). Cible **−16 LUFS** : à −14, 151 samples restaient sous la cible (47 de plus de 3 dB) faute de marge, donc sample et morceau n'étaient pas au même niveau ; à −16 il en reste 78 (12 de plus de 3 dB). Avant : −14 sans regarder les pointes, 104 samples au-dessus du plafond, rabotés par le limiteur (son tassé).
- **Limiteur** : `DynamicsCompressorNode` (seuil −1 dB, ratio 20) gardé comme filet pendant les croisements ; son gain de rattrapage automatique (+0,57 dB, norme Web Audio) est retiré juste après (`bus`, nœud `trim`).
- **Passe-bas de chaque voix** : grand ouvert au repos (22 050 Hz) ; il ne sert qu'aux effets.
- **Fondus (Fondu, Reverb, fondu calé, Filtre)** : les deux voix se croisent sur la même fenêtre, centrée sur l'instant de référence, en courbes à puissance égale (`schedule` : `inStart = outStart`, `inDur = outDur`). Quand l'extrait n'a pas de marge avant l'entrée (233 sur 254 depuis les extraits V3), le croisement se prend dans l'extrait et le rendez-vous avance, sur un 1er temps si la grille est sûre. Avant : entrée à plein volume en 0,08 s.
- **Tempo** : calage par vitesse seulement si l'écart est ≤ 3 % (un quart de ton au plus). Avant : 6 %, glissement d'un demi-ton entendu. Entre 3 et 6 % : écho, nappe ou freinage. Répartition d'Auto sur les 254 cas (sample → morceau) : écho 106, freinage 61, boucle 52, fondu calé 35.
- **Boucle qui roule** : seulement si le tempo du sample est sûr ; chaque tour est une tranche avec 3 ms de fondu aux bords (plus de claquement) ; `fxKill` la coupe en 30 ms à tout changement de son (`engHush`).
- **Parties d'un même sample** : le fondu finit avec l'extrait quand il n'a pas de marge après (`segLead`).

## Pièges déjà rencontrés
- Le compresseur du navigateur n'est pas un limiteur : il ajoute du gain tout seul.
- Un gain positif calculé sur le volume moyen sans regarder la pointe pousse le son dans le limiteur.
- Les extraits V3 commencent et finissent pile aux bornes jouées : toute logique « marge avant / après » vaut 0.
- `grille.py` relancé seul remettrait les anciens volumes : toujours enchaîner `volume.py`.

## Comment mesurer (sans son)
Dans le navigateur, avant le premier geste : remplacer `BaseAudioContext.prototype.destination` par un gain → analyseur → gain 0 → vraie sortie. On lit le niveau et les gains des voix (`InfraSamples.audioState()`), rien ne sort des enceintes. Essayé le 04/12 : au milieu d'un Fondu, gains 0,50 et 0,87 (somme des carrés = 1,00), niveau stable ; boucle : 51 tranches créées, aucune erreur.

## Ce qu'on ne sait pas
- Rien n'a été écouté par l'agent : niveaux mesurés, oreille d'INFRA à venir (Mac puis iPhone).
- 131 extraits sur 250 viennent d'une source déjà compressée (MP3, YouTube), 84 sans aigus au-dessus de 17 kHz : seul remède, de meilleurs originaux.
- Les extraits de tes morceaux sont découpés dans le flux AAC 320 puis réencodés en 256 (deux encodages) ; AKIRA date d'avant son nouveau master.
- 51 samples sans grille sûre : coupes d'écho et de freinage hors temps, écho à 120 BPM si le tempo est inconnu.
- Les volumes ne sont chargés qu'en Mix : en Samples simple (sans passer par le Mix), aucun réglage de volume.
- Premier son joué en flux (`<audio>`) : départ en avance quand le tampon n'est pas prêt, calage perdu.

## Sources web (ouvertes par l'agent web le 02/12, non rouvertes par l'agent principal)
- Norme W3C Web Audio 1.1 (gain de rattrapage et retard du compresseur) : https://www.w3.org/TR/webaudio-1.1/
- Spotify, normalisation du volume (marge de 1 dB sous la pointe) : https://support.spotify.com/us/artists/article/loudness-normalization/
- Fondu à puissance constante : https://webaudioapi.com/book/Web_Audio_API_Boris_Smus_html/ch03.html
- Safari et l'étirement de la musique : https://bugs.webkit.org/show_bug.cgi?id=191053
- Horloge audio : https://web.dev/articles/audio-scheduling
- Transitions DJ : https://www.digitaldjtips.com/the-only-five-dj-transitions-youll-ever-need/
